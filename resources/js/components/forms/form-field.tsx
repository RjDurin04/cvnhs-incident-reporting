import type * as React from 'react';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type FormFieldProps = {
    label: React.ReactNode;
    htmlFor: string;
    error?: string;
    action?: React.ReactNode;
    labelClassName?: string;
    className?: string;
    children: React.ReactNode;
};

export function FormField({
    label,
    htmlFor,
    error,
    action,
    labelClassName,
    className,
    children,
}: FormFieldProps) {
    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            {action ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor={htmlFor} className={labelClassName}>
                        {label}
                    </Label>
                    {action}
                </div>
            ) : (
                <Label htmlFor={htmlFor} className={labelClassName}>
                    {label}
                </Label>
            )}
            {children}
            <InputError message={error} />
        </div>
    );
}
