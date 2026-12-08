export type IncidentCategoryValue =
    | 'bullying'
    | 'cyber_incident'
    | 'physical_violence'
    | 'verbal_emotional_abuse'
    | 'sexual_harassment'
    | 'discrimination'
    | 'theft'
    | 'vandalism'
    | 'weapons_contraband'
    | 'substance_abuse'
    | 'self_harm_mental_health'
    | 'truancy_cutting_classes'
    | 'facility_safety_hazard'
    | 'student_misconduct'
    | 'other_safety_concern';

export type IncidentSeverityValue = 'very_high' | 'high' | 'medium' | 'low';

export type IncidentStatusValue =
    | 'submitted'
    | 'under_review'
    | 'investigating'
    | 'resolved'
    | 'dismissed';

export type EvidenceMediaTypeValue = 'image' | 'video' | 'document';

export type IncidentCategoryOption = {
    value: IncidentCategoryValue;
    label: string;
    description: string;
    severity?: IncidentSeverityValue;
    severity_label?: string;
};

export type IncidentSeverityOption = {
    value: IncidentSeverityValue;
    label: string;
};

export type IncidentStatusOption = {
    value: IncidentStatusValue;
    label: string;
};

export type IncidentEvidenceItem = {
    id: number;
    original_name: string;
    mime_type: string;
    media_type: EvidenceMediaTypeValue;
    media_type_label: string;
    size_bytes: number;
    human_size: string;
    download_url: string;
    preview_url: string | null;
};

export type IncidentStatusLogItem = {
    id: number;
    from_status: IncidentStatusValue | null;
    from_status_label: string | null;
    to_status: IncidentStatusValue;
    to_status_label: string;
    remarks: string | null;
    actor_name: string;
    created_at: string | null;
};

export type IncidentNoteItem = {
    id: number;
    body: string;
    author_name: string;
    created_at: string | null;
};

export type IncidentListItem = {
    id: number;
    reference_code: string;
    category: IncidentCategoryValue;
    category_label: string;
    severity: IncidentSeverityValue;
    severity_label: string;
    status: IncidentStatusValue;
    status_label: string;
    is_anonymous: boolean;
    is_unread: boolean;
    reporter_display_name: string;
    reporter_lrn: string | null;
    occurred_at: string | null;
    location: string;
    evidences_count: number;
    created_at: string | null;
};

export type IncidentDetail = {
    id: number;
    reference_code: string;
    category: IncidentCategoryValue;
    category_label: string;
    severity: IncidentSeverityValue;
    severity_label: string;
    status: IncidentStatusValue;
    status_label: string;
    is_anonymous: boolean;
    reporter_display_name: string;
    reporter_lrn: string | null;
    reporter_email: string | null;
    occurred_at: string | null;
    location: string;
    description: string;
    findings: string | null;
    dismissal_reason: string | null;
    reviewed_at: string | null;
    resolved_at: string | null;
    created_at: string | null;
    evidences: IncidentEvidenceItem[];
    investigation_documents: IncidentEvidenceItem[];
    status_logs: IncidentStatusLogItem[];
    notes: IncidentNoteItem[];
    allowed_transitions: IncidentStatusOption[];
};

export type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
};
