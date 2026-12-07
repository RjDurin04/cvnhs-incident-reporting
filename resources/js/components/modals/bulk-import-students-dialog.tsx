import { router } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import admin from '@/routes/admin';
import type { CsvImportPreview } from '@/types';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    importPreview: CsvImportPreview | null;
};

export function BulkImportStudentsDialog({ open, onOpenChange, importPreview }: Props) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [fileError, setFileError] = useState<string | null>(null);

    const handleFileSelect = (file: File | null) => {
        setFileError(null);
        setSelectedFile(file);

        if (!file) {
            return;
        }

        setSubmitting(true);
        router.post(
            admin.students.import.preview.url(),
            { csv_file: file },
            {
                forceFormData: true,
                preserveScroll: true,
                preserveState: true,
                onError: (errors) => {
                    setFileError(errors.csv_file ?? 'Unable to parse CSV file.');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleCommit = () => {
        if (!selectedFile) {
            setFileError('Please re-select the CSV file to commit.');
            return;
        }

        setSubmitting(true);
        router.post(
            admin.students.import.commit.url(),
            { csv_file: selectedFile },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => {
                    setFileError(errors.csv_file ?? 'Import failed.');
                },
                onSuccess: () => {
                    setSelectedFile(null);
                    setFileError(null);
                    onOpenChange(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const resetDialog = () => {
        setSelectedFile(null);
        setFileError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    resetDialog();
                }
                onOpenChange(next);
            }}
        >
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <FileSpreadsheet className="size-4" />
                        Bulk Import Students via CSV
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Required columns: <span className="font-mono">LRN</span>,{' '}
                        <span className="font-mono">firstname</span>,{' '}
                        <span className="font-mono">middle name</span>,{' '}
                        <span className="font-mono">lastname</span>,{' '}
                        <span className="font-mono">suffix</span>,{' '}
                        <span className="font-mono">birthday</span> (format:{' '}
                        <span className="font-mono">yyyy-mm-dd</span>).
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed p-3">
                        <div className="space-y-0.5 text-xs">
                            <p className="font-medium">
                                {selectedFile
                                    ? `Selected: ${selectedFile.name}`
                                    : 'Choose a CSV file to validate before importing'}
                            </p>
                            <p className="text-muted-foreground text-[11px]">
                                Default password is generated as{' '}
                                <span className="font-mono">lastname_yyyymmdd</span>. Imports over
                                50 students run automatically in the background queue.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" asChild className="gap-1.5 text-xs">
                                <a href={admin.students.template.url()}>
                                    <Download className="size-3.5" />
                                    Sample CSV
                                </a>
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="gap-1.5 text-xs"
                                disabled={submitting}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {submitting ? <Spinner /> : <Upload className="size-3.5" />}
                                Select CSV
                            </Button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv,text/csv"
                                className="sr-only"
                                onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                            />
                        </div>
                    </div>

                    <InputError message={fileError ?? undefined} />

                    {importPreview && selectedFile && (
                        <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <Badge variant="outline">
                                    Total: {importPreview.summary.total}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                >
                                    Valid: {importPreview.summary.valid}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
                                >
                                    Duplicates: {importPreview.summary.duplicates}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
                                >
                                    Invalid: {importPreview.summary.invalid}
                                </Badge>
                            </div>

                            {importPreview.summary.valid === 0 && (
                                <Alert variant="destructive">
                                    <AlertCircle className="size-4" />
                                    <AlertDescription className="text-xs">
                                        No valid rows were found in this CSV. Fix the highlighted
                                        rows and re-upload.
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="max-h-64 overflow-auto rounded-lg border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="text-xs">Row</TableHead>
                                            <TableHead className="text-xs">LRN</TableHead>
                                            <TableHead className="text-xs">Full Name</TableHead>
                                            <TableHead className="text-xs">Birthday</TableHead>
                                            <TableHead className="text-xs">Validation</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {importPreview.rows.slice(0, 100).map((row) => (
                                            <TableRow key={`${row.row_number}-${row.lrn}`}>
                                                <TableCell className="text-xs">
                                                    {row.row_number}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {row.lrn || '—'}
                                                </TableCell>
                                                <TableCell className="text-xs">
                                                    {[
                                                        row.first_name,
                                                        row.middle_name,
                                                        row.last_name,
                                                        row.suffix,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' ') || '—'}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {row.birthday || '—'}
                                                </TableCell>
                                                <TableCell className="text-xs">
                                                    {row.status === 'valid' ? (
                                                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                                                            <CheckCircle2 className="size-3.5" />
                                                            Ready
                                                        </span>
                                                    ) : (
                                                        <span className="text-destructive text-[11px]">
                                                            {row.errors.join(' ')}
                                                        </span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={submitting}
                    >
                        Close
                    </Button>
                    <Button
                        type="button"
                        disabled={
                            submitting ||
                            !selectedFile ||
                            !importPreview ||
                            importPreview.summary.valid === 0
                        }
                        onClick={handleCommit}
                    >
                        {submitting && <Spinner />}
                        Import {importPreview?.summary.valid ?? 0} Valid Student(s)
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
