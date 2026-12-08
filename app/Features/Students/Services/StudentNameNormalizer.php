<?php

namespace App\Features\Students\Services;

class StudentNameNormalizer
{
    /**
     * @var array<string, string>
     */
    private const ROMAN_NUMERALS = [
        'i' => 'I',
        'ii' => 'II',
        'iii' => 'III',
        'iv' => 'IV',
        'v' => 'V',
        'vi' => 'VI',
        'vii' => 'VII',
        'viii' => 'VIII',
        'ix' => 'IX',
        'x' => 'X',
    ];

    /**
     * @var array<string, string>
     */
    private const STANDARD_SUFFIXES = [
        'jr' => 'Jr.',
        'jr.' => 'Jr.',
        'sr' => 'Sr.',
        'sr.' => 'Sr.',
    ];

    public function normalizeName(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $collapsed = preg_replace('/\s+/u', ' ', trim($value)) ?? '';

        if ($collapsed === '') {
            return null;
        }

        $lowered = mb_strtolower($collapsed, 'UTF-8');

        return preg_replace_callback(
            '/(^|[\s\-\'\.])(\p{L})/u',
            static fn (array $matches): string => $matches[1].mb_strtoupper($matches[2], 'UTF-8'),
            $lowered,
        ) ?? $lowered;
    }

    public function normalizeRequiredName(string $value): string
    {
        return $this->normalizeName($value) ?? '';
    }

    public function normalizeSuffix(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $collapsed = preg_replace('/\s+/u', ' ', trim($value)) ?? '';

        if ($collapsed === '') {
            return null;
        }

        $lowered = mb_strtolower($collapsed, 'UTF-8');

        if (isset(self::ROMAN_NUMERALS[$lowered])) {
            return self::ROMAN_NUMERALS[$lowered];
        }

        if (isset(self::STANDARD_SUFFIXES[$lowered])) {
            return self::STANDARD_SUFFIXES[$lowered];
        }

        return $this->normalizeName($collapsed);
    }
}
