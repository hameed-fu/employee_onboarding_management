<?php

namespace App\Jobs;

use App\Mail\ReferenceRequestMail;
use App\Models\Onboarding;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendReferenceRequestJob implements ShouldQueue
{
    use Dispatchable, Queueable;

    public function __construct(
        public int $onboardingId,
        public int $refIndex,
    ) {}

    public function handle(): void
    {
        $onboarding = Onboarding::with('user')->find($this->onboardingId);

        if (!$onboarding) {
            Log::warning("Reference request: onboarding #{$this->onboardingId} not found.");
            return;
        }

        $nameField = "ref{$this->refIndex}_name";
        $emailField = "ref{$this->refIndex}_email";

        $refName = $onboarding->$nameField ?? '';
        $refEmail = $onboarding->$emailField ?? '';

        if (empty($refName) || empty($refEmail)) {
            Log::info("Reference #{$this->refIndex} missing name/email, skipping.");
            return;
        }

        Log::info("Sending reference #{$this->refIndex} email to {$refEmail}");

        // Send to the reference
        Mail::to($refEmail)->send(new ReferenceRequestMail($onboarding, $refName, $refEmail));

        // CC to HR
        $hrEmails = env('HR_NOTIFY_EMAILS', '');
        if (!empty($hrEmails)) {
            $hrList = array_map('trim', explode(',', $hrEmails));
            foreach ($hrList as $hrEmail) {
                Log::info("CC'ing HR email to {$hrEmail}");
                Mail::to($hrEmail)->send(new ReferenceRequestMail($onboarding, $refName, $refEmail));
            }
        }
    }
}
