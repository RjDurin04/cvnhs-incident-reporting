import { Head, router } from '@inertiajs/react';
import { Download, FileSpreadsheet, RotateCcw, Search, UserPlus } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { PaginationControls } from '@/components/blocks/pagination-controls';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { BulkImportStudentsDialog } from '@/components/modals/bulk-import-students-dialog';
import { CreateStudentDialog } from '@/components/modals/create-student-dialog';
import { StudentsDataTable } from '@/components/tables/students-data-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import admin from '@/routes/admin';
import type { CsvImportPreview, PaginatedResponse, StudentItem } from '@/types';

type Props = {
    students: PaginatedResponse<StudentItem>;
    filters: {
        search: string;
        status: string;
    };
    importPreview: CsvImportPreview | null;
    canDeleteRecords: boolean;
};

export default function AdminStudentsIndex({
    students: paginator,
    filters,
    importPreview,
    canDeleteRecords,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const [createOpen, setCreateOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);

    const applyFilters = (nextSearch = search, nextStatus = status) => {
        const query = Object.fromEntries(
            Object.entries({ search: nextSearch, status: nextStatus }).filter(
                ([, value]) => value !== '' && value !== 'all',
            ),
        );

        router.get(admin.students.index.url(), query, {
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
        setStatus('');
        router.get(admin.students.index.url(), {}, { preserveState: true, replace: true });
    };

    return (
        <>
            <Head title="Student Accounts — Care Center" />
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-sm font-bold tracking-tight sm:text-base">
                            Student Accounts
                        </h1>
                        <p className="text-muted-foreground text-[11px]">
                            Create individual or bulk CSV student accounts using LRN and{' '}
                            <span className="font-mono">lastname_yyyymmdd</span> default passwords.
                        </p>
                    </div>

                    <div className="grid w-full shrink-0 grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:flex-nowrap sm:items-center">
                        <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="h-7 gap-1.5 px-2.5 text-xs"
                        >
                            <a href={admin.students.template.url()}>
                                <Download className="size-3.5" />
                                CSV Template
                            </a>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1.5 px-2.5 text-xs"
                            onClick={() => setImportOpen(true)}
                        >
                            <FileSpreadsheet className="size-3.5" />
                            Bulk Import
                        </Button>
                        <Button
                            size="sm"
                            className="col-span-2 h-7 gap-1.5 px-2.5 text-xs sm:col-span-1"
                            onClick={() => setCreateOpen(true)}
                        >
                            <UserPlus className="size-3.5" />
                            Add Student
                        </Button>
                    </div>
                </div>

                <SectionCard>
                    <SectionCardHeader
                        title="Enrolled Student Accounts"
                        description={`${paginator.total} student account(s)`}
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
                    <SectionCardContent className="space-y-2.5 p-2.5 sm:p-3">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-col gap-2 sm:flex-row"
                        >
                            <div className="relative flex-1">
                                <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by LRN, first name, middle name, or last name..."
                                    className="h-8 pl-8 text-xs sm:text-[13px]"
                                />
                            </div>

                            <Select
                                value={status || 'all'}
                                onValueChange={(value) => {
                                    const next = value === 'all' ? '' : value;
                                    setStatus(next);
                                    applyFilters(search, next);
                                }}
                            >
                                <SelectTrigger size="sm" className="w-full text-xs sm:w-40">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button type="submit" size="sm" className="sm:w-24">
                                Search
                            </Button>
                        </form>

                        <StudentsDataTable students={paginator.data} canDelete={canDeleteRecords} />
                        <PaginationControls paginator={paginator} />
                    </SectionCardContent>
                </SectionCard>
            </div>

            <CreateStudentDialog open={createOpen} onOpenChange={setCreateOpen} />
            <BulkImportStudentsDialog
                open={importOpen}
                onOpenChange={setImportOpen}
                importPreview={importPreview}
            />
        </>
    );
}

AdminStudentsIndex.layout = {
    breadcrumbs: [
        { title: 'Care Center Dashboard', href: admin.dashboard() },
        { title: 'Student Accounts', href: admin.students.index() },
    ],
};
