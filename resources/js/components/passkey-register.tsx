import { usePasskeyRegister } from '@laravel/passkeys/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    onSuccess: () => void;
};

export default function PasskeyRegistration({ onSuccess }: Props) {
    const [name, setName] = useState(() => {
        const ua = navigator.userAgent;

        const browser = ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera'].find((browser) =>
            new RegExp(browser).test(ua),
        );

        const os = ['iPhone', 'iPad', 'Android', 'Mac', 'Windows'].find((os) =>
            new RegExp(os).test(ua),
        );

        return [browser, os].filter(Boolean).join(' on ') || '';
    });

    const [showForm, setShowForm] = useState(false);
    const { register, isLoading, error, isSupported } = usePasskeyRegister({
        onSuccess: () => {
            setName('');
            setShowForm(false);
            onSuccess();
        },
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        }

        await register(name);
    };

    const handleCancel = () => {
        setShowForm(false);
        setName('');
    };

    if (!isSupported) {
        return (
            <div className="text-muted-foreground text-xs">
                Passkeys are not supported in this browser.
            </div>
        );
    }

    if (!showForm) {
        return (
            <div className="flex justify-end">
                <Button
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => setShowForm(true)}
                >
                    Add passkey
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-2.5 py-1">
            <div className="grid gap-1">
                <Label htmlFor="passkey-name" className="text-xs">
                    Passkey name
                </Label>
                <Input
                    id="passkey-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., MacBook Pro, iPhone"
                    className="bg-background block w-full sm:text-[13px]"
                    autoFocus
                />
                <p className="text-muted-foreground text-xs">
                    A name helps you identify this passkey later.
                </p>
            </div>

            {error && <InputError message={error} />}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                    size="sm"
                    type="button"
                    variant="ghost"
                    className="w-full sm:w-auto"
                    onClick={handleCancel}
                >
                    Cancel
                </Button>
                <Button
                    size="sm"
                    type="submit"
                    className="w-full sm:w-auto"
                    disabled={isLoading || !name.trim()}
                >
                    {isLoading ? 'Registering...' : 'Register passkey'}
                </Button>
            </div>
        </form>
    );
}
