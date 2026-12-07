import { cn } from '@/lib/utils';

type Size = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<Size, string> = {
    sm: 'size-8',
    md: 'size-10',
    lg: 'size-14',
    xl: 'size-20',
};

export function CvnhsLogo({ size = 'md', className }: { size?: Size; className?: string }) {
    return (
        <img
            src="/images/cvnhs-logo.jpg"
            alt="Catubig Valley National High School official seal"
            className={cn(
                'shrink-0 rounded-full bg-white object-cover ring-2 ring-primary/20 shadow-xs',
                SIZE_CLASSES[size],
                className,
            )}
        />
    );
}
