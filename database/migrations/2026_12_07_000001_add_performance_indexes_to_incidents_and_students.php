<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('incidents', function (Blueprint $table) {
            $table->index(['reporter_id', 'created_at'], 'incidents_reporter_created_idx');
        });

        Schema::table('incident_status_logs', function (Blueprint $table) {
            $table->index(['incident_id', 'created_at'], 'incident_status_logs_incident_created_idx');
        });

        Schema::table('incident_notes', function (Blueprint $table) {
            $table->index(['incident_id', 'created_at'], 'incident_notes_incident_created_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->index(['status', 'lrn'], 'users_status_lrn_idx');
        });
    }

    public function down(): void
    {
        Schema::table('incidents', function (Blueprint $table) {
            $table->dropIndex('incidents_reporter_created_idx');
        });

        Schema::table('incident_status_logs', function (Blueprint $table) {
            $table->dropIndex('incident_status_logs_incident_created_idx');
        });

        Schema::table('incident_notes', function (Blueprint $table) {
            $table->dropIndex('incident_notes_incident_created_idx');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex('users_status_lrn_idx');
        });
    }
};
