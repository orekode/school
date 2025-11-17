<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Add category_id to job_postings table
        if (!Schema::hasColumn('job_postings', 'category_id')) {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->foreignId('category_id')->nullable()->after('id')->constrained('categories')->nullOnDelete();
                $table->index('category_id');
            });
        }

        // Add category_id to service_offerings table (if exists)
        if (Schema::hasTable('service_offerings') && !Schema::hasColumn('service_offerings', 'category_id')) {
            Schema::table('service_offerings', function (Blueprint $table) {
                $table->foreignId('category_id')->nullable()->after('id')->constrained('categories')->nullOnDelete();
                $table->index('category_id');
            });
        }

        // Add category_id to tutorials table
        if (!Schema::hasColumn('tutorials', 'category_id')) {
            Schema::table('tutorials', function (Blueprint $table) {
                $table->foreignId('category_id')->nullable()->after('id')->constrained('categories')->nullOnDelete();
                $table->index('category_id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('job_postings', 'category_id')) {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->dropForeign(['category_id']);
                $table->dropColumn('category_id');
            });
        }

        if (Schema::hasTable('service_offerings') && Schema::hasColumn('service_offerings', 'category_id')) {
            Schema::table('service_offerings', function (Blueprint $table) {
                $table->dropForeign(['category_id']);
                $table->dropColumn('category_id');
            });
        }

        if (Schema::hasColumn('tutorials', 'category_id')) {
            Schema::table('tutorials', function (Blueprint $table) {
                $table->dropForeign(['category_id']);
                $table->dropColumn('category_id');
            });
        }
    }
};
