import { Head, Link, router } from '@inertiajs/react';
import { Download, History, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PaginationControls } from '@/components/blocks/pagination-controls';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { IncidentsDataTable } from '@/components/tables/incidents-data-table';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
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
    IncidentSeverityOption,
    IncidentStatusOption,
    PaginatedResponse,
} from '@/types';

type Filters = {
    search: string;
    category: string;
    severity: string;
    status: string;
    anonymity: string;
    date_from: string;
    date_to: string;
};

type Props = {
    incidents: PaginatedResponse<IncidentListItem>;
    filters: Filters;
    categories: IncidentCategoryOption[];
    severities: IncidentSeverityOption[];
    statuses: IncidentStatusOption[];
    canDeleteRecords: boolean;
};

export default function AdminIncidentsIndex({
    incidents: paginator,
    filters,
    categories,
    severities,
    statuses,
    canDeleteRecords,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [category, setCategory] = useState(filters.category);
    const [severity, setSeverity] = useState(filters.severity);
    const [status, setStatus] = useState(filters.status);
    const [anonymity, setAnonymity] = useState(filters.anonymity);
    const [dateFrom, setDateFrom] = useState(filters.date_from);
    const [dateTo, setDateTo] = useState(filters.date_to);
    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<IncidentListItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const handleDeleteIncident = () => {
        if (!deleteTarget || deleting) return;

        setDeleting(true);
        router.delete(admin.incidents.destroy.url({ incident: deleteTarget.reference_code }), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const activeFilterCount = [category, severity, status, anonymity, dateFrom, dateTo].filter(
        (v) => v !== '' && v !== 'all',
    ).length;

    const handleClearModalFilters = () => {
        setCategory('');
        setSeverity('');
        setStatus('');
        setAnonymity('');
        setDateFrom('');
        setDateTo('');
        applyFilters({
            category: '',
            severity: '',
            status: '',
            anonymity: '',
            date_from: '',
            date_to: '',
        });
        setFilterDialogOpen(false);
    };

    const handleApplyModalFilters = () => {
        applyFilters();
        setFilterDialogOpen(false);
    };

    const buildQuery = (overrides: Partial<Filters> = {}) => {
        const merged = {
            search,
            category,
            severity,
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
        setSeverity('');
        setStatus('');
        setAnonymity('');
        setDateFrom('');
        setDateTo('');
        router.get(admin.incidents.index.url(), {}, { preserveState: true, replace: true });
    };

    const exportHref = admin.incidents.export.url({
        query: { ...buildQuery(), scope: 'active' },
    });

    return (
        <>
            <Head title="Incident Reports — Care Center" />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-sm font-bold tracking-tight sm:text-base">
                            Incident Reports
                        </h1>
                        <p className="text-muted-foreground text-[11px]">
                            Search, filter, triage, print, and export active school safety reports.
                            Resolved cases are archived in History.
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                        {(search || activeFilterCount > 0) && (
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
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-7 gap-1.5 px-2.5 text-xs"
                        >
                            <Link href={admin.incidents.history()}>
                                <History className="size-3.5" />
                                History
                            </Link>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-7 gap-1.5 px-2.5 text-xs"
                        >
                            <a href={exportHref}>
                                <Download className="size-3.5" />
                                Export CSV
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Single unified card: compact toolbar + data table fits above the fold */}
                <SectionCard>
                    <SectionCardHeader
                        title="Active Reports"
                        description={`${paginator.total} matching report(s) · Anonymous reports never match student name/LRN search`}
                    />
                    <SectionCardContent className="space-y-2.5 p-2.5 sm:p-3">
                        <form onSubmit={handleSearchSubmit}>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative flex-1">
                                    <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search reference, location, description, or named student..."
                                        className="h-8 pl-8 text-xs sm:text-[13px]"
                                    />
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <Dialog
                                        open={filterDialogOpen}
                                        onOpenChange={setFilterDialogOpen}
                                    >
                                        <DialogTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="flex-1 gap-1.5 sm:flex-none"
                                            >
                                                <SlidersHorizontal className="size-3.5" />
                                                Filter
                                                {activeFilterCount > 0 && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="px-1.5 text-[10px]"
                                                    >
                                                        {activeFilterCount}
                                                    </Badge>
                                                )}
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-md">
                                            <DialogHeader>
                                                <DialogTitle className="text-base">
                                                    Filter Incident Reports
                                                </DialogTitle>
                                                <DialogDescription className="text-xs">
                                                    Narrow reports by status, category, reporter
                                                    identity, or incident date range.
                                                </DialogDescription>
                                            </DialogHeader>

                                            <div className="grid gap-3 py-2">
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="filter-status">Status</Label>
                                                    <Select
                                                        value={status || 'all'}
                                                        onValueChange={(value) =>
                                                            setStatus(value === 'all' ? '' : value)
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="filter-status"
                                                            size="sm"
                                                            className="w-full text-xs"
                                                        >
                                                            <SelectValue placeholder="All Statuses" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">
                                                                All Statuses
                                                            </SelectItem>
                                                            {statuses.map((st) => (
                                                                <SelectItem
                                                                    key={st.value}
                                                                    value={st.value}
                                                                >
                                                                    {st.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="filter-severity">
                                                        Severity Level
                                                    </Label>
                                                    <Select
                                                        value={severity || 'all'}
                                                        onValueChange={(value) =>
                                                            setSeverity(
                                                                value === 'all' ? '' : value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="filter-severity"
                                                            size="sm"
                                                            className="w-full text-xs"
                                                        >
                                                            <SelectValue placeholder="All Levels" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">
                                                                All Levels
                                                            </SelectItem>
                                                            {severities.map((sev) => (
                                                                <SelectItem
                                                                    key={sev.value}
                                                                    value={sev.value}
                                                                >
                                                                    {sev.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="filter-category">
                                                        Category
                                                    </Label>
                                                    <Select
                                                        value={category || 'all'}
                                                        onValueChange={(value) =>
                                                            setCategory(
                                                                value === 'all' ? '' : value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="filter-category"
                                                            size="sm"
                                                            className="w-full text-xs"
                                                        >
                                                            <SelectValue placeholder="All Categories" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">
                                                                All Categories
                                                            </SelectItem>
                                                            {categories.map((cat) => (
                                                                <SelectItem
                                                                    key={cat.value}
                                                                    value={cat.value}
                                                                >
                                                                    {cat.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="filter-identity">
                                                        Identity
                                                    </Label>
                                                    <Select
                                                        value={anonymity || 'all'}
                                                        onValueChange={(value) =>
                                                            setAnonymity(
                                                                value === 'all' ? '' : value,
                                                            )
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id="filter-identity"
                                                            size="sm"
                                                            className="w-full text-xs"
                                                        >
                                                            <SelectValue placeholder="All Identities" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="all">
                                                                All Identities
                                                            </SelectItem>
                                                            <SelectItem value="anonymous">
                                                                Anonymous Only
                                                            </SelectItem>
                                                            <SelectItem value="named">
                                                                Named Only
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="date-from">
                                                            Occurred From
                                                        </Label>
                                                        <Input
                                                            id="date-from"
                                                            type="date"
                                                            className="h-8 text-xs"
                                                            value={dateFrom}
                                                            onChange={(e) =>
                                                                setDateFrom(e.target.value)
                                                            }
                                                        />
                                                    </div>

                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="date-to">Occurred To</Label>
                                                        <Input
                                                            id="date-to"
                                                            type="date"
                                                            className="h-8 text-xs"
                                                            value={dateTo}
                                                            onChange={(e) =>
                                                                setDateTo(e.target.value)
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <DialogFooter className="gap-2 sm:justify-between">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleClearModalFilters}
                                                    disabled={activeFilterCount === 0}
                                                >
                                                    Clear Filters
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={handleApplyModalFilters}
                                                >
                                                    Apply Filters
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>

                                    <Button
                                        type="submit"
                                        size="sm"
                                        className="flex-1 sm:w-24 sm:flex-none"
                                    >
                                        Search
                                    </Button>
                                </div>
                            </div>
                        </form>

                        <IncidentsDataTable
                            incidents={paginator.data}
                            showReporter
                            getDetailHref={(item) =>
                                admin.incidents.show.url({ incident: item.reference_code })
                            }
                            onDelete={
                                canDeleteRecords ? (item) => setDeleteTarget(item) : undefined
                            }
                            emptyMessage="No incident reports match the current search and filters."
                        />
                        <PaginationControls paginator={paginator} />
                    </SectionCardContent>
                </SectionCard>
            </div>

            <AlertDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && !deleting && setDeleteTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-base">
                            Delete Incident Report?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-xs leading-relaxed">
                            This will permanently delete report{' '}
                            <strong className="font-mono">{deleteTarget?.reference_code}</strong>{' '}
                            along with all attached evidence files, status logs, and Care Center
                            notes. This action cannot be undone.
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

AdminIncidentsIndex.layout = {
    breadcrumbs: [
        { title: 'Care Center Dashboard', href: admin.dashboard() },
        { title: 'Incident Reports', href: admin.incidents.index() },
    ],
};
