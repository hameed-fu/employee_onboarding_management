<?php

use App\Models\Onboarding;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Migrate existing column-based statuses to the new onboarding_field_statuses table
        Onboarding::query()->with('fieldStatuses')->chunk(50, function ($onboardings) {
            foreach ($onboardings as $o) {
                $statusFields = array_merge(
                    Onboarding::$personalFields,
                    Onboarding::$onboardingDocFields,
                    Onboarding::$employmentDocFields,
                );

                foreach ($statusFields as $field) {
                    $statusCol = $field . '_status';
                    $notesCol = $field . '_notes';
                    $reuploadCol = $field . '_reupload';
                    $verifiedAtCol = $field . '_verified_at';

                    // Skip if no column data exists
                    if (!array_key_exists($statusCol, $o->getAttributes())) {
                        continue;
                    }

                    if ($o->$statusCol === null || $o->$statusCol === 'pending') {
                        continue;
                    }

                    $o->fieldStatuses()->updateOrCreate(
                        ['field' => $field],
                        [
                            'status' => $o->$statusCol ?? 'pending',
                            'notes' => $o->$notesCol ?? null,
                            'reupload' => (bool) ($o->$reuploadCol ?? false),
                            'verified_at' => $o->$verifiedAtCol ?? null,
                        ]
                    );
                }
            }
        });
    }

    public function down(): void
    {
        // Cannot reliably reverse data migration
    }
};
