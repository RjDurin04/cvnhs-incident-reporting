<?php

namespace App\Enums;

enum IncidentSeverity: string
{
    case VeryHigh = 'very_high';
    case High = 'high';
    case Medium = 'medium';
    case Low = 'low';

    public function label(): string
    {
        return match ($this) {
            self::VeryHigh => 'Very High',
            self::High => 'High',
            self::Medium => 'Medium',
            self::Low => 'Low',
        };
    }

    public function rank(): int
    {
        return match ($this) {
            self::VeryHigh => 4,
            self::High => 3,
            self::Medium => 2,
            self::Low => 1,
        };
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $severity): array => [
                'value' => $severity->value,
                'label' => $severity->label(),
            ],
            self::cases(),
        );
    }
}
