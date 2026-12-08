<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserStatus;
use App\Features\Students\Actions\CreateStudentAction;
use App\Features\Students\Actions\CreateStudentsBulkAction;
use App\Features\Students\Actions\DeleteStudentAction;
use App\Features\Students\Actions\ResetStudentPasswordAction;
use App\Features\Students\Actions\ToggleStudentStatusAction;
use App\Features\Students\Actions\UpdateStudentAction;
use App\Features\Students\Data\CsvPreviewRowData;
use App\Features\Students\Data\StudentData;
use App\Features\Students\Jobs\ImportStudentsJob;
use App\Features\Students\Queries\AdminStudentIndexQuery;
use App\Features\Students\Services\StudentCsvParser;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ImportStudentsCsvRequest;
use App\Http\Requests\Admin\StoreStudentRequest;
use App\Http\Requests\Admin\UpdateStudentRequest;
use App\Models\StudentProfile;
use App\Support\SecuritySettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentController extends Controller
{
    public function index(Request $request, AdminStudentIndexQuery $query): Response
    {
        Gate::authorize('viewAny', StudentProfile::class);

        $filters = $request->only(['search', 'status']);
        $paginator = $query->execute($filters);

        return Inertia::render('admin/students/index', [
            'students' => $paginator->through(
                fn (StudentProfile $profile): array => StudentData::fromModel($profile)->toArray(),
            ),
            'filters' => [
                'search' => (string) ($filters['search'] ?? ''),
                'status' => (string) ($filters['status'] ?? ''),
            ],
            'importPreview' => $request->session()->get('student_import_preview'),
            'canDeleteRecords' => SecuritySettings::canDeleteRecords(),
        ]);
    }

    public function store(StoreStudentRequest $request, CreateStudentAction $createStudent): RedirectResponse
    {
        Gate::authorize('create', StudentProfile::class);

        $profile = $createStudent->execute($request->validated(), $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf(
                'Student account created for %s (Username/LRN: %s).',
                $profile->fullName(),
                $profile->lrn,
            ),
        ]);

        return redirect()->route('admin.students.index');
    }

    public function previewImport(ImportStudentsCsvRequest $request, StudentCsvParser $parser): RedirectResponse
    {
        Gate::authorize('create', StudentProfile::class);

        $result = $parser->parse($request->file('csv_file'));

        return redirect()
            ->route('admin.students.index')
            ->with('student_import_preview', [
                'rows' => array_map(
                    fn (CsvPreviewRowData $row): array => $row->toArray(),
                    $result['rows'],
                ),
                'summary' => $result['summary'],
            ]);
    }

    public function commitImport(
        ImportStudentsCsvRequest $request,
        StudentCsvParser $parser,
        CreateStudentsBulkAction $bulkCreate,
    ): RedirectResponse {
        Gate::authorize('create', StudentProfile::class);

        $parsed = $parser->parse($request->file('csv_file'));
        $validRows = array_values(array_filter(
            $parsed['rows'],
            fn (CsvPreviewRowData $row): bool => $row->status === 'valid',
        ));
        $skippedCount = count($parsed['rows']) - count($validRows);

        $request->session()->forget('student_import_preview');

        if (count($validRows) > CreateStudentsBulkAction::SYNC_IMPORT_LIMIT) {
            $payload = array_map(
                fn (CsvPreviewRowData $row): array => [
                    'row_number' => $row->rowNumber,
                    'lrn' => $row->lrn,
                    'first_name' => $row->firstName,
                    'middle_name' => $row->middleName,
                    'last_name' => $row->lastName,
                    'suffix' => $row->suffix,
                    'birthday' => $row->birthday,
                    'email' => $row->email,
                ],
                $validRows,
            );

            ImportStudentsJob::dispatch($payload, $request->user()?->getKey(), $skippedCount);

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => sprintf(
                    'Queued %d student account(s) for background creation (%d skipped). Refresh shortly to view newly created accounts.',
                    count($validRows),
                    $skippedCount,
                ),
            ]);

            return redirect()->route('admin.students.index');
        }

        $result = $bulkCreate->execute($parsed['rows'], $request->user());

        Inertia::flash('toast', [
            'type' => $result['created'] > 0 ? 'success' : 'warning',
            'message' => sprintf(
                'Bulk import complete: %d student account(s) created, %d skipped.',
                $result['created'],
                $result['skipped'],
            ),
        ]);

        return redirect()->route('admin.students.index');
    }

    public function update(
        UpdateStudentRequest $request,
        StudentProfile $student,
        UpdateStudentAction $updateStudent,
    ): RedirectResponse {
        Gate::authorize('update', $student);

        $updated = $updateStudent->execute($student, $request->validated(), $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf(
                'Student account for %s (LRN: %s) updated.',
                $updated->fullName(),
                $updated->lrn,
            ),
        ]);

        return back();
    }

    public function resetPassword(
        Request $request,
        StudentProfile $student,
        ResetStudentPasswordAction $resetPassword,
    ): RedirectResponse {
        Gate::authorize('resetPassword', $student);

        $resetPassword->execute($student, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf('Password for %s reset to default (lastname_yyyymmdd).', $student->lrn),
        ]);

        return back();
    }

    public function toggleStatus(
        Request $request,
        StudentProfile $student,
        ToggleStudentStatusAction $toggleStatus,
    ): RedirectResponse {
        Gate::authorize('update', $student);

        $nextStatus = $toggleStatus->execute($student, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf(
                'Student %s is now %s.',
                $student->lrn,
                $nextStatus === UserStatus::Active ? 'Active' : 'Inactive',
            ),
        ]);

        return back();
    }

    public function destroy(
        Request $request,
        StudentProfile $student,
        DeleteStudentAction $deleteStudent,
    ): RedirectResponse {
        Gate::authorize('delete', $student);

        $deleted = $deleteStudent->execute($student, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf(
                'Student account for %s (LRN: %s) has been deleted.',
                $deleted['full_name'],
                $deleted['lrn'],
            ),
        ]);

        return redirect()->route('admin.students.index');
    }

    public function downloadTemplate(): StreamedResponse
    {
        Gate::authorize('create', StudentProfile::class);

        return response()->streamDownload(function (): void {
            $handle = fopen('php://output', 'w');

            if ($handle === false) {
                return;
            }

            fputcsv($handle, ['LRN', 'firstname', 'middle name', 'lastname', 'suffix', 'birthday', 'email']);
            fputcsv($handle, ['123456789012', 'Juan', 'Santos', 'Diaz', '', '2002-12-25', 'juan.diaz@example.com']);
            fputcsv($handle, ['123456789013', 'Maria', '', 'Dela Cruz', 'Jr.', '2008-05-14', '']);

            fclose($handle);
        }, 'cvnhs-students-import-template.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
