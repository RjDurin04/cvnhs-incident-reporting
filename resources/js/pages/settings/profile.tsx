import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import {
    SectionCard,
    SectionCardContent,
    SectionCardFooter,
    SectionCardHeader,
} from '@/components/common/section-card';
import DeleteUser from '@/components/delete-user';
import { FormField } from '@/components/forms/form-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';
import { type Auth, Permission } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const isStudent =
        Boolean(auth.user.lrn) && !auth.user.permissions.includes(Permission.AccessAdmin);

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            {isStudent ? (
                <SectionCard>
                    <SectionCardHeader
                        title="Student Account"
                        description="Your school-issued student details managed by the CVNHS Care Center."
                    />
                    <SectionCardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border p-3">
                                <p className="text-muted-foreground text-[11px]">Full Name</p>
                                <p className="mt-0.5 text-sm font-medium">{auth.user.name}</p>
                            </div>
                            <div className="rounded-lg border p-3">
                                <p className="text-muted-foreground text-[11px]">
                                    Learner Reference Number (LRN)
                                </p>
                                <p className="mt-0.5 font-mono text-sm font-medium">
                                    {auth.user.lrn}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                            <span className="text-muted-foreground">Account status:</span>
                            <Badge variant="default" className="capitalize">
                                {auth.user.status}
                            </Badge>
                        </div>

                        <Alert className="bg-muted/40">
                            <ShieldCheck className="size-4" />
                            <AlertDescription className="text-xs leading-relaxed">
                                Need to update your name or LRN record? Please visit the Catubig
                                Valley National High School Care Center. You can still update your
                                password under <strong>Security</strong> or change your theme under{' '}
                                <strong>Appearance</strong>.
                            </AlertDescription>
                        </Alert>
                    </SectionCardContent>
                </SectionCard>
            ) : (
                <>
                    <SectionCard>
                        <SectionCardHeader
                            title="Profile"
                            description="Update your name and email address"
                        />

                        <Form
                            {...ProfileController.update.form()}
                            options={{
                                preserveScroll: true,
                            }}
                        >
                            {({ processing, errors }) => (
                                <>
                                    <SectionCardContent className="space-y-3">
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <FormField
                                                label="Name"
                                                htmlFor="name"
                                                error={errors.name}
                                            >
                                                <Input
                                                    id="name"
                                                    defaultValue={auth.user.name}
                                                    name="name"
                                                    required
                                                    autoComplete="name"
                                                    placeholder="Full name"
                                                />
                                            </FormField>

                                            <FormField
                                                label="Email address"
                                                htmlFor="email"
                                                error={errors.email}
                                            >
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    defaultValue={auth.user.email ?? ''}
                                                    name="email"
                                                    required
                                                    autoComplete="username"
                                                    placeholder="Email address"
                                                />
                                            </FormField>
                                        </div>

                                        {mustVerifyEmail &&
                                            auth.user.email_verified_at === null && (
                                                <div>
                                                    <p className="text-muted-foreground text-xs">
                                                        Your email address is unverified.{' '}
                                                        <Link
                                                            href={send()}
                                                            as="button"
                                                            className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                                        >
                                                            Click here to re-send the verification
                                                            email.
                                                        </Link>
                                                    </p>

                                                    {status === 'verification-link-sent' && (
                                                        <div className="mt-1.5 text-xs font-medium text-green-600">
                                                            A new verification link has been sent to
                                                            your email address.
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                    </SectionCardContent>

                                    <SectionCardFooter>
                                        <Button
                                            size="sm"
                                            disabled={processing}
                                            className="w-full sm:w-auto"
                                            data-test="update-profile-button"
                                        >
                                            Save
                                        </Button>
                                    </SectionCardFooter>
                                </>
                            )}
                        </Form>
                    </SectionCard>

                    <DeleteUser />
                </>
            )}
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
