import { Head, router } from '@inertiajs/react';
import { Download, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PaginationControls } from '@/components/blocks/pagination-controls';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { IncidentsDataTable } from '@/components/tables/incidents-data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import admin from '@/routes/admin';
import type {
    IncidentCategoryOption,
    IncidentListItem,
    IncidentStatusOption,
    PaginatedResponse,
} from '@/types';

type Filters = {
    search: string;
    category: string;
    status: string;
    anonymity: string;
    date_from: string;
    date_to: string;
};

type Props = {
    incidents: PaginatedResponse<IncidentListItem>;
    filters: Filters;
    categories: IncidentCategoryOption[];
    statuses: IncidentStatusOption[];
};

export default function AdminIncidentsIndex({
    incidents: paginator,
    filters,
    categories,
    statuses,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [category, setCategory] = useState(filters.category);
    const [status, setStatus] = useState(filters.status);
    const [anonymity, setAnonymity] = useState(filters.anonymity);
    const [dateFrom, setDateFrom] = useState(filters.date_from);
    const [dateTo, setDateTo] = useState(filters.date_to);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const activeFilterCount = [category, status, anonymity, dateFrom, dateTo].filter(
        (v) => v !== '' && v !== 'all',
    ).length;

    const buildQuery = (overrides: Partial<Filters> = {}) => {
        const merged = {
            search,
            category,
            status,
            anonymity,
            date_from: dateFrom,
            date_to: dateTo,
            ...overrides,
        };

        return Object.fromEntries(
            Object.entries(merged).filter(([, v]) => v !== '' && v !== 'all'),
        );
    };

    const applyFilters = (overrides: Partial<Filters> = {}) => {
        router.get(admin.incidents.index.url(), buildQuery(overrides), {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleReset = () => {
        setSearch('');
        setCategory('');
        setStatus('');
        setAnonymity('');
        setDateFrom('');
        setDateTo('');
        router.get(admin.incidents.index.url(), {}, { preserveState: true, replace: true });
    };

    const exportHref = admin.incidents.export.url({ query: buildQuery() });

    return (
        <>
            <Head title="Incident Reports — Care Center" />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-3 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                        <h1 className="text-lg font-semibold tracking-tight">Incident Reports</h1>
                        <p className="text-muted-foreground text-xs">
                            Search, filter, triage, print, and export submitted school safety
                            reports.
                        </p>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="gap-1.5 self-start sm:self-auto"
                    >
                        <a href={exportHref}>
                            <Download className="size-3.5" />
                            Export CSV
                        </a>
                    </Button>
                </div>

                <SectionCard>
                    <SectionCardHeader
                        title="Search & Filters"
                        description="Anonymous reports never match student name or LRN search terms."
                        action={
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 gap-1 px-2 text-xs"
                                onClick={handleReset}
                            >
                                <RotateCcw className="size-3" />
                                Reset
                            </Button>
                        }
                    />
                    <SectionCardContent>
                        <form onSubmit={handleSearchSubmit} className="space-y-3">
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative flex-1">
                                    <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search reference, location, description, or named student..."
                                        className="pl-8"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="flex-1 gap-1.5 md:hidden"
                                        onClick={() => setShowMobileFilters((prev) => !prev)}
                                    >
                                        <SlidersHorizontal className="size-3.5" />
                                        Filters
                                        {activeFilterCount > 0 && (
                                            <Badge
                                                variant="secondary"
                                                className="px-1.5 text-[10px]"
                                            >
                                                {activeFilterCount}
                                            </Badge>
                                        )}
                                    </Button>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        className="flex-1 sm:w-28 sm:flex-none"
                                    >
                                        Search
                                    </Button>
                                </div>
                            </div>

                            <div
                                className={`${showMobileFilters ? 'grid' : 'hidden'} grid-cols-1 gap-3 sm:grid-cols-2 md:grid lg:grid-cols-5`}
                            >
                                <div className="space-y-1">
                                    <Label className="text-xs">Status</Label>
                                    <Select
                                        value={status || 'all'}
                                        onValueChange={(value) => {
                                            const next = value === 'all' ? '' : value;
                                            setStatus(next);
                                            applyFilters({ status: next });
                                        }}
                                    >
                                        <SelectTrigger className="text-xs">
                                            <SelectValue placeholder="All statuses" />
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
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Category</Label>
                                    <Select
                                        value={category || 'all'}
                                        onValueChange={(value) => {
                                            const next = value === 'all' ? '' : value;
                                            setCategory(next);
                                            applyFilters({ category: next });
                                        }}
                                    >
                                        <SelectTrigger className="text-xs">
                                            <SelectValue placeholder="All categories" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Categories</SelectItem>
                                            {categories.map((cat) => (
                                                <SelectItem key={cat.value} value={cat.value}>
                                                    {cat.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Identity</Label>
                                    <Select
                                        value={anonymity || 'all'}
                                        onValueChange={(value) => {
                                            const next = value === 'all' ? '' : value;
                                            setAnonymity(next);
                                            applyFilters({ anonymity: next });
                                        }}
                                    >
                                        <SelectTrigger className="text-xs">
                                            <SelectValue placeholder="All reports" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Reports</SelectItem>
                                            <SelectItem value="anonymous">
                                                Anonymous Only
                                            </SelectItem>
                                            <SelectItem value="named">Named Only</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="date-from" className="text-xs">
                                        Occurred From
                                    </Label>
                                    <Input
                                        id="date-from"
                                        type="date"
                                        value={dateFrom}
                                        onChange={(e) => {
                                            setDateFrom(e.target.value);
                                            applyFilters({ date_from: e.target.value });
                                        }}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="date-to" className="text-xs">
                                        Occurred To
                                    </Label>
                                    <Input
                                        id="date-to"
                                        type="date"
                                        value={dateTo}
                                        onChange={(e) => {
                                            setDateTo(e.target.value);
                                            applyFilters({ date_to: e.target.value });
                                        }}
                                    />
                                </div>
                            </div>
                        </form>
                    </SectionCardContent>
                </SectionCard>

                <SectionCard>
                    <SectionCardHeader
                        title="Submitted Reports"
                        description={`${paginator.total} matching report(s)`}
                    />
                    <SectionCardContent className="space-y-3">
                        <IncidentsDataTable
                            incidents={paginator.data}
                            showReporter
                            getDetailHref={(item) =>
                                admin.incidents.show.url({ incident: item.reference_code })
                            }
                            emptyMessage="No incident reports match the current search and filters."
                        />
                        <PaginationControls paginator={paginator} />
                    </SectionCardContent>
                </SectionCard>
            </div>
        </>
    );
}

AdminIncidentsIndex.layout = {
    breadcrumbs: [
        { title: 'Care Center Dashboard', href: admin.dashboard() },
        { title: 'Incident Reports', href: admin.incidents.index() },
    ],
};
