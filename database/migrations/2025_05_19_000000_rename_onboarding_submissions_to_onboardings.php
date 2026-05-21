<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('onboarding_submissions', 'onboardings');
    }

    public function down(): void
    {
        Schema::rename('onboardings', 'onboarding_submissions');
    }
};