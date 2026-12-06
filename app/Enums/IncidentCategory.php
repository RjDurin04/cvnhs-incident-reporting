<?php

namespace App\Enums;

enum IncidentCategory: string
{
    case Bullying = 'bullying';
    case PhysicalViolence = 'physical_violence';
    case Theft = 'theft';
    case Vandalism = 'vandalism';
    case CyberIncident = 'cyber_incident';
    case StudentMisconduct = 'student_misconduct';
    case OtherSafetyConcern = 'other_safety_concern';

    public function label(): string
    {
        return match ($this) {
            self::Bullying => 'Bullying',
            self::PhysicalViolence => 'Physical Violence',
            self::Theft => 'Theft',
            self::Vandalism => 'Vandalism',
            self::CyberIncident => 'Cyber Incident',
            self::StudentMisconduct => 'Student Misconduct',
            self::OtherSafetyConcern => 'Other Safety Concern',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Bullying => 'Verbal, social, relational, or repeated intimidation and harassment.',
            self::PhysicalViolence => 'Fighting, assault, physical harm, or threats of bodily injury.',
            self::Theft => 'Missing personal belongings, school property, or unauthorized taking.',
            self::Vandalism => 'Intentional damage or defacement of school facilities or property.',
            self::CyberIncident => 'Online harassment, cyberbullying, impersonation, or non-consensual sharing.',
            self::StudentMisconduct => 'Disruptive, unsafe, or prohibited conduct violating school rules.',
            self::OtherSafetyConcern => 'Any hazard, suspicious activity, or concern affecting campus safety.',
        };
    }

    /**
     * @return array<int, array{value: string, label: string, description: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $category): array => [
                'value' => $category->value,
                'label' => $category->label(),
                'description' => $category->description(),
            ],
            self::cases(),
        );
    }
}
