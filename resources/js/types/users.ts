export interface User {
    id: number;
    employee_id: string | null;
    name: string;
    email: string;
    roles: string[];
    created_at: string;
}

export interface PaginatedUsers {
    current_page: number;
    data: User[];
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