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
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone')->nullable()->after('email');
            $table->string('location')->nullable()->after('phone');
            $table->enum('role', ['student', 'instructor', 'admin'])->default('student')->after('location');
            $table->enum('status', ['active', 'suspended', 'pending'])->default('pending')->after('role');
            $table->string('avatar')->nullable()->after('status');
            $table->timestamp('email_verified_at')->nullable()->change();
            $table->softDeletes();

            // Indexes
            $table->index('role');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'location', 'role', 'status', 'avatar']);
            $table->dropSoftDeletes();
            $table->dropIndex(['role']);
            $table->dropIndex(['status']);
        });
    }
};
