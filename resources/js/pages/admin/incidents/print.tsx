import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { Button } from '@/components/ui/button';
import admin from '@/routes/admin';
import type { IncidentDetail } from '@/types';

type Props = {
    incident: IncidentDetail;
    generatedAt: string;
};

export default function AdminIncidentPrint({ incident, generatedAt }: Props) {
    const formatDateTime = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const details: Array<{ label: string; value: string; highlight?: boolean }> = [
        {
            label: 'Severity Level',
            value: incident.severity_label,
            highlight: incident.severity === 'very_high',
        },
        { label: 'Category', value: incident.category_label },
        { label: 'Current Status', value: incident.status_label },
        {
            label: 'Reporter Identity',
            value: [
                incident.reporter_display_name,
                incident.reporter_lrn ? `LRN: ${incident.reporter_lrn}` : null,
                incident.reporter_email ? incident.reporter_email : null,
            ]
                .filter(Boolean)
                .join(' · '),
        },
        {
            label: 'Submission Mode',
            value: incident.is_anonymous ? 'Anonymous (Protected)' : 'Named Report',
        },
        { label: 'Incident Date & Time', value: formatDateTime(incident.occurred_at) },
        { label: 'Location / Platform', value: incident.location },
    ];

    return (
        <>
            <Head title={`Print Report ${incident.reference_code}`} />
            <style>{`
                @media print {
                    @page {
                        margin: 0;
                    }
                    html, body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}</style>
            <div className="min-h-svh bg-white p-6 text-neutral-950 sm:p-10 print:px-12 print:py-10 print:[-webkit-print-color-adjust:exact] print:[print-color-adjust:exact]">
                <div className="mx-auto max-w-3xl space-y-5">
                    <div className="flex items-center justify-between border-b pb-4 print:hidden">
                        <Button variant="outline" size="sm" asChild className="gap-1.5">
                            <Link
                                href={admin.incidents.show({ incident: incident.reference_code })}
                            >
                                <ArrowLeft className="size-3.5" />
                                Back to Case
                            </Link>
                        </Button>
                        <Button size="sm" className="gap-1.5" onClick={() => window.print()}>
                            <Printer className="size-3.5" />
                            Print / Save as PDF
                        </Button>
                    </div>

                    <header className="flex items-center gap-4 border-b-2 border-emerald-900 pb-4">
                        <CvnhsLogo size="lg" className="ring-emerald-900/20" />
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
                                Catubig Valley National High School — Care Center
                            </p>
                            <h1 className="mt-0.5 text-xl font-bold">
                                Official School Incident Report Record
                            </h1>
                            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                                <span>
                                    Reference:{' '}
                                    <strong className="font-mono text-neutral-950">
                                        {incident.reference_code}
                                    </strong>
                                </span>
                                <span>Printed: {generatedAt}</span>
                            </div>
                        </div>
                    </header>

                    <section className="space-y-1.5">
                        <h2 className="text-xs font-semibold tracking-wider text-neutral-600 uppercase">
                            Incident Details
                        </h2>
                        <dl className="divide-y divide-neutral-200 border-t border-b border-neutral-200 text-xs">
                            {details.map((row) => (
                                <div
                                    key={row.label}
                                    className="grid grid-cols-1 gap-0.5 py-2 sm:grid-cols-12 sm:gap-4"
                                >
                                    <dt className="font-medium text-neutral-500 sm:col-span-4">
                                        {row.label}
                                    </dt>
                                    <dd
                                        className={`sm:col-span-8 ${
                                            row.highlight
                                                ? 'font-bold text-red-700'
                                                : 'font-semibold text-neutral-950'
                                        }`}
                                    >
                                        {row.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section className="space-y-1.5">
                        <h2 className="text-xs font-semibold tracking-wider text-neutral-600 uppercase">
                            Incident Narrative
                        </h2>
                        <p className="text-xs leading-relaxed whitespace-pre-wrap text-neutral-900">
                            {incident.description}
                        </p>
                    </section>

                    {incident.findings && (
                        <section className="space-y-1.5">
                            <h2 className="text-xs font-semibold tracking-wider text-neutral-600 uppercase">
                                Investigation Findings
                            </h2>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap text-neutral-900">
                                {incident.findings}
                            </p>
                        </section>
                    )}

                    {incident.dismissal_reason && (
                        <section className="space-y-1.5">
                            <h2 className="text-xs font-semibold tracking-wider text-neutral-600 uppercase">
                                Reason for Dismissal
                            </h2>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap text-neutral-900">
                                {incident.dismissal_reason}
                            </p>
                        </section>
                    )}

                    <section className="space-y-1.5">
                        <h2 className="text-xs font-semibold tracking-wider text-neutral-600 uppercase">
                            Status &amp; Action History
                        </h2>
                        <ul className="divide-y divide-neutral-200 border-t border-b border-neutral-200 text-xs">
                            {incident.status_logs.map((log) => (
                                <li key={log.id} className="py-2">
                                    <div className="flex justify-between gap-2 font-medium">
                                        <span>
                                            {log.from_status_label
                                                ? `${log.from_status_label} → ${log.to_status_label}`
                                                : log.to_status_label}
                                        </span>
                                        <span className="shrink-0 text-neutral-600">
                                            {formatDateTime(log.created_at)}
                                        </span>
                                    </div>
                                    <p className="text-neutral-600">Actor: {log.actor_name}</p>
                                    {log.remarks && (
                                        <p className="mt-0.5 text-neutral-800">{log.remarks}</p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    );
}
