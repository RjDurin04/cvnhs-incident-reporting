import { CheckCircle2, Clock, Eye, Search, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { IncidentStatusValue } from '@/types';

const STATUS_META: Record<
    IncidentStatusValue,
    { label: string; className: string; icon: typeof Clock }
> = {
    submitted: {
        label: 'Submitted',
        className:
            'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200',
        icon: Clock,
    },
    under_review: {
        label: 'Under Review',
        className:
            'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-200',
        icon: Eye,
    },
    investigating: {
        label: 'Investigating',
        className:
            'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-200',
        icon: Search,
    },
    resolved: {
        label: 'Resolved',
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200',
        icon: CheckCircle2,
    },
    dismissed: {
        label: 'Dismissed',
        className:
            'border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300',
        icon: XCircle,
    },
};

export function IncidentStatusBadge({
    status,
    className,
}: {
    status: IncidentStatusValue;
    className?: string;
}) {
    const meta = STATUS_META[status] ?? STATUS_META.submitted;
    const Icon = meta.icon;

    return (
        <Badge variant="outline" className={cn('gap-1 font-medium', meta.className, className)}>
            <Icon className="size-3 shrink-0" />
            <span>{meta.label}</span>
        </Badge>
    );
}
