<?php

namespace App\Features\Students\Services;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Str;

class StudentDefaultPasswordService
{
    public function generate(string $lastName, CarbonInterface|string $birthday): string
    {
        $date = $birthday instanceof CarbonInterface
            ? $birthday
            : CarbonImmutable::createFromFormat('!Y-m-d', trim($birthday));

        $normalizedLastName = Str::lower(Str::ascii($lastName));
        $normalizedLastName = preg_replace('/[^a-z0-9]/', '', $normalizedLastName) ?? '';

        return sprintf('%s_%s', $normalizedLastName, $date->format('Ymd'));
    }

    public function normalizeLrn(string $lrn): string
    {
        return preg_replace('/[\s-]+/', '', trim($lrn)) ?? trim($lrn);
    }
}
