<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add employee_id to users
        Schema::table('users', function (Blueprint $table) {
            $table->string('employee_id', 20)->nullable()->unique()->after('id');
        });

        Schema::table('onboardings', function (Blueprint $table) {
            // Reference contacts (3 references)
            $table->string('ref1_name')->nullable()->after('emergency_contact_number');
            $table->string('ref1_title')->nullable()->after('ref1_name');
            $table->string('ref1_company')->nullable()->after('ref1_title');
            $table->string('ref1_email')->nullable()->after('ref1_company');
            $table->string('ref1_phone')->nullable()->after('ref1_email');

            $table->string('ref2_name')->nullable()->after('ref1_phone');
            $table->string('ref2_title')->nullable()->after('ref2_name');
            $table->string('ref2_company')->nullable()->after('ref2_title');
            $table->string('ref2_email')->nullable()->after('ref2_company');
            $table->string('ref2_phone')->nullable()->after('ref2_email');

            $table->string('ref3_name')->nullable()->after('ref2_phone');
            $table->string('ref3_title')->nullable()->after('ref3_name');
            $table->string('ref3_company')->nullable()->after('ref3_title');
            $table->string('ref3_email')->nullable()->after('ref3_company');
            $table->string('ref3_phone')->nullable()->after('ref3_email');

            // Visa
            $table->string('visa_path')->nullable()->after('passport_path');
            $table->string('visa_type')->nullable()->after('visa_path');

            // Work Authorization
            $table->string('work_authorization_path')->nullable()->after('visa_type');

            // Multiple PG Transcripts (store as JSON array of paths)
            $table->json('pg_transcripts')->nullable()->after('pg_transcript_path');

            // Background check consent
            $table->boolean('background_check_consent')->default(false)->after('work_authorization_path');
            $table->string('background_check_status')->default('pending')->after('background_check_consent');

            // Drug test
            $table->string('drug_test_link')->nullable()->after('background_check_status');
            $table->string('drug_test_status')->default('pending')->after('drug_test_link');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('employee_id');
        });

        Schema::table('onboardings', function (Blueprint $table) {
            $table->dropColumn([
                'ref1_name', 'ref1_title', 'ref1_company', 'ref1_email', 'ref1_phone',
                'ref2_name', 'ref2_title', 'ref2_company', 'ref2_email', 'ref2_phone',
                'ref3_name', 'ref3_title', 'ref3_company', 'ref3_email', 'ref3_phone',
                'visa_path', 'visa_type',
                'work_authorization_path',
                'pg_transcripts',
                'background_check_consent', 'background_check_status',
                'drug_test_link', 'drug_test_status',
            ]);
        });
    }
};
