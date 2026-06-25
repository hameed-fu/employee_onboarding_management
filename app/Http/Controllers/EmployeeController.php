<?php

namespace App\Http\Controllers;

use App\Jobs\SendEmployeeUpdateNotification;
use App\Models\Onboarding;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index()
    {
        $employees = User::role(['Employee', 'New Employee'])
            ->with('onboarding.fieldStatuses')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        $employees->getCollection()->transform(function ($user) {
            $onboarding = $user->onboarding;

            $docCounts = ['pending' => 0, 'verification_pending' => 0, 'verified' => 0, 'rejected' => 0];
            if ($onboarding && $onboarding->relationLoaded('fieldStatuses')) {
                foreach ($onboarding->fieldStatuses as $fs) {
                    $s = $fs->status;
                    if (isset($docCounts[$s])) {
                        $docCounts[$s]++;
                    }
                }
            }

            return [
                'id' => $user->id,
                'employee_id' => $user->employee_id,
                'name' => $user->name,
                'email' => $user->email,
                'contact_number' => $onboarding?->contact_number,
                'first_name' => $onboarding?->first_name,
                'last_name' => $onboarding?->last_name,
                'date_of_birth' => $onboarding?->date_of_birth?->format('Y-m-d'),
                'home_address' => $onboarding?->home_address,
                'emergency_contact_name' => $onboarding?->emergency_contact_name,
                'emergency_contact_number' => $onboarding?->emergency_contact_number,
                'status' => $onboarding?->status ?? 'no_onboarding',
                'created_at' => $user->created_at->format('Y-m-d'),
                'doc_verified' => $docCounts['verified'],
                'doc_in_review' => $docCounts['verification_pending'],
                'doc_flagged' => $docCounts['rejected'],
                'doc_pending' => $docCounts['pending'],
            ];
        });

        return Inertia::render('hr/employees/Index', [
            'employees' => $employees,
        ]);
    }

    public function printConfig(Request $request)
    {
        $onboardingDocLabels = collect(Onboarding::$onboardingDocFields)
            ->mapWithKeys(fn($f) => [$f => str_replace('_', ' ', ucwords($f, '_'))]);

        $employmentDocLabels = collect(Onboarding::$employmentDocFields)
            ->mapWithKeys(fn($f) => [$f => str_replace('_', ' ', ucwords($f, '_'))]);

        return view('hr.employees.print-config', [
            'onboardingDocLabels' => $onboardingDocLabels,
            'employmentDocLabels' => $employmentDocLabels,
        ]);
    }

    public function printIndex(Request $request)
    {
        $status = $request->query('status', 'all');
        $selectedCols = $request->query('cols');

        $query = User::role(['Employee', 'New Employee'])
            ->with('onboarding.fieldStatuses')
            ->orderBy('created_at', 'desc');

        $users = $query->get();

        $employees = $users->map(function ($user) {
            $onboarding = $user->onboarding;

            $docCounts = ['pending' => 0, 'verification_pending' => 0, 'verified' => 0, 'rejected' => 0];
            if ($onboarding && $onboarding->relationLoaded('fieldStatuses')) {
                foreach ($onboarding->fieldStatuses as $fs) {
                    $s = $fs->status;
                    if (isset($docCounts[$s])) {
                        $docCounts[$s]++;
                    }
                }
            }

            $allDocFields = array_merge(Onboarding::$onboardingDocFields, Onboarding::$employmentDocFields);
            $docFields = $onboarding ? collect($allDocFields)->mapWithKeys(function ($f) use ($onboarding) {
                $pathCol = $f . '_path';
                return [$f => [
                    'label' => str_replace('_', ' ', ucwords($f, '_')),
                    'status' => $onboarding->getFieldStatus($f),
                    'file' => $onboarding->$pathCol ? basename($onboarding->$pathCol) : null,
                ]];
            }) : collect();

            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'contact_number' => $onboarding?->contact_number,
                'home_address' => $onboarding?->home_address,
                'emergency_contact_name' => $onboarding?->emergency_contact_name,
                'emergency_contact_number' => $onboarding?->emergency_contact_number,
                'first_name' => $onboarding?->first_name,
                'last_name' => $onboarding?->last_name,
                'date_of_birth' => $onboarding?->date_of_birth?->format('Y-m-d'),
                'role' => $user->getRoleNames()->first() ?? 'Employee',
                'status' => $onboarding?->status ?? 'no_onboarding',
                'created_at' => $user->created_at->format('Y-m-d'),
                'doc_verified' => $docCounts['verified'],
                'doc_in_review' => $docCounts['verification_pending'],
                'doc_flagged' => $docCounts['rejected'],
                'doc_pending' => $docCounts['pending'],
                'doc_fields' => $docFields,
            ];
        });

        $filtered = $status === 'all' ? $employees : $employees->where('status', $status);

        $allDocFields = array_merge(Onboarding::$onboardingDocFields, Onboarding::$employmentDocFields);
        $docKeys = $allDocFields;
        $docLabels = array_map(fn($f) => str_replace('_', ' ', ucwords($f, '_')), $allDocFields);

        $data = [
            'employees' => $filtered->values()->all(),
            'filterStatus' => $status,
            'printDate' => now()->format('F j, Y'),
            'docKeys' => $docKeys,
            'docLabels' => $docLabels,
        ];

        if ($request->query('format') === 'pdf') {
            $pdf = Pdf::loadView('hr.employees.print', $data);
            $pdf->setPaper('a4', 'landscape');
            return $pdf->download('onboarding-status-report-' . now()->format('Y-m-d') . '.pdf');
        }

        return view('hr.employees.print', $data);
    }

    public function create()
    {
        return Inertia::render('hr/employees/Form', [
            'employee' => null,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'first_name' => 'nullable|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'date_of_birth' => 'nullable|date',
            'home_address' => 'nullable|string',
            'contact_number' => 'nullable|string|max:20',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_number' => 'nullable|string|max:20',
            'ref1_name' => 'nullable|string|max:255',
            'ref1_title' => 'nullable|string|max:255',
            'ref1_company' => 'nullable|string|max:255',
            'ref1_email' => 'nullable|email|max:255',
            'ref1_phone' => 'nullable|string|max:30',
            'ref2_name' => 'nullable|string|max:255',
            'ref2_title' => 'nullable|string|max:255',
            'ref2_company' => 'nullable|string|max:255',
            'ref2_email' => 'nullable|email|max:255',
            'ref2_phone' => 'nullable|string|max:30',
            'ref3_name' => 'nullable|string|max:255',
            'ref3_title' => 'nullable|string|max:255',
            'ref3_company' => 'nullable|string|max:255',
            'ref3_email' => 'nullable|email|max:255',
            'ref3_phone' => 'nullable|string|max:30',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        $user->assignRole('Employee');

        Onboarding::create([
            'user_id' => $user->id,
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'date_of_birth' => $request->date_of_birth,
            'home_address' => $request->home_address,
            'contact_number' => $request->contact_number,
            'email' => $request->email,
            'emergency_contact_name' => $request->emergency_contact_name,
            'emergency_contact_number' => $request->emergency_contact_number,
            'ref1_name' => $request->ref1_name,
            'ref1_title' => $request->ref1_title,
            'ref1_company' => $request->ref1_company,
            'ref1_email' => $request->ref1_email,
            'ref1_phone' => $request->ref1_phone,
            'ref2_name' => $request->ref2_name,
            'ref2_title' => $request->ref2_title,
            'ref2_company' => $request->ref2_company,
            'ref2_email' => $request->ref2_email,
            'ref2_phone' => $request->ref2_phone,
            'ref3_name' => $request->ref3_name,
            'ref3_title' => $request->ref3_title,
            'ref3_company' => $request->ref3_company,
            'ref3_email' => $request->ref3_email,
            'ref3_phone' => $request->ref3_phone,
            'current_step' => 1,
            'status' => Onboarding::STATUS_DRAFT,
        ]);

        // SendEmployeeUpdateNotification::dispatch($user->onboarding->id, 'personal_info');

        return redirect('/hr/employees')->with('success', 'Employee created successfully');
    }

    public function edit(User $user)
    {
        $onboarding = $user->onboarding;

        return Inertia::render('hr/employees/Form', [
            'employee' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'onboarding_id' => $onboarding?->id,
                'first_name' => $onboarding?->first_name,
                'last_name' => $onboarding?->last_name,
                'date_of_birth' => $onboarding?->date_of_birth?->format('Y-m-d'),
                'home_address' => $onboarding?->home_address,
                'contact_number' => $onboarding?->contact_number,
                'emergency_contact_name' => $onboarding?->emergency_contact_name,
                'emergency_contact_number' => $onboarding?->emergency_contact_number,
                'ref1_name' => $onboarding?->ref1_name,
                'ref1_title' => $onboarding?->ref1_title,
                'ref1_company' => $onboarding?->ref1_company,
                'ref1_email' => $onboarding?->ref1_email,
                'ref1_phone' => $onboarding?->ref1_phone,
                'ref2_name' => $onboarding?->ref2_name,
                'ref2_title' => $onboarding?->ref2_title,
                'ref2_company' => $onboarding?->ref2_company,
                'ref2_email' => $onboarding?->ref2_email,
                'ref2_phone' => $onboarding?->ref2_phone,
                'ref3_name' => $onboarding?->ref3_name,
                'ref3_title' => $onboarding?->ref3_title,
                'ref3_company' => $onboarding?->ref3_company,
                'ref3_email' => $onboarding?->ref3_email,
                'ref3_phone' => $onboarding?->ref3_phone,
                'status' => $onboarding?->status ?? 'draft',
            ],
        ]);
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'first_name' => 'nullable|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'date_of_birth' => 'nullable|date',
            'home_address' => 'nullable|string',
            'contact_number' => 'nullable|string|max:20',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_number' => 'nullable|string|max:20',
            'ref1_name' => 'nullable|string|max:255',
            'ref1_title' => 'nullable|string|max:255',
            'ref1_company' => 'nullable|string|max:255',
            'ref1_email' => 'nullable|email|max:255',
            'ref1_phone' => 'nullable|string|max:30',
            'ref2_name' => 'nullable|string|max:255',
            'ref2_title' => 'nullable|string|max:255',
            'ref2_company' => 'nullable|string|max:255',
            'ref2_email' => 'nullable|email|max:255',
            'ref2_phone' => 'nullable|string|max:30',
            'ref3_name' => 'nullable|string|max:255',
            'ref3_title' => 'nullable|string|max:255',
            'ref3_company' => 'nullable|string|max:255',
            'ref3_email' => 'nullable|email|max:255',
            'ref3_phone' => 'nullable|string|max:30',
            'status' => 'nullable|string|in:draft,submitted,under_review,approved,rejected',
        ]);

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
        ]);

        if ($user->onboarding) {
            $user->onboarding->update([
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'date_of_birth' => $request->date_of_birth,
                'home_address' => $request->home_address,
                'contact_number' => $request->contact_number,
                'email' => $request->email,
                'emergency_contact_name' => $request->emergency_contact_name,
                'emergency_contact_number' => $request->emergency_contact_number,
                'ref1_name' => $request->ref1_name,
                'ref1_title' => $request->ref1_title,
                'ref1_company' => $request->ref1_company,
                'ref1_email' => $request->ref1_email,
                'ref1_phone' => $request->ref1_phone,
                'ref2_name' => $request->ref2_name,
                'ref2_title' => $request->ref2_title,
                'ref2_company' => $request->ref2_company,
                'ref2_email' => $request->ref2_email,
                'ref2_phone' => $request->ref2_phone,
                'ref3_name' => $request->ref3_name,
                'ref3_title' => $request->ref3_title,
                'ref3_company' => $request->ref3_company,
                'ref3_email' => $request->ref3_email,
                'ref3_phone' => $request->ref3_phone,
                'status' => $request->status ?? $user->onboarding->status,
            ]);
        }

        // SendEmployeeUpdateNotification::dispatch($user->onboarding->id, 'personal_info');

        return redirect('/hr/employees')->with('success', 'Employee updated successfully');
    }

    public function updateStatus(Request $request, User $user)
    {
        $request->validate([
            'status' => 'required|string|in:draft,submitted,under_review,approved,rejected',
        ]);

        if ($user->onboarding) {
            $user->onboarding->update([
                'status' => $request->status,
            ]);
        }

        return redirect('/hr/employees')->with('message', 'Status updated successfully');
    }

    public function destroy(User $user)
    {
        if ($user->onboarding) {
            $user->onboarding->fieldStatuses()->delete();
            $user->onboarding->delete();
        }
        $user->delete();

        return redirect('/hr/employees')->with('message', 'Employee deleted successfully');
    }
}
