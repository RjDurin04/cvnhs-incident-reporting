import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { PaginatedResponse } from '@/types';

export function PaginationControls<T>({ paginator }: { paginator: PaginatedResponse<T> }) {
    if (paginator.last_page <= 1) {
        return null;
    }

    const prevLink = paginator.links[0];
    const nextLink = paginator.links[paginator.links.length - 1];

    return (
        <div className="flex flex-col items-center justify-between gap-2 pt-2 sm:flex-row">
            <p className="text-muted-foreground text-xs">
                Showing {paginator.from ?? 0} to {paginator.to ?? 0} of {paginator.total} entries
            </p>

            {/* Compact mobile pagination */}
            <div className="flex w-full items-center justify-between gap-2 sm:hidden">
                {prevLink?.url ? (
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="min-h-9 gap-1 px-3 text-xs"
                    >
                        <Link href={prevLink.url} preserveScroll preserveState>
                            <ChevronLeft className="size-3.5" />
                            Previous
                        </Link>
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        disabled
                        className="min-h-9 gap-1 px-3 text-xs"
                    >
                        <ChevronLeft className="size-3.5" />
                        Previous
                    </Button>
                )}

                <span className="text-muted-foreground text-xs font-medium">
                    Page {paginator.current_page} / {paginator.last_page}
                </span>

                {nextLink?.url ? (
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="min-h-9 gap-1 px-3 text-xs"
                    >
                        <Link href={nextLink.url} preserveScroll preserveState>
                            Next
                            <ChevronRight className="size-3.5" />
                        </Link>
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        disabled
                        className="min-h-9 gap-1 px-3 text-xs"
                    >
                        Next
                        <ChevronRight className="size-3.5" />
                    </Button>
                )}
            </div>

            {/* Full desktop pagination */}
            <div className="hidden flex-wrap items-center gap-1 sm:flex">
                {paginator.links.map((link) => {
                    const label = link.label.replace('&laquo;', '«').replace('&raquo;', '»');

                    if (!link.url) {
                        return (
                            <Button
                                key={`disabled-${label}`}
                                variant="outline"
                                size="sm"
                                disabled
                                className="h-7 px-2.5 text-xs"
                            >
                                {label}
                            </Button>
                        );
                    }

                    return (
                        <Button
                            key={`${link.url}-${label}`}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            asChild
                            className="h-7 px-2.5 text-xs"
                        >
                            <Link href={link.url} preserveScroll preserveState>
                                {label}
                            </Link>
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}
