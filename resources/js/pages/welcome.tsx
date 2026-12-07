import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Ban,
    CheckCircle2,
    CigaretteOff,
    DoorOpen,
    Eye,
    EyeOff,
    FileCheck2,
    Flame,
    Hammer,
    HeartHandshake,
    HelpCircle,
    Laptop,
    Lock,
    MessageSquareWarning,
    PackageX,
    Scale,
    ShieldAlert,
    ShieldCheck,
    ShieldOff,
    Sparkles,
    UserCheck,
    UserX,
} from 'lucide-react';
import { useState } from 'react';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dashboard, login } from '@/routes';
import admin from '@/routes/admin';
import incidents from '@/routes/incidents';
import type { IncidentCategoryOption, IncidentCategoryValue } from '@/types';

type Props = {
    categories: IncidentCategoryOption[];
    canSubmitIncident: boolean;
    canAccessAdmin: boolean;
};

type CategoryGroupKey = 'all' | 'harm' | 'campus' | 'wellbeing';

const CATEGORY_ICONS: Record<IncidentCategoryValue, typeof ShieldAlert> = {
    bullying: ShieldAlert,
    cyber_incident: Laptop,
    physical_violence: AlertTriangle,
    verbal_emotional_abuse: MessageSquareWarning,
    sexual_harassment: ShieldOff,
    discrimination: Scale,
    theft: PackageX,
    vandalism: Hammer,
    weapons_contraband: Ban,
    substance_abuse: CigaretteOff,
    self_harm_mental_health: HeartHandshake,
    truancy_cutting_classes: DoorOpen,
    facility_safety_hazard: Flame,
    student_misconduct: UserX,
    other_safety_concern: HelpCircle,
};

const CATEGORY_GROUPS: Record<Exclude<CategoryGroupKey, 'all'>, IncidentCategoryValue[]> = {
    harm: [
        'bullying',
        'cyber_incident',
        'physical_violence',
        'verbal_emotional_abuse',
        'sexual_harassment',
        'discrimination',
    ],
    campus: [
        'theft',
        'vandalism',
        'weapons_contraband',
        'truancy_cutting_classes',
        'facility_safety_hazard',
    ],
    wellbeing: [
        'self_harm_mental_health',
        'substance_abuse',
        'student_misconduct',
        'other_safety_concern',
    ],
};

const STEPS = [
    {
        number: '01',
        title: 'Sign In With Your LRN',
        description:
            'Authenticate using your 12-digit DepEd LRN account so every report stays verified and protected from spam.',
        icon: UserCheck,
    },
    {
        number: '02',
        title: 'Choose Named or Anonymous',
        description:
            'Flip one switch to activate Anonymous Mode—masking your name and LRN across Care Center views, searches, and exports.',
        icon: Lock,
    },
    {
        number: '03',
        title: 'Attach Evidence & Track Status',
        description:
            'Share incident details with optional photos, videos, or documents and follow real-time Care Center status updates.',
        icon: FileCheck2,
    },
];

