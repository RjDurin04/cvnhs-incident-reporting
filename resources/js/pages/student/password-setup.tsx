import { Form, Head } from '@inertiajs/react';
import { LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { FormField } from '@/components/forms/form-field';
import PasswordInput from '@/components/password-input';
import PasswordRequirements, {
    arePasswordRequirementsMet,
} from '@/components/password-requirements';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import student from '@/routes/student';

type Props = {
    passwordRules: string;
};

export default function InitialPasswordSetup({ passwordRules }: Props) {
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const isPasswordValid = arePasswordRequirementsMet(
        password,
        passwordRules,
        passwordConfirmation,
    );

    return (
        <>
            <Head title="Set Your Personal Password" />

            <div className="space-y-4">
                <Alert>
                    <LockKeyhole className="size-4" />
                    <AlertDescription className="text-xs leading-relaxed">
                        To protect your privacy and reports, please replace your default birthday
                        password before continuing.
                    </AlertDescription>
                </Alert>

                <Form
                    {...student.password.update.form()}
                    resetOnSuccess={['password', 'password_confirmation']}
                    className="flex flex-col gap-3"
                >
                    {({ processing, errors }) => (
                        <div className="grid gap-3">
                            <FormField
                                label="New Password"
                                htmlFor="password"
                                error={errors.password}
                            >
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    autoFocus
                                    required
                                    placeholder="Create a strong password"
                                    passwordrules={passwordRules}
                                    aria-invalid={
                                        (password.length > 0 && !isPasswordValid) ||
                                        Boolean(errors.password) ||
                                        undefined
                                    }
                                />
                            </FormField>

                            <FormField
                                label="Confirm New Password"
                                htmlFor="password_confirmation"
                                error={errors.password_confirmation}
                            >
                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    value={passwordConfirmation}
                                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                    placeholder="Re-enter your new password"
                                    passwordrules={passwordRules}
                                    aria-invalid={
                                        (passwordConfirmation.length > 0 &&
                                            password !== passwordConfirmation) ||
                                        Boolean(errors.password_confirmation) ||
                                        undefined
                                    }
                                />
                            </FormField>

                            <PasswordRequirements
                                password={password}
                                passwordRules={passwordRules}
                                passwordConfirmation={passwordConfirmation}
                                showErrors={Boolean(
                                    errors.password || errors.password_confirmation,
                                )}
                                className="bg-muted/25 rounded-md border px-3 py-2 sm:grid-cols-2 lg:grid-cols-2"
                            />

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing || !isPasswordValid}
                                data-test="setup-password-button"
                            >
                                {processing && <Spinner />}
                                Save Password & Continue
                            </Button>
                        </div>
                    )}
                </Form>
            </div>
        </>
    );
}

InitialPasswordSetup.layout = {
    title: 'Set Your Personal Password',
    description: 'First-time student sign-in security requirement',
};
