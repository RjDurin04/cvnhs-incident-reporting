import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import {
    SectionCard,
    SectionCardContent,
    SectionCardHeader,
} from '@/components/common/section-card';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <SectionCard>
                <SectionCardHeader
                    title="Appearance"
                    description="Update the appearance settings for your account"
                />

                <SectionCardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                        <p className="text-xs font-medium">Interface theme</p>
                        <p className="text-muted-foreground text-xs">
                            Select light, dark, or match your system preference.
                        </p>
                    </div>

                    <AppearanceTabs />
                </SectionCardContent>
            </SectionCard>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Appearance settings',
            href: editAppearance(),
        },
    ],
};
