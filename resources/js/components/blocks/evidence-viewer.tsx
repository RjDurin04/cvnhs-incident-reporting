import { Download, Eye, FileText, Film, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { IncidentEvidenceItem } from '@/types';

export function EvidenceViewer({ evidences }: { evidences: IncidentEvidenceItem[] }) {
    const [selected, setSelected] = useState<IncidentEvidenceItem | null>(null);

    if (evidences.length === 0) {
        return (
            <p className="text-muted-foreground text-xs">
                No supporting photos, videos, or documents were attached to this report.
            </p>
        );
    }

    const renderIcon = (item: IncidentEvidenceItem) => {
        if (item.media_type === 'image') {
            return <ImageIcon className="text-muted-foreground size-4 shrink-0" />;
        }
        if (item.media_type === 'video') {
            return <Film className="text-muted-foreground size-4 shrink-0" />;
        }
        return <FileText className="text-muted-foreground size-4 shrink-0" />;
    };

    return (
        <>
            <ul className="divide-y rounded-lg border">
                {evidences.map((item) => (
                    <li
                        key={item.id}
                        className="flex flex-col gap-2 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            {renderIcon(item)}
                            <div className="min-w-0">
                                <p className="truncate font-medium">{item.original_name}</p>
                                <p className="text-muted-foreground text-[11px]">
                                    {item.media_type_label} · {item.human_size}
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                            {item.preview_url && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 gap-1 px-2.5 text-xs"
                                    onClick={() => setSelected(item)}
                                >
                                    <Eye className="size-3.5" />
                                    Preview
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1 px-2.5 text-xs"
                                asChild
                            >
                                <a href={item.download_url}>
                                    <Download className="size-3.5" />
                                    Download
                                </a>
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>

            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="truncate pr-6 text-sm">
                            {selected?.original_name}
                        </DialogTitle>
                    </DialogHeader>
                    {selected?.media_type === 'image' && selected.preview_url && (
                        <div className="bg-muted/30 flex max-h-[70vh] items-center justify-center overflow-hidden rounded-md border p-2">
                            <img
                                src={selected.preview_url}
                                alt={selected.original_name}
                                className="max-h-[65vh] w-auto rounded object-contain"
                            />
                        </div>
                    )}
                    {selected?.media_type === 'video' && selected.preview_url && (
                        <div className="overflow-hidden rounded-md border bg-black">
                            <video
                                src={selected.preview_url}
                                controls
                                className="max-h-[65vh] w-full"
                            >
                                <track kind="captions" label="No captions available" />
                                Your browser does not support embedded video playback.
                            </video>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
