import { router } from '@inertiajs/react';
import { Calendar, KeyRound, MoreHorizontal, Pencil, Power, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EditStudentDialog } from '@/components/modals/edit-student-dialog';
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
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import admin from '@/routes/admin';
import type { StudentItem } from '@/types';

type Props = {
    students: StudentItem[];
    canDelete?: boolean;
};

export function StudentsDataTable({ students, canDelete = false }: Props) {
    const [editTarget, setEditTarget] = useState<StudentItem | null>(null);
    const [resetTarget, setResetTarget] = useState<StudentItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<StudentItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    if (students.length === 0) {
        return (
            <div className="text-muted-foreground rounded-lg border border-dashed py-10 text-center text-xs">
                No student accounts found. Add a student or import via CSV.
            </div>
        );
    }

    const handleResetPassword = () => {
        if (!resetTarget) return;

        router.post(
            admin.students.resetPassword.url({ student: resetTarget.id }),
            {},
            {
                preserveScroll: true,
                onFinish: () => setResetTarget(null),
            },
        );
    };

    const handleToggleStatus = (student: StudentItem) => {
        router.patch(
            admin.students.status.url({ student: student.id }),
            {},
            { preserveScroll: true },
        );
    };

    const handleDeleteStudent = () => {
        if (!deleteTarget || deleting) return;

        setDeleting(true);
        router.delete(admin.students.destroy.url({ student: deleteTarget.id }), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            {/* Mobile-first card list (< md) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
                {students.map((student) => (
                    <Card key={student.id} className="gap-0 py-0">
                        <CardContent className="space-y-2.5 p-3.5">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold">
                                        {student.full_name}
                                    </p>
                                    <p className="text-muted-foreground font-mono text-xs">
                                        LRN: {student.lrn}
                                    </p>
                                    {student.email && (
                                        <p className="text-muted-foreground truncate text-xs">
                                            {student.email}
                                        </p>
                                    )}
                                </div>
                                <Badge
                                    variant={student.status === 'active' ? 'default' : 'secondary'}
                                    className="shrink-0 text-[11px] capitalize"
                                >
                                    {student.status}
                                </Badge>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="text-muted-foreground inline-flex items-center gap-1 font-mono">
                                    <Calendar className="size-3.5" />
                                    {student.birthday}
                                </span>
                                {student.must_change_password ? (
                                    <Badge variant="outline" className="text-[11px]">
                                        Default Password
                                    </Badge>
                                ) : (
                                    <Badge variant="secondary" className="text-[11px]">
                                        Password Set
                                    </Badge>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-0.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="col-span-2 min-h-9 gap-1.5 text-xs"
                                    onClick={() => setEditTarget(student)}
                                >
                                    <Pencil className="size-3.5" />
                                    Edit Details
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="min-h-9 gap-1.5 text-xs"
                                    onClick={() => setResetTarget(student)}
                                >
                                    <KeyRound className="size-3.5" />
                                    Reset Password
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="min-h-9 gap-1.5 text-xs"
                                    onClick={() => handleToggleStatus(student)}
                                >
                                    <Power className="size-3.5" />
                                    {student.status === 'active' ? 'Deactivate' : 'Activate'}
                                </Button>
                                {canDelete && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive col-span-2 min-h-9 gap-1.5 text-xs"
                                        onClick={() => setDeleteTarget(student)}
                                    >
                                        <Trash2 className="size-3.5" />
                                        Delete Account
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Desktop table (>= md) */}
            <div className="hidden overflow-x-auto rounded-lg border md:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-xs">LRN (Username)</TableHead>
                            <TableHead className="text-xs">Full Name</TableHead>
                            <TableHead className="text-xs">Birthday</TableHead>
                            <TableHead className="text-xs">Account Status</TableHead>
                            <TableHead className="text-xs">Password State</TableHead>
                            <TableHead className="text-right text-xs">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {students.map((student) => (
                            <TableRow key={student.id}>
                                <TableCell className="font-mono text-xs font-medium">
                                    {student.lrn}
                                </TableCell>
                                <TableCell className="text-xs font-medium">
                                    <div>
                                        <p>{student.full_name}</p>
                                        {student.email && (
                                            <p className="text-muted-foreground text-[11px] font-normal">
                                                {student.email}
                                            </p>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-muted-foreground font-mono text-xs">
                                    {student.birthday}
                                </TableCell>
                                <TableCell>
                                    <Badge
                                        variant={
                                            student.status === 'active' ? 'default' : 'secondary'
                                        }
                                        className="text-[11px] capitalize"
                                    >
                                        {student.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {student.must_change_password ? (
                                        <Badge variant="outline" className="text-[11px]">
                                            Default (Setup Pending)
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary" className="text-[11px]">
                                            Personal Password Set
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-7 p-0"
                                                aria-label={`Actions for ${student.full_name}`}
                                            >
                                                <MoreHorizontal className="size-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => setEditTarget(student)}
                                            >
                                                <Pencil className="mr-2 size-3.5" />
                                                Edit Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => setResetTarget(student)}
                                            >
                                                <KeyRound className="mr-2 size-3.5" />
                                                Reset to Default Password
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => handleToggleStatus(student)}
                                            >
                                                <Power className="mr-2 size-3.5" />
                                                {student.status === 'active'
                                                    ? 'Deactivate Account'
                                                    : 'Activate Account'}
                                            </DropdownMenuItem>
                                            {canDelete && (
                                                <>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onClick={() => setDeleteTarget(student)}
                                                    >
                                                        <Trash2 className="mr-2 size-3.5" />
                                                        Delete Account
                                                    </DropdownMenuItem>
                                                </>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <EditStudentDialog
                student={editTarget}
                onOpenChange={(open) => !open && setEditTarget(null)}
            />

            <AlertDialog
                open={resetTarget !== null}
                onOpenChange={(open) => !open && setResetTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-base">
                            Reset Student Password?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-xs leading-relaxed">
                            This will reset <strong>{resetTarget?.full_name}</strong> (LRN:{' '}
                            <span className="font-mono">{resetTarget?.lrn}</span>) back to their
                            default password (<span className="font-mono">lastname_yyyymmdd</span>)
                            and revoke their active sessions. They will be prompted to create a new
                            password on their next login.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleResetPassword}>
                            Reset Password
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => !open && !deleting && setDeleteTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-base">
                            Delete Student Account?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-xs leading-relaxed">
                            This will permanently delete <strong>{deleteTarget?.full_name}</strong>{' '}
                            (LRN: <span className="font-mono">{deleteTarget?.lrn}</span>) and revoke
                            their active sessions. Any incident reports previously submitted by this
                            student will remain preserved in the Care Center.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={deleting}
                            onClick={handleDeleteStudent}
                        >
                            {deleting ? 'Deleting...' : 'Delete Student'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
