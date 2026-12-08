<?php

namespace App\Enums;

enum IncidentStatus: string
{
    case Submitted = 'submitted';
    case UnderReview = 'under_review';
    case Investigating = 'investigating';
    case Resolved = 'resolved';
    case Dismissed = 'dismissed';

    public function label(): string
    {
        return match ($this) {
            self::Submitted => 'Filed',
            self::UnderReview => 'Under Review',
            self::Investigating => 'Investigating',
            self::Resolved => 'Resolved',
            self::Dismissed => 'Dismissed',
        };
    }

    /**
     * @return array<int, self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Submitted => [self::UnderReview, self::Investigating, self::Resolved, self::Dismissed],
            self::UnderReview => [self::Investigating, self::Resolved, self::Dismissed],
            self::Investigating => [self::UnderReview, self::Resolved, self::Dismissed],
            self::Resolved => [self::UnderReview],
            self::Dismissed => [self::UnderReview],
        };
    }

    public function canTransitionTo(self $next): bool
    {
        return in_array($next, $this->allowedTransitions(), true);
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            self::cases(),
        );
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function activeOptions(): array
    {
        return array_values(array_map(
            fn (self $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            array_filter(
                self::cases(),
                fn (self $status): bool => $status !== self::Resolved,
            ),
        ));
    }
}
