import { Link, usePage } from '@inertiajs/react';
import { FilePlus2, FileText, LayoutGrid, ShieldCheck } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import admin from '@/routes/admin';
import incidents from '@/routes/incidents';
import { Permission } from '@/types';

export default function StudentLayout({ children }: PropsWithChildren) {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const getInitials = useInitials();

    const permissions = auth.user?.permissions ?? [];
    const canAccessAdmin = permissions.includes(Permission.AccessAdmin);

    const navItems = [
        {
            title: 'Safety Hub',
            shortTitle: 'Hub',
            href: dashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'Report Incident',
            shortTitle: 'Report',
            href: incidents.create(),
            icon: FilePlus2,
            accent: true,
        },
        {
            title: 'My Reports',
            shortTitle: 'Reports',
            href: incidents.index(),
            icon: FileText,
        },
    ];

    return (
        <div className="bg-background text-foreground flex min-h-svh flex-col">
            {/* Top Navigation Bar (No Sidebar) */}
            <header className="sticky top-0 z-30 border-b border-emerald-800/60 bg-emerald-950/95 text-white backdrop-blur supports-[backdrop-filter]:bg-emerald-950/90">
                <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                    <Link
                        href={dashboard()}
                        className="group flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-95"
                    >
                        <CvnhsLogo
                            size="md"
                            className="ring-amber-300/60 transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold tracking-tight text-white">
                                CVNHS SafeCampus
                            </p>
                            <p className="hidden truncate text-[11px] text-emerald-200/80 sm:block">
                                Student Incident Reporting Portal
                            </p>
                        </div>
                    </Link>

                    {/* Desktop Navigation Links */}
                    <nav className="hidden items-center gap-1 md:flex" aria-label="Student portal">
                        {navItems.map((item) => {
                            const active = isCurrentUrl(item.href);

                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    prefetch
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                                        active
                                            ? 'bg-emerald-800/90 text-white shadow-2xs'
                                            : 'text-emerald-100/85 hover:bg-emerald-900/80 hover:text-white',
                                        item.accent &&
                                            !active &&
                                            'bg-amber-400/15 text-amber-200 hover:bg-amber-400/25 hover:text-amber-100',
                                    )}
                                >
                                    <item.icon className="size-3.5 shrink-0" />
                                    <span>{item.title}</span>
                                </Link>
                            );
                        })}

                        {canAccessAdmin && (
                            <Link
                                href={admin.dashboard()}
                                className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/80 bg-emerald-900/60 px-3 py-2 text-xs font-medium text-emerald-100 transition-colors hover:bg-emerald-800 hover:text-white"
                            >
                                <ShieldCheck className="size-3.5 text-amber-300" />
                                <span>Care Center</span>
                            </Link>
                        )}
                    </nav>

                    {/* User Profile Dropdown */}
                    {auth.user && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="flex h-10 items-center gap-2 rounded-full px-1.5 text-white hover:bg-emerald-900/80 hover:text-white"
                                >
                                    <Avatar className="size-8 border border-emerald-600/70">
                                        <AvatarImage src={auth.user.avatar} alt={auth.user.name} />
                                        <AvatarFallback className="bg-emerald-800 text-xs font-semibold text-white">
                                            {getInitials(auth.user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="hidden max-w-[140px] text-left leading-tight sm:block">
                                        <p className="truncate text-xs font-medium text-white">
                                            {auth.user.name}
                                        </p>
                                        <p className="truncate font-mono text-[10px] text-emerald-200/80">
                                            {auth.user.lrn
                                                ? `LRN: ${auth.user.lrn}`
                                                : (auth.user.email ?? '')}
                                        </p>
                                    </div>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </header>

            {/* Main Content Area (padded at bottom on mobile for bottom nav) */}
            <main className="flex-1 pb-20 md:pb-8">{children}</main>

            {/* Mobile Bottom Tab Bar (< md) */}
            <nav
                aria-label="Mobile student navigation"
                className="bg-card/95 border-primary/15 fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur md:hidden"
            >
                <div className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 py-1.5">
                    {navItems.map((item) => {
                        const active = isCurrentUrl(item.href);

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className={cn(
                                    'flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors',
                                    active
                                        ? 'bg-primary/12 text-primary font-semibold'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        'size-4.5',
                                        item.accent && !active && 'text-primary',
                                    )}
                                />
                                <span>{item.shortTitle}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
