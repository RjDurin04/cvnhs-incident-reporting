<?php

namespace App\Features\Incidents\Services;

use App\Enums\EvidenceMediaType;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use finfo;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class EvidenceStorageService
{
    private const int MAX_IMAGE_DIMENSION = 1920;

    private const int MAX_DECODE_DIMENSION = 10000;

    private const int MAX_DECODE_PIXELS = 40_000_000;

    private const int JPEG_QUALITY = 80;

    private const int WEBP_QUALITY = 80;

    private const int PNG_COMPRESSION = 7;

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

    /**
     * @var array<int, string>
     */
    private const INLINE_PREVIEW_MIMES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'application/pdf',
        'text/plain',
    ];

    public function privateDisk(): string
    {
        $configured = (string) config('filesystems.default', 'local');

        return $configured === 'public' ? 'local' : $configured;
    }

    public function storeForIncident(
        Incident $incident,
        UploadedFile $file,
        bool $isAdminOnly = false,
        string $errorKey = 'evidences',
    ): IncidentEvidence {
        $realPath = $file->getRealPath();

        if ($realPath === false) {
            throw ValidationException::withMessages([
                $errorKey => 'Uploaded file could not be read.',
            ]);
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $detectedMime = (string) $finfo->file($realPath);

        if (! isset(self::ALLOWED_MIME_MAP[$detectedMime])) {
            throw ValidationException::withMessages([
                $errorKey => sprintf('Unsupported file type (%s). Allowed: JPG, PNG, WEBP, MP4, WEBM, MOV, PDF, DOCX, TXT.', $detectedMime),
            ]);
        }

        $spec = self::ALLOWED_MIME_MAP[$detectedMime];
        $sizeBytes = (int) $file->getSize();

        if ($sizeBytes <= 0 || $sizeBytes > $spec['max_bytes']) {
            throw ValidationException::withMessages([
                $errorKey => sprintf('File "%s" exceeds the maximum allowed size.', $file->getClientOriginalName()),
            ]);
        }

        $disk = $this->privateDisk();
        $directory = 'incidents/'.$incident->reference_code;
        $filename = Str::uuid()->toString().'.'.$spec['ext'];
        $targetPath = $directory.'/'.$filename;

        $compressedBytes = $spec['type'] === EvidenceMediaType::Image
            ? $this->compressImage($realPath, $detectedMime, $sizeBytes)
            : null;

        if ($compressedBytes !== null) {
            $stored = Storage::disk($disk)->put($targetPath, $compressedBytes);
            $storedPath = $stored ? $targetPath : false;
            $finalSizeBytes = strlen($compressedBytes);
            $checksum = hash('sha256', $compressedBytes);
        } else {
            $storedPath = Storage::disk($disk)->putFileAs($directory, $file, $filename);
            $finalSizeBytes = $sizeBytes;
            $checksum = hash_file('sha256', $realPath) ?: '';
        }

        if (! is_string($storedPath) || $storedPath === '') {
            Log::error('Failed to store supporting evidence file.', [
                'disk' => $disk,
                'incident_id' => $incident->id,
                'directory' => $directory,
                'mime_type' => $detectedMime,
                'size_bytes' => $finalSizeBytes,
            ]);

            throw ValidationException::withMessages([
                $errorKey => 'Failed to store uploaded file.',
            ]);
        }

        $safeOriginalName = $this->sanitizeOriginalFilename($file->getClientOriginalName(), $spec['ext']);

        return $incident->evidences()->create([
            'is_admin_only' => $isAdminOnly,
            'disk' => $disk,
            'path' => $storedPath,
            'original_name' => $safeOriginalName,
            'mime_type' => $detectedMime,
            'media_type' => $spec['type'],
            'size_bytes' => $finalSizeBytes,
            'checksum_sha256' => $checksum,
        ]);
    }

    public function deleteStoredFile(IncidentEvidence $evidence): void
    {
        Storage::disk($evidence->disk)->delete($evidence->path);
    }

    public function streamResponse(IncidentEvidence $evidence, bool $inline = false): Response
    {
        $storage = Storage::disk($evidence->disk);

        abort_unless($storage->exists($evidence->path), 404, 'Evidence file not found.');

        $canInline = $inline && in_array($evidence->mime_type, self::INLINE_PREVIEW_MIMES, true);
        $disposition = $canInline ? 'inline' : 'attachment';
        $safeFilename = str_replace(['"', '\\', "\r", "\n"], '', $evidence->original_name);
        $contentType = $evidence->mime_type === 'text/plain'
            ? 'text/plain; charset=UTF-8'
            : $evidence->mime_type;

        $headers = [
            'Content-Type' => $contentType,
            'Content-Disposition' => sprintf('%s; filename="%s"', $disposition, $safeFilename),
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ];

        $driver = (string) config("filesystems.disks.{$evidence->disk}.driver", 'local');

        // For inline video playback, support HTTP Range requests cleanly:
        // - S3/R2: redirect to a short-lived signed URL (native Range + CDN streaming)
        // - Local disk: serve via BinaryFileResponse (native Symfony HTTP 206 Range support)
        if ($canInline && $evidence->media_type === EvidenceMediaType::Video) {
            if ($driver === 's3') {
                $signedUrl = $storage->temporaryUrl(
                    $evidence->path,
                    now()->addMinutes(5),
                    [
                        'ResponseContentType' => $contentType,
                        'ResponseContentDisposition' => sprintf('inline; filename="%s"', $safeFilename),
                    ],
                );

                return redirect()->away($signedUrl, 302, [
                    'Cache-Control' => 'private, no-store, max-age=0',
                ]);
            }

            if ($driver === 'local') {
                return response()->file($storage->path($evidence->path), $headers);
            }
        }

        return $storage->response($evidence->path, $safeFilename, $headers);
    }

    /**
     * Downscale oversized images (max 1920px) and re-encode with GD to save storage
     * and strip EXIF metadata. Returns null to fall back to the original file if
     * GD is unavailable, image dimensions exceed safe bounds, or compression is larger.
     */
    private function compressImage(string $realPath, string $mime, int $originalBytes): ?string
    {
        if (! extension_loaded('gd')) {
            return null;
        }

        $dimensions = @getimagesize($realPath);

        if ($dimensions === false) {
            return null;
        }

        [$width, $height] = $dimensions;

        if (
            $width <= 0
            || $height <= 0
            || $width > self::MAX_DECODE_DIMENSION
            || $height > self::MAX_DECODE_DIMENSION
            || ($width * $height) > self::MAX_DECODE_PIXELS
        ) {
            return null;
        }

        $source = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($realPath),
            'image/png' => @imagecreatefrompng($realPath),
            'image/webp' => @imagecreatefromwebp($realPath),
            default => false,
        };

        if (! $source instanceof GdImage) {
            return null;
        }

        $target = $source;
        $resized = false;

        try {
            $maxSide = max($width, $height);

            if ($maxSide > self::MAX_IMAGE_DIMENSION) {
                $scale = self::MAX_IMAGE_DIMENSION / $maxSide;
                $newWidth = max(1, (int) round($width * $scale));
                $newHeight = max(1, (int) round($height * $scale));

                $canvas = imagecreatetruecolor($newWidth, $newHeight);

                if ($canvas instanceof GdImage) {
                    if ($mime === 'image/png' || $mime === 'image/webp') {
                        imagealphablending($canvas, false);
                        imagesavealpha($canvas, true);
                        $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
                        if ($transparent !== false) {
                            imagefilledrectangle($canvas, 0, 0, $newWidth, $newHeight, $transparent);
                        }
                    }

                    imagecopyresampled($canvas, $source, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
                    $target = $canvas;
                    $resized = true;
                }
            } elseif ($mime === 'image/png' || $mime === 'image/webp') {
                imagealphablending($target, false);
                imagesavealpha($target, true);
            }

            ob_start();
            $encoded = match ($mime) {
                'image/jpeg' => imagejpeg($target, null, self::JPEG_QUALITY),
                'image/png' => imagepng($target, null, self::PNG_COMPRESSION),
                'image/webp' => imagewebp($target, null, self::WEBP_QUALITY),
                default => false,
            };
            $buffer = ob_get_clean();

            if (! $encoded || ! is_string($buffer) || $buffer === '') {
                return null;
            }

            if (! $resized && strlen($buffer) >= $originalBytes) {
                return null;
            }

            return $buffer;
        } finally {
            if ($target !== $source) {
                imagedestroy($target);
            }
            imagedestroy($source);
        }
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
