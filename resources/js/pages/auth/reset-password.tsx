import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import { FormField } from '@/components/forms/form-field';
import PasswordInput from '@/components/password-input';
import PasswordRequirements, {
    arePasswordRequirementsMet,
} from '@/components/password-requirements';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

export default function ResetPassword({ token, email, passwordRules }: Props) {
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const isPasswordValid = arePasswordRequirementsMet(
        password,
        passwordRules,
        passwordConfirmation,
    );

    return (
        <>
            <Head title="Reset password" />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
                onSuccess={() => {
                    setPassword('');
                    setPasswordConfirmation('');
                }}
            >
                {({ processing, errors }) => (
                    <div className="grid gap-3">
                        <FormField label="Email" htmlFor="email" error={errors.email}>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                value={email}
                                readOnly
                            />
                        </FormField>

                        <FormField label="Password" htmlFor="password">
                            <PasswordInput
                                id="password"
                                name="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                                autoFocus
                                placeholder="Password"
                                passwordrules={passwordRules}
                                aria-invalid={
                                    (password.length > 0 && !isPasswordValid) ||
                                    Boolean(errors.password) ||
                                    undefined
                                }
                            />
                        </FormField>

                        <FormField label="Confirm password" htmlFor="password_confirmation">
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                autoComplete="new-password"
                                placeholder="Confirm password"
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
                            passwordConfirmation={passwordConfirmation}
                            passwordRules={passwordRules}
                            showErrors={Boolean(errors.password || errors.password_confirmation)}
                            className="bg-muted/25 rounded-md border px-3 py-2 sm:grid-cols-2 lg:grid-cols-2"
                        />

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing || !isPasswordValid}
                            data-test="reset-password-button"
                        >
                            {processing && <Spinner />}
                            Reset password
                        </Button>
                    </div>
                )}
            </Form>
        </>
    );
}

ResetPassword.layout = {
    title: 'Reset password',
    description: 'Please enter your new password below',
};
