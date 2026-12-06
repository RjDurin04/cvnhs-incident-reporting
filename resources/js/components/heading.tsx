export default function Heading({
    title,
    description,
    variant = 'default',
}: {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
}) {
    return (
        <header className={variant === 'small' ? 'space-y-0.5' : 'mb-3 space-y-0.5 sm:mb-4'}>
            <h2
                className={
                    variant === 'small'
                        ? 'text-sm leading-tight font-semibold'
                        : 'text-base font-semibold tracking-tight sm:text-lg'
                }
            >
                {title}
            </h2>
            {description && <p className="text-muted-foreground text-xs">{description}</p>}
        </header>
    );
}
