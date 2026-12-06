<?php

namespace App\Http\Controllers;

use App\Enums\IncidentCategory;
use App\Enums\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('welcome', [
            'categories' => IncidentCategory::options(),
            'canSubmitIncident' => $user?->can(Permission::SubmitIncidents->value) ?? false,
            'canAccessAdmin' => $user?->can(Permission::AccessAdmin->value) ?? false,
        ]);
    }
}
