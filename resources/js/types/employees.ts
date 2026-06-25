export interface Employee {
    id: number;
    name: string;
    email: string;
    contact_number: string | null;
    first_name: string | null;
    last_name: string | null;
    date_of_birth: string | null;
    home_address: string | null;
    emergency_contact_name: string | null;
    emergency_contact_number: string | null;
    status: string;
    created_at: string;
    doc_verified?: number;
    doc_in_review?: number;
    doc_flagged?: number;
    doc_pending?: number;
}

export interface PaginatedEmployees {
    current_page: number;
    data: Employee[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: { url: string | null; label: string; active: boolean }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}
