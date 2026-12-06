import { Form, Head } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { FormField } from '@/components/forms/form-field';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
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

                        <Alert>
                            <ShieldCheck className="size-4" />
                            <AlertDescription className="text-xs leading-relaxed">
                                First time signing in? Use your 12-digit LRN and default password{' '}
                                <span className="font-mono font-medium">lastname_yyyymmdd</span>{' '}
                                (e.g., <span className="font-mono">diaz_20021225</span>). Need help?
                                Visit the CVNHS Care Center.
                            </AlertDescription>
                        </Alert>

                        <div className="text-muted-foreground flex items-center justify-between text-xs">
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
