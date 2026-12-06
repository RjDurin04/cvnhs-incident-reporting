import { router } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { destroy } from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyRegistrationController';
import {
    SectionCard,
    SectionCardFooter,
    SectionCardHeader,
} from '@/components/common/section-card';
import PasskeyItem from '@/components/passkey-item';
import PasskeyRegistration from '@/components/passkey-register';
import type { Passkey } from '@/types/auth';

export type Props = {
    canManagePasskeys?: boolean;
    passkeys?: Passkey[];
};

const EmptyState = () => {
    return (
        <div className="flex items-center gap-3 px-3.5 py-3 sm:px-4">
            <div className="bg-muted flex h-8 w-8 shrink-0 items-center justify-center rounded-md">
                <KeyRound className="text-muted-foreground size-4" />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-medium">No passkeys yet</p>
                <p className="text-muted-foreground text-xs">
                    Add a passkey to sign in without a password
                </p>
            </div>
        </div>
    );
};

export default function ManagePasskeys(props: Props) {
    const passkeys = props.passkeys ?? [];

    const handleDelete = (id: number, onError: () => void) => {
        router.delete(destroy.url(id), {
            preserveScroll: true,
            onError,
        });
    };

    const handleRegisterSuccess = () => {
        router.reload();
    };

    if (!(props.canManagePasskeys ?? false)) {
        return null;
    }

    return (
        <SectionCard>
            <SectionCardHeader
                title="Passkeys"
                description="Manage your passkeys for passwordless sign-in"
            />

            <div>
                {passkeys.length > 0 ? (
                    passkeys.map((passkey) => (
                        <PasskeyItem key={passkey.id} passkey={passkey} onDelete={handleDelete} />
                    ))
                ) : (
                    <EmptyState />
                )}
            </div>

            <SectionCardFooter className="justify-start">
                <PasskeyRegistration onSuccess={handleRegisterSuccess} />
            </SectionCardFooter>
        </SectionCard>
    );
}
