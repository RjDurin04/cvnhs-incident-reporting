<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')
    ->name('api.v1.')
    ->middleware('throttle:60,1')
    ->group(function (): void {
        Route::get('health', fn (): array => [
            'status' => 'ok',
        ])->name('health');
    });
