import { router } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SectionCard, SectionCardContent } from '@/components/common/section-card';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { disable, enable } from '@/lib/two-factor-routes';

export type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

export default function ManageTwoFactor(props: Props) {
    const requiresConfirmation = props.requiresConfirmation ?? false;
    const twoFactorEnabled = props.twoFactorEnabled ?? false;

    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    const [processing, setProcessing] = useState<boolean>(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    if (!(props.canManageTwoFactor ?? false)) {
        return null;
    }

    const handleToggle = (nextChecked: boolean) => {
        if (processing) return;

        if (nextChecked) {
            if (hasSetupData) {
                setShowSetupModal(true);
                return;
            }

            setProcessing(true);
            router.post(
                enable().url,
                {},
                {
                    preserveScroll: true,
                    onSuccess: () => setShowSetupModal(true),
                    onFinish: () => setProcessing(false),
                },
            );
            return;
        }

        setProcessing(true);
        router.delete(disable().url, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <SectionCard>
            <SectionCardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <Label
                            htmlFor="two-factor-switch"
                            className="cursor-pointer text-[13px] leading-tight font-semibold"
                        >
                            Two-factor authentication
                        </Label>
                        <Badge
                            variant={twoFactorEnabled ? 'default' : 'secondary'}
                            className="h-4.5 px-1.5 text-[10px] font-medium"
                        >
                            {twoFactorEnabled ? 'Enabled (ON)' : 'Disabled (OFF)'}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground text-xs">
                        {twoFactorEnabled
                            ? 'You will be prompted for a secure pin from your TOTP authenticator app during login.'
                            : 'Toggle on to configure an authenticator app and protect your account during login.'}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                    {!twoFactorEnabled && hasSetupData && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setShowSetupModal(true)}
                            className="h-7 gap-1 px-2.5 text-xs"
                        >
                            <ShieldCheck className="size-3.5" />
                            Continue setup
                        </Button>
                    )}
                    <Switch
                        id="two-factor-switch"
                        checked={twoFactorEnabled}
                        disabled={processing}
                        onCheckedChange={handleToggle}
                        aria-label="Toggle two-factor authentication"
                        data-test="two-factor-switch"
                    />
                </div>
            </SectionCardContent>

            {twoFactorEnabled && (
                <SectionCardContent className="bg-muted/20 border-t">
                    <TwoFactorRecoveryCodes
                        recoveryCodesList={recoveryCodesList}
                        fetchRecoveryCodes={fetchRecoveryCodes}
                        errors={errors}
                    />
                </SectionCardContent>
            )}

            <TwoFactorSetupModal
                isOpen={showSetupModal}
                onClose={() => setShowSetupModal(false)}
                requiresConfirmation={requiresConfirmation}
                twoFactorEnabled={twoFactorEnabled}
                qrCodeSvg={qrCodeSvg}
                manualSetupKey={manualSetupKey}
                clearSetupData={clearSetupData}
                fetchSetupData={fetchSetupData}
                errors={errors}
            />
        </SectionCard>
    );
}
