import { usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import AppLayout from '@/layouts/app-layout';
import StudentLayout from '@/layouts/student-layout';
import { type BreadcrumbItem, Permission } from '@/types';

export default function SettingsShellLayout({
    children,
    breadcrumbs,
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    const { auth } = usePage().props;
    const isCareCenterAdmin = auth.user?.permissions?.includes(Permission.AccessAdmin) ?? false;

    if (isCareCenterAdmin) {
        return <AppLayout breadcrumbs={breadcrumbs}>{children}</AppLayout>;
    }

    return <StudentLayout>{children}</StudentLayout>;
}
