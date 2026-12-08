import { AlertOctagon, AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { IncidentSeverityValue } from '@/types';

const SEVERITY_META: Record<
    IncidentSeverityValue,
    { label: string; className: string; icon: typeof AlertOctagon }
> = {
    very_high: {
        label: 'Very High',
        className:
            'border-red-600/50 bg-red-600 text-white shadow-xs dark:border-red-500/60 dark:bg-red-600 dark:text-white',
        icon: AlertOctagon,
    },
    high: {
        label: 'High',
        className:
            'border-orange-500/30 bg-orange-100 text-orange-800 dark:border-orange-500/40 dark:bg-orange-950/60 dark:text-orange-300',
        icon: AlertTriangle,
    },
    medium: {
        label: 'Medium',
        className:
            'border-amber-500/30 bg-amber-100 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-300',
        icon: ShieldAlert,
    },
    low: {
        label: 'Low',
        className:
            'border-slate-400/30 bg-slate-100 text-slate-700 dark:border-slate-500/30 dark:bg-slate-900/60 dark:text-slate-300',
        icon: Info,
    },
};

export function IncidentSeverityBadge({ severity }: { severity: IncidentSeverityValue }) {
    const meta = SEVERITY_META[severity] ?? SEVERITY_META.medium;
    const Icon = meta.icon;

    return (
        <Badge
            variant="outline"
            className={`gap-1 px-1.5 py-0.5 text-[10px] font-semibold tracking-tight ${meta.className}`}
        >
            <Icon className="size-3 shrink-0" />
            {meta.label}
        </Badge>
    );
}
