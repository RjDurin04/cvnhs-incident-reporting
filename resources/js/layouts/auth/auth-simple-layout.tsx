import { Link } from '@inertiajs/react';
import { CvnhsLogo } from '@/components/cvnhs-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-primary/8 via-background to-secondary/35 p-4 sm:p-6">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
            />

            <div className="animate-fade-up relative w-full max-w-[400px]">
                <div className="bg-card overflow-hidden rounded-xl border border-primary/15 shadow-sm">
                    <div className="h-1.5 w-full bg-gradient-to-r from-primary via-emerald-500 to-amber-400" />
                    <div className="flex flex-col gap-5 p-5 sm:p-6">
                        <div className="flex flex-col items-center gap-2.5 text-center">
                            <Link
                                href={home()}
                                className="group flex flex-col items-center gap-1.5 font-medium transition-transform duration-200 hover:scale-[1.03]"
                            >
                                <CvnhsLogo size="lg" className="ring-primary/25 ring-2" />
                                <span className="sr-only">{title}</span>
                            </Link>

                            <div className="space-y-1">
                                <p className="text-primary text-[11px] font-semibold tracking-wider uppercase">
                                    Catubig Valley National High School
                                </p>
                                <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
                                <p className="text-muted-foreground text-xs leading-relaxed">
                                    {description}
                                </p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
