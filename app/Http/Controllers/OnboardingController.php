<?php

namespace App\Http\Controllers;

use App\Models\Onboarding;
use App\Models\Policy;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    /* ─────────────────────────────────────────────────────────────────
       EMPLOYEE-FACING
       ───────────────────────────────────────────────────────────── */

    public function index(): Response
    {
        $onboarding = $this->getOrCreateOnboarding();

        return Inertia::render('employee/onboarding', [
            'onboarding' => $this->serializeForEmployee($onboarding),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $step = (int) $request->input('step', 1);
        $onboarding = $this->getOrCreateOnboarding();

        if (!$onboarding->canEdit() && !$this->hasAnyReuploadEnabled($onboarding)) {
            return back()->with('error', 'This onboarding has been locked by HR.');
        }

        return match ($step) {
            1 => $this->saveStep1($request, $onboarding),
            2 => $this->saveStep2($request, $onboarding),
            3 => $this->saveStep3($request, $onboarding),
            4 => $this->saveStep4($request, $onboarding),
            default => back()->withErrors(['step' => 'Invalid step.']),
        };
    }

    /**
     * Re-upload a single rejected item (employee). Requires HR-enabled re-upload
     * OR submission must still be editable.
     */
    public function reupload(Request $request): RedirectResponse
    {
        $onboarding = $this->getOrCreateOnboarding();
        $field = (string) $request->input('field');

        if (!in_array($field, Onboarding::allStatusFields(), true)) {
            return back()->withErrors(['field' => 'Unknown field.']);
        }

        if (!$onboarding->canEditField($field)) {
            return back()->with('error', 'This field is currently locked. Contact HR to enable re-upload.');
        }

        $isFile = in_array($field, Onboarding::allFileFields(), true)
            || $field === 'photo'; // photo is a file even though it lives in Personal Info

        if ($isFile) {
            $request->validate([
                'file' => 'required|file|max:10240|mimes:pdf,doc,docx,jpg,jpeg,png',
            ]);

            $pathColumn = $field === 'photo' ? 'photo_path' : ($field . '_path');
            $directory = $field === 'photo' ? 'onboarding/photos' : 'onboarding/documents';

            if ($onboarding->$pathColumn) {
                Storage::disk('public')->delete($onboarding->$pathColumn);
            }
            $onboarding->$pathColumn = $request->file('file')->store($directory, 'public');
        } else {
            // Text/scalar field re-edit. Validate inline by field type.
            $rules = $this->validationRulesFor($field);
            $data = $request->validate($rules);

            foreach ($data as $key => $value) {
                $onboarding->$key = $value;
            }
        }

        // Re-upload moves it back to "verification_pending" for HR to review again.
        $newStatus = in_array($field, self::$fileStatusFields, true)
            ? Onboarding::DOC_VERIFICATION_PENDING
            : Onboarding::DOC_PENDING;
        $onboarding->setFieldStatus($field, $newStatus, null, false);

        // If the dropdown type for a doc was sent alongside the file, persist it too.
        if (isset(Onboarding::$typeFields[$field]) && $request->filled('type')) {
            $typeCol = Onboarding::$typeFields[$field];
            $onboarding->$typeCol = $request->input('type');
        }

        $onboarding->save();

        return back()->with('success', 'Re-uploaded. HR will review again.');
    }

    public function submit(Request $request): RedirectResponse
    {
        $onboarding = $this->getOrCreateOnboarding();

        // Require all onboarding documents to be uploaded before submission
        $allDocFields = array_merge(Onboarding::$onboardingDocFields, Onboarding::$employmentDocFields);
        $missingDocs = [];
        foreach ($allDocFields as $field) {
            $pathCol = $field . '_path';
            if (empty($onboarding->$pathCol)) {
                $missingDocs[] = $field;
            }
        }
        // Also require photo
        if (empty($onboarding->photo_path)) {
            $missingDocs[] = 'photo';
        }

        if (!empty($missingDocs)) {
            throw ValidationException::withMessages([
                'documents' => 'Please upload all required documents before submitting. Missing: ' . implode(', ', $missingDocs),
            ]);
        }

        $request->validate([
            'policy_acknowledgement' => 'accepted',
        ], [
            'policy_acknowledgement.accepted' => 'You must acknowledge the policies to submit.',
        ]);

        // Personal info text fields auto-verify on submit (first_name, last_name, etc.)
        // HR can still reject or add notes on these fields later.
        $personalTextFields = array_filter(
            Onboarding::$personalFields,
            fn ($f) => $f !== 'photo',
        );
        foreach ($personalTextFields as $field) {
            if ($onboarding->getFieldStatus($field) !== Onboarding::DOC_VERIFIED && $this->fieldHasValue($onboarding, $field)) {
                $onboarding->setFieldStatus($field, Onboarding::DOC_VERIFIED, null, false, now());
            }
        }

        // File fields (photo, docs) go to verification_pending for HR to review.
        foreach (self::$fileStatusFields as $field) {
            if ($onboarding->getFieldStatus($field) === Onboarding::DOC_VERIFIED) {
                continue;
            }
            if ($this->fieldHasValue($onboarding, $field)) {
                $onboarding->setFieldStatus($field, Onboarding::DOC_VERIFICATION_PENDING);
            }
        }

        $onboarding->fill([
            'policy_acknowledgement' => true,
            'policy_signed_at' => now(),
            'policies_completed' => true,
            'status' => Onboarding::STATUS_SUBMITTED,
            'submitted_at' => now(),
            'current_step' => 4,
        ])->save();

        return redirect()->route('employee.onboarding')->with('success', 'Onboarding submitted for HR review.');
    }

    /* ─────────────────────────────────────────────────────────────────
       HR-FACING
       ───────────────────────────────────────────────────────────── */

    public function hrIndex(): Response
    {
        $query = User::whereHas('onboarding')
            ->with(['onboarding.fieldStatuses']);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->paginate(25)->withQueryString();

        return Inertia::render('hr/employee-verification', [
            'employees' => collect($users->items())
                ->map(fn (User $u) => $this->serializeForHR($u))
                ->values(),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    public function hrVerifyField(Request $request, Onboarding $onboarding): RedirectResponse
    {
        $field = $this->validateField($request);
        $onboarding->setFieldStatus($field, Onboarding::DOC_VERIFIED, null, false, now());

        return back()->with('success', 'Verified.');
    }

    public function hrRejectField(Request $request, Onboarding $onboarding): RedirectResponse
    {
        $field = $this->validateField($request);
        $note = (string) $request->input('note', 'Please re-upload or correct this item.');

        $onboarding->setFieldStatus($field, Onboarding::DOC_REJECTED, $note, true, null);

        return back()->with('success', 'Flagged for re-upload.');
    }

    public function hrToggleReupload(Request $request, Onboarding $onboarding): RedirectResponse
    {
        $field = $this->validateField($request);
        $current = $onboarding->getFieldReupload($field);
        $onboarding->setFieldStatus($field, $onboarding->getFieldStatus($field), null, !$current);

        return back()->with('success', $current ? 'Re-upload disabled.' : 'Re-upload enabled.');
    }

    public function hrToggleLock(Request $request, Onboarding $onboarding): RedirectResponse
    {
        if ($onboarding->is_locked) {
            $onboarding->fill([
                'is_locked' => false,
                'locked_at' => null,
                'locked_by' => null,
            ])->save();
            return back()->with('success', 'Submission unlocked.');
        }

        if (!$onboarding->isFullyVerified()) {
            return back()->withErrors(['lock' => 'All items must be verified before locking.']);
        }

        $onboarding->fill([
            'is_locked' => true,
            'locked_at' => now(),
            'locked_by' => auth()->id(),
            'verified_at' => now(),
            'status' => Onboarding::STATUS_APPROVED,
        ])->save();

        return back()->with('success', 'Submission locked.');
    }

    /* ─────────────────────────────────────────────────────────────────
       STEP HANDLERS
       ───────────────────────────────────────────────────────────── */

    /** File fields that can have "verification_pending" status. Text fields skip this status. */
    protected static array $fileStatusFields = [
        'photo',
        'resume', 'cover_letter',
        'ug_transcript', 'pg_transcript',
        'government_id_1', 'government_id_2',
        'passport', 'work_history',
        'offer_letter', 'direct_deposit', 'w4_form', 'i9_form', 'local_tax_form',
    ];

    protected function saveStep1(Request $request, Onboarding $onboarding): RedirectResponse
    {
        $data = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'date_of_birth' => 'required|date|before:today|after:1900-01-01',
            'home_address' => 'required|string|max:500',
            'email' => 'required|email|max:255',
            'contact_number' => 'required|string|max:30',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_number' => 'nullable|string|max:30',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg|max:5120',
        ]);

        $editable = $this->editableFields($onboarding, Onboarding::$personalFields);

        // Only persist fields that the employee is allowed to change right now.
        $toFill = [];
        $textMap = [
            'first_name' => 'first_name', 'last_name' => 'last_name',
            'date_of_birth' => 'date_of_birth', 'home_address' => 'home_address',
            'email' => 'email', 'contact_number' => 'contact_number',
            'emergency_contact' => ['emergency_contact_name', 'emergency_contact_number'],
        ];

        foreach ($textMap as $logical => $columns) {
            if (!in_array($logical, $editable, true)) continue;

            if (is_array($columns)) {
                $toFill['emergency_contact_name'] = $data['emergency_contact_name'] ?? null;
                $toFill['emergency_contact_number'] = $data['emergency_contact_number'] ?? null;
            } elseif (array_key_exists($columns, $data)) {
                $toFill[$columns] = $data[$columns];
            }
        }

        if ($request->hasFile('photo') && in_array('photo', $editable, true)) {
            if ($onboarding->photo_path) {
                Storage::disk('public')->delete($onboarding->photo_path);
            }
            $toFill['photo_path'] = $request->file('photo')->store('onboarding/photos', 'public');
        }

        // Personal text fields auto-verify immediately; photo goes to verification_pending.
        foreach (Onboarding::$personalFields as $field) {
            if (!in_array($field, $editable, true)) continue;
            if ($onboarding->getFieldStatus($field) === Onboarding::DOC_VERIFIED) continue;

            if ($this->personalFieldFilledFromData($field, $data)) {
                if (in_array($field, self::$fileStatusFields, true)) {
                    // Photo — needs HR review
                    $onboarding->setFieldStatus($field, Onboarding::DOC_VERIFICATION_PENDING);
                } else {
                    // Text fields — auto-verified
                    $onboarding->setFieldStatus($field, Onboarding::DOC_VERIFIED, null, false, now());
                }
            }
        }

        $toFill['personal_info_completed'] = true;
        $toFill['current_step'] = $onboarding->computeCurrentStep();

        $onboarding->fill($toFill)->save();

        return back()->with('success', 'Personal information saved.');
    }

    protected function saveStep2(Request $request, Onboarding $onboarding): RedirectResponse
    {
        $request->validate([
            'resume' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'cover_letter' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'ug_transcript' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'pg_transcript' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'government_id_1' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'government_id_2' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'passport' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240',
            'work_history' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'ug_degree' => 'nullable|string|max:100',
            'pg_degree' => 'nullable|string|max:100',
            'government_id_1_type' => 'nullable|string|max:100',
            'government_id_2_type' => 'nullable|string|max:100',
        ]);

        $this->saveDocumentBatch($request, $onboarding, Onboarding::$onboardingDocFields);

        $onboarding->fill([
            'employee_docs_completed' => true,
            'current_step' => $onboarding->computeCurrentStep(),
        ])->save();

        return back()->with('success', 'Onboarding documents saved.');
    }

    protected function saveStep3(Request $request, Onboarding $onboarding): RedirectResponse
    {
        $request->validate([
            'offer_letter' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'direct_deposit' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'w4_form' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'i9_form' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
            'local_tax_form' => 'nullable|file|mimes:pdf,doc,docx,png,jpeg,jpg|max:10240',
        ]);

        $this->saveDocumentBatch($request, $onboarding, Onboarding::$employmentDocFields);

        $onboarding->fill([
            'employment_docs_completed' => true,
            'current_step' => $onboarding->computeCurrentStep(),
        ])->save();

        return back()->with('success', 'Employment documents saved.');
    }

    protected function saveStep4(Request $request, Onboarding $onboarding): RedirectResponse
    {
        return $this->submit($request);
    }

    /* ─────────────────────────────────────────────────────────────────
       HELPERS
       ───────────────────────────────────────────────────────────── */

    protected function saveDocumentBatch(Request $request, Onboarding $onboarding, array $fields): void
    {
        $editable = $this->editableFields($onboarding, $fields);

        foreach ($fields as $field) {
            if (!in_array($field, $editable, true)) {
                continue;
            }

            $pathColumn = $field . '_path';

            // 1) Dropdown type (if applicable) — saved even without a new file.
            if (isset(Onboarding::$typeFields[$field])) {
                $typeColumn = Onboarding::$typeFields[$field];
                if ($request->has($typeColumn)) {
                    $onboarding->$typeColumn = $request->input($typeColumn) ?: null;
                }
            }

            // 2) File upload.
            if ($request->hasFile($field)) {
                if ($onboarding->$pathColumn) {
                    Storage::disk('public')->delete($onboarding->$pathColumn);
                }
                $onboarding->$pathColumn = $request->file($field)->store('onboarding/documents', 'public');

                if ($onboarding->getFieldStatus($field) !== Onboarding::DOC_VERIFIED) {
                    $onboarding->setFieldStatus($field, Onboarding::DOC_VERIFICATION_PENDING, null, false);
                }
            }
        }

        $onboarding->save();
    }

    protected function editableFields(Onboarding $onboarding, array $fields): array
    {
        return array_values(array_filter($fields, fn ($f) => $onboarding->canEditField($f)));
    }

    protected function personalFieldFilledFromData(string $field, array $data): bool
    {
        if ($field === 'emergency_contact') {
            return !empty($data['emergency_contact_name']) || !empty($data['emergency_contact_number']);
        }
        if ($field === 'photo') {
            return request()->hasFile('photo');
        }
        return array_key_exists($field, $data) && !empty($data[$field]);
    }

    protected function fieldHasValue(Onboarding $onboarding, string $field): bool
    {
        if ($field === 'emergency_contact') {
            return !empty($onboarding->emergency_contact_name) || !empty($onboarding->emergency_contact_number);
        }
        if ($field === 'photo') {
            return !empty($onboarding->photo_path);
        }
        if (in_array($field, Onboarding::$personalFields, true)) {
            return !empty($onboarding->$field);
        }
        // documents
        return !empty($onboarding->{$field . '_path'});
    }

    protected function hasAnyReuploadEnabled(Onboarding $onboarding): bool
    {
        foreach (Onboarding::allStatusFields() as $field) {
            if ($onboarding->getFieldReupload($field)) {
                return true;
            }
        }
        return false;
    }

    protected function validationRulesFor(string $field): array
    {
        return match ($field) {
            'first_name', 'last_name' => ['first_name' => 'sometimes', 'last_name' => 'sometimes',
                $field => 'required|string|max:255'],
            'date_of_birth' => ['date_of_birth' => 'required|date|before:today|after:1900-01-01'],
            'home_address' => ['home_address' => 'required|string|max:500'],
            'email' => ['email' => 'required|email|max:255'],
            'contact_number' => ['contact_number' => 'required|string|max:30'],
            'emergency_contact' => [
                'emergency_contact_name' => 'nullable|string|max:255',
                'emergency_contact_number' => 'nullable|string|max:30',
            ],
            default => [],
        };
    }

    protected function validateField(Request $request): string
    {
        $request->validate([
            'field' => ['required', 'string', Rule::in(Onboarding::allStatusFields())],
        ]);
        return (string) $request->input('field');
    }

    protected function getOrCreateOnboarding(): Onboarding
    {
        $userId = auth()->id();
        if (!$userId) {
            // For unauth flows (the existing /new-employee route uses no auth), fall back to most recent draft.
            $onboarding = Onboarding::orderByDesc('id')->first();
            if ($onboarding) return $onboarding;
        }

        return Onboarding::firstOrCreate(
            ['user_id' => $userId],
            [
                'current_step' => 1,
                'status' => Onboarding::STATUS_DRAFT,
                'is_locked' => false,
            ],
        );
    }

    /* ─────────────────────────────────────────────────────────────────
       SERIALIZATION (props for the React pages)
       ───────────────────────────────────────────────────────────── */

    protected function serializeForEmployee(Onboarding $o): array
    {
        return [
            'id' => $o->id,
            'status' => $o->status,
            'current_step' => $o->computeCurrentStep(),
            'is_locked' => (bool) $o->is_locked,
            'submitted_at' => $o->submitted_at,
            'progress' => $o->getProgressPercentage(),
            'counts' => $o->getStatusCounts(),
            'personal' => $this->serializePersonal($o),
            'documents' => $this->serializeDocuments($o),
            'policy_acknowledgement' => (bool) $o->policy_acknowledgement,
            'policies' => Policy::active()->get(['slug', 'title', 'description']),
        ];
    }

    protected function serializeForHR(User $user): array
    {
        $o = $user->onboarding;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'department' => $user->onboarding?->first_name
                ? 'New Hire'
                : 'Pending',
            'role' => $user->roles->pluck('name')->first() ?? 'Employee',
            'joiningDate' => optional($o?->submitted_at)->toDateString() ?? optional($o?->created_at)->toDateString() ?? now()->toDateString(),
            'onboarding_id' => $o?->id,
            'isLocked' => (bool) ($o?->is_locked ?? false),
            'personal' => $o ? $this->serializePersonal($o) : [],
            'documents' => $o ? $this->serializeDocuments($o) : [],
        ];
    }

    protected function serializePersonal(Onboarding $o): array
    {
        $out = [];
        foreach (Onboarding::$personalFields as $field) {
            $photoPath = $field === 'photo' ? $o->photo_path : null;
            $value = match ($field) {
                'photo' => $photoPath ? asset('storage/' . $photoPath) : '',
                'date_of_birth' => $o->date_of_birth ? $o->date_of_birth->format('Y-m-d') : '',
                'emergency_contact' => trim(($o->emergency_contact_name ?? '') . ($o->emergency_contact_number ? ' — ' . $o->emergency_contact_number : '')),
                default => (string) ($o->$field ?? ''),
            };

            $filePath = $photoPath ? storage_path('app/public/' . $photoPath) : null;

            $out[] = [
                'id' => $field,
                'value' => $value,
                'filePath' => $filePath,
                'status' => $o->getFieldStatus($field),
                'hrNotes' => $o->getFieldNotes($field),
                'reuploadEnabled' => $o->getFieldReupload($field),
                'verifiedAt' => optional($o->getFieldVerifiedAt($field))?->toIso8601String(),
                'canEdit' => $o->canEditField($field),
            ];
        }
        return $out;
    }

    protected function serializeDocuments(Onboarding $o): array
    {
        $all = array_merge(
            array_map(fn ($f) => ['id' => $f, 'section' => 'onboarding'], Onboarding::$onboardingDocFields),
            array_map(fn ($f) => ['id' => $f, 'section' => 'employment'], Onboarding::$employmentDocFields),
        );

        return array_map(function (array $entry) use ($o) {
            $field = $entry['id'];
            $pathCol = $field . '_path';
            $typeCol = Onboarding::$typeFields[$field] ?? null;
            $filePath = $o->$pathCol;

            return [
                'id' => $field,
                'section' => $entry['section'],
                'status' => $o->getFieldStatus($field),
                'fileName' => $filePath ? basename($filePath) : null,
                'fileUrl' => $filePath ? asset('storage/' . $filePath) : null,
                'filePath' => $filePath ? storage_path('app/public/' . $filePath) : null,
                'selectedType' => $typeCol ? ($o->$typeCol ?? '') : null,
                'hrNotes' => $o->getFieldNotes($field),
                'reuploadEnabled' => $o->getFieldReupload($field),
                'verifiedAt' => optional($o->getFieldVerifiedAt($field))?->toIso8601String(),
                'canEdit' => $o->canEditField($field),
            ];
        }, $all);
    }
}
