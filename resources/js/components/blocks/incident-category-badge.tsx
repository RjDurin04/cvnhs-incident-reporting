import {
    AlertTriangle,
    Hammer,
    HelpCircle,
    Laptop,
    PackageX,
    ShieldAlert,
    UserX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { IncidentCategoryValue } from '@/types';

const CATEGORY_META: Record<IncidentCategoryValue, { label: string; icon: typeof ShieldAlert }> = {
    bullying: { label: 'Bullying', icon: ShieldAlert },
    physical_violence: { label: 'Physical Violence', icon: AlertTriangle },
    theft: { label: 'Theft', icon: PackageX },
    vandalism: { label: 'Vandalism', icon: Hammer },
    cyber_incident: { label: 'Cyber Incident', icon: Laptop },
    student_misconduct: { label: 'Student Misconduct', icon: UserX },
    other_safety_concern: { label: 'Other Safety Concern', icon: HelpCircle },
};

export function IncidentCategoryBadge({
    category,
    className,
}: {
    category: IncidentCategoryValue;
    className?: string;
}) {
    const meta = CATEGORY_META[category] ?? CATEGORY_META.other_safety_concern;
    const Icon = meta.icon;

    return (
        <Badge variant="secondary" className={cn('gap-1 font-medium', className)}>
            <Icon className="size-3 shrink-0" />
            <span>{meta.label}</span>
        </Badge>
    );
}
