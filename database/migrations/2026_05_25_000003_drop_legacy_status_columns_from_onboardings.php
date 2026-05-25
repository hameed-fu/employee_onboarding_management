<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('onboardings', function (Blueprint $table) {
            $columns = [
                'first_name_status', 'last_name_status', 'date_of_birth_status',
                'photo_status', 'home_address_status', 'email_status',
                'contact_number_status', 'emergency_contact_status',
                'resume_status', 'cover_letter_status', 'ug_degree_status',
                'ug_transcript_status', 'pg_degree_status', 'pg_transcript_status',
                'government_id_1_status', 'government_id_2_status',
                'passport_status', 'work_history_status',
                'offer_letter_status', 'direct_deposit_status',
                'w4_form_status', 'i9_form_status', 'local_tax_form_status',

                'first_name_notes', 'last_name_notes', 'date_of_birth_notes',
                'photo_notes', 'home_address_notes', 'email_notes',
                'contact_number_notes', 'emergency_contact_notes',
                'resume_notes', 'cover_letter_notes', 'ug_degree_notes',
                'ug_transcript_notes', 'pg_degree_notes', 'pg_transcript_notes',
                'government_id_1_notes', 'government_id_2_notes',
                'passport_notes', 'work_history_notes',
                'offer_letter_notes', 'direct_deposit_notes',
                'w4_form_notes', 'i9_form_notes', 'local_tax_form_notes',

                'first_name_reupload', 'last_name_reupload', 'date_of_birth_reupload',
                'photo_reupload', 'home_address_reupload', 'email_reupload',
                'contact_number_reupload', 'emergency_contact_reupload',
                'resume_reupload', 'cover_letter_reupload',
                'ug_degree_reupload', 'ug_transcript_reupload',
                'pg_degree_reupload', 'pg_transcript_reupload',
                'government_id_1_reupload', 'government_id_2_reupload',
                'passport_reupload', 'work_history_reupload',
                'offer_letter_reupload', 'direct_deposit_reupload',
                'w4_form_reupload', 'i9_form_reupload', 'local_tax_form_reupload',

                'first_name_verified_at', 'last_name_verified_at', 'date_of_birth_verified_at',
                'photo_verified_at', 'home_address_verified_at', 'email_verified_at',
                'contact_number_verified_at', 'emergency_contact_verified_at',
                'resume_verified_at', 'cover_letter_verified_at',
                'ug_transcript_verified_at', 'pg_transcript_verified_at',
                'government_id_1_verified_at', 'government_id_2_verified_at',
                'passport_verified_at', 'work_history_verified_at',
                'offer_letter_verified_at', 'direct_deposit_verified_at',
                'w4_form_verified_at', 'i9_form_verified_at', 'local_tax_form_verified_at',
            ];

            // Only drop columns that exist
            foreach ($columns as $col) {
                if (Schema::hasColumn('onboardings', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }

    public function down(): void
    {
        // Columns were originally added by the removed migration.
        // Re-adding is impractical — run migrations fresh if needed.
    }
};
