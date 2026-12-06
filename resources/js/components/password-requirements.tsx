import { Check, Circle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PasswordCheck = {
    id: string;
    label: string;
    met: boolean;
};

type Props = {
    password: string;
    passwordConfirmation?: string;
    passwordRules: string;
    showErrors?: boolean;
    className?: string;
};

export function parsePasswordChecks(
    password: string,
    passwordRules: string,
    passwordConfirmation?: string,
): PasswordCheck[] {
    const checks: PasswordCheck[] = [];
    const tokens = passwordRules
        .split(';')
        .map((token) => token.trim().toLowerCase())
        .filter(Boolean);

    const minMatch = tokens.find((token) => token.startsWith('minlength:'));
    const maxMatch = tokens.find((token) => token.startsWith('maxlength:'));
    const hasLower = tokens.includes('required: lower');
    const hasUpper = tokens.includes('required: upper');
    const hasDigit = tokens.includes('required: digit');
    const hasSpecial = tokens.includes('required: special');

    if (minMatch) {
        const min = Number.parseInt(minMatch.replace('minlength:', '').trim(), 10);

        if (!Number.isNaN(min) && min > 0) {
            checks.push({
                id: 'minlength',
                label: `At least ${min} characters`,
                met: password.length >= min,
            });
        }
    }

    if (maxMatch) {
        const max = Number.parseInt(maxMatch.replace('maxlength:', '').trim(), 10);

        if (!Number.isNaN(max) && max > 0) {
            checks.push({
                id: 'maxlength',
                label: `At most ${max} characters`,
                met: password.length > 0 && password.length <= max,
            });
        }
    }

    if (hasUpper && hasLower) {
        checks.push(
            {
                id: 'upper',
                label: 'At least one uppercase letter',
                met: /\p{Lu}/u.test(password),
            },
            {
                id: 'lower',
                label: 'At least one lowercase letter',
                met: /\p{Ll}/u.test(password),
            },
        );
    } else if (hasUpper) {
        checks.push({
            id: 'upper',
            label: 'At least one uppercase letter',
            met: /\p{Lu}/u.test(password),
        });
    } else if (hasLower) {
        checks.push({
            id: 'letter',
            label: 'At least one letter',
            met: /\p{L}/u.test(password),
        });
    }

    if (hasDigit) {
        checks.push({
            id: 'digit',
            label: 'At least one number',
            met: /\p{N}/u.test(password),
        });
    }

    if (hasSpecial) {
        checks.push({
            id: 'special',
            label: 'At least one symbol',
            met: /[\p{Z}\p{S}\p{P}]/u.test(password),
        });
    }

    if (passwordConfirmation !== undefined) {
        checks.push({
            id: 'match',
            label: 'Passwords match',
            met: password.length > 0 && password === passwordConfirmation,
        });
    }

    return checks;
}

export function arePasswordRequirementsMet(
    password: string,
    passwordRules: string,
    passwordConfirmation?: string,
): boolean {
    const checks = parsePasswordChecks(password, passwordRules, passwordConfirmation);

    return checks.length > 0 && checks.every((check) => check.met);
}

export default function PasswordRequirements({
    password,
    passwordConfirmation,
    passwordRules,
    showErrors = false,
    className,
}: Props) {
    const checks = parsePasswordChecks(password, passwordRules, passwordConfirmation);

    if (checks.length === 0) {
        return null;
    }

    const hasInput = showErrors || password.length > 0 || (passwordConfirmation?.length ?? 0) > 0;

    return (
        <ul
            aria-label="Password requirements"
            className={cn(
                'grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2 lg:grid-cols-3',
                className,
            )}
        >
            {checks.map((check) => (
                <li
                    key={check.id}
                    className={cn(
                        'flex items-center gap-1.5 transition-colors',
                        check.met
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : hasInput
                              ? 'text-destructive'
                              : 'text-muted-foreground',
                    )}
                >
                    {check.met ? (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                    ) : hasInput ? (
                        <X className="size-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                        <Circle className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                    )}
                    <span>{check.label}</span>
                </li>
            ))}
        </ul>
    );
}
