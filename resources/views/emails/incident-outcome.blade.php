<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Incident Report Update — {{ $referenceCode }}</title>
</head>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
        <div style="padding:18px 24px;background:{{ $isResolved ? '#14532d' : '#475569' }};color:#ffffff;">
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">
                CVNHS Care Center · Incident Reporting System
            </p>
            <h1 style="margin:0;font-size:18px;font-weight:700;">
                Your Incident Report Has Been {{ $statusLabel }}
            </h1>
        </div>

        <div style="padding:20px 24px;font-size:14px;line-height:1.55;">
            <p style="margin:0 0 16px;">
                The CVNHS Care Center has updated the status of your incident report.
            </p>

            <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 18px;font-size:13px;">
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;width:150px;">Reference Code</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-family:monospace;font-weight:700;">{{ $referenceCode }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Category</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">{{ $categoryLabel }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0;color:#64748b;">Status</td>
                    <td style="padding:8px 0;font-weight:700;">{{ $statusLabel }}</td>
                </tr>
            </table>

            @if ($findings)
                <div style="margin:0 0 16px;padding:12px 14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:700;text-transform:uppercase;color:#166534;">Investigation Findings</p>
                    <p style="margin:0;font-size:13px;white-space:pre-wrap;">{{ $findings }}</p>
                </div>
            @endif

            @if ($dismissalReason)
                <div style="margin:0 0 16px;padding:12px 14px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:700;text-transform:uppercase;color:#334155;">Reason for Dismissal</p>
                    <p style="margin:0;font-size:13px;white-space:pre-wrap;">{{ $dismissalReason }}</p>
                </div>
            @endif

            @if ($remarks)
                <div style="margin:0 0 18px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:700;text-transform:uppercase;color:#475569;">Care Center Remarks</p>
                    <p style="margin:0;font-size:13px;white-space:pre-wrap;">{{ $remarks }}</p>
                </div>
            @endif

            <p style="margin:0 0 16px;">
                <a href="{{ $reportUrl }}" style="display:inline-block;padding:10px 18px;background:#15803d;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:13px;">
                    View Report Details
                </a>
            </p>
        </div>
    </div>
</body>
</html>
