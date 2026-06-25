<?php

namespace App\Http\Controllers;

use App\Models\Onboarding;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();

        // Employee view: show their own onboarding progress
        if ($user->isEmployee()) {
            $onboarding = Onboarding::where('user_id', $user->id)->first();

            if (!$onboarding) {
                return Inertia::render('dashboard', [
                    'stats' => null,
                    'recentActivity' => [],
                    'pendingItems' => [],
                ]);
            }

            $counts = $onboarding->getStatusCounts();
            $totalFields = count(Onboarding::allStatusFields());
            $verifiedCount = $counts['verified'];
            $progress = $totalFields > 0 ? round(($verifiedCount / $totalFields) * 100) : 0;

            // Get pending items that need attention
            $pendingItems = [];
            foreach (Onboarding::allStatusFields() as $field) {
                $status = $onboarding->getFieldStatus($field);
                if ($status === 'rejected' || $status === 'verification_pending') {
                    $pendingItems[] = [
                        'field' => $field,
                        'status' => $status,
                        'notes' => $onboarding->getFieldNotes($field),
                    ];
                }
            }

            return Inertia::render('dashboard', [
                'stats' => [
                    'totalFields' => $totalFields,
                    'verified' => $verifiedCount,
                    'pending' => $counts['pending'],
                    'inReview' => $counts['verification_pending'],
                    'rejected' => $counts['rejected'],
                    'progress' => $progress,
                    'currentStep' => $onboarding->computeCurrentStep(),
                    'status' => $onboarding->status,
                    'isLocked' => (bool) $onboarding->is_locked,
                    'submittedAt' => optional($onboarding->submitted_at)->toIso8601String(),
                ],
                'recentActivity' => $this->getEmployeeActivity($onboarding),
                'pendingItems' => $pendingItems,
                'user' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'employee_id' => $user->employee_id,
                ],
            ]);
        }

        // HR/Admin view: show system-wide stats
        $totalEmployees = User::whereHas('onboarding')->count();
        $activeOnboardings = Onboarding::whereIn('status', ['draft', 'submitted', 'under_review'])->count();
        $completedOnboardings = Onboarding::where('status', 'approved')->count();

        // Aggregate stats across all onboardings
        $allOnboardings = Onboarding::all();
        $totalPending = 0;
        $totalInReview = 0;
        $totalVerified = 0;
        $totalRejected = 0;

        foreach ($allOnboardings as $o) {
            $counts = $o->getStatusCounts();
            $totalPending += $counts['pending'];
            $totalInReview += $counts['verification_pending'];
            $totalVerified += $counts['verified'];
            $totalRejected += $counts['rejected'];
        }

        $totalFields = $totalPending + $totalInReview + $totalVerified + $totalRejected;
        $overallProgress = $totalFields > 0 ? round(($totalVerified / $totalFields) * 100) : 0;

        // Recent activity
        $recentOnboardings = Onboarding::with('user')
            ->orderByDesc('updated_at')
            ->limit(5)
            ->get()
            ->map(function ($o) {
                return [
                    'user' => $o->user ? $o->user->name : 'Unknown',
                    'action' => $this->getActionText($o),
                    'time' => optional($o->updated_at)->diffForHumans() ?? 'Recently',
                    'status' => $o->status,
                ];
            });

        // Department breakdown
        $departmentStats = $this->getDepartmentStats();

        return Inertia::render('dashboard', [
            'stats' => [
                'totalEmployees' => $totalEmployees,
                'activeOnboardings' => $activeOnboardings,
                'completedOnboardings' => $completedOnboardings,
                'totalPending' => $totalPending,
                'totalInReview' => $totalInReview,
                'totalVerified' => $totalVerified,
                'totalRejected' => $totalRejected,
                'overallProgress' => $overallProgress,
            ],
            'recentActivity' => $recentOnboardings,
            'departmentStats' => $departmentStats,
        ]);
    }

    protected function getEmployeeActivity(Onboarding $onboarding): array
    {
        $activities = [];

        if ($onboarding->submitted_at) {
            $activities[] = [
                'title' => 'Onboarding submitted for review',
                'subtitle' => $onboarding->submitted_at->diffForHumans(),
                'type' => 'submit',
            ];
        }

        if ($onboarding->verified_at) {
            $activities[] = [
                'title' => 'Onboarding verified and approved',
                'subtitle' => $onboarding->verified_at->diffForHumans(),
                'type' => 'approve',
            ];
        }

        // Check for recent field updates
        foreach (Onboarding::allStatusFields() as $field) {
            $verifiedAt = $onboarding->{$field . '_verified_at'};
            if ($verifiedAt) {
                $activities[] = [
                    'title' => ucfirst(str_replace('_', ' ', $field)) . ' verified',
                    'subtitle' => optional($verifiedAt)->diffForHumans() ?? 'Recently',
                    'type' => 'verify',
                ];
            }
        }

        return array_slice($activities, 0, 5);
    }

    protected function getActionText(Onboarding $onboarding): string
    {
        return match ($onboarding->status) {
            'draft' => 'Started onboarding',
            'submitted' => 'Submitted for review',
            'under_review' => 'Under HR review',
            'approved' => 'Onboarding completed',
            'rejected' => 'Requires updates',
            default => 'Updated',
        };
    }

    protected function getDepartmentStats(): array
    {
        // This would ideally come from a departments table
        // For now, return placeholder data that can be updated later
        return [
            ['label' => 'Engineering', 'value' => 45, 'count' => 12],
            ['label' => 'Sales', 'value' => 28, 'count' => 8],
            ['label' => 'Marketing', 'value' => 18, 'count' => 5],
            ['label' => 'Customer Success', 'value' => 15, 'count' => 4],
        ];
    }
}
