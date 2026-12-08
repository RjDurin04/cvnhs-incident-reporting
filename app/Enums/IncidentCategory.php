<?php

namespace App\Enums;

enum IncidentCategory: string
{
    case Bullying = 'bullying';
    case CyberIncident = 'cyber_incident';
    case PhysicalViolence = 'physical_violence';
    case VerbalEmotionalAbuse = 'verbal_emotional_abuse';
    case SexualHarassment = 'sexual_harassment';
    case Discrimination = 'discrimination';
    case Theft = 'theft';
    case Vandalism = 'vandalism';
    case WeaponsContraband = 'weapons_contraband';
    case SubstanceAbuse = 'substance_abuse';
    case SelfHarmMentalHealth = 'self_harm_mental_health';
    case TruancyCuttingClasses = 'truancy_cutting_classes';
    case FacilitySafetyHazard = 'facility_safety_hazard';
    case StudentMisconduct = 'student_misconduct';
    case OtherSafetyConcern = 'other_safety_concern';

    public function label(): string
    {
        return match ($this) {
            self::Bullying => 'Bullying',
            self::CyberIncident => 'Cyber Incident / Cyberbullying',
            self::PhysicalViolence => 'Physical Violence / Fighting',
            self::VerbalEmotionalAbuse => 'Verbal / Emotional Abuse',
            self::SexualHarassment => 'Sexual Harassment / Abuse',
            self::Discrimination => 'Discrimination / Exclusion',
            self::Theft => 'Theft / Stolen Property',
            self::Vandalism => 'Vandalism / Property Damage',
            self::WeaponsContraband => 'Weapons / Prohibited Items',
            self::SubstanceAbuse => 'Smoking / Vaping / Substance Abuse',
            self::SelfHarmMentalHealth => 'Mental Health / Self-Harm Concern',
            self::TruancyCuttingClasses => 'Cutting Classes / Trespassing',
            self::FacilitySafetyHazard => 'Facility / Safety Hazard',
            self::StudentMisconduct => 'Student Misconduct',
            self::OtherSafetyConcern => 'Other Safety Concern',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Bullying => 'Verbal, social, relational, or repeated intimidation and harassment.',
            self::CyberIncident => 'Online harassment, cyberbullying, impersonation, doxxing, or non-consensual sharing.',
            self::PhysicalViolence => 'Fighting, assault, physical harm, or threats of bodily injury.',
            self::VerbalEmotionalAbuse => 'Severe insults, public humiliation, intimidation, or emotional mistreatment.',
            self::SexualHarassment => 'Unwanted sexual remarks, touching, grooming, catcalling, or inappropriate advances.',
            self::Discrimination => 'Unfair treatment or exclusion based on gender, religion, disability, or background.',
            self::Theft => 'Missing personal belongings, money, school property, or unauthorized taking.',
            self::Vandalism => 'Intentional damage, graffiti, or defacement of school facilities or property.',
            self::WeaponsContraband => 'Bringing sharp objects, weapons, fireworks, or dangerous contraband onto campus.',
            self::SubstanceAbuse => 'Possession or use of cigarettes, vapes, alcohol, or prohibited substances on campus.',
            self::SelfHarmMentalHealth => 'Signs of severe distress, self-harm risk, or a student needing urgent Care Center support.',
            self::TruancyCuttingClasses => 'Unauthorized leaving of campus, cutting classes, or unauthorized outsiders on school grounds.',
            self::FacilitySafetyHazard => 'Exposed wiring, damaged structures, slippery walkways, fire risks, or health hazards.',
            self::StudentMisconduct => 'Extortion, cheating, disruptive behavior, or other violations of school policies.',
            self::OtherSafetyConcern => 'Any other suspicious activity, emergency, or concern affecting campus safety.',
        };
    }

    public function severity(): IncidentSeverity
    {
        return match ($this) {
            self::WeaponsContraband,
            self::SelfHarmMentalHealth,
            self::SexualHarassment,
            self::PhysicalViolence => IncidentSeverity::VeryHigh,
            self::SubstanceAbuse,
            self::Bullying,
            self::CyberIncident,
            self::FacilitySafetyHazard => IncidentSeverity::High,
            self::VerbalEmotionalAbuse,
            self::Discrimination,
            self::Theft,
            self::Vandalism => IncidentSeverity::Medium,
            self::TruancyCuttingClasses,
            self::StudentMisconduct,
            self::OtherSafetyConcern => IncidentSeverity::Low,
        };
    }

    /**
     * @return array<int, self>
     */
    public static function forSeverity(IncidentSeverity $severity): array
    {
        return array_values(array_filter(
            self::cases(),
            fn (self $category): bool => $category->severity() === $severity,
        ));
    }

    /**
     * @return array<int, array{value: string, label: string, description: string, severity: string, severity_label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $category): array => [
                'value' => $category->value,
                'label' => $category->label(),
                'description' => $category->description(),
                'severity' => $category->severity()->value,
                'severity_label' => $category->severity()->label(),
            ],
            self::cases(),
        );
    }
}