export default function Welcome({ categories, canSubmitIncident, canAccessAdmin }: Props) {
    const { auth } = usePage().props;
    const [demoAnonymous, setDemoAnonymous] = useState(true);
    const [activeGroup, setActiveGroup] = useState<CategoryGroupKey>('all');

    const primaryReportHref = auth.user
        ? canSubmitIncident
            ? incidents.create.url()
            : canAccessAdmin
              ? admin.dashboard.url()
              : dashboard.url()
        : login.url();

    const filterCategories = (group: CategoryGroupKey): IncidentCategoryOption[] => {
        if (group === 'all') {
            return categories;
        }
        const allowed = CATEGORY_GROUPS[group];
        return categories.filter((c) => allowed.includes(c.value));
    };

    return (
        <>
            <Head title="Catubig Valley National High School — SafeCampus Care Center" />
            <div className="bg-background text-foreground flex min-h-svh flex-col">
                {/* Floating Institutional Navbar */}
                <header className="bg-emerald-950/95 supports-[backdrop-filter]:bg-emerald-950/85 sticky top-0 z-30 border-b border-emerald-800/60 text-white backdrop-blur">
                    <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                        <Link
                            href="/"
                            className="group flex min-w-0 items-center gap-3 transition-opacity hover:opacity-95"
                        >
                            <CvnhsLogo
                                size="md"
                                className="ring-amber-300/60 transition-transform duration-200 group-hover:scale-105"
                            />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">
                                    CVNHS Care Center
                                </p>
                                <p className="hidden truncate text-[11px] text-emerald-200/80 sm:block">
                                    Catubig Valley National High School · PRMC, Catubig, N. Samar
                                </p>
                            </div>
                        </Link>

                        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                            {auth.user ? (
                                <Button
                                    size="sm"
                                    className="bg-amber-400 text-emerald-950 hover:bg-amber-300 font-semibold"
                                    asChild
                                >
                                    <Link href={canAccessAdmin ? admin.dashboard() : dashboard()}>
                                        Open Portal
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="px-2.5 text-xs text-emerald-100 hover:bg-emerald-900 hover:text-white sm:px-3"
                                        asChild
                                    >
                                        <Link href={admin.login()}>Staff Portal</Link>
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="bg-amber-400 px-3 text-xs font-semibold text-emerald-950 hover:bg-amber-300 sm:px-4"
                                        asChild
                                    >
                                        <Link href={login()}>Student Sign In</Link>
                                    </Button>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="flex-1">
                    {/* Signature Deep Forest-Green Hero Canvas */}
                    <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 py-14 text-white sm:py-20">
                        {/* Subtle radial & grid accents inspired by the CVNHS seal */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-20"
                            style={{
                                backgroundImage:
                                    'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.28) 1px, transparent 0)',
                                backgroundSize: '28px 28px',
                            }}
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl"
                        />

                        <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
                            {/* Left Editorial Copy */}
                            <div className="animate-fade-up space-y-6 lg:col-span-7">
                                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-900/70 px-3.5 py-1.5 text-xs font-medium text-emerald-100 backdrop-blur-sm">
                                    <Sparkles className="size-3.5 text-amber-300" />
                                    <span>Official School Incident Reporting System</span>
                                </div>

                                <h1 className="text-3xl leading-[1.1] font-bold tracking-tight text-white sm:text-5xl">
                                    Speak Up Safely.{' '}
                                    <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-200 bg-clip-text text-transparent">
                                        Your Voice Matters
                                    </span>{' '}
                                    at CVNHS.
                                </h1>

                                <p className="max-w-xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
                                    A safe, confidential space for Catubig Valley National High
                                    School students to report bullying, violence, harassment, theft,
                                    cyber incidents, or any campus safety concern directly to the
                                    Care Center.
                                </p>

                                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                                    <Button
                                        size="lg"
                                        className="group w-full gap-2 bg-amber-400 font-semibold text-emerald-950 shadow-lg shadow-emerald-950/40 transition-all duration-200 hover:bg-amber-300 sm:w-auto"
                                        asChild
                                    >
                                        <Link href={primaryReportHref}>
                                            Report an Incident
                                            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                                        </Link>
                                    </Button>

                                    {!auth.user && (
                                        <Button
                                            size="lg"
                                            variant="outline"
                                            className="w-full border-emerald-400/40 bg-emerald-900/40 text-white hover:bg-emerald-800/70 hover:text-white sm:w-auto"
                                            asChild
                                        >
                                            <Link href={admin.login()}>Care Center / Admin</Link>
                                        </Button>
                                    )}
                                </div>

                                {/* Crisp stats strip (never truncated) */}
                                <div className="grid grid-cols-3 gap-3 border-t border-emerald-800/70 pt-5">
                                    <div>
                                        <p className="text-lg font-bold text-amber-300 sm:text-2xl">
                                            100%
                                        </p>
                                        <p className="text-[11px] text-emerald-200/80 sm:text-xs">
                                            Confidential Handling
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-white sm:text-2xl">
                                            {categories.length}
                                        </p>
                                        <p className="text-[11px] text-emerald-200/80 sm:text-xs">
                                            Safety Categories
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-emerald-300 sm:text-2xl">
                                            Private
                                        </p>
                                        <p className="text-[11px] text-emerald-200/80 sm:text-xs">
                                            Anonymous Option
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Creative Bento: Floating Seal + Interactive Privacy Preview */}
                            <div className="animate-fade-up animate-delay-150 lg:col-span-5">
                                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-900/45 p-5 shadow-2xl backdrop-blur-md">
                                    {/* Floating School Seal Header */}
                                    <div className="flex items-center gap-3.5 border-b border-emerald-700/60 pb-4">
                                        <div className="relative">
                                            <div
                                                aria-hidden="true"
                                                className="absolute inset-0 rounded-full bg-amber-300/25 blur-md"
                                            />
                                            <CvnhsLogo
                                                size="lg"
                                                className="animate-float-slow relative ring-2 ring-amber-300/70"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                                                Interactive Privacy Preview
                                            </p>
                                            <p className="text-sm font-semibold text-white">
                                                See What Care Center Staff See
                                            </p>
                                        </div>
                                    </div>

                                    {/* Interactive Toggle */}
                                    <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-700/70 bg-emerald-950/60 px-3.5 py-3">
                                        <div className="flex items-center gap-2.5">
                                            {demoAnonymous ? (
                                                <EyeOff className="size-4 text-amber-300" />
                                            ) : (
                                                <Eye className="size-4 text-emerald-300" />
                                            )}
                                            <div>
                                                <p className="text-xs font-semibold text-white">
                                                    Anonymous Mode
                                                </p>
                                                <p className="text-[11px] text-emerald-200/75">
                                                    Try toggling to preview identity protection
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={demoAnonymous}
                                            onCheckedChange={setDemoAnonymous}
                                            aria-label="Preview anonymous mode"
                                        />
                                    </div>

                                    {/* Live Mock Care Center Preview Card */}
                                    <div className="mt-3.5 space-y-2.5 rounded-xl border border-emerald-700/60 bg-white/95 p-4 text-emerald-950 shadow-inner transition-all duration-200 dark:bg-emerald-950/90 dark:text-emerald-50">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                                INCIDENT-202611230213-UDI3BC
                                            </span>
                                            <Badge
                                                variant="outline"
                                                className="border-amber-300 bg-amber-50 text-[10px] text-amber-900"
                                            >
                                                Submitted
                                            </Badge>
                                        </div>

                                        <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 p-2.5 dark:border-emerald-800 dark:bg-emerald-900/50">
                                            <p className="text-[10px] font-medium tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                                                Reporter Shown to Staff
                                            </p>
                                            <div className="mt-1 flex items-center justify-between gap-2">
                                                <p className="text-xs font-semibold">
                                                    {demoAnonymous
                                                        ? 'Anonymous Student'
                                                        : 'Juan S. Diaz'}
                                                </p>
                                                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                                                    {demoAnonymous
                                                        ? 'LRN Hidden'
                                                        : 'LRN: 123456789012'}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="flex items-center gap-1.5 text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
                                            <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                            {demoAnonymous
                                                ? 'Name & LRN stay hidden in search, exports, and printouts.'
                                                : 'Care Center can follow up with you directly if needed.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Connected 3-Step Reporting Journey */}
                    <section className="border-b bg-secondary/30 py-12 sm:py-16">
                        <div className="mx-auto w-full max-w-6xl space-y-8 px-4 sm:px-6">
                            <div className="max-w-xl space-y-1.5">
                                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                                    Simple & Protected Process
                                </p>
                                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                                    How Reporting Works in 3 Steps
                                </h2>
                            </div>

                            <div className="relative grid grid-cols-1 gap-4 md:grid-cols-3">
                                {STEPS.map((step, idx) => (
                                    <Card
                                        key={step.number}
                                        className="card-interactive animate-fade-up border-primary/15 relative overflow-hidden py-0"
                                        style={{ animationDelay: `${idx * 80}ms` }}
                                    >
                                        <CardContent className="space-y-3 p-5">
                                            <div className="flex items-center justify-between">
                                                <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                                                    <step.icon className="size-5" />
                                                </div>
                                                <span className="text-primary/20 font-mono text-3xl font-bold">
                                                    {step.number}
                                                </span>
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="text-sm font-semibold">
                                                    {step.title}
                                                </h3>
                                                <p className="text-muted-foreground text-xs leading-relaxed">
                                                    {step.description}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Interactive Tabbed Category Explorer */}
                    <section className="mx-auto w-full max-w-6xl space-y-6 px-4 py-12 sm:px-6 sm:py-16">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                            <div className="space-y-1">
                                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                                    Complete School Coverage
                                </p>
                                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                                    What You Can Report to the Care Center
                                </h2>
                                <p className="text-muted-foreground text-sm">
                                    Explore categories by group—click any concern to begin a
                                    confidential report.
                                </p>
                            </div>
                        </div>

                        <Tabs
                            value={activeGroup}
                            onValueChange={(value) => setActiveGroup(value as CategoryGroupKey)}
                            className="space-y-5"
                        >
                            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-secondary/60 p-1 sm:w-fit">
                                <TabsTrigger value="all" className="text-xs">
                                    All ({categories.length})
                                </TabsTrigger>
                                <TabsTrigger value="harm" className="text-xs">
                                    Bullying & Harm
                                </TabsTrigger>
                                <TabsTrigger value="campus" className="text-xs">
                                    Campus & Property
                                </TabsTrigger>
                                <TabsTrigger value="wellbeing" className="text-xs">
                                    Wellbeing & Conduct
                                </TabsTrigger>
                            </TabsList>

                            {(['all', 'harm', 'campus', 'wellbeing'] as CategoryGroupKey[]).map(
                                (group) => (
                                    <TabsContent key={group} value={group} className="mt-0">
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                            {filterCategories(group).map((category) => {
                                                const Icon =
                                                    CATEGORY_ICONS[category.value] ?? ShieldAlert;

                                                return (
                                                    <Link
                                                        key={category.value}
                                                        href={primaryReportHref}
                                                        className="group card-interactive bg-card border-primary/15 flex items-start gap-3.5 rounded-xl border p-4 text-left"
                                                    >
                                                        <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-200">
                                                            <Icon className="size-4.5" />
                                                        </div>
                                                        <div className="min-w-0 flex-1 space-y-1">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <h3 className="text-sm font-semibold tracking-tight">
                                                                    {category.label}
                                                                </h3>
                                                                <ArrowRight className="text-primary size-3.5 shrink-0 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                                                            </div>
                                                            <p className="text-muted-foreground text-xs leading-relaxed">
                                                                {category.description}
                                                            </p>
                                                        </div>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </TabsContent>
                                ),
                            )}
                        </Tabs>
                    </section>

                    {/* Split Bento: Emergency Notice + Closing CTA */}
                    <section className="mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6 sm:pb-18">
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-300/70 bg-amber-50/70 p-6 text-amber-950 lg:col-span-5 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
                                <div className="space-y-2">
                                    <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-800 uppercase dark:text-amber-300">
                                        <ShieldAlert className="size-4" />
                                        Immediate Danger Notice
                                    </div>
                                    <h3 className="text-base font-bold">
                                        Need Urgent Help Right Now?
                                    </h3>
                                    <p className="text-xs leading-relaxed opacity-90">
                                        If someone is in immediate physical danger or needs
                                        emergency medical help on campus, please alert the nearest
                                        teacher, school guard, or walk directly into the CVNHS Care
                                        Center / Guidance Office immediately.
                                    </p>
                                </div>
                                <p className="text-[11px] font-medium opacity-80">
                                    Catubig Valley National High School · PRMC, Catubig, N. Samar
                                </p>
                            </div>

                            <div className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-6 text-white lg:col-span-7">
                                <div className="flex items-start gap-4">
                                    <CvnhsLogo
                                        size="lg"
                                        className="hidden ring-amber-300/60 sm:block"
                                    />
                                    <div className="space-y-1.5">
                                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                                            <ShieldCheck className="size-4" />
                                            CVNHS Care Center
                                        </div>
                                        <h3 className="text-lg font-bold sm:text-xl">
                                            Help Keep Catubig Valley NHS Safe for Everyone
                                        </h3>
                                        <p className="max-w-lg text-xs leading-relaxed text-emerald-100/85">
                                            Whether it happened to you or you witnessed something
                                            concerning, speaking up helps our school act early and
                                            support students in need.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                                    <Button
                                        size="default"
                                        className="group w-full gap-2 bg-amber-400 font-semibold text-emerald-950 hover:bg-amber-300 sm:w-auto"
                                        asChild
                                    >
                                        <Link href={primaryReportHref}>
                                            Submit a Report Now
                                            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                                        </Link>
                                    </Button>
                                    {!auth.user && (
                                        <Button
                                            size="default"
                                            variant="outline"
                                            className="w-full border-emerald-400/40 bg-transparent text-white hover:bg-emerald-800/70 hover:text-white sm:w-auto"
                                            asChild
                                        >
                                            <Link href={admin.login()}>
                                                Care Center Staff Login
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-primary/15 bg-secondary/30 border-t py-6">
                    <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs sm:flex-row sm:px-6">
                        <div className="flex items-center gap-2.5">
                            <CvnhsLogo size="sm" />
                            <p className="text-center sm:text-left">
                                Catubig Valley National High School — Care Center Incident Reporting
                                System
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link
                                href={login()}
                                className="hover:text-primary font-medium underline-offset-4 hover:underline"
                            >
                                Student Portal
                            </Link>
                            <Link
                                href={admin.login()}
                                className="hover:text-primary font-medium underline-offset-4 hover:underline"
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
