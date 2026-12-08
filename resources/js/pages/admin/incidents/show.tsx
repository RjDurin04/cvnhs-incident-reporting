import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Circle,
    CircleDot,
    Gavel,
    Lock,
    MapPin,
    Printer,
    ShieldCheck,
    Trash2,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { EvidenceViewer } from '@/components/blocks/evidence-viewer';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentStatusBadge } from '@/components/blocks/incident-status-badge';
import { FormField } from '@/components/forms/form-field';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
    canDeleteRecords: boolean;
};

const STATUS_ORDER: Record<IncidentStatusValue, number> = {
    submitted: 0,
    under_review: 1,
    investigating: 2,
    resolved: 3,
    dismissed: 3,
};

export default function AdminIncidentShow({ incident, canDeleteRecords }: Props) {
    const [headerActionsEl, setHeaderActionsEl] = useState<HTMLElement | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setHeaderActionsEl(document.getElementById('app-header-actions'));
    }, []);

    const handleDeleteIncident = () => {
        if (deleting) return;

        setDeleting(true);
        router.delete(admin.incidents.destroy.url({ incident: incident.reference_code }), {
            onFinish: () => {
                setDeleting(false);
                setDeleteDialogOpen(false);
            },
        });
    };

    const statusForm = useForm<{ status: IncidentStatusValue | ''; remarks: string }>({
        status: incident.allowed_transitions[0]?.value ?? '',
        remarks: '',
    });

    const formatDateTime = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const formatDateOnly = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const handleStatusSubmit = (e: FormEvent) => {
        e.preventDefault();
        statusForm.patch(admin.incidents.status.url({ incident: incident.reference_code }), {
            preserveScroll: true,
            onSuccess: () => statusForm.setData('remarks', ''),
        });
    };

    const currentStepIndex = STATUS_ORDER[incident.status] ?? 0;
    const isDismissed = incident.status === 'dismissed';

    const timelineSteps: Array<{
        key: IncidentStatusValue;
        stepNumber: number;
        title: string;
    }> = [
        { key: 'submitted', stepNumber: 1, title: 'Incident Report Filed' },
        { key: 'under_review', stepNumber: 2, title: 'Under Review' },
        { key: 'investigating', stepNumber: 3, title: 'Investigating' },
        {
            key: isDismissed ? 'dismissed' : 'resolved',
            stepNumber: 4,
            title: isDismissed ? 'Case Dismissed' : 'Decision & Resolution',
        },
    ];

    const getStepTimestamp = (stepKey: IncidentStatusValue) => {
        const log = incident.status_logs.find((entry) => entry.to_status === stepKey);
        return log ? formatDateOnly(log.created_at) : null;
    };

    return (
        <>
            <Head title={`Case ${incident.reference_code} — Care Center`} />
            {headerActionsEl &&
                createPortal(
                    <div className="flex items-center gap-1.5">
                        {canDeleteRecords && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive h-7 gap-1 px-2.5 text-xs"
                                onClick={() => setDeleteDialogOpen(true)}
                            >
                                <Trash2 className="size-3" />
                                Delete
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-7 gap-1 px-2.5 text-xs"
                        >
                            <a
                                href={admin.incidents.print.url({
                                    incident: incident.reference_code,
                                })}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Printer className="size-3" />
                                Print / PDF
                            </a>
                        </Button>
                    </div>,
                    headerActionsEl,
                )}
            <div className="bg-background flex flex-1 flex-col lg:absolute lg:inset-0 lg:flex-row lg:overflow-hidden">
                {/* Left Pane: Independently scrollable Incident Details feed */}
                <div className="min-w-0 flex-1 divide-y lg:h-full lg:overflow-y-auto lg:overscroll-contain">
                    {/* Incident Metadata List View */}
                    <section className="px-4 py-3">
                        <h2 className="text-muted-foreground mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase">
                            <ShieldCheck className="size-3.5" />
                            Incident Metadata
                        </h2>
                        <dl className="divide-border/60 divide-y text-xs sm:text-[13px]">
                            <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                <dt className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase sm:col-span-4">
                                    Reporter:
                                </dt>
                                <dd className="flex flex-wrap items-center gap-x-2 gap-y-0.5 sm:col-span-8">
                                    {incident.is_anonymous ? (
                                        <span className="inline-flex items-center gap-1.5 font-medium">
                                            <Lock className="text-muted-foreground size-3.5" />
                                            Anonymous
                                        </span>
                                    ) : (
                                        <>
                                            <span className="font-semibold">
                                                {incident.reporter_display_name}
                                            </span>
                                            {incident.reporter_lrn && (
                                                <>
                                                    <span className="text-muted-foreground">|</span>
                                                    <span className="text-muted-foreground font-mono text-xs">
                                                        {incident.reporter_lrn}
                                                    </span>
                                                </>
                                            )}
                                        </>
                                    )}
                                </dd>
                            </div>

                            <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                <dt className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase sm:col-span-4">
                                    Reference Number:
                                </dt>
                                <dd className="font-mono font-semibold sm:col-span-8">
                                    {incident.reference_code}
                                </dd>
                            </div>

                            <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                <dt className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase sm:col-span-4">
                                    Status:
                                </dt>
                                <dd className="sm:col-span-8">
                                    <IncidentStatusBadge status={incident.status} />
                                </dd>
                            </div>

                            <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                <dt className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase sm:col-span-4">
                                    Date Filed:
                                </dt>
                                <dd className="font-medium sm:col-span-8">
                                    {formatDateTime(incident.created_at)}
                                </dd>
                            </div>

                            <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                <dt className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase sm:col-span-4">
                                    When &amp; Where:
                                </dt>
                                <dd className="flex flex-wrap items-center gap-x-2 gap-y-0.5 sm:col-span-8">
                                    <span className="font-medium">
                                        {formatDateTime(incident.occurred_at)}
                                    </span>
                                    <span className="text-muted-foreground">·</span>
                                    <span className="text-muted-foreground inline-flex items-center gap-1 break-words">
                                        <MapPin className="text-primary size-3 shrink-0" />
                                        {incident.location}
                                    </span>
                                </dd>
                            </div>

                            <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-12 sm:items-center sm:gap-3">
                                <dt className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase sm:col-span-4">
                                    Incident Category:
                                </dt>
                                <dd className="sm:col-span-8">
                                    <IncidentCategoryBadge category={incident.category} />
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {/* Narrative Description */}
                    <section className="px-4 py-3">
                        <h2 className="text-muted-foreground mb-1.5 text-[11px] font-semibold tracking-wider uppercase">
                            Narrative Description
                        </h2>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px]">
                            {incident.description}
                        </p>
                    </section>

                    {/* Supporting Evidence */}
                    <section className="px-4 py-3">
                        <h2 className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wider uppercase">
                            Supporting Evidence
                        </h2>
                        <EvidenceViewer evidences={incident.evidences} />
                    </section>
                </div>

                {/* Right Pane: Independently scrollable Case Action sidebar */}
                <aside className="bg-muted/15 w-full shrink-0 border-t lg:h-full lg:w-[320px] lg:overflow-y-auto lg:overscroll-contain lg:border-t-0 lg:border-l xl:w-[350px]">
                    <div className="divide-y">
                        {/* Pane Header */}
                        <div className="flex items-center gap-2 px-4 py-2">
                            <h2 className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
                                <Gavel className="text-primary size-3.5" />
                                Case Action
                            </h2>
                        </div>

                        {/* Case Progress Timeline */}
                        <div className="px-4 py-2.5">
                            <h3 className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wider uppercase">
                                Case Status Timeline
                            </h3>
                            <ol className="space-y-2">
                                {timelineSteps.map((step, index) => {
                                    const isCompleted = index < currentStepIndex;
                                    const isCurrent = index === currentStepIndex;
                                    const timestamp = getStepTimestamp(step.key);

                                    return (
                                        <li
                                            key={step.key}
                                            className="flex items-start justify-between gap-2 text-xs"
                                        >
                                            <div className="flex min-w-0 items-start gap-2">
                                                {isCompleted ||
                                                (isCurrent &&
                                                    index === timelineSteps.length - 1) ? (
                                                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                                ) : isCurrent ? (
                                                    <CircleDot className="mt-0.5 size-4 shrink-0 text-amber-500" />
                                                ) : (
                                                    <Circle className="text-muted-foreground/40 mt-0.5 size-4 shrink-0" />
                                                )}
                                                <div className="min-w-0">
                                                    <p
                                                        className={`truncate font-medium ${
                                                            !isCompleted && !isCurrent
                                                                ? 'text-muted-foreground'
                                                                : ''
                                                        }`}
                                                    >
                                                        Step {step.stepNumber} · {step.title}
                                                    </p>
                                                    <p className="text-muted-foreground text-[11px]">
                                                        {timestamp
                                                            ? `Recorded ${timestamp}`
                                                            : isCurrent
                                                              ? 'In progress'
                                                              : 'Pending prior step'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                    isCompleted ||
                                                    (
                                                        isCurrent &&
                                                            index === timelineSteps.length - 1
                                                    )
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : isCurrent
                                                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                                          : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                {isCompleted ||
                                                (isCurrent && index === timelineSteps.length - 1)
                                                    ? 'Done'
                                                    : isCurrent
                                                      ? 'Active'
                                                      : 'Pending'}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>

                        {/* Update Status Action Form */}
                        <div className="px-4 py-3">
                            <h3 className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wider uppercase">
                                Update Status
                            </h3>
                            {incident.allowed_transitions.length === 0 ? (
                                <p className="text-muted-foreground text-xs">
                                    No further status transitions are available.
                                </p>
                            ) : (
                                <form onSubmit={handleStatusSubmit} className="space-y-2.5">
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
                                            <SelectTrigger
                                                id="next-status"
                                                size="sm"
                                                className="bg-background w-full text-xs"
                                            >
                                                <SelectValue placeholder="Select next status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {incident.allowed_transitions.map((opt) => (
                                                    <SelectItem key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormField>

                                    <FormField
                                        label="Remarks (Optional)"
                                        htmlFor="status-remarks"
                                        error={statusForm.errors.remarks}
                                    >
                                        <Textarea
                                            id="status-remarks"
                                            rows={2}
                                            maxLength={1000}
                                            className="bg-background min-h-[60px] text-xs"
                                            value={statusForm.data.remarks}
                                            onChange={(e) =>
                                                statusForm.setData('remarks', e.target.value)
                                            }
                                            placeholder="Visible to the reporting student..."
                                        />
                                    </FormField>

                                    <Button
                                        type="submit"
                                        size="sm"
                                        className="w-full"
                                        disabled={statusForm.processing || !statusForm.data.status}
                                    >
                                        {statusForm.processing && <Spinner />}
                                        Update Status
                                    </Button>
                                </form>
                            )}
                        </div>

                        {/* Status Audit Trail */}
                        <div className="px-4 py-3">
                            <h3 className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wider uppercase">
                                Audit Log ({incident.status_logs.length})
                            </h3>
                            <ol className="space-y-2">
                                {incident.status_logs.map((log) => (
                                    <li
                                        key={log.id}
                                        className="bg-background rounded-md border px-2.5 py-2 text-xs"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                            <span className="font-semibold">
                                                {log.from_status_label
                                                    ? `${log.from_status_label} → ${log.to_status_label}`
                                                    : log.to_status_label}
                                            </span>
                                            <span className="text-muted-foreground text-[10px]">
                                                {formatDateTime(log.created_at)}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground text-[11px]">
                                            By: {log.actor_name}
                                        </p>
                                        {log.remarks && (
                                            <p className="text-foreground/90 mt-1 text-[11px] leading-snug">
                                                {log.remarks}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                </aside>
            </div>
            <AlertDialog
                open={deleteDialogOpen}
                onOpenChange={(open) => !open && !deleting && setDeleteDialogOpen(false)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-base">
                            Delete Incident Report?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-xs leading-relaxed">
                            This will permanently delete report{' '}
                            <strong className="font-mono">{incident.reference_code}</strong> along
                            with all attached evidence files, status logs, and Care Center notes.
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDeleteIncident}
                        >
                            {deleting ? 'Deleting...' : 'Delete Report'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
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
