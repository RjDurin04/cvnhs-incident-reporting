<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>New Incident Report — {{ $referenceCode }}</title>
</head>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid {{ $isVeryHigh ? '#dc2626' : '#e2e8f0' }};border-radius:10px;overflow:hidden;">
        <div style="padding:18px 24px;background:{{ $isVeryHigh ? '#991b1b' : '#14532d' }};color:#ffffff;">
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.9;">
                CVNHS Care Center · Incident Reporting System
            </p>
            <h1 style="margin:0;font-size:18px;font-weight:700;">
                {{ $isVeryHigh ? 'URGENT: Very High Priority Incident Filed' : 'New Incident Report Filed' }}
            </h1>
        </div>

        <div style="padding:20px 24px;font-size:14px;line-height:1.55;">
            <p style="margin:0 0 16px;">
                A new school safety incident report has been submitted and requires Care Center attention.
            </p>

            <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 20px;font-size:13px;">
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;width:150px;">Reference Code</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-family:monospace;font-weight:700;">{{ $referenceCode }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Severity Level</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-weight:700;color:{{ $isVeryHigh ? '#dc2626' : '#0f172a' }};">{{ $severityLabel }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Category</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">{{ $categoryLabel }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">Reporter</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">
                        {{ $reporterName }}
                        @if (!$isAnonymous && $reporterLrn)
                            (LRN: {{ $reporterLrn }})
                        @endif
                        @if (!$isAnonymous && $reporterEmail)
                            <br><span style="color:#475569;font-size:12px;">{{ $reporterEmail }}</span>
                        @endif
                    </td>
                </tr>
                <tr>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#64748b;">When</td>
                    <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">{{ $occurredAt }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0;color:#64748b;">Location</td>
                    <td style="padding:8px 0;">{{ $location }}</td>
                </tr>
            </table>

            <p style="margin:0 0 20px;">
                <a href="{{ $caseUrl }}" style="display:inline-block;padding:10px 18px;background:{{ $isVeryHigh ? '#dc2626' : '#15803d' }};color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:13px;">
                    Review Incident Report
                </a>
            </p>

            <p style="margin:0;font-size:12px;color:#64748b;">
                For privacy and confidentiality, full incident details and evidence are accessible only inside the Care Center portal.
            </p>
        </div>
    </div>
</body>
</html>
