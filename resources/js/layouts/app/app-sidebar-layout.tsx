import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-h-0 overflow-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                    <div className="flex min-h-full flex-col">{children}</div>
                </div>
            </AppContent>
        </AppShell>
    );
}
