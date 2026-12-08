import type { UserStatus } from '@/types/enums/user-status';

export type StudentItem = {
    id: number;
    user_id: number;
    lrn: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    suffix: string | null;
    full_name: string;
    email: string | null;
    birthday: string;
    status: `${UserStatus}`;
    must_change_password: boolean;
    created_at: string | null;
};

export type CsvPreviewRow = {
    row_number: number;
    lrn: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    suffix: string | null;
    birthday: string;
    email: string | null;
    status: 'valid' | 'duplicate_csv' | 'duplicate_db' | 'invalid';
    errors: string[];
};

export type CsvImportPreview = {
    rows: CsvPreviewRow[];
    summary: {
        total: number;
        valid: number;
        invalid: number;
        duplicates: number;
    };
};
