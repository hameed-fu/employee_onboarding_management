<?php

namespace App\Jobs;

use App\Mail\EmployeeUpdateNotification;
use App\Models\Onboarding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendEmployeeUpdateNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $onboardingId;
    protected $updateType;

    public function __construct($onboardingId, $updateType)
    {
        $this->onboardingId = $onboardingId;
        $this->updateType = $updateType;
    }

    public function handle(): void
    {
        $onboarding = Onboarding::with('user')->findOrFail($this->onboardingId);
        $user = $onboarding->user;

        $subject = match ($this->updateType) {
            'personal_info' => "{$user->name} updated their personal information",
            // 'documents' => "{$user->name} uploaded new documents",
            'submitted' => "{$user->name} submitted onboarding for review",
            default => "{$user->name} updated their onboarding",
        };

        $emails = collect(explode(',', (string) env('HR_NOTIFY_EMAILS', '')))
            ->map(fn ($e) => trim($e))
            ->filter()
            ->values();

        if ($emails->isEmpty()) {
            return;
        }

        $to = $emails->first();
        $cc = $emails->slice(1)->values()->all();

        Mail::to($to)->cc($cc)->send(new EmployeeUpdateNotification(
            $subject,
            $user->name,
            $user->email,
            $this->updateType,
        ));
    }
}
