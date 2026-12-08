import { Form, Head, router } from '@inertiajs/react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import {
    SectionCard,
    SectionCardContent,
    SectionCardFooter,
    SectionCardHeader,
} from '@/components/common/section-card';
import { FormField } from '@/components/forms/form-field';
import type { Props as ManagePasskeysProps } from '@/components/manage-passkeys';
import ManagePasskeys from '@/components/manage-passkeys';
import type { Props as ManageTwoFactorProps } from '@/components/manage-two-factor';
import ManageTwoFactor from '@/components/manage-two-factor';
import PasswordInput from '@/components/password-input';
import PasswordRequirements, {
    arePasswordRequirementsMet,
} from '@/components/password-requirements';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { edit } from '@/routes/security';

type Props = {
    passwordRules: string;
    canManageDeletionProtection: boolean;
    deletionProtectionEnabled: boolean;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [updatingDeletionProtection, setUpdatingDeletionProtection] = useState(false);
    const isPasswordValid = arePasswordRequirementsMet(
        password,
        props.passwordRules,
        passwordConfirmation,
    );

    const handleDeletionProtectionToggle = (nextEnabled: boolean) => {
        if (updatingDeletionProtection) return;

        setUpdatingDeletionProtection(true);
        router.patch(
            SecurityController.updateDeletionProtection.url(),
            { enabled: nextEnabled },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingDeletionProtection(false),
            },
        );
    };

    return (
        <>
            <Head title="Security settings" />

            <h1 className="sr-only">Security settings</h1>

            <SectionCard>
                <SectionCardHeader
                    title="Update password"
                    description="Ensure your account is using a long, random password to stay secure"
                />

                <Form
                    {...SecurityController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    resetOnError={['password', 'password_confirmation', 'current_password']}
                    resetOnSuccess
                    onSuccess={() => {
                        setCurrentPassword('');
                        setPassword('');
                        setPasswordConfirmation('');
                    }}
                    onError={(errors) => {
                        setCurrentPassword('');
                        setPassword('');
                        setPasswordConfirmation('');

                        if (errors.password) {
                            passwordInput.current?.focus();
                        }

                        if (errors.current_password) {
                            currentPasswordInput.current?.focus();
                        }
                    }}
                >
                    {({ errors, processing }) => (
                        <>
                            <SectionCardContent className="space-y-3">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    <FormField
                                        label="Current password"
                                        htmlFor="current_password"
                                        error={errors.current_password}
                                        className="sm:col-span-2 lg:col-span-1"
                                    >
                                        <PasswordInput
                                            id="current_password"
                                            ref={currentPasswordInput}
                                            name="current_password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            autoComplete="current-password"
                                            placeholder="Current password"
                                        />
                                    </FormField>

                                    <FormField label="New password" htmlFor="password">
                                        <PasswordInput
                                            id="password"
                                            ref={passwordInput}
                                            name="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            autoComplete="new-password"
                                            placeholder="New password"
                                            passwordrules={props.passwordRules}
                                            aria-invalid={
                                                (password.length > 0 && !isPasswordValid) ||
                                                Boolean(errors.password) ||
                                                undefined
                                            }
                                        />
                                    </FormField>

                                    <FormField
                                        label="Confirm password"
                                        htmlFor="password_confirmation"
                                    >
                                        <PasswordInput
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            value={passwordConfirmation}
                                            onChange={(e) =>
                                                setPasswordConfirmation(e.target.value)
                                            }
                                            autoComplete="new-password"
                                            placeholder="Confirm password"
                                            passwordrules={props.passwordRules}
                                            aria-invalid={
                                                (passwordConfirmation.length > 0 &&
                                                    password !== passwordConfirmation) ||
                                                Boolean(errors.password_confirmation) ||
                                                undefined
                                            }
                                        />
                                    </FormField>
                                </div>

                                <PasswordRequirements
                                    password={password}
                                    passwordConfirmation={passwordConfirmation}
                                    passwordRules={props.passwordRules}
                                    showErrors={Boolean(
                                        errors.password || errors.password_confirmation,
                                    )}
                                    className="bg-muted/25 rounded-md border px-3 py-2"
                                />
                            </SectionCardContent>

                            <SectionCardFooter>
                                <Button
                                    size="sm"
                                    disabled={
                                        processing ||
                                        currentPassword.length === 0 ||
                                        !isPasswordValid
                                    }
                                    className="w-full sm:w-auto"
                                    data-test="update-password-button"
                                >
                                    Save
                                </Button>
                            </SectionCardFooter>
                        </>
                    )}
                </Form>
            </SectionCard>

            <ManageTwoFactor
                canManageTwoFactor={props.canManageTwoFactor}
                requiresConfirmation={props.requiresConfirmation}
                twoFactorEnabled={props.twoFactorEnabled}
            />

            <ManagePasskeys canManagePasskeys={props.canManagePasskeys} passkeys={props.passkeys} />

            {props.canManageDeletionProtection && (
                <SectionCard>
                    <SectionCardHeader
                        title="Record deletion protection"
                        description="Control whether Care Center admins are allowed to permanently delete student accounts and incident reports."
                    />
                    <SectionCardContent className="space-y-3">
                        <div className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Label
                                        htmlFor="deletion-protection-switch"
                                        className="cursor-pointer text-xs font-semibold sm:text-sm"
                                    >
                                        Deletion protection
                                    </Label>
                                    {props.deletionProtectionEnabled ? (
                                        <Badge
                                            variant="secondary"
                                            className="gap-1 text-[11px] font-medium"
                                        >
                                            <ShieldCheck className="size-3 text-emerald-600" />
                                            Protected (ON)
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="destructive"
                                            className="gap-1 text-[11px] font-medium"
                                        >
                                            <ShieldAlert className="size-3" />
                                            Deletion Allowed (OFF)
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-muted-foreground text-xs leading-relaxed">
                                    {props.deletionProtectionEnabled
                                        ? 'Student accounts and incident reports are protected from permanent deletion. Turn this off only when you need to remove records.'
                                        : 'Admins can currently delete student accounts and incident reports. Turn this back on once you finish removing records.'}
                                </p>
                            </div>
                            <Switch
                                id="deletion-protection-switch"
                                checked={props.deletionProtectionEnabled}
                                disabled={updatingDeletionProtection}
                                onCheckedChange={handleDeletionProtectionToggle}
                                aria-label="Toggle deletion protection"
                                data-test="deletion-protection-switch"
                            />
                        </div>
                    </SectionCardContent>
                </SectionCard>
            )}
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Security settings',
            href: edit(),
        },
    ],
};
