import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Clock, FilePlus2, FileText, Lock } from 'lucide-react';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { IncidentsDataTable } from '@/components/tables/incidents-data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import incidents from '@/routes/incidents';
import type { IncidentListItem } from '@/types';

type Props = {
    stats: {
        total: number;
        pending: number;
        resolved: number;
    };
    recentIncidents: IncidentListItem[];
};

export default function Dashboard({ stats, recentIncidents }: Props) {
    const { auth } = usePage().props;
    const firstName = auth.user?.name?.split(' ')[0] ?? 'Student';

    const statCards = [
        { label: 'Total Submitted', value: stats.total, icon: FileText },
        { label: 'In Review / Progress', value: stats.pending, icon: Clock },
        { label: 'Resolved', value: stats.resolved, icon: CheckCircle2 },
    ];

    return (
        <>
            <Head title="Student Safety Hub" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-7">
                {/* Welcome Hero Card */}
                <div className="animate-fade-up relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-5 text-white shadow-sm sm:p-7">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-amber-300/15 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                                <Lock className="size-3.5" />
                                Safe & Confidential Reporting
                            </p>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Welcome back, {firstName}
                            </h1>
                            <p className="max-w-xl text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
                                Need to report bullying, harassment, theft, cyber issues, or any
                                campus safety concern? Submit a named or anonymous report anytime.
                            </p>
                        </div>

                        <Button
                            size="lg"
                            asChild
                            className="group w-full shrink-0 gap-2 bg-amber-400 font-semibold text-emerald-950 shadow-sm hover:bg-amber-300 sm:w-auto"
                        >
                            <Link href={incidents.create()}>
                                <FilePlus2 className="size-4" />
                                Report an Incident
                                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                    {statCards.map((item, idx) => (
                        <Card
                            key={item.label}
                            className="card-interactive animate-fade-up border-primary/15 gap-1.5 rounded-xl py-3 sm:py-4"
                            style={{ animationDelay: `${idx * 60}ms` }}
                        >
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-3 sm:px-5">
                                <CardTitle className="text-[11px] font-medium sm:text-xs">
                                    {item.label}
                                </CardTitle>
                                <div className="bg-primary/10 text-primary hidden size-7 items-center justify-center rounded-md sm:flex">
                                    <item.icon className="size-4 shrink-0" />
                                </div>
                            </CardHeader>
                            <CardContent className="px-3 sm:px-5">
                                <div className="text-xl font-bold sm:text-2xl">{item.value}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent Reports */}
                <SectionCard className="animate-fade-up animate-delay-150 border-primary/15 rounded-xl">
                    <SectionCardHeader
                        title="Your Recent Incident Reports"
                        description="Anonymous reports remain visible here for your tracking while your identity stays hidden from Care Center staff."
                        action={
                            <Button variant="outline" size="sm" asChild>
                                <Link href={incidents.index()}>View All</Link>
                            </Button>
                        }
                    />
                    <SectionCardContent>
                        <IncidentsDataTable
                            incidents={recentIncidents}
                            getDetailHref={(incident) =>
                                incidents.show.url({ incident: incident.reference_code })
                            }
                            emptyMessage="You have not submitted any incident reports yet."
                        />
                    </SectionCardContent>
                </SectionCard>
            </div>
        </>
    );
}
