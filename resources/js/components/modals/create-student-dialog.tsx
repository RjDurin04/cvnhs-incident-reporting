import { useForm } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import { FormField } from '@/components/forms/form-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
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

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function CreateStudentDialog({ open, onOpenChange }: Props) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        lrn: '',
        first_name: '',
        middle_name: '',
        last_name: '',
        suffix: '',
        email: '',
        birthday: '',
    });

    const normalizedLastName = data.last_name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
    const formattedDate = data.birthday ? data.birthday.replaceAll('-', '') : 'yyyymmdd';
    const previewPassword = `${normalizedLastName || 'lastname'}_${formattedDate}`;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(admin.students.store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                clearErrors();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog
            open={open}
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
                        <UserPlus className="size-4" />
                        Create Student Account
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Provision a student account using their DepEd LRN and birthday.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <FormField
                        label="Learner Reference Number (LRN)"
                        htmlFor="create-lrn"
                        error={errors.lrn}
                    >
                        <Input
                            id="create-lrn"
                            value={data.lrn}
                            onChange={(e) => setData('lrn', e.target.value)}
                            inputMode="numeric"
                            maxLength={20}
                            placeholder="12-digit LRN (e.g. 123456789012)"
                            required
                        />
                    </FormField>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField
                            label="First Name"
                            htmlFor="create-first-name"
                            error={errors.first_name}
                        >
                            <Input
                                id="create-first-name"
                                value={data.first_name}
                                onChange={(e) => setData('first_name', e.target.value)}
                                placeholder="Juan"
                                required
                            />
                        </FormField>

                        <FormField
                            label="Middle Name (Optional)"
                            htmlFor="create-middle-name"
                            error={errors.middle_name}
                        >
                            <Input
                                id="create-middle-name"
                                value={data.middle_name}
                                onChange={(e) => setData('middle_name', e.target.value)}
                                placeholder="Santos"
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <FormField
                            label="Last Name"
                            htmlFor="create-last-name"
                            error={errors.last_name}
                            className="sm:col-span-2"
                        >
                            <Input
                                id="create-last-name"
                                value={data.last_name}
                                onChange={(e) => setData('last_name', e.target.value)}
                                placeholder="Diaz"
                                required
                            />
                        </FormField>

                        <FormField
                            label="Suffix (Optional)"
                            htmlFor="create-suffix"
                            error={errors.suffix}
                        >
                            <Input
                                id="create-suffix"
                                value={data.suffix}
                                onChange={(e) => setData('suffix', e.target.value)}
                                placeholder="Jr., III"
                            />
                        </FormField>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormField
                            label="Birthday"
                            htmlFor="create-birthday"
                            error={errors.birthday}
                        >
                            <Input
                                id="create-birthday"
                                type="date"
                                value={data.birthday}
                                onChange={(e) => setData('birthday', e.target.value)}
                                required
                            />
                        </FormField>

                        <FormField
                            label="Email Address (Optional)"
                            htmlFor="create-email"
                            error={errors.email}
                        >
                            <Input
                                id="create-email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="student@example.com"
                            />
                        </FormField>
                    </div>

                    <Alert className="bg-muted/40">
                        <AlertDescription className="text-xs leading-relaxed">
                            <div>
                                <strong>Default Username:</strong>{' '}
                                <span className="font-mono">{data.lrn || '12-digit LRN'}</span>
                            </div>
                            <div>
                                <strong>Default Password Format:</strong>{' '}
                                <span className="font-mono">{previewPassword}</span>
                            </div>
                            <p className="text-muted-foreground mt-1 text-[11px]">
                                The student will be required to set a personal password on first
                                login.
                            </p>
                        </AlertDescription>
                    </Alert>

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
                            Create Student
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
