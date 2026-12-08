import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Circle,
    CircleDot,
    Gavel,
    Info,
    Lock,
    Mail,
    MapPin,
    Paperclip,
    Printer,
    ShieldCheck,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EvidenceViewer } from '@/components/blocks/evidence-viewer';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentSeverityBadge } from '@/components/blocks/incident-severity-badge';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import admin from '@/routes/admin';
import type { IncidentDetail, IncidentStatusValue } from '@/types';

type Props = {
    incident: IncidentDetail;
    canDeleteRecords: boolean;
    canResendNotification: boolean;
};

const STATUS_ORDER: Record<IncidentStatusValue, number> = {
    submitted: 0,
    under_review: 1,
    investigating: 2,
    resolved: 3,
    dismissed: 3,
};

const STATUS_DESCRIPTIONS: Array<{ label: string; description: string }> = [
    { label: 'Filed', description: 'New report awaiting Care Center review.' },
    {
        label: 'Under Review',
        description: 'Acknowledged and being evaluated (also used when reopening a case).',
    },
    {
        label: 'Investigating',
        description: 'Active inquiry, interviews, or evidence verification underway.',
    },
    {
        label: 'Resolved',
        description:
            'Final decision recorded; moves automatically to History and locks further updates.',
    },
    {
        label: 'Dismissed',
        description: 'Closed without further action (e.g., duplicate or unsubstantiated).',
    },
];

