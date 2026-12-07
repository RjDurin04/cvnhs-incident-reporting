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
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
                <div className="animate-fade-up border-primary/15 from-primary/10 via-secondary/40 to-card flex flex-col gap-2 rounded-lg border bg-gradient-to-r px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5">
                        <CvnhsLogo size="sm" />
                        <div className="min-w-0">
                            <h1 className="text-sm font-bold tracking-tight sm:text-base">
                                Care Center Dashboard
                            </h1>
                            <p className="text-muted-foreground truncate text-[11px]">
                                Catubig Valley National High School — Incident triage &amp; student
                                accounts
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-7 gap-1.5 px-2.5 text-xs"
                        >
                            <Link href={admin.students.index()}>
                                <GraduationCap className="size-3.5" />
                                Students
                            </Link>
                        </Button>
                        <Button size="sm" asChild className="h-7 gap-1.5 px-2.5 text-xs shadow-xs">
                            <Link href={admin.incidents.index()}>
                                <ShieldAlert className="size-3.5" />
                                All Reports
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    {statCards.map((item, idx) => (
                        <Card
                            key={item.label}
                            className="card-interactive animate-fade-up border-primary/15 gap-0.5 rounded-lg py-2"
                            style={{ animationDelay: `${idx * 40}ms` }}
                        >
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-2.5">
                                <CardTitle className="text-muted-foreground truncate text-[11px] font-medium">
                                    {item.label}
                                </CardTitle>
                                <div className="bg-primary/10 text-primary flex size-5 shrink-0 items-center justify-center rounded">
                                    <item.icon className="size-3" />
                                </div>
                            </CardHeader>
                            <CardContent className="px-2.5">
                                <div className="text-base font-bold sm:text-lg">{item.value}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
                    <SectionCard className="animate-fade-up animate-delay-150 border-primary/15 lg:col-span-4">
                        <SectionCardHeader
                            title="Reports by Category"
                            description="Distribution across safety concern categories"
                        />
                        <SectionCardContent className="p-2.5 sm:p-3">
                            <ul className="space-y-1">
                                {categoryBreakdown.map((item) => (
                                    <li
                                        key={item.category}
                                        className="hover:bg-secondary/40 flex items-center justify-between gap-2 rounded px-1.5 py-0.5 text-xs transition-colors"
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
                                <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="h-7 px-2.5 text-xs"
                                >
                                    <Link href={admin.incidents.index()}>Search &amp; Filter</Link>
                                </Button>
                            }
                        />
                        <SectionCardContent className="p-2.5 sm:p-3">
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
