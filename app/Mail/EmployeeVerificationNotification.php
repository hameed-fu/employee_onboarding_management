<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EmployeeVerificationNotification extends Mailable
{
    use Queueable, SerializesModels;

    public $subjectLine;
    public $userName;
    public $userEmail;
    public $action;
    public $fieldLabel;
    public $note;
    public $appUrl;

    public function __construct($subjectLine, $userName, $userEmail, $action, $fieldLabel = null, $note = null)
    {
        $this->subjectLine = $subjectLine;
        $this->userName = $userName;
        $this->userEmail = $userEmail;
        $this->action = $action;
        $this->fieldLabel = $fieldLabel;
        $this->note = $note;
        $this->appUrl = config('app.url');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->subjectLine,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.employee-verification',
            with: [
                'subjectLine' => $this->subjectLine,
                'userName' => $this->userName,
                'userEmail' => $this->userEmail,
                'action' => $this->action,
                'fieldLabel' => $this->fieldLabel,
                'note' => $this->note,
                'appUrl' => $this->appUrl,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