export default function AdminIncidentShow({
    incident,
    canDeleteRecords,
    canResendNotification,
}: Props) {
    const [headerActionsEl, setHeaderActionsEl] = useState<HTMLElement | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [resending, setResending] = useState(false);
    const [confirmStatusOpen, setConfirmStatusOpen] = useState(false);
    const documentInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        setHeaderActionsEl(document.getElementById('app-header-actions'));
    }, []);

    const isInvestigating = incident.status === 'investigating';
    const isResolved = incident.status === 'resolved';

    const handleResendNotification = () => {
        if (resending) return;

        setResending(true);
        router.post(
            admin.incidents.resendNotification.url({ incident: incident.reference_code }),
            {},
            {
                preserveScroll: true,
                onFinish: () => setResending(false),
            },
        );
    };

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

    const defaultNextStatus: IncidentStatusValue | '' = isInvestigating
        ? 'resolved'
        : (incident.allowed_transitions[0]?.value ?? '');

    const statusForm = useForm<{
        status: IncidentStatusValue | '';
        findings: string;
        dismissal_reason: string;
        remarks: string;
        documents: File[];
    }>({
        status: defaultNextStatus,
        findings: '',
        dismissal_reason: '',
        remarks: '',
        documents: [],
    });

    const setStatusFormData = statusForm.setData;

    useEffect(() => {
        setStatusFormData({
            status: defaultNextStatus,
            findings: '',
            dismissal_reason: '',
            remarks: '',
            documents: [],
        });
    }, [defaultNextStatus, setStatusFormData]);

    const handleDocumentChange = (e: ChangeEvent<HTMLInputElement>) => {
        const picked = Array.from(e.target.files ?? []);
        if (picked.length === 0) return;

        const merged = [...statusForm.data.documents, ...picked].slice(0, 5);
        statusForm.setData('documents', merged);
        if (documentInputRef.current) {
            documentInputRef.current.value = '';
        }
    };

    const handleRemoveDocument = (index: number) => {
        statusForm.setData(
            'documents',
            statusForm.data.documents.filter((_, i) => i !== index),
        );
    };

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

    const targetStatusOption = isInvestigating
        ? { value: 'resolved' as const, label: 'Resolved' }
        : incident.allowed_transitions.find((opt) => opt.value === statusForm.data.status);

    const isDismissing = !isInvestigating && statusForm.data.status === 'dismissed';

    const canSubmitStatus = isInvestigating
        ? statusForm.data.findings.trim().length > 0
        : isDismissing
          ? statusForm.data.dismissal_reason.trim().length > 0
          : Boolean(statusForm.data.status);

    const handleStatusSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!canSubmitStatus || statusForm.processing) return;
        setConfirmStatusOpen(true);
    };

    const handleConfirmStatusUpdate = () => {
        if (statusForm.processing) return;

        statusForm.transform((data) => ({
            ...data,
            _method: 'patch',
        }));

        statusForm.post(admin.incidents.status.url({ incident: incident.reference_code }), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setConfirmStatusOpen(false);
                statusForm.setData({
                    status: '',
                    findings: '',
                    dismissal_reason: '',
                    remarks: '',
                    documents: [],
                });
            },
            onError: () => {
                setConfirmStatusOpen(false);
            },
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
                        {canResendNotification && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1 px-2.5 text-xs"
                                disabled={resending}
                                onClick={handleResendNotification}
                            >
                                {resending ? <Spinner /> : <Mail className="size-3" />}
                                Resend Email
                            </Button>
                        )}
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
                                            {incident.reporter_email && (
                                                <>
                                                    <span className="text-muted-foreground">|</span>
                                                    <span className="text-muted-foreground text-xs">
                                                        {incident.reporter_email}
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
                                    Severity Level:
                                </dt>
                                <dd className="sm:col-span-8">
                                    <IncidentSeverityBadge severity={incident.severity} />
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

                    {/* Investigation Findings */}
                    {incident.findings && (
                        <section className="px-4 py-3">
                            <h2 className="text-muted-foreground mb-1.5 text-[11px] font-semibold tracking-wider uppercase">
                                Investigation Findings
                            </h2>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px]">
                                {incident.findings}
                            </p>
                        </section>
                    )}

                    {/* Reason for Dismissal */}
                    {incident.dismissal_reason && (
                        <section className="px-4 py-3">
                            <h2 className="text-muted-foreground mb-1.5 text-[11px] font-semibold tracking-wider uppercase">
                                Reason for Dismissal
                            </h2>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px]">
                                {incident.dismissal_reason}
                            </p>
                        </section>
                    )}

                    {/* Admin-Only Investigation Documents */}
                    {incident.investigation_documents.length > 0 && (
                        <section className="px-4 py-3">
                            <div className="mb-2 flex items-center gap-2">
                                <h2 className="text-muted-foreground flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase">
                                    <Lock className="size-3.5" />
                                    Investigation Documents (Admin Only)
                                </h2>
                            </div>
                            <EvidenceViewer evidences={incident.investigation_documents} />
                        </section>
                    )}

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
                            <ol>
                                {timelineSteps.map((step, index) => {
                                    const isCompleted = index < currentStepIndex;
                                    const isCurrent = index === currentStepIndex;
                                    const isLast = index === timelineSteps.length - 1;
                                    const timestamp = getStepTimestamp(step.key);

                                    return (
                                        <li
                                            key={step.key}
                                            className={`relative flex items-start justify-between gap-2 text-xs ${isLast ? '' : 'pb-3'}`}
                                        >
                                            {!isLast && (
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute top-5 bottom-0 left-[7px] w-0.5 ${
                                                        isCompleted
                                                            ? 'bg-emerald-500/70'
                                                            : 'bg-border'
                                                    }`}
                                                />
                                            )}
                                            <div className="flex min-w-0 items-start gap-2">
                                                {isCompleted || (isCurrent && isLast) ? (
                                                    <CheckCircle2 className="bg-background relative z-10 mt-0.5 size-4 shrink-0 rounded-full text-emerald-600" />
                                                ) : isCurrent ? (
                                                    <CircleDot className="bg-background relative z-10 mt-0.5 size-4 shrink-0 rounded-full text-amber-500" />
                                                ) : (
                                                    <Circle className="bg-background text-muted-foreground/40 relative z-10 mt-0.5 size-4 shrink-0 rounded-full" />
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

                        {/* Update Status Action Form (hidden once resolved) */}
                        {!isResolved && incident.allowed_transitions.length > 0 && (
                            <div className="px-4 py-3">
                                <div className="mb-2 flex items-center gap-1.5">
                                    <h3 className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                                        {isInvestigating ? 'Resolve Incident' : 'Update Status'}
                                    </h3>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="What each incident status means"
                                                    className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
                                                >
                                                    <Info className="size-3.5" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent
                                                side="left"
                                                align="start"
                                                className="max-w-xs space-y-1.5 p-2.5 text-left text-[11px] leading-snug"
                                            >
                                                <p className="font-semibold">Status Guide</p>
                                                <ul className="space-y-1">
                                                    {STATUS_DESCRIPTIONS.map((item) => (
                                                        <li key={item.label}>
                                                            <span className="font-semibold">
                                                                {item.label}:
                                                            </span>{' '}
                                                            {item.description}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>

                                <form onSubmit={handleStatusSubmit} className="space-y-2.5">
                                    {isInvestigating ? (
                                        <>
                                            <FormField
                                                label={
                                                    <>
                                                        Investigation Findings{' '}
                                                        <span
                                                            className="text-destructive"
                                                            aria-hidden="true"
                                                        >
                                                            *
                                                        </span>
                                                    </>
                                                }
                                                htmlFor="resolution-findings"
                                                error={statusForm.errors.findings}
                                            >
                                                <Textarea
                                                    id="resolution-findings"
                                                    rows={3}
                                                    maxLength={5000}
                                                    className="bg-background min-h-[84px] text-xs"
                                                    value={statusForm.data.findings}
                                                    onChange={(e) =>
                                                        statusForm.setData(
                                                            'findings',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Document investigation findings and resolution details..."
                                                    required
                                                />
                                            </FormField>

                                            <FormField
                                                label="Investigation Documents (Optional)"
                                                htmlFor="resolution-documents"
                                                error={statusForm.errors.documents}
                                            >
                                                <div className="space-y-2">
                                                    <input
                                                        ref={documentInputRef}
                                                        id="resolution-documents"
                                                        type="file"
                                                        multiple
                                                        accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,.mov,.pdf,.docx,.txt"
                                                        onChange={handleDocumentChange}
                                                        className="sr-only"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="bg-background h-8 w-full justify-center gap-1.5 text-xs"
                                                        disabled={
                                                            statusForm.data.documents.length >= 5
                                                        }
                                                        onClick={() =>
                                                            documentInputRef.current?.click()
                                                        }
                                                    >
                                                        <Upload className="size-3.5" />
                                                        Attach Documents (
                                                        {statusForm.data.documents.length}/5)
                                                    </Button>
                                                    <p className="text-muted-foreground flex items-center gap-1 text-[11px]">
                                                        <Lock className="size-3 shrink-0" />
                                                        Admin only — not visible to the reporting
                                                        student.
                                                    </p>
                                                    {statusForm.data.documents.length > 0 && (
                                                        <ul className="space-y-1">
                                                            {statusForm.data.documents.map(
                                                                (file, idx) => (
                                                                    <li
                                                                        key={`${file.name}-${file.size}-${file.lastModified}`}
                                                                        className="bg-background flex items-center justify-between gap-2 rounded border px-2 py-1 text-[11px]"
                                                                    >
                                                                        <span className="flex min-w-0 items-center gap-1.5">
                                                                            <Paperclip className="text-muted-foreground size-3 shrink-0" />
                                                                            <span className="truncate">
                                                                                {file.name}
                                                                            </span>
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleRemoveDocument(
                                                                                    idx,
                                                                                )
                                                                            }
                                                                            aria-label={`Remove ${file.name}`}
                                                                            className="text-muted-foreground hover:text-destructive shrink-0"
                                                                        >
                                                                            <X className="size-3" />
                                                                        </button>
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>
                                                    )}
                                                </div>
                                            </FormField>
                                        </>
                                    ) : (
                                        <>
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

                                            {isDismissing && (
                                                <FormField
                                                    label={
                                                        <>
                                                            Reason for Dismissal{' '}
                                                            <span
                                                                className="text-destructive"
                                                                aria-hidden="true"
                                                            >
                                                                *
                                                            </span>
                                                        </>
                                                    }
                                                    htmlFor="dismissal-reason"
                                                    error={statusForm.errors.dismissal_reason}
                                                >
                                                    <Textarea
                                                        id="dismissal-reason"
                                                        rows={3}
                                                        maxLength={2000}
                                                        className="bg-background min-h-[76px] text-xs"
                                                        value={statusForm.data.dismissal_reason}
                                                        onChange={(e) =>
                                                            statusForm.setData(
                                                                'dismissal_reason',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Explain why this incident report is being dismissed..."
                                                        required
                                                    />
                                                </FormField>
                                            )}
                                        </>
                                    )}

                                    {!isDismissing && (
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
                                    )}

                                    <Button
                                        type="submit"
                                        size="sm"
                                        className="w-full"
                                        disabled={statusForm.processing || !canSubmitStatus}
                                    >
                                        {statusForm.processing && <Spinner />}
                                        {isInvestigating ? 'Mark as Resolved' : 'Update Status'}
                                    </Button>
                                </form>
                            </div>
                        )}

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
                open={confirmStatusOpen}
                onOpenChange={(open) =>
                    !open && !statusForm.processing && setConfirmStatusOpen(false)
                }
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-base">
                            {isInvestigating
                                ? 'Confirm Incident Resolution?'
                                : 'Confirm Status Update?'}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-xs leading-relaxed">
                            {isInvestigating ? (
                                <>
                                    This will record your investigation findings and mark report{' '}
                                    <strong className="font-mono">{incident.reference_code}</strong>{' '}
                                    as <strong>Resolved</strong>. The report will automatically move
                                    to the History page and status updates will be locked.
                                </>
                            ) : (
                                <>
                                    Update report{' '}
                                    <strong className="font-mono">{incident.reference_code}</strong>{' '}
                                    status from <strong>{incident.status_label}</strong> to{' '}
                                    <strong>
                                        {targetStatusOption?.label ?? statusForm.data.status}
                                    </strong>
                                    ?
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={statusForm.processing}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            disabled={statusForm.processing}
                            onClick={handleConfirmStatusUpdate}
                        >
                            {statusForm.processing
                                ? 'Updating...'
                                : isInvestigating
                                  ? 'Confirm & Resolve'
                                  : 'Confirm Update'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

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
