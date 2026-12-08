import { Link } from '@inertiajs/react';
import { Calendar, Eye, Lock, MapPin, Paperclip, Trash2 } from 'lucide-react';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentStatusBadge } from '@/components/blocks/incident-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { IncidentListItem } from '@/types';

type Props = {
    incidents: IncidentListItem[];
    showReporter?: boolean;
    getDetailHref: (incident: IncidentListItem) => string;
    onDelete?: (incident: IncidentListItem) => void;
    emptyMessage?: string;
};

export function IncidentsDataTable({
    incidents,
    showReporter = false,
    getDetailHref,
    onDelete,
    emptyMessage = 'No incident reports found.',
}: Props) {
    if (incidents.length === 0) {
        return (
            <div className="text-muted-foreground rounded-lg border border-dashed py-10 text-center text-xs">
                {emptyMessage}
            </div>
        );
    }

    const formatDate = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    return (
        <>
            {/* Mobile-first card list (< md) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
                {incidents.map((incident) => (
                    <Card key={incident.id} className="gap-0 py-0">
                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold">
                                    <span>{incident.reference_code}</span>
                                    {incident.evidences_count > 0 && (
                                        <span className="text-muted-foreground inline-flex items-center gap-0.5 text-[11px] font-normal">
                                            <Paperclip className="size-3" />
                                            {incident.evidences_count}
                                        </span>
                                    )}
                                </div>
                                <IncidentStatusBadge status={incident.status} />
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <IncidentCategoryBadge category={incident.category} />
                                {showReporter && incident.is_anonymous && (
                                    <Badge variant="outline" className="gap-1 text-[11px]">
                                        <Lock className="size-3" />
                                        Anonymous
                                    </Badge>
                                )}
                            </div>

                            {showReporter && !incident.is_anonymous && (
                                <div className="text-xs">
                                    <span className="font-medium">
                                        {incident.reporter_display_name}
                                    </span>
                                    {incident.reporter_lrn && (
                                        <span className="text-muted-foreground ml-1.5 font-mono text-[11px]">
                                            LRN: {incident.reporter_lrn}
                                        </span>
                                    )}
                                </div>
                            )}

                            <div className="text-muted-foreground space-y-1 text-xs">
                                <div className="flex items-start gap-1.5">
                                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                    <span className="break-words">{incident.location}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="size-3.5 shrink-0" />
                                    <span>{formatDate(incident.occurred_at)}</span>
                                </div>
                            </div>

                            <div className={onDelete ? 'grid grid-cols-2 gap-2' : undefined}>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="min-h-9 w-full gap-1.5 text-xs"
                                    asChild
                                >
                                    <Link href={getDetailHref(incident)}>
                                        <Eye className="size-3.5" />
                                        View Report Details
                                    </Link>
                                </Button>
                                {onDelete && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive min-h-9 w-full gap-1.5 text-xs"
                                        onClick={() => onDelete(incident)}
                                    >
                                        <Trash2 className="size-3.5" />
                                        Delete
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Desktop table (>= md) */}
            <div className="hidden overflow-x-auto rounded-lg border md:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-xs">Reference</TableHead>
                            <TableHead className="text-xs">Category</TableHead>
                            {showReporter && <TableHead className="text-xs">Reporter</TableHead>}
                            <TableHead className="text-xs">Location</TableHead>
                            <TableHead className="text-xs">Incident Date</TableHead>
                            <TableHead className="text-xs">Status</TableHead>
                            <TableHead className="text-right text-xs">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {incidents.map((incident) => (
                            <TableRow key={incident.id}>
                                <TableCell className="font-mono text-xs font-medium">
                                    <div className="flex items-center gap-1.5">
                                        <span>{incident.reference_code}</span>
                                        {incident.evidences_count > 0 && (
                                            <span
                                                className="text-muted-foreground inline-flex items-center gap-0.5 text-[11px]"
                                                title={`${incident.evidences_count} evidence file(s)`}
                                            >
                                                <Paperclip className="size-3" />
                                                {incident.evidences_count}
                                            </span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <IncidentCategoryBadge category={incident.category} />
                                </TableCell>
                                {showReporter && (
                                    <TableCell className="text-xs">
                                        {incident.is_anonymous ? (
                                            <Badge variant="outline" className="gap-1 text-[11px]">
                                                <Lock className="size-3" />
                                                Anonymous
                                            </Badge>
                                        ) : (
                                            <div>
                                                <p className="font-medium">
                                                    {incident.reporter_display_name}
                                                </p>
                                                {incident.reporter_lrn && (
                                                    <p className="text-muted-foreground font-mono text-[11px]">
                                                        LRN: {incident.reporter_lrn}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </TableCell>
                                )}
                                <TableCell className="max-w-[180px] truncate text-xs">
                                    {incident.location}
                                </TableCell>
                                <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                                    {formatDate(incident.occurred_at)}
                                </TableCell>
                                <TableCell>
                                    <IncidentStatusBadge status={incident.status} />
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="inline-flex items-center justify-end gap-1">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 gap-1 px-2 text-xs"
                                            asChild
                                        >
                                            <Link href={getDetailHref(incident)}>
                                                <Eye className="size-3.5" />
                                                View
                                            </Link>
                                        </Button>
                                        {onDelete && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 gap-1 px-2 text-xs"
                                                onClick={() => onDelete(incident)}
                                                aria-label={`Delete report ${incident.reference_code}`}
                                            >
                                                <Trash2 className="size-3.5" />
                                                Delete
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}
