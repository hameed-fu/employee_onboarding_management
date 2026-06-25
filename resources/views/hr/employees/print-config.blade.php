<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Print Configuration</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            color: #1e293b;
            padding: 32px 40px;
            background: #f8fafc;
        }
        .card {
            max-width: 720px;
            margin: 0 auto;
            background: #fff;
            border-radius: 12px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.08);
            padding: 32px;
        }
        h1 {
            font-size: 22px;
            font-weight: 700;
            margin-bottom: 4px;
        }
        .sub {
            color: #64748b;
            font-size: 14px;
            margin-bottom: 24px;
        }
        .group {
            margin-bottom: 20px;
        }
        .group-title {
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #64748b;
            margin-bottom: 8px;
            padding-bottom: 6px;
            border-bottom: 1px solid #e2e8f0;
        }
        .checkbox-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 6px;
        }
        .checkbox-grid label {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 6px 8px;
            border-radius: 6px;
            font-size: 13px;
            cursor: pointer;
            transition: background 0.1s;
        }
        .checkbox-grid label:hover {
            background: #f1f5f9;
        }
        .checkbox-grid input[type="checkbox"] {
            accent-color: #0f172a;
            width: 16px;
            height: 16px;
        }
        .checkbox-grid label.disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        .actions {
            display: flex;
            gap: 10px;
            margin-top: 24px;
            padding-top: 16px;
            border-top: 1px solid #e2e8f0;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 10px 22px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;
            border: none;
            cursor: pointer;
        }
        .btn-primary {
            background: #0f172a;
            color: #fff;
        }
        .btn-primary:hover { background: #1e293b; }
        .btn-outline {
            background: #fff;
            color: #475569;
            border: 1px solid #cbd5e1;
        }
        .btn-outline:hover { background: #f8fafc; }
        .btn-sm {
            font-size: 12px;
            padding: 4px 12px;
        }
        .toggle-row {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-bottom: 8px;
        }
    </style>
</head>
<body>
    <div class="card">
        <h1>Customize Print Report</h1>
        <p class="sub">Select the columns you want to include in the report.</p>

        <form method="GET" action="{{ route('hr.employees.print') }}">
            <input type="hidden" name="status" value="{{ request('status', 'all') }}">

            <div class="toggle-row">
                <button type="button" class="btn btn-sm btn-outline" onclick="toggleAll(true)">Select All</button>
                <button type="button" class="btn btn-sm btn-outline" onclick="toggleAll(false)">Deselect All</button>
            </div>

            <div class="group">
                <div class="group-title">Employee Info</div>
                <div class="checkbox-grid">
                    <label>
                        <input type="checkbox" name="cols[]" value="name" checked disabled>
                        Name
                    </label>
                    <label>
                        <input type="checkbox" name="cols[]" value="email" checked>
                        Email
                    </label>
                    <label>
                        <input type="checkbox" name="cols[]" value="contact_number" checked>
                        Contact Number
                    </label>
                </div>
            </div>

            <div class="group">
                <div class="group-title">Onboarding Documents</div>
                <div class="checkbox-grid">
                    @foreach ($onboardingDocLabels as $key => $label)
                        <label>
                            <input type="checkbox" name="cols[]" value="{{ $key }}" checked>
                            {{ $label }}
                        </label>
                    @endforeach
                </div>
            </div>

            <div class="group">
                <div class="group-title">Employment Documents</div>
                <div class="checkbox-grid">
                    @foreach ($employmentDocLabels as $key => $label)
                        <label>
                            <input type="checkbox" name="cols[]" value="{{ $key }}" checked>
                            {{ $label }}
                        </label>
                    @endforeach
                </div>
            </div>

            <div class="group">
                <div class="group-title">Other</div>
                <div class="checkbox-grid">
                    <label>
                        <input type="checkbox" name="cols[]" value="status" checked>
                        Overall Status
                    </label>
                </div>
            </div>

            <div class="actions">
                <button type="submit" class="btn btn-primary">Generate Report</button>
                <a href="{{ route('hr.employees.print', ['status' => request('status')]) }}" class="btn btn-outline">All Columns</a>
                <a href="{{ route('hr.employees.print', ['status' => request('status'), 'format' => 'pdf']) }}" class="btn btn-outline">Download PDF (All)</a>
            </div>
        </form>
    </div>

    <script>
        function toggleAll(checked) {
            document.querySelectorAll('input[name="cols[]"]:not([disabled])').forEach(cb => cb.checked = checked);
        }
    </script>
</body>
</html>
