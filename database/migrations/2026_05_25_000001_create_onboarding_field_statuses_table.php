<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('onboarding_field_statuses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('onboarding_id')->constrained()->cascadeOnDelete();
            $table->string('field');
            $table->string('status')->default('pending');
            $table->text('notes')->nullable();
            $table->boolean('reupload')->default(false);
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->unique(['onboarding_id', 'field']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('onboarding_field_statuses');
    }
};
