<?php

namespace App\Mail;

use App\Models\Onboarding;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReferenceRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Onboarding $onboarding,
        public string $refName,
        public string $refEmail,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Reference Request - ' . ($this->onboarding->first_name . ' ' . $this->onboarding->last_name),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.reference-request',
        );
    }
}
