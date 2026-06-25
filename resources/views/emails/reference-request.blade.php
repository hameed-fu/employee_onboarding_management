<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reference Request</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #1e293b;
            margin: 0;
            padding: 0;
            background-color: #f8fafc;
        }
        .container {
            max-width: 600px;
            margin: 40px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #6366f1, #4f46e5);
            padding: 32px 40px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 22px;
            font-weight: 600;
        }
        .body {
            padding: 32px 40px;
        }
        .body p {
            margin: 0 0 16px;
            font-size: 15px;
            color: #475569;
        }
        .button {
            display: inline-block;
            padding: 12px 28px;
            background: #6366f1;
            color: #ffffff;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 14px;
            margin: 16px 0;
        }
        .button:hover {
            background: #4f46e5;
        }
        .footer {
            padding: 24px 40px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
        }
        .footer p {
            margin: 0;
            font-size: 13px;
            color: #94a3b8;
        }
        .footer strong {
            color: #475569;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Reference Request</h1>
        </div>
        <div class="body">
            <p>Good day,</p>

            <p><strong>{{ $onboarding->first_name }} {{ $onboarding->last_name }}</strong> has requested your reference for a job at <strong>Solve Technology &amp; Research, Inc. (Solve Global)</strong>.</p>

            <p>Please do the needful by providing a brief reference via the link below or by replying directly to this email with your feedback on {{ $onboarding->first_name }}&rsquo;s past performance, skills, and work ethic.</p>

            <p style="text-align: center;">
                <a href="{{ config('app.url') }}/reference/{{ $onboarding->id }}?ref={{ $refEmail }}" class="button">Provide Reference</a>
            </p>

            <p>Thank you for your time and assistance.</p>

            <p>Best regards,</p>
            <p><strong>Human Resources Department</strong><br>
            Solve Technology &amp; Research, Inc.</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} <strong>Solve Technology &amp; Research, Inc.</strong> All rights reserved.</p>
        </div>
    </div>
</body>
</html>
