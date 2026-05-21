<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('onboardings', function (Blueprint $table) {
            $table->renameColumn('ssn_path', 'government_id_2_path');
        });

        Schema::table('onboardings', function (Blueprint $table) {
            $table->renameColumn('ssn_status', 'government_id_2_status');
            $table->renameColumn('ssn_notes', 'government_id_2_notes');
            $table->renameColumn('ssn_reupload', 'government_id_2_reupload');
        });

        Schema::table('onboardings', function (Blueprint $table) {
            $table->renameColumn('id_type', 'government_id_1_type');
        });

        Schema::table('onboardings', function (Blueprint $table) {
            $table->string('government_id_2_type')->nullable()->after('government_id_1_type');
            $table->timestamp('first_name_verified_at')->nullable()->after('first_name_status');
            $table->timestamp('last_name_verified_at')->nullable()->after('last_name_status');
            $table->timestamp('date_of_birth_verified_at')->nullable()->after('date_of_birth_status');
            $table->timestamp('photo_verified_at')->nullable()->after('photo_status');
            $table->timestamp('home_address_verified_at')->nullable()->after('home_address_status');
            $table->timestamp('email_verified_at')->nullable()->after('email_status');
            $table->timestamp('contact_number_verified_at')->nullable()->after('contact_number_status');
            $table->timestamp('emergency_contact_verified_at')->nullable()->after('emergency_contact_status');
            $table->timestamp('resume_verified_at')->nullable()->after('resume_status');
            $table->timestamp('cover_letter_verified_at')->nullable()->after('cover_letter_status');
            $table->timestamp('ug_transcript_verified_at')->nullable()->after('ug_transcript_status');
            $table->timestamp('pg_transcript_verified_at')->nullable()->after('pg_transcript_status');
            $table->timestamp('government_id_1_verified_at')->nullable()->after('government_id_1_status');
            $table->timestamp('government_id_2_verified_at')->nullable()->after('government_id_2_status');
            $table->timestamp('passport_verified_at')->nullable()->after('passport_status');
            $table->timestamp('work_history_verified_at')->nullable()->after('work_history_status');
            $table->timestamp('offer_letter_verified_at')->nullable()->after('offer_letter_status');
            $table->timestamp('direct_deposit_verified_at')->nullable()->after('direct_deposit_status');
            $table->timestamp('w4_form_verified_at')->nullable()->after('w4_form_status');
            $table->timestamp('i9_form_verified_at')->nullable()->after('i9_form_status');
            $table->timestamp('local_tax_form_verified_at')->nullable()->after('local_tax_form_status');
        });
    }

    public function down(): void
    {
        Schema::table('onboardings', function (Blueprint $table) {
            $table->dropColumn([
                'government_id_2_type',
                'first_name_verified_at', 'last_name_verified_at', 'date_of_birth_verified_at',
                'photo_verified_at', 'home_address_verified_at', 'email_verified_at',
                'contact_number_verified_at', 'emergency_contact_verified_at',
                'resume_verified_at', 'cover_letter_verified_at',
                'ug_transcript_verified_at', 'pg_transcript_verified_at',
                'government_id_1_verified_at', 'government_id_2_verified_at',
                'passport_verified_at', 'work_history_verified_at',
                'offer_letter_verified_at', 'direct_deposit_verified_at',
                'w4_form_verified_at', 'i9_form_verified_at', 'local_tax_form_verified_at',
            ]);
        });

        Schema::table('onboardings', function (Blueprint $table) {
            $table->renameColumn('government_id_1_type', 'id_type');
        });

        Schema::table('onboardings', function (Blueprint $table) {
            $table->renameColumn('government_id_2_path', 'ssn_path');
            $table->renameColumn('government_id_2_status', 'ssn_status');
            $table->renameColumn('government_id_2_notes', 'ssn_notes');
            $table->renameColumn('government_id_2_reupload', 'ssn_reupload');
        });
    }
};
