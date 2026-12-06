<?php

namespace App\Enums;

enum Permission: string
{
    case AccessAdmin = 'admin.access';
    case ViewUsers = 'users.view';
    case ManageUsers = 'users.manage';
    case ViewReports = 'reports.view';
    case ManageSettings = 'settings.manage';
    case SubmitIncidents = 'incidents.submit';
    case ViewOwnIncidents = 'incidents.view_own';
    case ManageIncidents = 'incidents.manage';
    case ExportIncidents = 'incidents.export';
    case ManageStudents = 'students.manage';

    public function label(): string
    {
        return match ($this) {
            self::AccessAdmin => 'Access admin area',
            self::ViewUsers => 'View users',
            self::ManageUsers => 'Manage users',
            self::ViewReports => 'View reports',
            self::ManageSettings => 'Manage settings',
            self::SubmitIncidents => 'Submit incident reports',
            self::ViewOwnIncidents => 'View own incident reports',
            self::ManageIncidents => 'Manage incident reports',
            self::ExportIncidents => 'Export and print incident reports',
            self::ManageStudents => 'Manage student accounts',
        };
    }
}
