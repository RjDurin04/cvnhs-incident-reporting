import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, Lock, MapPin, Printer, UserRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { EvidenceViewer } from '@/components/blocks/evidence-viewer';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentStatusBadge } from '@/components/blocks/incident-status-badge';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { FormField } from '@/components/forms/form-field';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import admin from '@/routes/admin';
import type { IncidentDetail, IncidentStatusValue } from '@/types';

type Props = {
    incident: IncidentDetail;
};

export default function AdminIncidentShow({ incident }: Props) {
    const statusForm = useForm<{ status: IncidentStatusValue | ''; remarks: string }>({
        status: incident.allowed_transitions[0]?.value ?? '',
        remarks: '',
    });

    const noteForm = useForm({
        body: '',
    });

    const formatDateTime = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const handleStatusSubmit = (e: FormEvent) => {
        e.preventDefault();
        statusForm.patch(admin.incidents.status.url({ incident: incident.reference_code }), {
            preserveScroll: true,
            onSuccess: () => statusForm.setData('remarks', ''),
        });
    };

    const handleNoteSubmit = (e: FormEvent) => {
        e.preventDefault();
        noteForm.post(admin.incidents.notes.url({ incident: incident.reference_code }), {
            preserveScroll: true,
            onSuccess: () => noteForm.reset(),
        });
    };

    return (
        <>
            <Head title={`Case ${incident.reference_code} — Care Center`} />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3 p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="font-mono text-base font-bold sm:text-lg">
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
                            Submitted {formatDateTime(incident.created_at)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" asChild className="gap-1.5">
                            <Link href={admin.incidents.index()}>
                                <ArrowLeft className="size-3.5" />
                                Back to Reports
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild className="gap-1.5">
                            <a
                                href={admin.incidents.print.url({
                                    incident: incident.reference_code,
                                })}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Printer className="size-3.5" />
                                Print / Save PDF
                            </a>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        <SectionCard>
                            <SectionCardHeader title="Incident Details" />
                            <SectionCardContent className="space-y-4">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="flex items-start gap-2 rounded-md border p-3">
                                        <UserRound className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-muted-foreground text-[11px]">
                                                Reporter
                                            </p>
                                            <p className="truncate text-xs font-medium">
                                                {incident.reporter_display_name}
                                            </p>
                                            {incident.reporter_lrn && (
                                                <p className="text-muted-foreground font-mono text-[11px]">
                                                    LRN: {incident.reporter_lrn}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 rounded-md border p-3">
                                        <Calendar className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                        <div>
                                            <p className="text-muted-foreground text-[11px]">
                                                Occurred At
                                            </p>
                                            <p className="text-xs font-medium">
                                                {formatDateTime(incident.occurred_at)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 rounded-md border p-3">
                                        <MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-muted-foreground text-[11px]">
                                                Location
                                            </p>
                                            <p className="text-xs font-medium break-words">
                                                {incident.location}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium">Narrative Description</p>
                                    <p className="bg-muted/30 rounded-md border p-3 text-xs leading-relaxed whitespace-pre-wrap">
                                        {incident.description}
                                    </p>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-xs font-medium">Supporting Evidence</p>
                                    <EvidenceViewer evidences={incident.evidences} />
                                </div>
                            </SectionCardContent>
                        </SectionCard>

                        <SectionCard>
                            <SectionCardHeader
                                title="Status Timeline"
                                description="Audit trail of every status change on this report"
                            />
                            <SectionCardContent>
                                <ol className="space-y-3">
                                    {incident.status_logs.map((log) => (
                                        <li
                                            key={log.id}
                                            className="flex flex-col gap-1 border-l-2 pl-3 text-xs"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="font-medium">
                                                    {log.from_status_label
                                                        ? `${log.from_status_label} → ${log.to_status_label}`
                                                        : log.to_status_label}
                                                </span>
                                                <span className="text-muted-foreground text-[11px]">
                                                    {formatDateTime(log.created_at)}
                                                </span>
                                            </div>
                                            <p className="text-muted-foreground text-[11px]">
                                                By: {log.actor_name}
                                            </p>
                                            {log.remarks && (
                                                <p className="text-foreground/90">{log.remarks}</p>
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            </SectionCardContent>
                        </SectionCard>
                    </div>

                    <div className="space-y-4 lg:col-span-5">
                        <SectionCard>
                            <SectionCardHeader
                                title="Update Report Status"
                                description="Students can see status updates and remarks on their report."
                            />
                            <SectionCardContent>
                                {incident.allowed_transitions.length === 0 ? (
                                    <p className="text-muted-foreground text-xs">
                                        No further status transitions are available.
                                    </p>
                                ) : (
                                    <form onSubmit={handleStatusSubmit} className="space-y-3">
                                        <FormField
                                            label="New Status"
                                            htmlFor="next-status"
                                            error={statusForm.errors.status}
                                        >
                                            <Select
                                                value={statusForm.data.status}
                                                onValueChange={(value) =>
                                                    statusForm.setData(
                                                        'status',
                                                        value as IncidentStatusValue,
                                                    )
                                                }
                                            >
                                                <SelectTrigger id="next-status">
                                                    <SelectValue placeholder="Select next status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {incident.allowed_transitions.map((opt) => (
                                                        <SelectItem
                                                            key={opt.value}
                                                            value={opt.value}
                                                        >
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormField>

                                        <FormField
                                            label="Status Remarks (Optional)"
                                            htmlFor="status-remarks"
                                            error={statusForm.errors.remarks}
                                        >
                                            <Textarea
                                                id="status-remarks"
                                                rows={3}
                                                maxLength={1000}
                                                value={statusForm.data.remarks}
                                                onChange={(e) =>
                                                    statusForm.setData('remarks', e.target.value)
                                                }
                                                placeholder="Explain the action taken or next step..."
                                            />
                                        </FormField>

                                        <Button
                                            type="submit"
                                            size="sm"
                                            className="w-full"
                                            disabled={
                                                statusForm.processing || !statusForm.data.status
                                            }
                                        >
                                            {statusForm.processing && <Spinner />}
                                            Update Status
                                        </Button>
                                    </form>
                                )}
                            </SectionCardContent>
                        </SectionCard>

                        <SectionCard>
                            <SectionCardHeader
                                title="Care Center Internal Notes"
                                description="Confidential staff notes — never visible to students."
                            />
                            <SectionCardContent className="space-y-4">
                                <form onSubmit={handleNoteSubmit} className="space-y-2.5">
                                    <FormField
                                        label="Add Internal Note"
                                        htmlFor="note-body"
                                        error={noteForm.errors.body}
                                    >
                                        <Textarea
                                            id="note-body"
                                            rows={3}
                                            maxLength={2000}
                                            value={noteForm.data.body}
                                            onChange={(e) =>
                                                noteForm.setData('body', e.target.value)
                                            }
                                            placeholder="Record counseling follow-ups, parent contacts, or investigation observations..."
                                            required
                                        />
                                    </FormField>
                                    <Button
                                        type="submit"
                                        variant="secondary"
                                        size="sm"
                                        className="w-full"
                                        disabled={noteForm.processing}
                                    >
                                        {noteForm.processing && <Spinner />}
                                        Save Internal Note
                                    </Button>
                                </form>

                                {incident.notes.length === 0 ? (
                                    <p className="text-muted-foreground text-xs">
                                        No internal Care Center notes recorded yet.
                                    </p>
                                ) : (
                                    <ul className="space-y-2.5">
                                        {incident.notes.map((note) => (
                                            <li
                                                key={note.id}
                                                className="bg-muted/30 space-y-1 rounded-md border p-2.5 text-xs"
                                            >
                                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                                    <span className="font-medium">
                                                        {note.author_name}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {formatDateTime(note.created_at)}
                                                    </span>
                                                </div>
                                                <p className="leading-relaxed whitespace-pre-wrap">
                                                    {note.body}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </SectionCardContent>
                        </SectionCard>
                    </div>
                </div>
            </div>
        </>
    );
}

AdminIncidentShow.layout = {
    breadcrumbs: [
        { title: 'Care Center Dashboard', href: admin.dashboard() },
        { title: 'Incident Reports', href: admin.incidents.index() },
        { title: 'Case Details', href: '#' },
    ],
};
