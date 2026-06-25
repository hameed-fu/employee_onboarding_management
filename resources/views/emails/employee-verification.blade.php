<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $subjectLine ?? 'Onboarding Verification Update' }}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: 'Inter', 'Roboto', sans-serif; color: #333;">

    <div style="max-width: 650px; margin: 40px auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); overflow: hidden;">

        <div style="background-color: #2563eb; color: #fff; padding: 20px 30px; text-align: center;">
            <h2 style="margin: 0; font-size: 22px; letter-spacing: 0.5px;">Onboarding Verification Update</h2>
        </div>

        <div style="padding: 30px;">
            <p style="font-size: 16px;">Hello {{ $userName }},</p>

            <p style="font-size: 16px; line-height: 1.6;">
                @if ($action === 'verified')
                    Your <strong>{{ $fieldLabel }}</strong> has been <span style="color: #059669; font-weight: 600;">verified</span> by HR.
                @elseif ($action === 'rejected')
                    Your <strong>{{ $fieldLabel }}</strong> requires your attention.
                @elseif ($action === 'approved')
                    Congratulations! Your onboarding has been <span style="color: #059669; font-weight: 600;">fully approved</span>.
                @endif
            </p>

            @if ($action === 'rejected' && $note)
                <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #991b1b;"><strong>HR Note:</strong></p>
                    <p style="margin: 5px 0 0; font-size: 14px; color: #7f1d1d;">{{ $note }}</p>
                </div>
            @endif

            @if ($action === 'verified')
                <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #166534;">This item has been reviewed and accepted.</p>
                </div>
            @endif

            @if ($action === 'approved')
                <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #166534;">All your documents and information have been reviewed and approved. Welcome aboard!</p>
                </div>
            @endif

            <div style="text-align: center; margin: 30px 0;">
                <a href="{{ $appUrl }}/employee/onboarding"
                   style="background-color: #2563eb; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                    View Dashboard
                </a>
            </div>

            <p style="margin-top: 40px; font-size: 15px;">
                Best regards,<br>
                <strong>HR Team</strong>
            </p>
        </div>

        <div style="background-color: #f8f9fb; padding: 20px 30px; text-align: center; font-size: 14px; color: #777;">
            <p style="margin: 0;">&copy; {{ date('Y') }} {{ config('app.name') }}. All rights reserved.</p>
            <p style="margin: 5px 0 0; font-size: 13px; color: #aaa;">This is an automated notification. Please do not reply.</p>
        </div>
    </div>

</body>
</html>
