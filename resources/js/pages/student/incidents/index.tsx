import { Head, Link, router } from '@inertiajs/react';
import { FilePlus2 } from 'lucide-react';
import { PaginationControls } from '@/components/blocks/pagination-controls';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { IncidentsDataTable } from '@/components/tables/incidents-data-table';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';
import incidents from '@/routes/incidents';
import type { IncidentListItem, IncidentStatusOption, PaginatedResponse } from '@/types';

type Props = {
    incidents: PaginatedResponse<IncidentListItem>;
    filters: {
        status: string;
    };
    statuses: IncidentStatusOption[];
};

export default function StudentIncidentsIndex({ incidents: paginator, filters, statuses }: Props) {
    const handleStatusFilter = (value: string) => {
        router.get(
            incidents.index.url(),
            { status: value === 'all' ? undefined : value },
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="My Incident Reports" />
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-3 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                        <h1 className="text-lg font-semibold tracking-tight">My Reports</h1>
                        <p className="text-muted-foreground text-xs">
                            Track all safety concerns you have submitted to the CVNHS Care Center.
                        </p>
                    </div>

                    <Button asChild className="gap-1.5 self-start sm:self-auto">
                        <Link href={incidents.create()}>
                            <FilePlus2 className="size-4" />
                            New Report
                        </Link>
                    </Button>
                </div>

                <SectionCard>
                    <SectionCardHeader
                        title="Submitted Reports"
                        description={`${paginator.total} report(s) on record`}
                        action={
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={handleStatusFilter}
                            >
                                <SelectTrigger className="h-8 w-44 text-xs">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    {statuses.map((st) => (
                                        <SelectItem key={st.value} value={st.value}>
                                            {st.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        }
                    />
                    <SectionCardContent className="space-y-3">
                        <IncidentsDataTable
                            incidents={paginator.data}
                            getDetailHref={(item) =>
                                incidents.show.url({ incident: item.reference_code })
                            }
                            emptyMessage="No incident reports match the selected status."
                        />
                        <PaginationControls paginator={paginator} />
                    </SectionCardContent>
                </SectionCard>
            </div>
        </>
    );
}

StudentIncidentsIndex.layout = {
    breadcrumbs: [
        { title: 'Safety Hub', href: dashboard() },
        { title: 'My Reports', href: incidents.index() },
    ],
};
