import { Head, Link } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileText,
    GraduationCap,
    Lock,
    MapPin,
    Paperclip,
    Search,
    ShieldAlert,
} from 'lucide-react';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { IncidentSeverityBadge } from '@/components/blocks/incident-severity-badge';
import { IncidentStatusBadge } from '@/components/blocks/incident-status-badge';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { Badge } from '@/components/ui/badge';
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
                            {recentIncidents.length === 0 ? (
                                <div className="text-muted-foreground rounded-lg border border-dashed py-10 text-center text-xs">
                                    No incident reports have been submitted yet.
                                </div>
                            ) : (
                                <ul className="divide-y overflow-hidden rounded-lg border">
                                    {recentIncidents.map((incident) => {
                                        const isVeryHigh = incident.severity === 'very_high';

                                        return (
                                            <li
                                                key={incident.id}
                                                className={
                                                    isVeryHigh
                                                        ? 'border-l-4 border-l-red-600 bg-red-50/50 dark:bg-red-950/25'
                                                        : undefined
                                                }
                                            >
                                                <Link
                                                    href={admin.incidents.show.url({
                                                        incident: incident.reference_code,
                                                    })}
                                                    className="group hover:bg-secondary/40 focus-visible:ring-ring flex items-center justify-between gap-3 px-3 py-2.5 transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                                                >
                                                    <div className="min-w-0 flex-1 space-y-1.5">
                                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                            <IncidentSeverityBadge
                                                                severity={incident.severity}
                                                            />
                                                            <IncidentCategoryBadge
                                                                category={incident.category}
                                                            />
                                                            <span className="truncate font-mono text-xs font-semibold">
                                                                {incident.reference_code}
                                                            </span>
                                                            {incident.evidences_count > 0 && (
                                                                <span
                                                                    className="text-muted-foreground inline-flex items-center gap-0.5 text-[11px]"
                                                                    title={`${incident.evidences_count} evidence file(s)`}
                                                                >
                                                                    <Paperclip className="size-3 shrink-0" />
                                                                    {incident.evidences_count}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                                            {incident.is_anonymous ? (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="h-5 gap-1 px-1.5 text-[11px] font-normal"
                                                                >
                                                                    <Lock className="size-2.5 shrink-0" />
                                                                    Anonymous
                                                                </Badge>
                                                            ) : (
                                                                <span className="text-foreground truncate font-medium">
                                                                    {incident.reporter_display_name}
                                                                    {incident.reporter_lrn && (
                                                                        <span className="text-muted-foreground ml-1 font-mono text-[11px] font-normal">
                                                                            ({incident.reporter_lrn}
                                                                            )
                                                                        </span>
                                                                    )}
                                                                </span>
                                                            )}

                                                            <span className="inline-flex min-w-0 items-center gap-1">
                                                                <MapPin className="size-3 shrink-0" />
                                                                <span className="truncate">
                                                                    {incident.location}
                                                                </span>
                                                            </span>

                                                            <span className="inline-flex shrink-0 items-center gap-1">
                                                                <Calendar className="size-3 shrink-0" />
                                                                <span>
                                                                    {formatDate(
                                                                        incident.occurred_at,
                                                                    )}
                                                                </span>
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <IncidentStatusBadge
                                                            status={incident.status}
                                                        />
                                                        <ChevronRight className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5" />
                                                    </div>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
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
