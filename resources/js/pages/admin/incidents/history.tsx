import { Head, Link, router } from '@inertiajs/react';
import { Download, RotateCcw, Search, ShieldAlert, SlidersHorizontal } from 'lucide-react';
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
    PaginatedResponse,
} from '@/types';

type Filters = {
    search: string;
    category: string;
    severity: string;
    anonymity: string;
    date_from: string;
    date_to: string;
};

type Props = {
    incidents: PaginatedResponse<IncidentListItem>;
    filters: Filters;
    categories: IncidentCategoryOption[];
    severities: IncidentSeverityOption[];
    canDeleteRecords: boolean;
};

export default function AdminIncidentsHistory({
    incidents: paginator,
    filters,
    categories,
    severities,
    canDeleteRecords,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [category, setCategory] = useState(filters.category);
    const [severity, setSeverity] = useState(filters.severity);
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

    const activeFilterCount = [category, severity, anonymity, dateFrom, dateTo].filter(
        (v) => v !== '' && v !== 'all',
    ).length;

    const handleClearModalFilters = () => {
        setCategory('');
        setSeverity('');
        setAnonymity('');
        setDateFrom('');
        setDateTo('');
        applyFilters({
            category: '',
            severity: '',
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
        router.get(admin.incidents.history.url(), buildQuery(overrides), {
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
        setAnonymity('');
        setDateFrom('');
        setDateTo('');
        router.get(admin.incidents.history.url(), {}, { preserveState: true, replace: true });
    };

    const exportHref = admin.incidents.export.url({
        query: { ...buildQuery(), scope: 'history' },
    });

    return (
        <>
            <Head title="Incident History — Care Center" />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-sm font-bold tracking-tight sm:text-base">
                            Incident History
                        </h1>
                        <p className="text-muted-foreground text-[11px]">
                            Archive of resolved school safety incident reports.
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
                            <Link href={admin.incidents.index()}>
                                <ShieldAlert className="size-3.5" />
                                Active Reports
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

                <SectionCard>
                    <SectionCardHeader
                        title="Resolved Reports"
                        description={`${paginator.total} resolved report(s) · Anonymous reports never match student name/LRN search`}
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
                                                    Filter Resolved Reports
                                                </DialogTitle>
                                                <DialogDescription className="text-xs">
                                                    Narrow resolved reports by category, reporter
                                                    identity, or incident date range.
                                                </DialogDescription>
                                            </DialogHeader>

                                            <div className="grid gap-3 py-2">
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="history-filter-severity">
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
                                                            id="history-filter-severity"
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
                                                    <Label htmlFor="history-filter-category">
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
                                                            id="history-filter-category"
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
                                                    <Label htmlFor="history-filter-identity">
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
                                                            id="history-filter-identity"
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
                                                        <Label htmlFor="history-date-from">
                                                            Occurred From
                                                        </Label>
                                                        <Input
                                                            id="history-date-from"
                                                            type="date"
                                                            className="h-8 text-xs"
                                                            value={dateFrom}
                                                            onChange={(e) =>
                                                                setDateFrom(e.target.value)
                                                            }
                                                        />
                                                    </div>

                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="history-date-to">
                                                            Occurred To
                                                        </Label>
                                                        <Input
                                                            id="history-date-to"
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
                            emptyMessage="No resolved incident reports match the current search and filters."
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
                            This will permanently delete resolved report{' '}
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

AdminIncidentsHistory.layout = {
    breadcrumbs: [
        { title: 'Care Center Dashboard', href: admin.dashboard() },
        { title: 'History', href: admin.incidents.history() },
    ],
};
