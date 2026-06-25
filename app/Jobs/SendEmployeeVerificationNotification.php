<?php

namespace App\Jobs;

use App\Mail\EmployeeVerificationNotification;
use App\Models\Onboarding;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendEmployeeVerificationNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $onboardingId;
    protected $action;
    protected $field;
    protected $note;

    public function __construct($onboardingId, $action, $field = null, $note = null)
    {
        $this->onboardingId = $onboardingId;
        $this->action = $action;
        $this->field = $field;
        $this->note = $note;
    }

    public function handle(): void
    {
        $onboarding = Onboarding::with('user')->findOrFail($this->onboardingId);
        $user = $onboarding->user;

        $fieldLabels = [
            'first_name' => 'First Name',
            'last_name' => 'Last Name',
            'date_of_birth' => 'Date of Birth',
            'photo' => 'Profile Photo',
            'home_address' => 'Home Address',
            'email' => 'Email',
            'contact_number' => 'Contact Number',
            'emergency_contact' => 'Emergency Contact',
            'resume' => 'Resume',
            'cover_letter' => 'Cover Letter',
            'ug_transcript' => 'UG Transcript',
            'pg_transcript' => 'PG Transcript',
            'government_id_1' => 'Government ID 1',
            'government_id_2' => 'Government ID 2',
            'passport' => 'Passport',
            'work_history' => 'Work History',
            'offer_letter' => 'Offer Letter',
            'direct_deposit' => 'Direct Deposit Form',
            'w4_form' => 'W-4 Form',
            'i9_form' => 'I-9 Form',
            'local_tax_form' => 'Local Tax Form',
        ];

        $fieldLabel = $this->field ? ($fieldLabels[$this->field] ?? ucfirst(str_replace('_', ' ', $this->field))) : null;

        $subject = match ($this->action) {
            'verified' => "{$fieldLabel} has been verified",
            'rejected' => "Action needed: {$fieldLabel} requires attention",
            'approved' => 'Onboarding approved — welcome!',
            default => 'Onboarding verification update',
        };

        Mail::to($user->email)->send(new EmployeeVerificationNotification(
            $subject,
            $user->name,
            $user->email,
            $this->action,
            $fieldLabel,
            $this->note,
        ));
    }
}
