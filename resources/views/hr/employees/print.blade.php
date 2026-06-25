<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Onboarding Status Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            color: #1e293b;
            padding: 24px 32px;
            background: #fff;
        }

        .toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 1px solid #e2e8f0;
        }

        .toolbar a {
            color: #475569;
            text-decoration: none;
            font-size: 14px;
            font-weight: 500;
        }

        .toolbar a:hover { color: #0f172a; }

        .btn-group { display: flex; gap: 8px; }

        .btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 8px 18px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            text-decoration: none;
            border: none;
            cursor: pointer;
        }

        .btn-primary { background: #0f172a; color: #fff; }
        .btn-primary:hover { background: #1e293b; }

        .btn-outline {
            background: #fff;
            color: #0f172a;
            border: 1px solid #cbd5e1;
        }

        .btn-outline:hover { background: #f8fafc; }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }

        .header h1 {
            font-size: 20px;
            font-weight: 700;
            letter-spacing: -0.02em;
        }

        .header .meta {
            font-size: 12px;
            color: #64748b;
            margin-top: 4px;
        }

        .header .date {
            font-size: 12px;
            color: #64748b;
            text-align: right;
        }

        .table-wrap { width: 100%; overflow: auto; }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
        }

        table thead th {
            text-align: left;
            padding: 6px 6px;
            border-bottom: 2px solid #0f172a;
            font-size: 8px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            color: #64748b;
            white-space: nowrap;
        }

        table tbody td {
            padding: 5px 6px;
            border-bottom: 1px solid #e2e8f0;
            vertical-align: top;
        }

        table tbody tr:last-child td { border-bottom: none; }

        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 9px;
            font-weight: 600;
        }

        .badge-approved { background: #d1fae5; color: #065f46; }
        .badge-rejected { background: #ffe4e6; color: #9f1239; }
        .badge-submitted,
        .badge-under_review { background: #fef3c7; color: #92400e; }
        .badge-draft { background: #f1f5f9; color: #475569; }
        .badge-no_onboarding { background: #f1f5f9; color: #94a3b8; }

        .doc-list {
            list-style: none;
            line-height: 1.6;
        }

        .doc-list li {
            display: inline-block;
            margin-right: 8px;
            margin-bottom: 2px;
        }

        .doc-status {
            display: inline-block;
            padding: 1px 6px;
            border-radius: 3px;
            font-size: 8px;
            font-weight: 600;
        }

        .doc-status.verified { background: #d1fae5; color: #065f46; }
        .doc-status.verification_pending { background: #fef3c7; color: #92400e; }
        .doc-status.rejected { background: #fee2e2; color: #9f1239; }
        .doc-status.pending { background: #f1f5f9; color: #64748b; }

        .footer {
            margin-top: 24px;
            padding-top: 10px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
        }

        .text-muted { color: #64748b; }

        @page {
            size: landscape;
            margin: 10mm 12mm;
        }

        @media print {
            .toolbar { display: none !important; }
            body { padding: 0; }
            table { font-size: 8px; }
            table thead th { padding: 4px 4px; font-size: 7px; }
            table tbody td { padding: 3px 4px; }
            .badge { font-size: 7px; padding: 1px 5px; }
            .doc-status { font-size: 7px; }
            .doc-list li { display: block; margin-right: 0; }
            .header h1 { font-size: 14px; }
            .header .meta, .header .date { font-size: 9px; }
            .footer { font-size: 8px; }
        }
    </style>
</head>
<body>

    @if (request('format') !== 'pdf')
    <div class="toolbar">
        <a href="{{ route('hr.employees.index') }}">&larr; Back to Employees</a>
        <div class="btn-group">
            <a href="{{ route('hr.employees.print', ['format' => 'pdf', 'status' => request('status')]) }}" class="btn btn-primary">Download PDF</a>
            <button class="btn btn-outline" onclick="window.print()">Print</button>
        </div>
    </div>
    @endif

    <div class="header">
        <div>
            <h1>Onboarding Status Report</h1>
            <div class="meta">
                {{ count($employees) }} {{ count($employees) === 1 ? 'employee' : 'employees' }}
                @if (request('status') && request('status') !== 'all')
                    &mdash; {{ ucfirst(str_replace('_', ' ', request('status'))) }}
                @endif
            </div>
        </div>
        <div class="date">{{ $printDate ?? now()->format('F j, Y') }}</div>
    </div>

    <div class="table-wrap">
    <table>
        <thead>
            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Home Address</th>
                <th>Emergency Contact</th>
                <th>Status</th>
                <th>Documents</th>
            </tr>
        </thead>
        <tbody>
            @forelse($employees as $emp)
                @php
                    $statusKey = $emp['status'] ?? 'no_onboarding';
                    $badgeClass = match ($statusKey) {
                        'approved' => 'badge-approved',
                        'rejected' => 'badge-rejected',
                        'submitted', 'under_review' => 'badge-under_review',
                        'draft' => 'badge-draft',
                        default => 'badge-no_onboarding',
                    };
                    $statusLabel = match ($statusKey) {
                        'under_review' => 'Under Review',
                        'no_onboarding' => 'No Onboarding',
                        default => ucfirst($statusKey),
                    };
                    $emergency = trim(($emp['emergency_contact_name'] ?? '') . ($emp['emergency_contact_number'] ? ' — ' . $emp['emergency_contact_number'] : ''));
                @endphp
                <tr>
                    <td><strong>{{ $emp['name'] }}</strong></td>
                    <td class="text-muted">{{ $emp['email'] }}</td>
                    <td class="text-muted">{{ $emp['contact_number'] ?? '—' }}</td>
                    <td class="text-muted">{{ $emp['home_address'] ?? '—' }}</td>
                    <td class="text-muted">{{ $emergency ?: '—' }}</td>
                    <td><span class="badge {{ $badgeClass }}">{{ $statusLabel }}</span></td>
                    <td>
                        @php
                            $grouped = ['verified' => [], 'verification_pending' => [], 'rejected' => []];
                            foreach ($docKeys as $key) {
                                $s = $emp['doc_fields'][$key]['status'] ?? 'pending';
                                if ($s === 'pending') continue;
                                $label = $docLabels[$key] ?? str_replace('_', ' ', ucwords($key, '_'));
                                $grouped[$s][] = $label;
                            }
                        @endphp
                        @if (count($grouped['verified']) + count($grouped['verification_pending']) + count($grouped['rejected']) > 0)
                        <ul class="doc-list">
                            @foreach ($grouped as $status => $docs)
                                @foreach ($docs as $doc)
                                    <li><span class="doc-status {{ $status }}">{{ $doc }}</span></li>
                                @endforeach
                            @endforeach
                        </ul>
                        @else
                            <span class="text-muted">—</span>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" style="text-align:center;padding:24px;color:#94a3b8;">No employees found.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
    </div>

    <div class="footer">
        Printed from {{ config('app.name') }} &middot; {{ $printDate ?? now()->format('F j, Y') }}
    </div>

</body>
</html>
