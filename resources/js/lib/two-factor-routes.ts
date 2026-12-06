export type TwoFactorRouteDefinition<TMethod extends 'get' | 'post' | 'delete'> = {
    url: string;
    method: TMethod;
};

export type TwoFactorFormDefinition = {
    action: string;
    method: 'post';
};

export const loginStore = Object.assign(
    (): TwoFactorRouteDefinition<'post'> => ({
        url: '/two-factor-challenge',
        method: 'post',
    }),
    {
        form: (): TwoFactorFormDefinition => ({
            action: '/two-factor-challenge',
            method: 'post',
        }),
    },
);

export const enable = Object.assign(
    (): TwoFactorRouteDefinition<'post'> => ({
        url: '/user/two-factor-authentication',
        method: 'post',
    }),
    {
        form: (): TwoFactorFormDefinition => ({
            action: '/user/two-factor-authentication',
            method: 'post',
        }),
    },
);

export const confirm = Object.assign(
    (): TwoFactorRouteDefinition<'post'> => ({
        url: '/user/confirmed-two-factor-authentication',
        method: 'post',
    }),
    {
        form: (): TwoFactorFormDefinition => ({
            action: '/user/confirmed-two-factor-authentication',
            method: 'post',
        }),
    },
);

export const disable = Object.assign(
    (): TwoFactorRouteDefinition<'delete'> => ({
        url: '/user/two-factor-authentication',
        method: 'delete',
    }),
    {
        form: (): TwoFactorFormDefinition => ({
            action: '/user/two-factor-authentication?_method=DELETE',
            method: 'post',
        }),
    },
);

export const qrCode = (): TwoFactorRouteDefinition<'get'> => ({
    url: '/user/two-factor-qr-code',
    method: 'get',
});

export const secretKey = (): TwoFactorRouteDefinition<'get'> => ({
    url: '/user/two-factor-secret-key',
    method: 'get',
});

export const recoveryCodes = (): TwoFactorRouteDefinition<'get'> => ({
    url: '/user/two-factor-recovery-codes',
    method: 'get',
});

export const regenerateRecoveryCodes = Object.assign(
    (): TwoFactorRouteDefinition<'post'> => ({
        url: '/user/two-factor-recovery-codes',
        method: 'post',
    }),
    {
        form: (): TwoFactorFormDefinition => ({
            action: '/user/two-factor-recovery-codes',
            method: 'post',
        }),
    },
);
