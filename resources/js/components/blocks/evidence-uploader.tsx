import { FileText, Film, Image as ImageIcon, Trash2, UploadCloud } from 'lucide-react';
import { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const MAX_FILES = 5;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_OTHER_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
]);

type Props = {
    files: File[];
    onChange: (files: File[]) => void;
    error?: string;
    disabled?: boolean;
};

export function EvidenceUploader({ files, onChange, error, disabled = false }: Props) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFiles = (incomingList: FileList | null) => {
        if (!incomingList) {
            return;
        }

        setLocalError(null);
        const incoming = Array.from(incomingList);
        const nextFiles = [...files];

        for (const file of incoming) {
            if (nextFiles.length >= MAX_FILES) {
                setLocalError(`Maximum of ${MAX_FILES} files allowed per report.`);
                break;
            }

            if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
                setLocalError(
                    `"${file.name}" is not a supported format. Allowed: JPG, PNG, WEBP, MP4, WEBM, MOV, PDF, DOCX, TXT.`,
                );
                continue;
            }

            const isVideo = file.type.startsWith('video/');
            const limit = isVideo ? MAX_VIDEO_BYTES : MAX_OTHER_BYTES;
            if (file.size > limit) {
                setLocalError(
                    `"${file.name}" exceeds the ${isVideo ? '50 MB video' : '10 MB'} limit.`,
                );
                continue;
            }

            const duplicate = nextFiles.some(
                (existing) => existing.name === file.name && existing.size === file.size,
            );
            if (!duplicate) {
                nextFiles.push(file);
            }
        }

        onChange(nextFiles);

        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    const removeFile = (index: number) => {
        setLocalError(null);
        onChange(files.filter((_, i) => i !== index));
    };

    const formatSize = (bytes: number) => {
        if (bytes >= 1_048_576) {
            return `${(bytes / 1_048_576).toFixed(2)} MB`;
        }
        return `${(bytes / 1024).toFixed(1)} KB`;
    };

    const renderIcon = (file: File) => {
        if (file.type.startsWith('image/')) {
            return <ImageIcon className="text-muted-foreground size-4 shrink-0" />;
        }
        if (file.type.startsWith('video/')) {
            return <Film className="text-muted-foreground size-4 shrink-0" />;
        }
        return <FileText className="text-muted-foreground size-4 shrink-0" />;
    };

    return (
        <div className="space-y-2">
            <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                    e.preventDefault();
                    if (!disabled) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (!disabled) handleFiles(e.dataTransfer.files);
                }}
                className={cn(
                    'flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center transition-colors',
                    isDragging
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/60 hover:bg-muted/30',
                    disabled && 'cursor-not-allowed opacity-50',
                )}
            >
                <UploadCloud className="text-muted-foreground size-6" />
                <div className="text-xs">
                    <span className="font-medium">Click to attach</span> or drag and drop photos,
                    videos, or documents
                </div>
                <p className="text-muted-foreground text-[11px]">
                    Optional · Up to 5 files (JPG, PNG, WEBP, PDF, DOCX, TXT up to 10 MB; MP4, WEBM,
                    MOV up to 50 MB)
                </p>
            </button>

            <input
                ref={inputRef}
                type="file"
                multiple
                disabled={disabled}
                accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.mov,.pdf,.docx,.txt"
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
            />

            {files.length > 0 && (
                <ul className="divide-y rounded-lg border">
                    {files.map((file, index) => (
                        <li
                            key={`${file.name}-${file.size}-${file.lastModified}`}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                {renderIcon(file)}
                                <span className="truncate font-medium">{file.name}</span>
                                <span className="text-muted-foreground shrink-0">
                                    ({formatSize(file.size)})
                                </span>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0"
                                onClick={() => removeFile(index)}
                                aria-label={`Remove ${file.name}`}
                            >
                                <Trash2 className="size-3.5" />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}

            <InputError message={localError ?? error} />
        </div>
    );
}
