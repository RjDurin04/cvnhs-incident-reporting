import type * as React from 'react';
import { cn } from '@/lib/utils';

type SectionCardProps = React.ComponentProps<'div'> & {
    variant?: 'default' | 'destructive';
};

export function SectionCard({ className, variant = 'default', ...props }: SectionCardProps) {
    return (
        <div
            data-slot="section-card"
            className={cn(
                'overflow-hidden rounded-lg border shadow-2xs',
                variant === 'destructive'
                    ? 'border-destructive/25 bg-destructive/[0.03] dark:bg-destructive/10'
                    : 'bg-card',
                className,
            )}
            {...props}
        />
    );
}

type SectionCardHeaderProps = Omit<React.ComponentProps<'div'>, 'title'> & {
    title?: React.ReactNode;
    description?: React.ReactNode;
    action?: React.ReactNode;
};

export function SectionCardHeader({
    title,
    description,
    action,
    children,
    className,
    ...props
}: SectionCardHeaderProps) {
    return (
        <div
            data-slot="section-card-header"
            className={cn(
                'flex flex-col gap-1.5 border-b px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4',
                className,
            )}
            {...props}
        >
            {children ?? (
                <>
                    <div className="min-w-0">
                        {title && (
                            <h2 className="text-foreground text-sm leading-tight font-semibold tracking-tight">
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p className="text-muted-foreground mt-0.5 text-xs leading-snug">
                                {description}
                            </p>
                        )}
                    </div>
                    {action && <div className="shrink-0">{action}</div>}
                </>
            )}
        </div>
    );
}

export function SectionCardContent({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="section-card-content"
            className={cn('p-3.5 sm:p-4', className)}
            {...props}
        />
    );
}

export function SectionCardFooter({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="section-card-footer"
            className={cn(
                'bg-muted/25 flex items-center justify-end border-t px-3.5 py-2 sm:px-4 sm:py-2.5',
                className,
            )}
            {...props}
        />
    );
}
