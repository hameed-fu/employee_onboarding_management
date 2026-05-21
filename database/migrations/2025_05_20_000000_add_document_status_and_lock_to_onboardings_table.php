<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('onboardings', function (Blueprint $table) {
            // HR Lock Mechanism
            $table->boolean('is_locked')->default(false)->after('status');
            $table->timestamp('locked_at')->nullable()->after('is_locked');
            $table->foreignId('locked_by')->nullable()->constrained('users')->onDelete('set null')->after('locked_at');
            $table->timestamp('verified_at')->nullable()->after('locked_by');

            // Document Status Fields (Employee Information)
            $table->string('first_name_status')->default('pending')->after('locked_at');
            $table->string('last_name_status')->default('pending')->after('first_name_status');
            $table->string('date_of_birth_status')->default('pending')->after('last_name_status');
            $table->string('photo_status')->default('pending')->after('date_of_birth_status');
            $table->string('home_address_status')->default('pending')->after('photo_status');
            $table->string('email_status')->default('pending')->after('home_address_status');
            $table->string('contact_number_status')->default('pending')->after('email_status');
            $table->string('emergency_contact_status')->default('pending')->after('contact_number_status');

            // Personal Documents Status
            $table->string('resume_status')->default('pending')->after('emergency_contact_status');
            $table->string('cover_letter_status')->default('pending')->after('resume_status');
            $table->string('ug_degree_status')->default('pending')->after('cover_letter_status');
            $table->string('ug_transcript_status')->default('pending')->after('ug_degree_status');
            $table->string('pg_degree_status')->default('pending')->after('ug_transcript_status');
            $table->string('pg_transcript_status')->default('pending')->after('pg_degree_status');
            $table->string('government_id_1_status')->default('pending')->after('pg_transcript_status');
            $table->string('ssn_status')->default('pending')->after('government_id_1_status');
            $table->string('passport_status')->default('pending')->after('ssn_status');
            $table->string('work_history_status')->default('pending')->after('passport_status');

            // Employment Documents Status
            $table->string('offer_letter_status')->default('pending')->after('work_history_status');
            $table->string('direct_deposit_status')->default('pending')->after('offer_letter_status');
            $table->string('w4_form_status')->default('pending')->after('direct_deposit_status');
            $table->string('i9_form_status')->default('pending')->after('w4_form_status');
            $table->string('local_tax_form_status')->default('pending')->after('i9_form_status');

            // HR Notes per Document
            $table->text('first_name_notes')->nullable()->after('first_name_status');
            $table->text('last_name_notes')->nullable()->after('last_name_status');
            $table->text('date_of_birth_notes')->nullable()->after('date_of_birth_status');
            $table->text('photo_notes')->nullable()->after('photo_status');
            $table->text('home_address_notes')->nullable()->after('home_address_status');
            $table->text('email_notes')->nullable()->after('email_status');
            $table->text('contact_number_notes')->nullable()->after('contact_number_status');
            $table->text('emergency_contact_notes')->nullable()->after('emergency_contact_status');

            $table->text('resume_notes')->nullable()->after('resume_status');
            $table->text('cover_letter_notes')->nullable()->after('cover_letter_status');
            $table->text('ug_degree_notes')->nullable()->after('ug_degree_status');
            $table->text('ug_transcript_notes')->nullable()->after('ug_transcript_status');
            $table->text('pg_degree_notes')->nullable()->after('pg_degree_status');
            $table->text('pg_transcript_notes')->nullable()->after('pg_transcript_status');
            $table->text('government_id_1_notes')->nullable()->after('government_id_1_status');
            $table->text('ssn_notes')->nullable()->after('ssn_status');
            $table->text('passport_notes')->nullable()->after('passport_status');
            $table->text('work_history_notes')->nullable()->after('work_history_status');

            $table->text('offer_letter_notes')->nullable()->after('offer_letter_status');
            $table->text('direct_deposit_notes')->nullable()->after('direct_deposit_status');
            $table->text('w4_form_notes')->nullable()->after('w4_form_status');
            $table->text('i9_form_notes')->nullable()->after('i9_form_status');
            $table->text('local_tax_form_notes')->nullable()->after('local_tax_form_status');

            // Re-upload Enabled Flags (HR can enable re-upload for specific rejected items)
            $table->boolean('first_name_reupload')->default(false)->after('first_name_notes');
            $table->boolean('last_name_reupload')->default(false)->after('last_name_notes');
            $table->boolean('date_of_birth_reupload')->default(false)->after('date_of_birth_notes');
            $table->boolean('photo_reupload')->default(false)->after('photo_notes');
            $table->boolean('home_address_reupload')->default(false)->after('home_address_notes');
            $table->boolean('email_reupload')->default(false)->after('email_notes');
            $table->boolean('contact_number_reupload')->default(false)->after('contact_number_notes');
            $table->boolean('emergency_contact_reupload')->default(false)->after('emergency_contact_notes');

            $table->boolean('resume_reupload')->default(false)->after('resume_notes');
            $table->boolean('cover_letter_reupload')->default(false)->after('cover_letter_notes');
            $table->boolean('ug_degree_reupload')->default(false)->after('ug_degree_notes');
            $table->boolean('ug_transcript_reupload')->default(false)->after('ug_transcript_notes');
            $table->boolean('pg_degree_reupload')->default(false)->after('pg_degree_notes');
            $table->boolean('pg_transcript_reupload')->default(false)->after('pg_transcript_notes');
            $table->boolean('government_id_1_reupload')->default(false)->after('government_id_1_notes');
            $table->boolean('ssn_reupload')->default(false)->after('ssn_notes');
            $table->boolean('passport_reupload')->default(false)->after('passport_notes');
            $table->boolean('work_history_reupload')->default(false)->after('work_history_notes');

            $table->boolean('offer_letter_reupload')->default(false)->after('offer_letter_notes');
            $table->boolean('direct_deposit_reupload')->default(false)->after('direct_deposit_notes');
            $table->boolean('w4_form_reupload')->default(false)->after('w4_form_notes');
            $table->boolean('i9_form_reupload')->default(false)->after('i9_form_notes');
            $table->boolean('local_tax_form_reupload')->default(false)->after('local_tax_form_notes');
        });
    }

    public function down(): void
    {
        Schema::table('onboardings', function (Blueprint $table) {
            $table->dropColumn([
                'is_locked', 'locked_at', 'locked_by', 'verified_at',
                'first_name_status', 'last_name_status', 'date_of_birth_status',
                'photo_status', 'home_address_status', 'email_status',
                'contact_number_status', 'emergency_contact_status',
                'resume_status', 'cover_letter_status', 'ug_degree_status',
                'ug_transcript_status', 'pg_degree_status', 'pg_transcript_status',
                'government_id_1_status', 'ssn_status', 'passport_status',
                'work_history_status', 'offer_letter_status', 'direct_deposit_status',
                'w4_form_status', 'i9_form_status', 'local_tax_form_status',
                'first_name_notes', 'last_name_notes', 'date_of_birth_notes',
                'photo_notes', 'home_address_notes', 'email_notes',
                'contact_number_notes', 'emergency_contact_notes',
                'resume_notes', 'cover_letter_notes', 'ug_degree_notes',
                'ug_transcript_notes', 'pg_degree_notes', 'pg_transcript_notes',
                'government_id_1_notes', 'ssn_notes', 'passport_notes',
                'work_history_notes', 'offer_letter_notes', 'direct_deposit_notes',
                'w4_form_notes', 'i9_form_notes', 'local_tax_form_notes',
                'first_name_reupload', 'last_name_reupload', 'date_of_birth_reupload',
                'photo_reupload', 'home_address_reupload', 'email_reupload',
                'contact_number_reupload', 'emergency_contact_reupload',
                'resume_reupload', 'cover_letter_reupload', 'ug_degree_reupload',
                'ug_transcript_reupload', 'pg_degree_reupload', 'pg_transcript_reupload',
                'government_id_1_reupload', 'ssn_reupload', 'passport_reupload',
                'work_history_reupload', 'offer_letter_reupload', 'direct_deposit_reupload',
                'w4_form_reupload', 'i9_form_reupload', 'local_tax_form_reupload',
            ]);
        });
    }
};