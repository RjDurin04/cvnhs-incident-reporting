import {
    AlertTriangle,
    Ban,
    CigaretteOff,
    DoorOpen,
    Flame,
    Hammer,
    HeartHandshake,
    HelpCircle,
    Laptop,
    MessageSquareWarning,
    PackageX,
    Scale,
    ShieldAlert,
    ShieldOff,
    UserX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { IncidentCategoryValue } from '@/types';

const CATEGORY_META: Record<IncidentCategoryValue, { label: string; icon: typeof ShieldAlert }> = {
    bullying: { label: 'Bullying', icon: ShieldAlert },
    cyber_incident: { label: 'Cyber Incident', icon: Laptop },
    physical_violence: { label: 'Physical Violence', icon: AlertTriangle },
    verbal_emotional_abuse: { label: 'Verbal / Emotional Abuse', icon: MessageSquareWarning },
    sexual_harassment: { label: 'Sexual Harassment / Abuse', icon: ShieldOff },
    discrimination: { label: 'Discrimination', icon: Scale },
    theft: { label: 'Theft', icon: PackageX },
    vandalism: { label: 'Vandalism', icon: Hammer },
    weapons_contraband: { label: 'Weapons / Contraband', icon: Ban },
    substance_abuse: { label: 'Smoking / Substance Abuse', icon: CigaretteOff },
    self_harm_mental_health: { label: 'Mental Health / Self-Harm', icon: HeartHandshake },
    truancy_cutting_classes: { label: 'Cutting / Trespassing', icon: DoorOpen },
    facility_safety_hazard: { label: 'Facility / Safety Hazard', icon: Flame },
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
