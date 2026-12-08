import { Link, usePage } from '@inertiajs/react';
import { Mail, Palette, ShieldCheck, User } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editEmailNotifications } from '@/routes/email-notifications';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { type NavItem, Permission } from '@/types';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { auth } = usePage().props;
    const isAdmin = (auth.user?.permissions ?? []).includes(Permission.AccessAdmin);

    const sidebarNavItems: NavItem[] = [
        {
            title: 'Profile',
            href: edit(),
            icon: User,
        },
        {
            title: 'Security',
            href: editSecurity(),
            icon: ShieldCheck,
        },
        ...(isAdmin
            ? [
                  {
                      title: 'Email Notifications',
                      href: editEmailNotifications(),
                      icon: Mail,
                  },
              ]
            : []),
        {
            title: 'Appearance',
            href: editAppearance(),
            icon: Palette,
        },
    ];

    return (
        <div className="mx-auto w-full max-w-5xl px-3 py-3 sm:px-4 sm:py-3.5">
            <header className="mb-3 border-b pb-2.5">
                <h1 className="text-base font-bold tracking-tight sm:text-lg">Settings</h1>
                <p className="text-muted-foreground mt-0.5 text-xs">
                    Manage your profile, security, and appearance preferences.
                </p>
            </header>

            <div className="flex flex-col gap-3 md:flex-row md:gap-5">
                <aside className="w-full md:w-44 md:shrink-0">
                    <nav
                        className="flex flex-row gap-1 overflow-x-auto border-b pb-2.5 md:flex-col md:overflow-visible md:border-b-0 md:pb-0"
                        aria-label="Settings"
                    >
                        {sidebarNavItems.map((item) => {
                            const isActive = isCurrentOrParentUrl(item.href);

                            return (
                                <Button
                                    key={toUrl(item.href)}
                                    size="sm"
                                    variant="ghost"
                                    asChild
                                    className={cn(
                                        'h-8 shrink-0 justify-start gap-2 px-2.5 text-[13px] md:w-full',
                                        isActive
                                            ? 'bg-primary/10 text-primary hover:bg-primary/15 font-semibold'
                                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                                    )}
                                >
                                    <Link href={item.href}>
                                        {item.icon && <item.icon className="size-3.5 shrink-0" />}
                                        {item.title}
                                    </Link>
                                </Button>
                            );
                        })}
                    </nav>
                </aside>

                <div className="max-w-3xl min-w-0 flex-1">
                    <section className="space-y-3">{children}</section>
                </div>
            </div>
        </div>
    );
}
