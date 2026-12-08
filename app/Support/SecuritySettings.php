<?php

namespace App\Support;

use App\Models\AppSetting;
use App\Models\User;

class SecuritySettings
{
    public const string DELETION_PROTECTION_KEY = 'deletion_protection_enabled';

    /**
     * Deletion protection defaults to ON (true) so student accounts and
     * incident reports cannot be permanently deleted unless explicitly disabled.
     */
    public static function isDeletionProtectionEnabled(): bool
    {
        $setting = AppSetting::query()->find(self::DELETION_PROTECTION_KEY);

        if ($setting === null) {
            return true;
        }

        return $setting->value !== '0';
    }

    public static function canDeleteRecords(): bool
    {
        return ! self::isDeletionProtectionEnabled();
    }

    public static function setDeletionProtectionEnabled(bool $enabled, User $actor): void
    {
        AppSetting::query()->updateOrCreate(
            ['key' => self::DELETION_PROTECTION_KEY],
            [
                'value' => $enabled ? '1' : '0',
                'updated_by' => $actor->getKey(),
            ],
        );

        AuthAudit::record('deletion_protection_updated', [
            'actor' => $actor,
            'login_identifier' => $enabled ? 'enabled' : 'disabled',
            'success' => true,
        ]);
    }
}
