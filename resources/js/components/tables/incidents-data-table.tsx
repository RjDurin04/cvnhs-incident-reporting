import { Link } from '@inertiajs/react';
import { Eye, Lock, Paperclip } from 'lucide-react';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentStatusBadge } from '@/components/blocks/incident-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
    emptyMessage?: string;
};

export function IncidentsDataTable({
    incidents,
    showReporter = false,
    getDetailHref,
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
        <div className="overflow-x-auto rounded-lg border">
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
                            <TableCell className="text-muted-foreground whitespace-nowrap text-xs">
                                {formatDate(incident.occurred_at)}
                            </TableCell>
                            <TableCell>
                                <IncidentStatusBadge status={incident.status} />
                            </TableCell>
                            <TableCell className="text-right">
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
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
