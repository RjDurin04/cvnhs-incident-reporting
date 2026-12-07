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

    return (
        <>
            <Head title={`Print Report ${incident.reference_code}`} />
            <div className="min-h-svh bg-white p-6 text-neutral-950 sm:p-10 print:p-0">
                <div className="mx-auto max-w-3xl space-y-6">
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

                    <section className="grid grid-cols-2 gap-3 rounded-md border border-neutral-300 p-4 text-xs">
                        <div>
                            <p className="text-neutral-500">Category</p>
                            <p className="font-semibold">{incident.category_label}</p>
                        </div>
                        <div>
                            <p className="text-neutral-500">Current Status</p>
                            <p className="font-semibold">{incident.status_label}</p>
                        </div>
                        <div>
                            <p className="text-neutral-500">Reporter Identity</p>
                            <p className="font-semibold">
                                {incident.reporter_display_name}
                                {incident.reporter_lrn ? ` (LRN: ${incident.reporter_lrn})` : ''}
                            </p>
                        </div>
                        <div>
                            <p className="text-neutral-500">Submission Mode</p>
                            <p className="font-semibold">
                                {incident.is_anonymous ? 'Anonymous (Protected)' : 'Named Report'}
                            </p>
                        </div>
                        <div>
                            <p className="text-neutral-500">Incident Date & Time</p>
                            <p className="font-semibold">{formatDateTime(incident.occurred_at)}</p>
                        </div>
                        <div>
                            <p className="text-neutral-500">Location / Platform</p>
                            <p className="font-semibold">{incident.location}</p>
                        </div>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-sm font-semibold">Incident Narrative</h2>
                        <div className="rounded-md border border-neutral-300 p-4 text-xs leading-relaxed whitespace-pre-wrap">
                            {incident.description}
                        </div>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-sm font-semibold">
                            Supporting Evidence Inventory ({incident.evidences.length})
                        </h2>
                        {incident.evidences.length === 0 ? (
                            <p className="text-xs text-neutral-600">
                                No supporting media or documents attached.
                            </p>
                        ) : (
                            <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-300 text-xs">
                                {incident.evidences.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between px-3 py-2"
                                    >
                                        <span>
                                            {item.original_name} ({item.media_type_label})
                                        </span>
                                        <span className="text-neutral-600">{item.human_size}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-sm font-semibold">Status & Action History</h2>
                        <ul className="space-y-2 rounded-md border border-neutral-300 p-4 text-xs">
                            {incident.status_logs.map((log) => (
                                <li
                                    key={log.id}
                                    className="border-b border-neutral-200 pb-2 last:border-0 last:pb-0"
                                >
                                    <div className="flex justify-between font-medium">
                                        <span>
                                            {log.from_status_label
                                                ? `${log.from_status_label} -> ${log.to_status_label}`
                                                : log.to_status_label}
                                        </span>
                                        <span className="text-neutral-600">
                                            {formatDateTime(log.created_at)}
                                        </span>
                                    </div>
                                    <p className="text-neutral-600">Actor: {log.actor_name}</p>
                                    {log.remarks && <p className="mt-0.5">{log.remarks}</p>}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    );
}
