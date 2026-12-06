import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, FileCheck2, Lock, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { IncidentCategoryBadge } from '@/components/blocks/incident-category-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { dashboard, login } from '@/routes';
import admin from '@/routes/admin';
import incidents from '@/routes/incidents';
import type { IncidentCategoryOption } from '@/types';

type Props = {
    categories: IncidentCategoryOption[];
    canSubmitIncident: boolean;
    canAccessAdmin: boolean;
};

export default function Welcome({ categories, canSubmitIncident, canAccessAdmin }: Props) {
    const { auth } = usePage().props;

    const primaryReportHref = auth.user
        ? canSubmitIncident
            ? incidents.create.url()
            : canAccessAdmin
              ? admin.dashboard.url()
              : dashboard.url()
        : login.url();

    return (
        <>
            <Head title="Catubig Valley National High School — Incident Reporting" />
            <div className="bg-background text-foreground flex min-h-svh flex-col">
                <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-30 border-b backdrop-blur">
                    <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md">
                                <ShieldCheck className="size-4.5" />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold tracking-tight">
                                    CVNHS Care Center
                                </p>
                                <p className="text-muted-foreground hidden truncate text-[11px] sm:block">
                                    Catubig Valley National High School
                                </p>
                            </div>
                        </div>

                        <nav className="flex shrink-0 items-center gap-2">
                            {auth.user ? (
                                <Button size="sm" asChild>
                                    <Link href={canAccessAdmin ? admin.dashboard() : dashboard()}>
                                        Go to Portal
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={admin.login()}>Care Center Staff</Link>
                                    </Button>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={login()}>Student Sign In</Link>
                                    </Button>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="flex-1">
                    <section className="border-b bg-gradient-to-b from-muted/40 to-background py-10 sm:py-16">
                        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
                            <div className="space-y-4 lg:col-span-7">
                                <Badge variant="secondary" className="gap-1.5 px-2.5 py-1">
                                    <ShieldCheck className="size-3.5" />
                                    School Incident Reporting System
                                </Badge>

                                <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
                                    Safe Campus. Your Voice Matters at Catubig Valley National High
                                    School.
                                </h1>

                                <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
                                    Our Care Center is here to listen and act. Students can safely
                                    report bullying, physical violence, theft, vandalism, cyber
                                    incidents, student misconduct, and other safety concerns—with an
                                    option to stay completely anonymous.
                                </p>

                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Button size="lg" className="gap-2" asChild>
                                        <Link href={primaryReportHref}>
                                            Report an Incident
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>

                                    {!auth.user && (
                                        <Button variant="outline" size="lg" asChild>
                                            <Link href={admin.login()}>
                                                Care Center / Admin Login
                                            </Link>
                                        </Button>
                                    )}
                                </div>

                                <p className="text-muted-foreground text-xs">
                                    Students sign in using their 12-digit DepEd LRN and Care
                                    Center-issued credentials.
                                </p>
                            </div>

                            <div className="lg:col-span-5">
                                <Card className="shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="text-base">
                                            How Reporting Works
                                        </CardTitle>
                                        <CardDescription>
                                            Three protected steps reviewed directly by the CVNHS
                                            Care Center.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md">
                                                <UserCheck className="size-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">
                                                    1. Sign in with your LRN
                                                </p>
                                                <p className="text-muted-foreground text-xs">
                                                    Verified student accounts keep reports authentic
                                                    and prevent spam.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md">
                                                <Lock className="size-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">
                                                    2. Choose Named or Anonymous
                                                </p>
                                                <p className="text-muted-foreground text-xs">
                                                    Enable Anonymous Mode to hide your name and LRN
                                                    from Care Center staff views and exports.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md">
                                                <FileCheck2 className="size-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium">
                                                    3. Attach Details & Track Status
                                                </p>
                                                <p className="text-muted-foreground text-xs">
                                                    Include date, time, location, description, and
                                                    optional photo, video, or document evidence.
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto w-full max-w-6xl space-y-5 px-4 py-10 sm:px-6 sm:py-12">
                        <div className="space-y-1">
                            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                                Incidents You Can Report
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Every concern is taken seriously and handled with care and
                                confidentiality.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {categories.map((category) => (
                                <Card key={category.value} className="gap-2 py-4">
                                    <CardHeader className="pb-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <IncidentCategoryBadge category={category.value} />
                                        </div>
                                        <CardTitle className="pt-1 text-sm">
                                            {category.label}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-muted-foreground text-xs leading-relaxed">
                                            {category.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <Separator className="my-4" />

                        <Alert>
                            <ShieldAlert className="size-4" />
                            <AlertTitle className="text-sm font-semibold">
                                Immediate Physical Danger?
                            </AlertTitle>
                            <AlertDescription className="text-xs leading-relaxed">
                                If someone is in immediate danger or requires urgent medical
                                assistance on campus, please contact the nearest teacher, campus
                                security personnel, or the CVNHS Care Center / Guidance Office
                                immediately in person.
                            </AlertDescription>
                        </Alert>
                    </section>
                </main>

                <footer className="border-t py-6">
                    <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs sm:flex-row sm:px-6">
                        <p>
                            Catubig Valley National High School — Care Center Incident Reporting
                            System
                        </p>
                        <div className="flex items-center gap-4">
                            <Link
                                href={login()}
                                className="hover:text-foreground underline-offset-4 hover:underline"
                            >
                                Student Portal
                            </Link>
                            <Link
                                href={admin.login()}
                                className="hover:text-foreground underline-offset-4 hover:underline"
                            >
                                Care Center Admin
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
