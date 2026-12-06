import { Form } from '@inertiajs/react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import { SectionCard, SectionCardContent } from '@/components/common/section-card';
import { FormField } from '@/components/forms/form-field';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <SectionCard variant="destructive">
            <SectionCardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                    <h2 className="text-destructive text-[13px] leading-tight font-semibold">
                        Delete account
                    </h2>
                    <p className="text-muted-foreground text-xs">
                        Permanently delete your account and all of its resources. This cannot be
                        undone.
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            size="sm"
                            variant="destructive"
                            className="w-full shrink-0 sm:w-auto"
                            data-test="delete-user-button"
                        >
                            Delete account
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogTitle className="text-base">
                            Are you sure you want to delete your account?
                        </DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm">
                            Once your account is deleted, all of its resources and data will also be
                            permanently deleted. Please enter your password to confirm you would
                            like to permanently delete your account.
                        </DialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="space-y-4"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <FormField
                                        label="Password"
                                        htmlFor="password"
                                        error={errors.password}
                                        labelClassName="sr-only"
                                        className="gap-1.5"
                                    >
                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            ref={passwordInput}
                                            placeholder="Password"
                                            autoComplete="current-password"
                                        />
                                    </FormField>

                                    <DialogFooter className="gap-2">
                                        <DialogClose asChild>
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => resetAndClearErrors()}
                                            >
                                                Cancel
                                            </Button>
                                        </DialogClose>

                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            disabled={processing}
                                            asChild
                                        >
                                            <button
                                                type="submit"
                                                data-test="confirm-delete-user-button"
                                            >
                                                Delete account
                                            </button>
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </SectionCardContent>
        </SectionCard>
    );
}
