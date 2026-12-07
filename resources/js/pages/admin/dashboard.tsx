import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    FileText,
    GraduationCap,
    Lock,
    Search,
    ShieldAlert,
} from 'lucide-react';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { IncidentsDataTable } from '@/components/tables/incidents-data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import admin from '@/routes/admin';
import type { IncidentCategoryValue, IncidentListItem } from '@/types';

type Props = {
    stats: {
        total_reports: number;
        pending_review: number;
        investigating: number;
        resolved: number;
        anonymous_reports: number;
        active_students: number;
    };
    categoryBreakdown: Array<{
        category: IncidentCategoryValue;
        label: string;
        count: number;
    }>;
    recentIncidents: IncidentListItem[];
};

export default function AdminDashboard({ stats, categoryBreakdown, recentIncidents }: Props) {
    const statCards = [
        { label: 'Total Reports', value: stats.total_reports, icon: FileText },
        { label: 'Pending / Under Review', value: stats.pending_review, icon: Clock },
        { label: 'Investigating', value: stats.investigating, icon: Search },
        { label: 'Resolved', value: stats.resolved, icon: CheckCircle2 },
        { label: 'Anonymous Reports', value: stats.anonymous_reports, icon: Lock },
        { label: 'Active Students', value: stats.active_students, icon: GraduationCap },
    ];

    return (
        <>
            <Head title="Care Center Dashboard" />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-3 sm:p-5">
                <div className="animate-fade-up border-primary/15 bg-gradient-to-r from-primary/10 via-secondary/40 to-card flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <CvnhsLogo size="md" />
                        <div className="space-y-0.5">
                            <h1 className="text-lg font-semibold tracking-tight">
                                Care Center Dashboard
                            </h1>
                            <p className="text-muted-foreground text-xs">
                                Catubig Valley National High School — Incident monitoring, student
                                safety triage, and account provisioning.
                            </p>
                        </div>
                    </div>

                    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                        <Button variant="outline" size="sm" asChild className="gap-1.5">
                            <Link href={admin.students.index()}>
                                <GraduationCap className="size-3.5" />
                                Students
                            </Link>
                        </Button>
                        <Button size="sm" asChild className="gap-1.5 shadow-xs">
                            <Link href={admin.incidents.index()}>
                                <ShieldAlert className="size-3.5" />
                                All Reports
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {statCards.map((item, idx) => (
                        <Card
                            key={item.label}
                            className="card-interactive animate-fade-up border-primary/15 gap-1.5 rounded-lg py-3"
                            style={{ animationDelay: `${idx * 50}ms` }}
                        >
                            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                                <CardTitle className="text-xs font-medium">{item.label}</CardTitle>
                                <div className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-md">
                                    <item.icon className="size-4 shrink-0" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold sm:text-2xl">{item.value}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <SectionCard className="animate-fade-up animate-delay-150 border-primary/15 lg:col-span-4">
                        <SectionCardHeader
                            title="Reports by Category"
                            description="Distribution across safety concern categories"
                        />
                        <SectionCardContent>
                            <ul className="space-y-2.5">
                                {categoryBreakdown.map((item) => (
                                    <li
                                        key={item.category}
                                        className="hover:bg-secondary/40 flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-xs transition-colors"
                                    >
                                        <IncidentCategoryBadge category={item.category} />
                                        <span className="font-mono font-semibold">
                                            {item.count}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </SectionCardContent>
                    </SectionCard>

                    <SectionCard className="animate-fade-up animate-delay-225 border-primary/15 lg:col-span-8">
                        <SectionCardHeader
                            title="Recent Incident Reports"
                            description="Latest submissions requiring Care Center attention"
                            action={
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={admin.incidents.index()}>Search & Filter</Link>
                                </Button>
                            }
                        />
                        <SectionCardContent>
                            <IncidentsDataTable
                                incidents={recentIncidents}
                                showReporter
                                getDetailHref={(item) =>
                                    admin.incidents.show.url({ incident: item.reference_code })
                                }
                                emptyMessage="No incident reports have been submitted yet."
                            />
                        </SectionCardContent>
                    </SectionCard>
                </div>
            </div>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Care Center Dashboard', href: admin.dashboard() }],
};
