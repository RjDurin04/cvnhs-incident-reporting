import type { UserStatus } from '@/types/enums/user-status';

export type User = {
    id: number;
    name: string;
    email: string | null;
    lrn: string | null;
    must_change_password: boolean;
    avatar?: string;
    status: `${UserStatus}`;
    email_verified_at: string | null;
    two_factor_enabled: boolean;
    roles: string[];
    permissions: string[];
    created_at: string | null;
    updated_at: string | null;
};

export type Auth = {
    user: User;
};

/* @chisel-passkeys */
export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};
/* @end-chisel-passkeys */

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
