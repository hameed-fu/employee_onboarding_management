<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Onboarding extends Model
{
    use HasFactory;

    protected $table = 'onboardings';

    protected $fillable = [
        'user_id',
        'current_step',
        'personal_info_completed',
        'employee_docs_completed',
        'employment_docs_completed',
        'policies_completed',
        'status',
        'is_locked',
        'locked_at',
        'locked_by',
        'verified_at',
        'submitted_at',
        'reviewed_by',
        'review_notes',

        // Personal information
        'first_name', 'last_name', 'date_of_birth', 'photo_path',
        'home_address', 'email', 'contact_number',
        'emergency_contact_name', 'emergency_contact_number',

        // Reference contacts
        'ref1_name', 'ref1_title', 'ref1_company', 'ref1_email', 'ref1_phone',
        'ref2_name', 'ref2_title', 'ref2_company', 'ref2_email', 'ref2_phone',
        'ref3_name', 'ref3_title', 'ref3_company', 'ref3_email', 'ref3_phone',

        // Onboarding documents
        'resume_path', 'cover_letter_path',
        'ug_degree', 'ug_transcript_path',
        'pg_degree', 'pg_transcript_path',
        'government_id_1_type', 'government_id_1_path',
        'government_id_2_type', 'government_id_2_path',
        'passport_path', 'work_history_path',
        'visa_path', 'visa_type',
        'work_authorization_path',
        'pg_transcripts',
        'background_check_consent', 'background_check_status',
        'drug_test_link', 'drug_test_status',

        // Employment documents
        'offer_letter_path', 'direct_deposit_path',
        'w4_form_path', 'i9_form_path', 'local_tax_form_path',

        // Policy
        'policy_acknowledgement', 'policy_signed_at',
    ];

    protected $casts = [
        'current_step' => 'integer',
        'personal_info_completed' => 'boolean',
        'employee_docs_completed' => 'boolean',
        'employment_docs_completed' => 'boolean',
        'policies_completed' => 'boolean',
        'submitted_at' => 'datetime',
        'policy_acknowledgement' => 'boolean',
        'policy_signed_at' => 'datetime',
        'is_locked' => 'boolean',
        'locked_at' => 'datetime',
        'verified_at' => 'datetime',
        'date_of_birth' => 'date',
        'background_check_consent' => 'boolean',
        'pg_transcripts' => 'array',
    ];

    public const STATUS_DRAFT = 'draft';
    public const STATUS_SUBMITTED = 'submitted';
    public const STATUS_UNDER_REVIEW = 'under_review';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_REJECTED = 'rejected';

    public const DOC_PENDING = 'pending';
    public const DOC_VERIFICATION_PENDING = 'verification_pending';
    public const DOC_VERIFIED = 'verified';
    public const DOC_REJECTED = 'rejected';

    public const STEP_PERSONAL_INFO = 1;
    public const STEP_PERSONAL_DOCS = 2;
    public const STEP_EMPLOYMENT_DOCS = 3;
    public const STEP_POLICY_SIGNOFF = 4;

    /** Personal Information fields (one per verification status). */
    public static array $personalFields = [
        'first_name', 'last_name', 'date_of_birth', 'photo',
        'home_address', 'email', 'contact_number', 'emergency_contact',
        'ref1', 'ref2', 'ref3',
    ];

    /** Onboarding Documents — 11 items per spec. */
    public static array $onboardingDocFields = [
        'resume', 'cover_letter',
        'ug_transcript', 'pg_transcript',
        'government_id_1', 'government_id_2',
        'passport', 'work_history',
        'visa', 'work_authorization',
    ];

    /** Employment Documents — 5 items per spec. */
    public static array $employmentDocFields = [
        'offer_letter', 'direct_deposit', 'w4_form', 'i9_form', 'local_tax_form',
    ];

    /** Document fields that store a dropdown selection alongside the file. */
    public static array $typeFields = [
        'ug_transcript' => 'ug_degree',
        'pg_transcript' => 'pg_degree',
        'government_id_1' => 'government_id_1_type',
        'government_id_2' => 'government_id_2_type',
        'visa' => 'visa_type',
    ];

    /** All document fields that store a file path. */
    public static function allFileFields(): array
    {
        return array_merge(
            ['photo'],
            self::$onboardingDocFields,
            self::$employmentDocFields,
        );
    }

    /** File fields per step — used to compute which step the user should be on. */
    public static array $stepFileFields = [
        1 => ['photo'],
        2 => ['resume', 'cover_letter', 'ug_transcript', 'pg_transcript', 'government_id_1', 'government_id_2', 'passport', 'work_history', 'visa', 'work_authorization'],
        3 => ['offer_letter', 'direct_deposit', 'w4_form', 'i9_form', 'local_tax_form'],
        4 => [],
    ];

    /** Compute the current step based on which file fields are missing. */
    public function computeCurrentStep(): int
    {
        // Step 1: photo must be uploaded
        if (empty($this->photo_path)) {
            return 1;
        }

        // Step 2: all onboarding doc files must be uploaded
        foreach (self::$stepFileFields[2] as $field) {
            if (empty($this->{$field . '_path'})) {
                return 2;
            }
        }

        // Step 3: all employment doc files must be uploaded
        foreach (self::$stepFileFields[3] as $field) {
            if (empty($this->{$field . '_path'})) {
                return 3;
            }
        }

        return 4;
    }

    /** All fields with a verification status row. */
    public static function allStatusFields(): array
    {
        return array_merge(
            self::$personalFields,
            self::$onboardingDocFields,
            self::$employmentDocFields,
        );
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function lockedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'locked_by');
    }

    public function fieldStatuses(): HasMany
    {
        return $this->hasMany(OnboardingFieldStatus::class);
    }

    public function getFieldStatus(string $field): string
    {
        $record = $this->fieldStatuses()->where('field', $field)->first();
        if ($record) {
            return $record->status;
        }
        return self::DOC_PENDING;
    }

    public function setFieldStatus(string $field, string $status, ?string $notes = null, ?bool $reupload = null, $verifiedAt = null): void
    {
        $attrs = ['status' => $status];
        if ($notes !== null) $attrs['notes'] = $notes;
        if ($reupload !== null) $attrs['reupload'] = $reupload;
        if ($verifiedAt !== null) $attrs['verified_at'] = $verifiedAt;
        if ($status === self::DOC_VERIFIED && $verifiedAt === null) {
            $attrs['verified_at'] = now();
        }
        $this->fieldStatuses()->updateOrCreate(['field' => $field], $attrs);
    }

    public function getFieldNotes(string $field): ?string
    {
        return $this->fieldStatuses()->where('field', $field)->first()?->notes;
    }

    public function getFieldReupload(string $field): bool
    {
        return (bool) ($this->fieldStatuses()->where('field', $field)->first()?->reupload ?? false);
    }

    public function getFieldVerifiedAt(string $field)
    {
        return $this->fieldStatuses()->where('field', $field)->first()?->verified_at;
    }

    public function canEdit(): bool
    {
        if ($this->is_locked) {
            return false;
        }
        return in_array($this->status, [self::STATUS_DRAFT, self::STATUS_SUBMITTED, self::STATUS_UNDER_REVIEW], true);
    }

    /** A specific field is editable if the submission is unlocked, OR HR has flagged it for re-upload. */
    public function canEditField(string $field): bool
    {
        if ($this->getFieldReupload($field)) {
            return true;
        }

        if ($this->is_locked) {
            return false;
        }

        return $this->getFieldStatus($field) !== self::DOC_VERIFIED;
    }

    public function canProceedToStep(int $step): bool
    {
        return match ($step) {
            self::STEP_PERSONAL_INFO => true,
            self::STEP_PERSONAL_DOCS => (bool) $this->personal_info_completed,
            self::STEP_EMPLOYMENT_DOCS => (bool) $this->employee_docs_completed,
            self::STEP_POLICY_SIGNOFF => (bool) $this->employment_docs_completed,
            default => false,
        };
    }

    public function getStatusCounts(): array
    {
        $counts = [
            'pending' => 0,
            'verification_pending' => 0,
            'verified' => 0,
            'rejected' => 0,
        ];

        foreach (self::allStatusFields() as $field) {
            $status = $this->getFieldStatus($field);
            if (isset($counts[$status])) {
                $counts[$status]++;
            }
        }

        return $counts;
    }

    public function getProgressPercentage(): int
    {
        $total = count(self::allStatusFields());
        if ($total === 0) return 0;
        $verified = $this->getStatusCounts()['verified'];
        return (int) round(($verified / $total) * 100);
    }

    public function isFullyVerified(): bool
    {
        $counts = $this->getStatusCounts();
        return $counts['verified'] === count(self::allStatusFields());
    }
}
