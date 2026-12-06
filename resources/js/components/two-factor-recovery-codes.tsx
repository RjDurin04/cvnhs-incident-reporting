import { Form } from '@inertiajs/react';
import { Eye, EyeOff, LockKeyhole, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import AlertError from '@/components/alert-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { regenerateRecoveryCodes } from '@/lib/two-factor-routes';

type Props = {
    recoveryCodesList: string[];
    fetchRecoveryCodes: () => Promise<void>;
    errors: string[];
};

export default function TwoFactorRecoveryCodes({
    recoveryCodesList,
    fetchRecoveryCodes,
    errors,
}: Props) {
    const [codesAreVisible, setCodesAreVisible] = useState<boolean>(false);
    const codesSectionRef = useRef<HTMLUListElement | null>(null);
    const canRegenerateCodes = recoveryCodesList.length > 0 && codesAreVisible;

    const toggleCodesVisibility = useCallback(async () => {
        if (!codesAreVisible && !recoveryCodesList.length) {
            await fetchRecoveryCodes();
        }

        setCodesAreVisible(!codesAreVisible);

        if (!codesAreVisible) {
            setTimeout(() => {
                codesSectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                });
            });
        }
    }, [codesAreVisible, recoveryCodesList.length, fetchRecoveryCodes]);

    useEffect(() => {
        if (!recoveryCodesList.length) {
            fetchRecoveryCodes();
        }
    }, [recoveryCodesList.length, fetchRecoveryCodes]);

    const RecoveryCodeIconComponent = codesAreVisible ? EyeOff : Eye;

    return (
        <Card className="w-full shadow-none">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[13px]">
                    <LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />
                    2FA recovery codes
                </CardTitle>
                <CardDescription>
                    Recovery codes let you regain access if you lose your 2FA device. Store them in
                    a secure password manager.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-2 select-none sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        size="sm"
                        onClick={toggleCodesVisibility}
                        className="w-full sm:w-fit"
                        aria-expanded={codesAreVisible}
                        aria-controls="recovery-codes-section"
                    >
                        <RecoveryCodeIconComponent className="size-3.5" aria-hidden="true" />
                        {codesAreVisible ? 'Hide' : 'View'} recovery codes
                    </Button>

                    {canRegenerateCodes && (
                        <Form
                            {...regenerateRecoveryCodes.form()}
                            options={{ preserveScroll: true }}
                            onSuccess={fetchRecoveryCodes}
                        >
                            {({ processing }) => (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    type="submit"
                                    className="w-full sm:w-auto"
                                    disabled={processing}
                                    aria-describedby="regenerate-warning"
                                >
                                    <RefreshCw className="size-3.5" /> Regenerate codes
                                </Button>
                            )}
                        </Form>
                    )}
                </div>
                <div
                    id="recovery-codes-section"
                    className={`relative overflow-hidden transition-all duration-300 ${codesAreVisible ? 'h-auto opacity-100' : 'h-0 opacity-0'}`}
                    aria-hidden={!codesAreVisible}
                >
                    <div className="mt-3 space-y-2.5">
                        {errors?.length ? (
                            <AlertError errors={errors} />
                        ) : (
                            <>
                                <ul
                                    ref={codesSectionRef}
                                    className="bg-muted grid grid-cols-1 gap-1 rounded-lg p-3 font-mono text-xs sm:grid-cols-2 sm:text-sm"
                                    aria-label="Recovery codes"
                                >
                                    {recoveryCodesList.length ? (
                                        recoveryCodesList.map((code) => (
                                            <li key={code} className="select-text">
                                                {code}
                                            </li>
                                        ))
                                    ) : (
                                        <div
                                            className="space-y-2"
                                            role="status"
                                            aria-label="Loading recovery codes"
                                        >
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                            <div
                                                className="bg-muted-foreground/20 h-4 animate-pulse rounded"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    )}
                                </ul>

                                <div className="text-muted-foreground text-xs select-none">
                                    <p id="regenerate-warning">
                                        Each recovery code can be used once to access your account
                                        and will be removed after use. If you need more, click{' '}
                                        <span className="font-bold">Regenerate codes</span> above.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
