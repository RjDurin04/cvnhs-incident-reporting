import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, Clock, FilePlus2, FileText } from 'lucide-react';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { IncidentsDataTable } from '@/components/tables/incidents-data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboard } from '@/routes';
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
    const statCards = [
        { label: 'Total Submitted', value: stats.total, icon: FileText },
        { label: 'In Review / Progress', value: stats.pending, icon: Clock },
        { label: 'Resolved', value: stats.resolved, icon: CheckCircle2 },
    ];

    return (
        <>
            <Head title="Student Safety Hub" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-3 sm:p-5">
                <div className="animate-fade-up border-primary/15 bg-gradient-to-r from-primary/10 via-secondary/40 to-card flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <CvnhsLogo size="md" />
                        <div className="space-y-0.5">
                            <h1 className="text-lg font-semibold tracking-tight">
                                Student Safety Hub
                            </h1>
                            <p className="text-muted-foreground text-xs">
                                Submit a new campus safety concern or monitor the status of your
                                reports.
                            </p>
                        </div>
                    </div>
                    <Button asChild className="w-full gap-1.5 shadow-xs sm:w-auto">
                        <Link href={incidents.create()}>
                            <FilePlus2 className="size-4" />
                            Report an Incident
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {statCards.map((item, idx) => (
                        <Card
                            key={item.label}
                            className="card-interactive animate-fade-up border-primary/15 gap-1.5 rounded-lg py-3"
                            style={{ animationDelay: `${idx * 60}ms` }}
                        >
                            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                                <CardTitle className="text-xs font-medium">{item.label}</CardTitle>
                                <div className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-md">
                                    <item.icon className="size-4 shrink-0" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{item.value}</div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <SectionCard className="animate-fade-up animate-delay-150 border-primary/15">
                    <SectionCardHeader
                        title="Your Recent Incident Reports"
                        description="Reports submitted anonymously are still tracked here for your reference while your identity stays hidden from Care Center staff."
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

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Safety Hub',
            href: dashboard(),
        },
    ],
};
