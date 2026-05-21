<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('onboarding_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->integer('current_step')->default(1);
            $table->boolean('personal_info_completed')->default(false);
            $table->boolean('employee_docs_completed')->default(false);
            $table->boolean('employment_docs_completed')->default(false);
            $table->boolean('policies_completed')->default(false);
            $table->enum('status', ['draft', 'submitted', 'under_review', 'approved', 'rejected'])->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('review_notes')->nullable();

            // Step 1: Employee Information
            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('photo_path')->nullable();
            $table->text('home_address')->nullable();
            $table->string('email')->nullable();
            $table->string('contact_number')->nullable();
            $table->string('emergency_contact_name')->nullable();
            $table->string('emergency_contact_number')->nullable();

            // Step 2: Personal Documents
            $table->string('resume_path')->nullable();
            $table->string('cover_letter_path')->nullable();
            $table->string('ug_degree')->nullable();
            $table->string('ug_transcript_path')->nullable();
            $table->string('pg_degree')->nullable();
            $table->string('pg_transcript_path')->nullable();
            $table->string('id_type')->nullable();
            $table->string('government_id_1_path')->nullable();
            $table->string('ssn_path')->nullable();
            $table->string('passport_path')->nullable();
            $table->string('work_history_path')->nullable();

            // Step 3: Tax & Employment Forms
            $table->string('offer_letter_path')->nullable();
            $table->string('direct_deposit_path')->nullable();
            $table->string('w4_form_path')->nullable();
            $table->string('i9_form_path')->nullable();
            $table->string('local_tax_form_path')->nullable();

            // Step 4: Policy Sign-off
            $table->boolean('policy_acknowledgement')->default(false);
            $table->timestamp('policy_signed_at')->nullable();

            // Additional fields
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('onboarding_submissions');
    }
};