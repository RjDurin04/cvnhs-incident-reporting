<?php

use App\Enums\Permission;
use App\Http\Controllers\Settings\EmailNotificationController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'active', 'password.changed'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])
        ->middleware(RequirePassword::class)
        ->name('profile.update');
});

Route::middleware(['auth', 'verified', 'active', 'password.changed'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])
        ->middleware(RequirePassword::class)
        ->name('profile.destroy');

    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    Route::patch('settings/security/deletion-protection', [SecurityController::class, 'updateDeletionProtection'])
        ->middleware([RequirePassword::class, 'starter.permission:'.Permission::AccessAdmin->value])
        ->name('security.deletion-protection.update');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');

    Route::middleware('starter.permission:'.Permission::AccessAdmin->value)->group(function () {
        Route::get('settings/email-notifications', [EmailNotificationController::class, 'edit'])
            ->name('email-notifications.edit');
        Route::patch('settings/email-notifications/toggle', [EmailNotificationController::class, 'toggle'])
            ->name('email-notifications.toggle');
        Route::post('settings/email-notifications/recipients', [EmailNotificationController::class, 'storeRecipient'])
            ->name('email-notifications.recipients.store');
        Route::delete('settings/email-notifications/recipients/{recipient}', [EmailNotificationController::class, 'destroyRecipient'])
            ->name('email-notifications.recipients.destroy');
    });
});
