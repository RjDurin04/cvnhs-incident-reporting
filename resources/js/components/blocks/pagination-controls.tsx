import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import type { PaginatedResponse } from '@/types';

export function PaginationControls<T>({ paginator }: { paginator: PaginatedResponse<T> }) {
    if (paginator.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-2 pt-2 sm:flex-row">
            <p className="text-muted-foreground text-xs">
                Showing {paginator.from ?? 0} to {paginator.to ?? 0} of {paginator.total} entries
            </p>
            <div className="flex flex-wrap items-center gap-1">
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
