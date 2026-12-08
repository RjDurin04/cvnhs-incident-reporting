<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('incidents', function (Blueprint $table) {
            $table->text('dismissal_reason')->nullable()->after('findings');
            $table->timestamp('viewed_at')->nullable()->after('resolved_at');
            $table->index(['viewed_at', 'status']);
        });

        DB::table('incidents')
            ->whereNotNull('reviewed_at')
            ->update(['viewed_at' => DB::raw('reviewed_at')]);
    }

    public function down(): void
    {
        Schema::table('incidents', function (Blueprint $table) {
            $table->dropIndex(['viewed_at', 'status']);
            $table->dropColumn(['dismissal_reason', 'viewed_at']);
        });
    }
};
