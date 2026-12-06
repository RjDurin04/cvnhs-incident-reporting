import { Form } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SectionCard, SectionCardContent } from '@/components/common/section-card';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

    return (
        <SectionCard>
            <SectionCardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[13px] leading-tight font-semibold">
                            Two-factor authentication
                        </h2>
                        <Badge
                            variant={twoFactorEnabled ? 'default' : 'secondary'}
                            className="h-4.5 px-1.5 text-[10px] font-medium"
                        >
                            {twoFactorEnabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground text-xs">
                        {twoFactorEnabled
                            ? 'You will be prompted for a secure pin from your TOTP authenticator app during login.'
                            : 'Protect your account by requiring a secure pin from a TOTP authenticator app during login.'}
                    </p>
                </div>

                <div className="w-full shrink-0 sm:w-auto">
                    {twoFactorEnabled ? (
                        <Form {...disable.form()}>
                            {({ processing }) => (
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    type="submit"
                                    className="w-full sm:w-auto"
                                    disabled={processing}
                                >
                                    Disable 2FA
                                </Button>
                            )}
                        </Form>
                    ) : hasSetupData ? (
                        <Button
                            size="sm"
                            onClick={() => setShowSetupModal(true)}
                            className="w-full sm:w-auto"
                        >
                            <ShieldCheck className="size-3.5" />
                            Continue setup
                        </Button>
                    ) : (
                        <Form {...enable.form()} onSuccess={() => setShowSetupModal(true)}>
                            {({ processing }) => (
                                <Button
                                    size="sm"
                                    type="submit"
                                    className="w-full sm:w-auto"
                                    disabled={processing}
                                >
                                    Enable 2FA
                                </Button>
                            )}
                        </Form>
                    )}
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
