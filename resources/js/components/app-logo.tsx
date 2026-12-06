import { ShieldCheck } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
                <ShieldCheck className="size-4.5" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-semibold">CVNHS Care Center</span>
                <span className="text-muted-foreground truncate text-[11px] leading-tight">
                    Incident Reporting
                </span>
            </div>
        </>
    );
}
