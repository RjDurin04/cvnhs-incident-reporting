import { CvnhsLogo } from '@/components/cvnhs-logo';

export default function AppLogo() {
    return (
        <>
            <CvnhsLogo size="sm" />
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-semibold">CVNHS Care Center</span>
                <span className="text-muted-foreground truncate text-[11px] leading-tight">
                    Incident Reporting
                </span>
            </div>
        </>
    );
}
