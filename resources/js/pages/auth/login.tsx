import { Form, Head } from '@inertiajs/react';
import { FormField } from '@/components/forms/form-field';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { home } from '@/routes';
import admin from '@/routes/admin';
import { store } from '@/routes/login';

type Props = {
    status?: string;
};

export default function Login({ status }: Props) {
    return (
        <>
            <Head title="Student Sign In" />

            <Form {...store.form()} resetOnSuccess={['password']} className="flex flex-col gap-3">
                {({ processing, errors }) => (
                    <>
                        <input type="hidden" name="portal" value="student" />
                        <div className="grid gap-3">
                            <FormField
                                label="Learner Reference Number (LRN)"
                                htmlFor="lrn"
                                error={errors.lrn ?? errors.email}
                            >
                                <Input
                                    id="lrn"
                                    type="text"
                                    name="lrn"
                                    inputMode="numeric"
                                    maxLength={20}
                                    required
                                    autoFocus
                                    autoComplete="username"
                                    placeholder="12-digit LRN (e.g. 123456789012)"
                                />
                            </FormField>

                            <FormField label="Password" htmlFor="password" error={errors.password}>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                />
                            </FormField>

                            <div className="flex items-center space-x-2">
                                <Checkbox id="remember" name="remember" />
                                <Label htmlFor="remember">Remember me</Label>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Sign in to Report
                            </Button>
                        </div>

                        <div className="text-muted-foreground flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
                            <TextLink href={home()}>Back to Home</TextLink>
                            <TextLink href={admin.login()}>Care Center / Admin Login</TextLink>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Student Sign In',
    description: 'Catubig Valley National High School — Safe Campus Reporting Portal',
};
