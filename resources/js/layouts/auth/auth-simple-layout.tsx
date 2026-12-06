import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center justify-center p-3 sm:p-5">
            <div className="w-full max-w-[360px]">
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col items-center gap-2">
                        <Link
                            href={home()}
                            className="flex flex-col items-center gap-1.5 font-medium"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md">
                                <AppLogoIcon className="size-8 fill-current text-[var(--foreground)] dark:text-white" />
                            </div>
                            <span className="sr-only">{title}</span>
                        </Link>

                        <div className="space-y-0.5 text-center">
                            <h1 className="text-base font-semibold sm:text-lg">{title}</h1>
                            <p className="text-muted-foreground text-center text-xs">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
