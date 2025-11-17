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
        // Drop the old foreign key constraint
        Schema::table('applications', function (Blueprint $table) {
            $table->dropForeign(['job_id']);
        });

        // Add the correct foreign key constraint to job_postings table
        Schema::table('applications', function (Blueprint $table) {
            $table->foreign('job_id')
                  ->references('id')
                  ->on('job_postings')
                  ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert back to the old (incorrect) foreign key
        Schema::table('applications', function (Blueprint $table) {
            $table->dropForeign(['job_id']);
        });

        Schema::table('applications', function (Blueprint $table) {
            $table->foreign('job_id')
                  ->references('id')
                  ->on('jobs')
                  ->onDelete('cascade');
        });
    }
};
