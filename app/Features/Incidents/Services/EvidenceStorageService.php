<?php

namespace App\Features\Incidents\Services;

use App\Enums\EvidenceMediaType;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use finfo;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EvidenceStorageService
{
    /**
     * @var array<string, array{ext: string, type: EvidenceMediaType, max_bytes: int}>
     */
    private const ALLOWED_MIME_MAP = [
        'image/jpeg' => ['ext' => 'jpg', 'type' => EvidenceMediaType::Image, 'max_bytes' => 10_485_760],
        'image/png' => ['ext' => 'png', 'type' => EvidenceMediaType::Image, 'max_bytes' => 10_485_760],
        'image/webp' => ['ext' => 'webp', 'type' => EvidenceMediaType::Image, 'max_bytes' => 10_485_760],
        'video/mp4' => ['ext' => 'mp4', 'type' => EvidenceMediaType::Video, 'max_bytes' => 52_428_800],
        'video/webm' => ['ext' => 'webm', 'type' => EvidenceMediaType::Video, 'max_bytes' => 52_428_800],
        'video/quicktime' => ['ext' => 'mov', 'type' => EvidenceMediaType::Video, 'max_bytes' => 52_428_800],
        'application/pdf' => ['ext' => 'pdf', 'type' => EvidenceMediaType::Document, 'max_bytes' => 10_485_760],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => [
            'ext' => 'docx',
            'type' => EvidenceMediaType::Document,
            'max_bytes' => 10_485_760,
        ],
        'text/plain' => ['ext' => 'txt', 'type' => EvidenceMediaType::Document, 'max_bytes' => 5_242_880],
    ];

    public function privateDisk(): string
    {
        $configured = (string) config('filesystems.default', 'local');

        return $configured === 'public' ? 'local' : $configured;
    }

    public function storeForIncident(Incident $incident, UploadedFile $file): IncidentEvidence
    {
        $realPath = $file->getRealPath();

        if ($realPath === false) {
            throw ValidationException::withMessages([
                'evidences' => 'Uploaded evidence file could not be read.',
            ]);
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $detectedMime = (string) $finfo->file($realPath);

        if (! isset(self::ALLOWED_MIME_MAP[$detectedMime])) {
            throw ValidationException::withMessages([
                'evidences' => sprintf('Unsupported file type (%s). Allowed: JPG, PNG, WEBP, MP4, WEBM, MOV, PDF, DOCX, TXT.', $detectedMime),
            ]);
        }

        $spec = self::ALLOWED_MIME_MAP[$detectedMime];
        $sizeBytes = (int) $file->getSize();

        if ($sizeBytes <= 0 || $sizeBytes > $spec['max_bytes']) {
            throw ValidationException::withMessages([
                'evidences' => sprintf('File "%s" exceeds the maximum allowed size.', $file->getClientOriginalName()),
            ]);
        }

        $disk = $this->privateDisk();
        $directory = 'incidents/'.$incident->reference_code;
        $filename = Str::uuid()->toString().'.'.$spec['ext'];
        $storedPath = Storage::disk($disk)->putFileAs($directory, $file, $filename);

        if (! is_string($storedPath) || $storedPath === '') {
            Log::error('Failed to store supporting evidence file.', [
                'disk' => $disk,
                'incident_id' => $incident->id,
                'directory' => $directory,
                'mime_type' => $detectedMime,
                'size_bytes' => $sizeBytes,
            ]);

            throw ValidationException::withMessages([
                'evidences' => 'Failed to store supporting evidence file.',
            ]);
        }

        $checksum = hash_file('sha256', $realPath) ?: '';
        $safeOriginalName = $this->sanitizeOriginalFilename($file->getClientOriginalName(), $spec['ext']);

        return $incident->evidences()->create([
            'disk' => $disk,
            'path' => $storedPath,
            'original_name' => $safeOriginalName,
            'mime_type' => $detectedMime,
            'media_type' => $spec['type'],
            'size_bytes' => $sizeBytes,
            'checksum_sha256' => $checksum,
        ]);
    }

    public function deleteStoredFile(IncidentEvidence $evidence): void
    {
        Storage::disk($evidence->disk)->delete($evidence->path);
    }

    public function streamResponse(IncidentEvidence $evidence, bool $inline = false): StreamedResponse
    {
        $storage = Storage::disk($evidence->disk);

        abort_unless($storage->exists($evidence->path), 404, 'Evidence file not found.');

        $canInline = $inline && in_array(
            $evidence->media_type,
            [EvidenceMediaType::Image, EvidenceMediaType::Video],
            true,
        );

        $disposition = $canInline ? 'inline' : 'attachment';
        $safeFilename = str_replace(['"', '\\', "\r", "\n"], '', $evidence->original_name);

        return $storage->response($evidence->path, $safeFilename, [
            'Content-Type' => $evidence->mime_type,
            'Content-Disposition' => sprintf('%s; filename="%s"', $disposition, $safeFilename),
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    private function sanitizeOriginalFilename(string $rawName, string $fallbackExt): string
    {
        $basename = basename($rawName);
        $clean = preg_replace('/[^A-Za-z0-9._-]/', '_', $basename) ?? '';
        $clean = trim($clean, '._');

        if ($clean === '') {
            return 'evidence.'.$fallbackExt;
        }

        return Str::limit($clean, 200, '');
    }
}
