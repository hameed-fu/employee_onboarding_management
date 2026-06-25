<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EmployeeUpdateNotification extends Mailable
{
    use Queueable, SerializesModels;

    public $subjectLine;
    public $userName;
    public $userEmail;
    public $updateType;
    public $appUrl;

    public function __construct($subjectLine, $userName, $userEmail, $updateType)
    {
        $this->subjectLine = $subjectLine;
        $this->userName = $userName;
        $this->userEmail = $userEmail;
        $this->updateType = $updateType;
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
            view: 'emails.employee-update',
            with: [
                'subjectLine' => $this->subjectLine,
                'userName' => $this->userName,
                'userEmail' => $this->userEmail,
                'updateType' => $this->updateType,
                'appUrl' => $this->appUrl,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
