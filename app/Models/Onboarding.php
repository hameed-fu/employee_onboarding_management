<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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

        // Onboarding documents
        'resume_path', 'cover_letter_path',
        'ug_degree', 'ug_transcript_path',
        'pg_degree', 'pg_transcript_path',
        'government_id_1_type', 'government_id_1_path',
        'government_id_2_type', 'government_id_2_path',
        'passport_path', 'work_history_path',

        // Employment documents
        'offer_letter_path', 'direct_deposit_path',
        'w4_form_path', 'i9_form_path', 'local_tax_form_path',

        // Policy
        'policy_acknowledgement', 'policy_signed_at',

        // Per-field statuses
        'first_name_status', 'last_name_status', 'date_of_birth_status',
        'photo_status', 'home_address_status', 'email_status',
        'contact_number_status', 'emergency_contact_status',
        'resume_status', 'cover_letter_status',
        'ug_degree_status', 'ug_transcript_status',
        'pg_degree_status', 'pg_transcript_status',
        'government_id_1_status', 'government_id_2_status',
        'passport_status', 'work_history_status',
        'offer_letter_status', 'direct_deposit_status',
        'w4_form_status', 'i9_form_status', 'local_tax_form_status',

        // Per-field HR notes
        'first_name_notes', 'last_name_notes', 'date_of_birth_notes',
        'photo_notes', 'home_address_notes', 'email_notes',
        'contact_number_notes', 'emergency_contact_notes',
        'resume_notes', 'cover_letter_notes',
        'ug_degree_notes', 'ug_transcript_notes',
        'pg_degree_notes', 'pg_transcript_notes',
        'government_id_1_notes', 'government_id_2_notes',
        'passport_notes', 'work_history_notes',
        'offer_letter_notes', 'direct_deposit_notes',
        'w4_form_notes', 'i9_form_notes', 'local_tax_form_notes',

        // Per-field re-upload flags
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

        // Per-field verified_at timestamps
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
        'first_name_reupload' => 'boolean',
        'last_name_reupload' => 'boolean',
        'date_of_birth_reupload' => 'boolean',
        'photo_reupload' => 'boolean',
        'home_address_reupload' => 'boolean',
        'email_reupload' => 'boolean',
        'contact_number_reupload' => 'boolean',
        'emergency_contact_reupload' => 'boolean',
        'resume_reupload' => 'boolean',
        'cover_letter_reupload' => 'boolean',
        'ug_degree_reupload' => 'boolean',
        'ug_transcript_reupload' => 'boolean',
        'pg_degree_reupload' => 'boolean',
        'pg_transcript_reupload' => 'boolean',
        'government_id_1_reupload' => 'boolean',
        'government_id_2_reupload' => 'boolean',
        'passport_reupload' => 'boolean',
        'work_history_reupload' => 'boolean',
        'offer_letter_reupload' => 'boolean',
        'direct_deposit_reupload' => 'boolean',
        'w4_form_reupload' => 'boolean',
        'i9_form_reupload' => 'boolean',
        'local_tax_form_reupload' => 'boolean',
        'first_name_verified_at' => 'datetime',
        'last_name_verified_at' => 'datetime',
        'date_of_birth_verified_at' => 'datetime',
        'photo_verified_at' => 'datetime',
        'home_address_verified_at' => 'datetime',
        'email_verified_at' => 'datetime',
        'contact_number_verified_at' => 'datetime',
        'emergency_contact_verified_at' => 'datetime',
        'resume_verified_at' => 'datetime',
        'cover_letter_verified_at' => 'datetime',
        'ug_transcript_verified_at' => 'datetime',
        'pg_transcript_verified_at' => 'datetime',
        'government_id_1_verified_at' => 'datetime',
        'government_id_2_verified_at' => 'datetime',
        'passport_verified_at' => 'datetime',
        'work_history_verified_at' => 'datetime',
        'offer_letter_verified_at' => 'datetime',
        'direct_deposit_verified_at' => 'datetime',
        'w4_form_verified_at' => 'datetime',
        'i9_form_verified_at' => 'datetime',
        'local_tax_form_verified_at' => 'datetime',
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
    ];

    /** Onboarding Documents — 8 items per spec. */
    public static array $onboardingDocFields = [
        'resume', 'cover_letter',
        'ug_transcript', 'pg_transcript',
        'government_id_1', 'government_id_2',
        'passport', 'work_history',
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
        2 => ['resume', 'cover_letter', 'ug_transcript', 'pg_transcript', 'government_id_1', 'government_id_2', 'passport', 'work_history'],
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
        $reuploadField = $field . '_reupload';
        $statusField = $field . '_status';
        $reuploadEnabled = (bool) ($this->$reuploadField ?? false);

        if ($reuploadEnabled) {
            return true;
        }

        if ($this->is_locked) {
            return false;
        }

        $status = $this->$statusField ?? self::DOC_PENDING;
        return $status !== self::DOC_VERIFIED;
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
            $status = $this->{$field . '_status'} ?? self::DOC_PENDING;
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
