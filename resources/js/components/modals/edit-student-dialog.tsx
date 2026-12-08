import { useForm } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { type FormEvent, useEffect } from 'react';
import { FormField } from '@/components/forms/form-field';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import admin from '@/routes/admin';
import type { StudentItem } from '@/types';

type Props = {
    student: StudentItem | null;
    onOpenChange: (open: boolean) => void;
};

export function EditStudentDialog({ student, onOpenChange }: Props) {
    const { data, setData, patch, processing, errors, clearErrors } = useForm({
        first_name: student?.first_name ?? '',
        middle_name: student?.middle_name ?? '',
        last_name: student?.last_name ?? '',
        suffix: student?.suffix ?? '',
        email: student?.email ?? '',
        birthday: student?.birthday ?? '',
    });

    useEffect(() => {
        if (!student) return;

        setData({
            first_name: student.first_name,
            middle_name: student.middle_name ?? '',
            last_name: student.last_name,
            suffix: student.suffix ?? '',
            email: student.email ?? '',
            birthday: student.birthday,
        });
        clearErrors();
    }, [student, setData, clearErrors]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!student) return;

        patch(admin.students.update.url({ student: student.id }), {
            preserveScroll: true,
            onSuccess: () => {
                clearErrors();
                onOpenChange(false);
            },
        });
    };

    const requiredMark = (
        <span className="text-destructive" aria-hidden="true">
            *
        </span>
    );

    return (
        <Dialog
            open={student !== null}
            onOpenChange={(next) => {
                if (!next) {
                    clearErrors();
                }
                onOpenChange(next);
            }}
        >
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <Pencil className="size-4" />
                        Edit Student Account
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Update student name, email address, and birthday for LRN{' '}
                        <span className="font-mono font-semibold">{student?.lrn}</span>.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField
                            label={<>First Name {requiredMark}</>}
                            htmlFor="edit-first-name"
                            error={errors.first_name}
                        >
                            <Input
                                id="edit-first-name"
                                value={data.first_name}
                                onChange={(e) => setData('first_name', e.target.value)}
                                placeholder="Juan"
                                required
                            />
                        </FormField>

                        <FormField
                            label="Middle Name (Optional)"
                            htmlFor="edit-middle-name"
                            error={errors.middle_name}
                        >
                            <Input
                                id="edit-middle-name"
                                value={data.middle_name}
                                onChange={(e) => setData('middle_name', e.target.value)}
                                placeholder="Santos"
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <FormField
                            label={<>Last Name {requiredMark}</>}
                            htmlFor="edit-last-name"
                            error={errors.last_name}
                            className="sm:col-span-2"
                        >
                            <Input
                                id="edit-last-name"
                                value={data.last_name}
                                onChange={(e) => setData('last_name', e.target.value)}
                                placeholder="Diaz"
                                required
                            />
                        </FormField>

                        <FormField
                            label="Suffix (Optional)"
                            htmlFor="edit-suffix"
                            error={errors.suffix}
                        >
                            <Input
                                id="edit-suffix"
                                value={data.suffix}
                                onChange={(e) => setData('suffix', e.target.value)}
                                placeholder="Jr., III"
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField
                            label={<>Email Address {requiredMark}</>}
                            htmlFor="edit-email"
                            error={errors.email}
                        >
                            <Input
                                id="edit-email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="student@example.com"
                                required
                            />
                        </FormField>

                        <FormField
                            label={<>Birthday {requiredMark}</>}
                            htmlFor="edit-birthday"
                            error={errors.birthday}
                        >
                            <Input
                                id="edit-birthday"
                                type="date"
                                value={data.birthday}
                                onChange={(e) => setData('birthday', e.target.value)}
                                required
                            />
                        </FormField>
                    </div>

                    <DialogFooter className="pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
