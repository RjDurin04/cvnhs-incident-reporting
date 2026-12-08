import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Lock, MapPin } from 'lucide-react';
import { EvidenceViewer } from '@/components/blocks/evidence-viewer';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentStatusBadge } from '@/components/blocks/incident-status-badge';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import incidents from '@/routes/incidents';
import type { IncidentDetail } from '@/types';

type Props = {
    incident: IncidentDetail;
};

export default function StudentIncidentShow({ incident }: Props) {
    const formatDateTime = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    return (
        <>
            <Head title={`Report ${incident.reference_code}`} />
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="font-mono text-xl font-bold sm:text-2xl">
                                {incident.reference_code}
                            </h1>
                            <IncidentStatusBadge status={incident.status} />
                            <IncidentCategoryBadge category={incident.category} />
                            {incident.is_anonymous && (
                                <Badge variant="outline" className="gap-1">
                                    <Lock className="size-3" />
                                    Anonymous Report
                                </Badge>
                            )}
                        </div>
                        <p className="text-muted-foreground text-xs">
                            Submitted on {formatDateTime(incident.created_at)}
                        </p>
                    </div>

                    <Button variant="outline" size="sm" asChild className="gap-1.5">
                        <Link href={incidents.index()}>
                            <ArrowLeft className="size-3.5" />
                            Back to My Reports
                        </Link>
                    </Button>
                </div>

                <SectionCard>
                    <SectionCardHeader title="Incident Summary" />
                    <SectionCardContent className="space-y-4 text-sm">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex items-start gap-2 rounded-md border p-3">
                                <Calendar className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                <div>
                                    <p className="text-muted-foreground text-xs">
                                        Date & Time Occurred
                                    </p>
                                    <p className="text-xs font-medium">
                                        {formatDateTime(incident.occurred_at)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-2 rounded-md border p-3">
                                <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                <div>
                                    <p className="text-muted-foreground text-xs">Location</p>
                                    <p className="text-xs font-medium">{incident.location}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-xs font-medium">Description</p>
                            <p className="bg-muted/30 rounded-md border p-3 text-xs leading-relaxed whitespace-pre-wrap">
                                {incident.description}
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-xs font-medium">Supporting Evidence</p>
                            <EvidenceViewer evidences={incident.evidences} />
                        </div>

                        {incident.findings && (
                            <div className="space-y-1.5">
                                <p className="text-xs font-medium">Investigation Findings</p>
                                <p className="bg-muted/30 rounded-md border p-3 text-xs leading-relaxed whitespace-pre-wrap">
                                    {incident.findings}
                                </p>
                            </div>
                        )}

                        {incident.dismissal_reason && (
                            <div className="space-y-1.5">
                                <p className="text-xs font-medium">Reason for Dismissal</p>
                                <p className="bg-muted/30 rounded-md border p-3 text-xs leading-relaxed whitespace-pre-wrap">
                                    {incident.dismissal_reason}
                                </p>
                            </div>
                        )}
                    </SectionCardContent>
                </SectionCard>

                <SectionCard>
                    <SectionCardHeader
                        title="Status Timeline"
                        description="Updates from the CVNHS Care Center."
                    />
                    <SectionCardContent>
                        <ol className="space-y-3">
                            {incident.status_logs.map((log) => (
                                <li
                                    key={log.id}
                                    className="flex flex-col gap-1 border-l-2 pl-3 text-xs"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-medium">{log.to_status_label}</span>
                                        <span className="text-muted-foreground text-[11px]">
                                            {formatDateTime(log.created_at)}
                                        </span>
                                    </div>
                                    {log.remarks && (
                                        <p className="text-muted-foreground">{log.remarks}</p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </SectionCardContent>
                </SectionCard>
            </div>
        </>
    );
}
