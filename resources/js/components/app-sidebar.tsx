import { Link, usePage } from '@inertiajs/react';
import { FilePlus2, FileText, GraduationCap, History, LayoutGrid, ShieldAlert } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import admin from '@/routes/admin';
import incidents from '@/routes/incidents';
import { type NavItem, Permission } from '@/types';

export function AppSidebar() {
    const { auth } = usePage().props;
    const permissions = auth.user?.permissions ?? [];

    const isCareCenterAdmin = permissions.includes(Permission.AccessAdmin);

    const mainNavItems: NavItem[] = isCareCenterAdmin
        ? [
              {
                  title: 'Care Center',
                  href: admin.dashboard(),
                  icon: LayoutGrid,
              },
              ...(permissions.includes(Permission.ManageIncidents)
                  ? [
                        {
                            title: 'Incident Reports',
                            href: admin.incidents.index(),
                            icon: ShieldAlert,
                        },
                        {
                            title: 'History',
                            href: admin.incidents.history(),
                            icon: History,
                        },
                    ]
                  : []),
              ...(permissions.includes(Permission.ManageStudents)
                  ? [
                        {
                            title: 'Student Accounts',
                            href: admin.students.index(),
                            icon: GraduationCap,
                        },
                    ]
                  : []),
          ]
        : [
              {
                  title: 'Safety Hub',
                  href: dashboard(),
                  icon: LayoutGrid,
              },
              ...(permissions.includes(Permission.SubmitIncidents)
                  ? [
                        {
                            title: 'Report Incident',
                            href: incidents.create(),
                            icon: FilePlus2,
                        },
                        {
                            title: 'My Reports',
                            href: incidents.index(),
                            icon: FileText,
                        },
                    ]
                  : []),
          ];

    const homeHref = isCareCenterAdmin ? admin.dashboard() : dashboard();

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={homeHref} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
