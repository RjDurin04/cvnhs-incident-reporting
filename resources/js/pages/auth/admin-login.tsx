import { Form, Head } from '@inertiajs/react';
import { FormField } from '@/components/forms/form-field';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { home, login } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function AdminLogin({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Care Center Sign In" />

            <PasskeyVerify />

            <Form {...store.form()} resetOnSuccess={['password']} className="flex flex-col gap-2.5">
                {({ processing, errors }) => (
                    <>
                        <input type="hidden" name="portal" value="admin" />
                        <div className="grid gap-2.5">
                            <FormField
                                label="Staff Email Address"
                                htmlFor="email"
                                error={errors.email}
                            >
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="carecenter@cvnhs.edu.ph"
                                />
                            </FormField>

                            <FormField
                                label="Password"
                                htmlFor="password"
                                error={errors.password}
                                action={
                                    canResetPassword && (
                                        <TextLink href={request()} className="text-xs">
                                            Forgot your password?
                                        </TextLink>
                                    )
                                }
                            >
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="Password"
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
                                data-test="admin-login-button"
                            >
                                {processing && <Spinner />}
                                Sign in to Care Center
                            </Button>
                        </div>

                        <div className="text-muted-foreground flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
                            <TextLink href={home()}>Back to Home</TextLink>
                            <TextLink href={login()}>Student LRN Login</TextLink>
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

AdminLogin.layout = {
    title: 'Care Center / Admin Sign In',
    description: 'Authorized Catubig Valley National High School guidance & administration staff',
};
