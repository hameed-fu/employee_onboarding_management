<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ $subjectLine ?? 'Employee Onboarding Update' }}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: 'Inter', 'Roboto', sans-serif; color: #333;">

    <div style="max-width: 650px; margin: 40px auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); overflow: hidden;">

        <!-- Header -->
        <div style="background-color: #2563eb; color: #fff; padding: 20px 30px; text-align: center;">
            <h2 style="margin: 0; font-size: 22px; letter-spacing: 0.5px;">Employee Onboarding Update</h2>
        </div>

        <!-- Content -->
        <div style="padding: 30px;">
            <p style="font-size: 16px;">Hello Team,</p>

            <p style="font-size: 16px; line-height: 1.6;">
                We are pleased to inform you that
                <strong>{{ $userName }}</strong> has made changes to their onboarding:
            </p>

            <div style="background-color: #f0f4ff; border-left: 4px solid #2563eb; padding: 15px 20px; border-radius: 6px; margin: 20px 0;">
                <p style="margin: 5px 0; font-size: 16px;"><strong>Employee:</strong> {{ $userName }}</p>
                <p style="margin: 5px 0; font-size: 16px;"><strong>Email:</strong> {{ $userEmail }}</p>
                <p style="margin: 5px 0; font-size: 16px;"><strong>Update:</strong>
                    @switch($updateType)
                        @case('personal_info')
                            Personal information updated
                            @break
                        @case('documents')
                            New documents uploaded
                            @break
                        @case('submitted')
                            Onboarding submitted for review
                            @break
                        @default
                            General update
                    @endswitch
                </p>
                <p style="margin: 5px 0; font-size: 16px;"><strong>Date:</strong> {{ now()->format('F j, Y g:i A') }}</p>
            </div>

            <p style="font-size: 16px;">
                You can review the changes by clicking the button below:
            </p>

            <div style="text-align: center; margin: 30px 0;">
                <a href="{{ $appUrl }}/hr/employee-verification"
                   style="background-color: #2563eb; color: #fff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">
                    Review in Dashboard
                </a>
            </div>

            <p style="margin-top: 40px; font-size: 15px;">
                Best regards,<br>
                <strong>{{ config('app.name') }}</strong>
            </p>
        </div>

        <!-- Footer -->
        <div style="background-color: #f8f9fb; padding: 20px 30px; text-align: center; font-size: 14px; color: #777;">
            <p style="margin: 0;">&copy; {{ date('Y') }} {{ config('app.name') }}. All rights reserved.</p>
            <p style="margin: 5px 0 0; font-size: 13px; color: #aaa;">This is an automated notification.</p>
        </div>
    </div>

</body>
</html>
