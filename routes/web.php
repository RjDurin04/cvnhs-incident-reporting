<?php

use App\Enums\Permission;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\IncidentController as AdminIncidentController;
use App\Http\Controllers\Admin\IncidentEvidenceController as AdminIncidentEvidenceController;
use App\Http\Controllers\Admin\StudentController as AdminStudentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\Student\IncidentController as StudentIncidentController;
use App\Http\Controllers\Student\IncidentEvidenceController as StudentIncidentEvidenceController;
use App\Http\Controllers\Student\InitialPasswordController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', HomeController::class)->name('home');

Route::middleware('guest')->group(function () {
    Route::get('admin/login', fn (Request $request) => Inertia::render('auth/admin-login', [
        'canResetPassword' => Features::enabled(Features::resetPasswords()),
        'status' => $request->session()->get('status'),
    ]))->name('admin.login');
});

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('student/password/setup', [InitialPasswordController::class, 'edit'])
        ->name('student.password.setup');
    Route::put('student/password/setup', [InitialPasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('student.password.update');
});

Route::middleware(['auth', 'verified', 'active', 'password.changed'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::middleware('starter.permission:'.Permission::SubmitIncidents->value)->group(function () {
        Route::get('incidents', [StudentIncidentController::class, 'index'])->name('incidents.index');
        Route::get('incidents/create', [StudentIncidentController::class, 'create'])->name('incidents.create');
        Route::post('incidents', [StudentIncidentController::class, 'store'])
            ->middleware('throttle:10,1')
            ->name('incidents.store');
        Route::get('incidents/{incident:reference_code}', [StudentIncidentController::class, 'show'])
            ->name('incidents.show');
        Route::get('incidents/{incident:reference_code}/evidence/{evidence}', [StudentIncidentEvidenceController::class, 'show'])
            ->name('incidents.evidence.show');
    });

    Route::prefix('admin')
        ->name('admin.')
        ->middleware([
            'starter.permission:'.Permission::AccessAdmin->value,
        ])
        ->group(function () {
            Route::get('dashboard', AdminDashboardController::class)->name('dashboard');

            Route::middleware('starter.permission:'.Permission::ManageIncidents->value)->group(function () {
                Route::get('incidents', [AdminIncidentController::class, 'index'])->name('incidents.index');
                Route::get('incidents/history', [AdminIncidentController::class, 'history'])->name('incidents.history');
                Route::get('incidents/export', [AdminIncidentController::class, 'export'])
                    ->middleware('starter.permission:'.Permission::ExportIncidents->value)
                    ->name('incidents.export');
                Route::get('incidents/{incident:reference_code}', [AdminIncidentController::class, 'show'])
                    ->name('incidents.show');
                Route::patch('incidents/{incident:reference_code}/status', [AdminIncidentController::class, 'updateStatus'])
                    ->name('incidents.status');
                Route::post('incidents/{incident:reference_code}/notes', [AdminIncidentController::class, 'storeNote'])
                    ->name('incidents.notes');
                Route::post('incidents/{incident:reference_code}/resend-notification', [AdminIncidentController::class, 'resendNotification'])
                    ->middleware('throttle:6,1')
                    ->name('incidents.resend-notification');
                Route::get('incidents/{incident:reference_code}/print', [AdminIncidentController::class, 'print'])
                    ->name('incidents.print');
                Route::get('incidents/{incident:reference_code}/evidence/{evidence}', [AdminIncidentEvidenceController::class, 'show'])
                    ->name('incidents.evidence.show');
                Route::delete('incidents/{incident:reference_code}', [AdminIncidentController::class, 'destroy'])
                    ->name('incidents.destroy');
            });

            Route::middleware('starter.permission:'.Permission::ManageStudents->value)->group(function () {
                Route::get('students', [AdminStudentController::class, 'index'])->name('students.index');
                Route::post('students', [AdminStudentController::class, 'store'])->name('students.store');
                Route::get('students/template', [AdminStudentController::class, 'downloadTemplate'])->name('students.template');
                Route::post('students/import/preview', [AdminStudentController::class, 'previewImport'])->name('students.import.preview');
                Route::post('students/import', [AdminStudentController::class, 'commitImport'])->name('students.import.commit');
                Route::patch('students/{student}', [AdminStudentController::class, 'update'])->name('students.update');
                Route::post('students/{student}/reset-password', [AdminStudentController::class, 'resetPassword'])->name('students.reset-password');
                Route::patch('students/{student}/status', [AdminStudentController::class, 'toggleStatus'])->name('students.status');
                Route::delete('students/{student}', [AdminStudentController::class, 'destroy'])->name('students.destroy');
            });
        });
});

require __DIR__.'/settings.php';
