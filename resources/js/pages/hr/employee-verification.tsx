import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
    AlertCircle,
    ArrowUpRight,
    Calendar,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Clock,
    Eye,
    FileText,
    Loader2,
    Lock,
    LockOpen,
    Mail,
    Phone,
    Printer,
    Search,
    ShieldCheck,
    User,
    UserCheck,
    X,
    XCircle,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

/* ─────────────────────────────────────────────────────────────────────────────
   TYPES (mirrors OnboardingController::serializeForHR)
   ────────────────────────────────────────────────────────────────────────── */
type FieldStatus = 'pending' | 'verification_pending' | 'verified' | 'rejected';
type FilterStatus = 'all' | 'needs_review' | 'in_progress' | 'complete';
type SectionKey = 'all' | 'personal' | 'onboarding' | 'employment';

interface PersonalField {
    id: string;
    value: string;
    filePath: string | null;
    status: FieldStatus;
    hrNotes: string | null;
    reuploadEnabled: boolean;
    verifiedAt: string | null;
    canEdit: boolean;
}

interface DocumentItem {
    id: string;
    section: 'onboarding' | 'employment';
    status: FieldStatus;
    fileName: string | null;
    fileUrl: string | null;
    filePath: string | null;
    selectedType: string | null;
    hrNotes: string | null;
    reuploadEnabled: boolean;
    verifiedAt: string | null;
    canEdit: boolean;
}

interface Employee {
    id: number;
    name: string;
    email: string;
    employee_id: string | null;
    department: string;
    role: string;
    joiningDate: string;
    onboarding_id: number | null;
    isLocked: boolean;
    personal: PersonalField[];
    documents: DocumentItem[];
    references: Array<{ name: string; title: string; company: string; email: string; phone: string }>;
    background_check_consent: boolean;
    background_check_status: string;
    drug_test_link: string | null;
    drug_test_status: string;
    pg_transcripts: string[];
}

interface HRProps {
    employees: Employee[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

/* ─────────────────────────────────────────────────────────────────────────────
   METADATA
   ────────────────────────────────────────────────────────────────────────── */
const ID_TYPE_OPTIONS_PRIMARY = ["Driver's License", 'State ID', 'Voter ID', 'Aadhaar', 'PAN Card', 'Other'];
const ID_TYPE_OPTIONS_SECONDARY = ['SSN', 'Tax ID (TIN)', 'Passport', "Driver's License", 'Aadhaar', 'Other'];
const UG_DEGREE_OPTIONS = ['B.Tech', 'B.E.', 'B.Sc', 'B.Com', 'B.A.', 'BBA', 'BCA', 'Other'];
const PG_DEGREE_OPTIONS = ['M.Tech', 'M.E.', 'M.Sc', 'M.Com', 'M.A.', 'MBA', 'MCA', 'PhD', 'Other'];

const FIELD_META: Record<string, { label: string; description?: string; typeOptions?: string[] }> = {
    first_name: { label: 'First Name' },
    last_name: { label: 'Last Name' },
    date_of_birth: { label: 'Date of Birth' },
    photo: { label: 'Profile Photo' },
    home_address: { label: 'Home Address' },
    email: { label: 'Email' },
    contact_number: { label: 'Contact Number' },
    emergency_contact: { label: 'Emergency Contact' },
    ref1: { label: 'Reference 1' },
    ref2: { label: 'Reference 2' },
    ref3: { label: 'Reference 3' },
    resume: { label: 'Resume', description: 'Updated CV or resume' },
    cover_letter: { label: 'Cover Letter', description: 'Cover letter or application note' },
    ug_transcript: { label: 'UG Transcript', description: 'Undergraduate certificate & transcript', typeOptions: UG_DEGREE_OPTIONS },
    pg_transcript: { label: 'PG Transcript', description: 'Postgraduate certificate (if applicable)', typeOptions: PG_DEGREE_OPTIONS },
    government_id_1: { label: 'Government ID 1', description: 'Primary government-issued ID', typeOptions: ID_TYPE_OPTIONS_PRIMARY },
    government_id_2: { label: 'Government ID 2', description: 'Secondary government-issued ID', typeOptions: ID_TYPE_OPTIONS_SECONDARY },
    passport: { label: 'Passport', description: 'Valid passport (if available)' },
    work_history: { label: 'Work History', description: 'Previous experience certificates' },
    offer_letter: { label: 'Offer Letter', description: 'Signed employment offer letter' },
    direct_deposit: { label: 'Direct Deposit Form', description: 'Bank account details' },
    w4_form: { label: 'W-4 Form', description: 'Federal tax withholding' },
    i9_form: { label: 'I-9 Form', description: 'Employment eligibility verification' },
    local_tax_form: { label: 'Local Tax Form', description: 'State or local tax withholding' },
    visa: { label: 'Visa', description: 'Valid visa document (if applicable)', accept: '.pdf,.jpg,.jpeg,.png', typeOptions: ['B1/B2', 'H1B', 'L1', 'F1', 'J1', 'O1', 'TN', 'Green Card', 'Other'] },
    work_authorization: { label: 'Work Authorization', description: 'Proof of authorization to work in country', accept: '.pdf,.jpg,.jpeg,.png' },
};

/* ─────────────────────────────────────────────────────────────────────────────
   PRINT HELPERS
   ────────────────────────────────────────────────────────────────────────── */
const STATUS_LABELS: Record<FieldStatus, string> = {
    pending: 'Pending',
    verification_pending: 'Uploaded / To Review',
    verified: 'Verified',
    rejected: 'Re-upload Pending',
};

function printEmployee(employee: Employee): void {
    const w = window.open('', '_blank');
    if (!w) return;

    const statusRow = (label: string, status: FieldStatus) => `
        <tr>
            <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">${label}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;">
                <span style="display:inline-block;padding:2px 10px;border-radius:999px;font-size:11px;font-weight:600;${
                    status === 'verified' ? 'background:#d1fae5;color:#065f46;' :
                    status === 'verification_pending' ? 'background:#fef3c7;color:#92400e;' :
                    status === 'rejected' ? 'background:#ffe4e6;color:#9f1239;' :
                    'background:#f1f5f9;color:#475569;'
                }">${STATUS_LABELS[status]}</span>
            </td>
        </tr>`;

    const contactField = employee.personal.find(f => f.id === 'contact_number');
    const emailField = employee.personal.find(f => f.id === 'email');

    const docRows = [...employee.documents].map(d => {
        const meta = FIELD_META[d.id];
        return statusRow(meta?.label || d.id, d.status);
    }).join('');

    const personalRows = employee.personal
        .filter(f => f.id !== 'photo' && f.id !== 'email' && f.id !== 'contact_number' && f.id !== 'emergency_contact')
        .map(f => statusRow(FIELD_META[f.id]?.label || f.id, f.status)).join('');

    const photoField = employee.personal.find(f => f.id === 'photo');
    const emergencyField = employee.personal.find(f => f.id === 'emergency_contact');

    w.document.write(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>${employee.name} - Onboarding Print</title>
<style>
    body { font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; margin:0; padding:24px; color:#1e293b; }
    table { width:100%; border-collapse:collapse; margin-top:12px; }
    th { text-align:left; padding:8px 12px; border-bottom:2px solid #1e293b; font-size:11px; text-transform:uppercase; letter-spacing:0.05em; color:#64748b; }
    h2 { font-size:18px; margin:24px 0 4px; color:#1e293b; border-bottom:1px solid #e2e8f0; padding-bottom:8px; }
    h1 { font-size:24px; margin:0; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #1e293b; padding-bottom:16px; margin-bottom:16px; }
    .contact { font-size:13px; color:#64748b; margin-top:4px; }
    .footer { margin-top:32px; padding-top:16px; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; text-align:center; }
    @media print { body { padding:12px; } }
</style></head>
<body>
    <div class="header">
        <div>
            <h1>${employee.name}</h1>
            <div class="contact">
                ${emailField?.value || employee.email}${contactField?.value ? ' &middot; ' + contactField.value : ''}
            </div>
        </div>
        <div style="text-align:right;font-size:12px;color:#64748b;">
            ID #${String(employee.id).padStart(5,'0')}<br>
            ${employee.role ?? employee.department}
        </div>
    </div>

    <h2>Personal Information</h2>
    <table>
        <thead><tr><th style="width:220px">Field</th><th>Status</th></tr></thead>
        <tbody>
            ${personalRows}
            ${contactField ? statusRow('Contact Number', contactField.status) : ''}
            ${emailField ? statusRow('Email', emailField.status) : ''}
            ${photoField ? statusRow('Profile Photo', photoField.status) : ''}
            ${emergencyField ? statusRow('Emergency Contact', emergencyField.status) : ''}
        </tbody>
    </table>

    <h2>Documents</h2>
    <table>
        <thead><tr><th style="width:220px">Document</th><th>Status</th></tr></thead>
        <tbody>
            ${docRows || '<tr><td colspan="2" style="padding:12px;text-align:center;color:#94a3b8;font-size:13px;">No documents</td></tr>'}
        </tbody>
    </table>

    <div class="footer">
        Printed from ${document.title} &middot; ${new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' })}
    </div>
    <script>window.print();window.close();</script>
</body></html>`);
    w.document.close();
}

function printAllEmployees(employees: Employee[]): void {
    window.open('/hr/employees/print', '_blank');
}

const PERSONAL_ICONS: Record<string, typeof User> = {
    first_name: User,
    last_name: User,
    date_of_birth: Calendar,
    photo: User,
    home_address: FileText,
    email: Mail,
    contact_number: Phone,
    emergency_contact: UserCheck,
};

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
   ────────────────────────────────────────────────────────────────────────── */
export default function HrEmployeeVerification() {
    const { employees, meta } = usePage<HRProps>().props;
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(() => {
        const search = typeof window !== 'undefined' ? window.location.search : '';
        const p = new URLSearchParams(search);
        const sid = p.get('selected');
        if (sid) return Number(sid);
        return employees[0]?.id ?? null;
    });
    const [searchQuery, setSearchQuery] = useState(() => {
        const search = typeof window !== 'undefined' ? window.location.search : '';
        const p = new URLSearchParams(search);
        return p.get('search') || '';
    });
    const [filter, setFilter] = useState<FilterStatus>(() => {
        const p = new URLSearchParams(window.location.search);
        return (p.get('filter') as FilterStatus) || 'all';
    });
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState<string | null>(null);

    const listRef = useRef<HTMLDivElement>(null);

    const selectedEmployee = useMemo(
        () => employees.find(e => e.id === selectedEmployeeId) ?? null,
        [employees, selectedEmployeeId],
    );

    useEffect(() => {
    if (!selectedEmployeeId) return;
    const container = listRef.current;
    if (!container) return;

    // wait for paint (esp. on redirect / first mount)
    const id = requestAnimationFrame(() => {
        const el = document.getElementById(`employee-${selectedEmployeeId}`);
        if (!el) return;
        // offset of el relative to the scroll container, regardless of positioned ancestors
        const offsetWithinContainer = el.offsetTop - container.offsetTop;
        const scrollTarget =
            offsetWithinContainer - container.clientHeight / 2 + el.clientHeight / 2;
        container.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' });
    });

    return () => cancelAnimationFrame(id);
}, [selectedEmployeeId]);

useEffect(() => {
    if (!selectedEmployeeId) return;
    const id = requestAnimationFrame(() => {
        document
            .getElementById(`employee-${selectedEmployeeId}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => cancelAnimationFrame(id);
}, [selectedEmployeeId]);

    const actionLabels: Record<string, string> = {
        verify: 'verified',
        reject: 'rejected',
        toggle: 're-upload status updated',
        lock: 'locked',
    };

    const postAction = (actionKey: string, url: string, data: Record<string, string>) => {
        setProcessing(actionKey);
        router.post(url, data as any, {
            preserveScroll: true,
            onSuccess: () => {
                const label = actionLabels[actionKey.split('-')[0]] || 'updated';
                toast.success(`Field ${label}`);
            },
            onError: () => {
                toast.error('Action failed');
            },
            onFinish: () => setProcessing(null),
        });
    };

    const handleVerifyDoc = (onboardingId: number, docId: string) =>
        postAction(`verify-${docId}`, `/hr/onboardings/${onboardingId}/verify`, { field: docId });

    const handleRejectDoc = (onboardingId: number, docId: string) => {
        const note = notes[docId] || 'Please re-upload or provide clarification on this document.';
        postAction(`reject-${docId}`, `/hr/onboardings/${onboardingId}/reject`, { field: docId, note });
        setNotes(prev => ({ ...prev, [docId]: '' }));
    };

    const handleToggleReupload = (onboardingId: number, docId: string) =>
        postAction(`toggle-${docId}`, `/hr/onboardings/${onboardingId}/reupload-toggle`, { field: docId });

    const handleVerifyField = (onboardingId: number, fieldId: string) =>
        postAction(`verify-${fieldId}`, `/hr/onboardings/${onboardingId}/verify`, { field: fieldId });

    const handleRejectField = (onboardingId: number, fieldId: string) => {
        const note = notes[fieldId] || 'Please correct this information.';
        postAction(`reject-${fieldId}`, `/hr/onboardings/${onboardingId}/reject`, { field: fieldId, note });
        setNotes(prev => ({ ...prev, [fieldId]: '' }));
    };

    const handleToggleFieldReupload = (onboardingId: number, fieldId: string) =>
        postAction(`toggle-${fieldId}`, `/hr/onboardings/${onboardingId}/reupload-toggle`, { field: fieldId });

    const handleLockToggle = (onboardingId: number) =>
        postAction('lock', `/hr/onboardings/${onboardingId}/lock-toggle`, {});

    const getStats = (employee: Employee) => {
        const all = [...employee.personal, ...employee.documents];
        const verified = all.filter(d => d.status === 'verified').length;
        const pending = all.filter(d => d.status === 'pending').length;
        const verificationPending = all.filter(d => d.status === 'verification_pending').length;
        const rejected = all.filter(d => d.status === 'rejected').length;
        const total = all.length;
        const progress = total === 0 ? 0 : Math.round((verified / total) * 100);
        return { verified, pending, verificationPending, rejected, total, progress };
    };

    const navigate = (params: Record<string, string | number | undefined>) => {
        const q: Record<string, string> = {};
        if (params.search) q.search = params.search as string;
        if (params.filter && params.filter !== 'all') q.filter = params.filter as string;
        if (params.page) q.page = String(params.page);
        router.get('/hr/employee-verification', q, { preserveState: true, replace: true });
    };

    const handleSearch = (value: string) => {
        setSearchQuery(value);
        navigate({ search: value, filter, page: 1 });
    };

    const handleFilterChange = (key: FilterStatus) => {
        setFilter(key);
        navigate({ search: searchQuery, filter: key, page: 1 });
    };

    const goToPage = (page: number) => {
        navigate({ search: searchQuery, filter, page });
    };

    const selectEmployee = (id: number) => {
        setSelectedEmployeeId(id);
        const url = new URL(window.location.href);
        url.searchParams.set('selected', String(id));
        window.history.replaceState({}, '', url.toString());
    };

    const pageStats = useMemo(() => {
        let toReview = 0;
        let verified = 0;
        for (const emp of employees) {
            for (const f of [...emp.personal, ...emp.documents]) {
                if (f.status === 'verification_pending' || f.status === 'rejected') toReview++;
                if (f.status === 'verified') verified++;
            }
        }
        return { toReview, verified };
    }, [employees]);

    const filteredEmployees = useMemo(() => {
        return employees.filter(emp => {
            const stats = getStats(emp);
            if (filter === 'needs_review') return stats.verificationPending > 0 || stats.rejected > 0;
            if (filter === 'in_progress') return stats.progress > 0 && stats.progress < 100;
            if (filter === 'complete') return stats.progress === 100;
            return true;
        });
    }, [employees, filter]);

    return (
        <>
            <Head title="Employee Verification" /> 

            <div className="font-sans-tight  bg-[#FAFAF7] dark:bg-[#0B0B0C]">
                <div className="mx-auto max-w-[1480px] px-6 py-8 lg:px-10 lg:py-12">
                    {/* ── HEADER ─────────────────────────────────────────────────────── */}
                    <header className="mb-10 lg:mb-14">
                        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-900/10 pb-8 dark:border-white/10">
                            <div className="max-w-2xl">
                                
                                <h1 className="font-display text-5xl font-medium leading-[1.05] tracking-tight text-slate-900 dark:text-white lg:text-6xl">
                                    Document
                                    <span className="ml-3 italic text-slate-500 dark:text-slate-400">Verification.</span>
                                </h1>
                                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                                    Review onboarding submissions, approve documents,
                                    and request clarifications — all in one place.
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-4 rounded-2xl border border-slate-900/10 bg-white px-6 py-3 dark:border-white/10 dark:bg-[#0B0B0C]">
                                    <div className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                        <span className="font-mono-tight text-[11px] uppercase tracking-[0.16em] text-slate-500">To review</span>
                                        <span className="font-display text-lg font-medium tabular-nums text-slate-900 dark:text-white">{pageStats.toReview}</span>
                                    </div>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <div className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        <span className="font-mono-tight text-[11px] uppercase tracking-[0.16em] text-slate-500">Verified</span>
                                        <span className="font-display text-lg font-medium tabular-nums text-slate-900 dark:text-white">{pageStats.verified}</span>
                                    </div>
                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                    <div className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                        <span className="font-mono-tight text-[11px] uppercase tracking-[0.16em] text-slate-500">Total</span>
                                        <span className="font-display text-lg font-medium tabular-nums text-slate-900 dark:text-white">{meta.total}</span>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => printAllEmployees(employees)}
                                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-900/10 bg-white px-5 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-[#0B0B0C] dark:text-slate-300 dark:hover:bg-white/5"
                                    title="Print all employees"
                                >
                                    <Printer className="h-4 w-4" />
                                    Print All
                                </button>
                            </div>
                        </div>
                    </header>

                    {/* ── MAIN GRID ──────────────────────────────────────────────────── */}
                    <div className="grid gap-8 lg:grid-cols-12">
                        {/* Sidebar */}
                        <aside className="lg:col-span-4 xl:col-span-3 self-start sticky top-6">
                            <div className="space-y-4">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by name, email…"
                                        value={searchQuery}
                                        onChange={(e) => handleSearch(e.target.value)}
                                        className="w-full rounded-xl border border-slate-900/10 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:outline-none focus:ring-4 focus:ring-slate-900/5 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-white/30 dark:focus:ring-white/5"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {([
                                        { key: 'all', label: 'All' },
                                        { key: 'needs_review', label: 'Needs review' },
                                        { key: 'in_progress', label: 'In progress' },
                                        { key: 'complete', label: 'Complete' },
                                    ] as { key: FilterStatus; label: string }[]).map(f => (
                                        <button
                                            key={f.key}
                                            type="button"
                                            onClick={() => handleFilterChange(f.key)}
                                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${filter === f.key
                                                    ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                                                    : 'border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/30 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:border-white/30'
                                                }`}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                                    <div className="flex items-center justify-between border-b border-slate-900/5 px-5 py-3.5 dark:border-white/5">
                                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                            {meta.total} {meta.total === 1 ? 'person' : 'people'}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            {filter !== 'all' && (
                                                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/5 text-[9px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-400">
                                                    {filteredEmployees.length}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div ref={listRef} className="max-h-[calc(100vh-340px)] overflow-y-auto">
                                        {filteredEmployees.length === 0 && (
                                            <div className="flex flex-col items-center px-4 py-16">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5">
                                                    <Search className="h-5 w-5 text-slate-400" />
                                                </div>
                                                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">No matches found</p>
                                                <p className="mt-0.5 text-xs text-slate-500">Try a different search or filter.</p>
                                            </div>
                                        )}
                                        {filteredEmployees.map((employee, idx) => {
                                            const stats = getStats(employee);
                                            const isSelected = selectedEmployeeId === employee.id;
                                            const needsAttention = stats.verificationPending > 0 || stats.rejected > 0;
                                            const joiningDate = new Date(employee.joiningDate);
                                            const avatarColors = [
                                                'from-violet-500 to-purple-600',
                                                'from-emerald-500 to-teal-600',
                                                'from-amber-500 to-orange-600',
                                                'from-sky-500 to-blue-600',
                                                'from-rose-500 to-pink-600',
                                                'from-cyan-500 to-teal-600',
                                                'from-fuchsia-500 to-purple-600',
                                                'from-lime-500 to-emerald-600',
                                            ];

                                            return (
                                                <button
                                                    key={employee.id}
                                                    id={`employee-${employee.id}`}
                                                    type="button"
                                                    onClick={() => selectEmployee(employee.id)}
                                                    className={`group relative block w-full border-b border-slate-900/5 px-5 py-4 text-left transition last:border-b-0 dark:border-white/5 ${isSelected
                                                            ? 'bg-indigo-50/70 dark:bg-indigo-500/5'
                                                            : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                                                        }`}
                                                >
                                                    {needsAttention && (
                                                        <span className={`absolute left-0 top-1/2 h-10 w-0.5 -translate-y-1/2 rounded-r-full transition-all ${isSelected ? 'bg-amber-500' : 'bg-amber-400'}`} />
                                                    )}

                                                    <div className="flex items-start gap-3.5">
                                                        <div className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-sm font-bold text-white shadow-xs ${avatarColors[idx % avatarColors.length]}`}>
                                                            {employee.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                                                            {stats.verificationPending > 0 && (
                                                                <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                                                                    {stats.verificationPending}
 Oz
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-baseline justify-between gap-2">
                                                                <div className="min-w-0">
                                                                    <p className={`truncate text-sm font-semibold leading-tight ${
                                                                        isSelected ? 'text-indigo-900 dark:text-indigo-200' : 'text-slate-900 dark:text-white'
                                                                    }`}>
                                                                        {employee.name}
                                                                    </p>
                                                                    <p className={`mt-0.5 truncate text-xs ${
                                                                        isSelected ? 'text-indigo-600/70 dark:text-indigo-300/70' : 'text-slate-500'
                                                                    }`}>
                                                                        {employee.role ?? employee.department}
                                                                        <span className="mx-1.5 inline-block h-0.5 w-0.5 rounded-full align-middle opacity-40" />
                                                                        {joiningDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="mt-2.5 flex items-center gap-2.5">
                                                                <div className="flex-1">
                                                                    <div className={`h-1.5 overflow-hidden rounded-full ${
                                                                        isSelected ? 'bg-indigo-200/60 dark:bg-indigo-400/20' : 'bg-slate-200 dark:bg-white/10'
                                                                    }`}>
                                                                        <div
                                                                            className={`h-full rounded-full transition-all duration-500 ${
                                                                                stats.progress === 100
                                                                                    ? 'bg-emerald-500'
                                                                                    : isSelected
                                                                                        ? 'bg-indigo-600 dark:bg-indigo-400'
                                                                                        : 'bg-slate-700 dark:bg-slate-300'
                                                                            }`}
                                                                            style={{ width: `${stats.progress}%` }}
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <span className={`font-mono-tight text-[11px] tabular-nums font-medium ${
                                                                    isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-500'
                                                                }`}>
                                                                    {stats.progress}%
                                                                </span>
                                                            </div>

                                                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                                                {stats.pending > 0 && (
                                                                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium ${
                                                                        isSelected
                                                                            ? 'bg-indigo-100/80 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300'
                                                                            : 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400'
                                                                    }`}>
                                                                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                                                        {stats.pending} pending
                                                                    </span>
                                                                )}
                                                                {stats.verificationPending > 0 && (
                                                                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium ${
                                                                        isSelected
                                                                            ? 'bg-amber-100/80 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300'
                                                                            : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                                                                    }`}>
                                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                                                        {stats.verificationPending} to review
                                                                    </span>
                                                                )}
                                                                {stats.rejected > 0 && (
                                                                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium ${
                                                                        isSelected
                                                                            ? 'bg-rose-100/80 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300'
                                                                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'
                                                                    }`}>
                                                                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                                                        {stats.rejected} flagged
                                                                    </span>
                                                                )}
                                                                {stats.verified > 0 && stats.total > 0 && stats.verified === stats.total && (
                                                                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                                        Complete
                                                                    </span>
                                                                )}
                                                                {employee.isLocked && (
                                                                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium ${
                                                                        isSelected
                                                                            ? 'bg-indigo-100/80 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300'
                                                                            : 'bg-slate-900/5 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                                                                    }`}>
                                                                        <Lock className="h-2.5 w-2.5" /> Locked
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {meta.last_page > 1 && (
                                        <div className="flex items-center justify-between border-t border-slate-900/5 px-5 py-3 dark:border-white/5">
                                            <button
                                                type="button"
                                                disabled={meta.current_page <= 1}
                                                onClick={() => goToPage(meta.current_page - 1)}
                                                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none dark:text-slate-400 dark:hover:bg-white/5"
                                            >
                                                Previous
                                            </button>
                                            <span className="text-[11px] text-slate-500 tabular-nums">
                                                {meta.current_page} / {meta.last_page}
                                            </span>
                                            <button
                                                type="button"
                                                disabled={meta.current_page >= meta.last_page}
                                                onClick={() => goToPage(meta.current_page + 1)}
                                                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none dark:text-slate-400 dark:hover:bg-white/5"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </aside>

                        {/* Detail panel */}
                        <main className="lg:col-span-8 xl:col-span-9">
                            {selectedEmployee ? (
                                <EmployeeDetail
                                    employee={selectedEmployee}
                                    stats={getStats(selectedEmployee)}
                                    notes={notes}
                                    setNotes={setNotes}
                                    processing={processing}
                                    onVerifyDoc={(id) => handleVerifyDoc(selectedEmployee.onboarding_id!, id)}
                                    onRejectDoc={(id) => handleRejectDoc(selectedEmployee.onboarding_id!, id)}
                                    onToggleReupload={(id) => handleToggleReupload(selectedEmployee.onboarding_id!, id)}
                                    onVerifyField={(id) => handleVerifyField(selectedEmployee.onboarding_id!, id)}
                                    onRejectField={(id) => handleRejectField(selectedEmployee.onboarding_id!, id)}
                                    onToggleFieldReupload={(id) => handleToggleFieldReupload(selectedEmployee.onboarding_id!, id)}
                                    onLockToggle={() => handleLockToggle(selectedEmployee.onboarding_id!)}
                                />
                            ) : (
                                <EmptyState />
                            )}
                        </main>
                    </div>
                </div>
            </div>
        </>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STAT TILE / AVATAR / EMPTY
   ────────────────────────────────────────────────────────────────────────── */
function StatTile({ label, value, accent }: { label: string; value: number; accent: 'amber' | 'emerald' | 'rose' }) {
    const dotColor = { amber: 'bg-amber-500', emerald: 'bg-emerald-500', rose: 'bg-rose-500' }[accent];
    return (
        <div className="bg-white px-5 py-4 dark:bg-[#0B0B0C]">
            <div className="flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-500">{label}</p>
            </div>
            <p className="font-display mt-1 text-3xl font-medium tabular-nums text-slate-900 dark:text-white">{value}</p>
        </div>
    );
}

function Avatar({ name, inverted = false }: { name: string; inverted?: boolean }) {
    const initials = name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    return (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-medium ${inverted ? 'bg-white/15 text-white dark:bg-slate-900/15 dark:text-slate-900' : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
            }`}>
            {initials}
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex h-[600px] items-center justify-center rounded-2xl border border-dashed border-slate-900/15 bg-white/40 dark:border-white/10 dark:bg-white/[0.02]">
            <div className="max-w-xs text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900/5 dark:bg-white/5">
                    <FileText className="h-6 w-6 text-slate-400" />
                </div>
                <h3 className="font-display mt-5 text-xl text-slate-900 dark:text-white">No employee selected</h3>
                <p className="mt-2 text-sm text-slate-500">Choose someone from the directory to review their submitted documents.</p>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   EMPLOYEE DETAIL
   ────────────────────────────────────────────────────────────────────────── */
interface EmployeeDetailProps {
    employee: Employee;
    stats: { verified: number; pending: number; verificationPending: number; rejected: number; total: number; progress: number };
    notes: Record<string, string>;
    setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    processing: string | null;
    onVerifyDoc: (id: string) => void;
    onRejectDoc: (id: string) => void;
    onToggleReupload: (id: string) => void;
    onVerifyField: (id: string) => void;
    onRejectField: (id: string) => void;
    onToggleFieldReupload: (id: string) => void;
    onLockToggle: () => void;
}

function EmployeeDetail({
    employee, stats, notes, setNotes, processing,
    onVerifyDoc, onRejectDoc, onToggleReupload,
    onVerifyField, onRejectField, onToggleFieldReupload,
    onLockToggle,
}: EmployeeDetailProps) {
    const [activeSection, setActiveSection] = useState<SectionKey>('all');

    const onboardingDocs = employee.documents.filter(d => d.section === 'onboarding');
    const employmentDocs = employee.documents.filter(d => d.section === 'employment');

    const showPersonal = activeSection === 'all' || activeSection === 'personal';
    const showOnboarding = activeSection === 'all' || activeSection === 'onboarding';
    const showEmployment = activeSection === 'all' || activeSection === 'employment';

    const daysToJoining = Math.ceil((new Date(employee.joiningDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    const canVerifyAll = stats.verificationPending === 0 && stats.rejected === 0 && stats.pending === 0;

    return (
        <div className="space-y-6">
            {/* Hero header */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
                    style={{
                        backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
                        backgroundSize: '32px 32px',
                    }}
                />
                <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-amber-200/40 to-rose-200/40 blur-3xl dark:from-amber-500/10 dark:to-rose-500/10" />

                <div className="relative p-8 lg:p-10">
                    <div className="flex flex-wrap items-start justify-between gap-6">
                        <div className="flex items-start gap-5">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 font-display text-xl font-medium text-white dark:bg-white dark:text-slate-900">
                                {employee.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                            </div>
                            <div>
                                <p className="font-mono-tight text-[11px] uppercase tracking-[0.16em] text-slate-500">
                                    Candidate · ID #{String(employee.id).padStart(5, '0')}
                                    {employee.employee_id && <span className="ml-2">· Emp ID: {employee.employee_id}</span>}
                                </p>
                                <h2 className="font-display mt-1 text-3xl font-medium leading-tight tracking-tight text-slate-900 dark:text-white lg:text-4xl">
                                    {employee.name}
                                </h2>
                                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                                    {employee.role ?? employee.department} <span className="text-slate-400">·</span> {employee.department}
                                </p>

                                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                        <Mail className="h-3.5 w-3.5" />
                                        {employee.email}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                        <Calendar className="h-3.5 w-3.5" />
                                        Joins {new Date(employee.joiningDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        {daysToJoining > 0 && <span className="text-slate-400">· in {daysToJoining} days</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-end gap-4">
                            <ProgressRing percent={stats.progress} verified={stats.verified} total={stats.total} />
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => printEmployee(employee)}
                                    className="inline-flex items-center gap-2 rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                                    title="Print employee details"
                                >
                                    <Printer className="h-3.5 w-3.5" />
                                    Print
                                </button>
                                <button
                                    type="button"
                                    onClick={onLockToggle}
                                    disabled={!employee.isLocked && !canVerifyAll}
                                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${employee.isLocked
                                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20'
                                            : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100'
                                        }`}
                                    title={employee.isLocked ? 'Unlock submission so the employee can edit' : canVerifyAll ? 'Lock — employee cannot edit further' : 'Verify all items before locking'}
                                >
                                    {employee.isLocked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                                    {employee.isLocked ? 'Unlock submission' : 'Lock submission'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-900/10 bg-slate-900/10 sm:grid-cols-4 dark:border-white/10 dark:bg-white/10">
                        <StatusCell icon={CheckCircle2} label="Verified" value={stats.verified} tone="emerald" />
                        <StatusCell icon={Eye} label="To review" value={stats.verificationPending} tone="amber" />
                        <StatusCell icon={AlertCircle} label="Flagged" value={stats.rejected} tone="rose" />
                        <StatusCell icon={Clock} label="Awaiting" value={stats.pending} tone="slate" />
                    </div>

                    {employee.isLocked && (
                        <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/5 dark:text-emerald-300">
                            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                            <p>
                                <strong>Submission locked.</strong> The employee can no longer edit fields or upload new files. To request a re-upload for a specific item, use the "Allow re-upload" toggle on that card.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Section tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 pb-3 dark:border-white/10">
                <div className="flex flex-wrap gap-1">
                    {([
                        { key: 'all', label: 'All' },
                        { key: 'personal', label: 'Personal Information' },
                        { key: 'onboarding', label: 'Onboarding Documents' },
                        { key: 'employment', label: 'Employment Documents' },
                    ] as { key: SectionKey; label: string }[]).map(tab => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveSection(tab.key)}
                            className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition ${activeSection === tab.key
                                    ? 'text-slate-900 dark:text-white'
                                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                }`}
                        >
                            {tab.label}
                            {activeSection === tab.key && (
                                <span className="absolute -bottom-[13px] left-1/2 h-0.5 w-6 -translate-x-1/2 bg-slate-900 dark:bg-white" />
                            )}
                        </button>
                    ))}
                </div>
                <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    {employee.personal.length + employee.documents.length} items
                </p>
            </div>

            {/* Personal Information */}
            {showPersonal && (
                <SectionHeader
                    eyebrow="Section 1"
                    title="Personal Information"
                    subtitle="Employee-entered details. Verify each field individually."
                    count={employee.personal.length}
                />
            )}
            {showPersonal && (
                <PersonalInfoPanel
                    fields={employee.personal}
                    isLocked={employee.isLocked}
                    notes={notes}
                    processing={processing}
                    onNoteChange={(id, value) => setNotes(prev => ({ ...prev, [id]: value }))}
                    onVerify={onVerifyField}
                    onReject={onRejectField}
                    onToggleReupload={onToggleFieldReupload}
                />
            )}

            {/* Reference Contacts */}
            {showPersonal && employee.references && employee.references.length > 0 && (
                <>
                    <SectionHeader
                        eyebrow="Reference Contacts"
                        title="Professional References"
                        subtitle="Employee-provided references for background verification."
                        count={employee.references.length}
                    />
                    <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                        <div className="divide-y divide-slate-900/5 dark:divide-white/5">
                            {employee.references.map((ref, idx) => (
                                <div key={idx} className="p-5">
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-400">Reference {idx + 1}</p>
                                            <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{ref.name}</p>
                                            <div className="mt-2 space-y-0.5 text-xs text-slate-600 dark:text-slate-400">
                                                {ref.title && <p><span className="font-medium text-slate-500">Title:</span> {ref.title}</p>}
                                                {ref.company && <p><span className="font-medium text-slate-500">Company:</span> {ref.company}</p>}
                                                {ref.email && <p><span className="font-medium text-slate-500">Email:</span> {ref.email}</p>}
                                                {ref.phone && <p><span className="font-medium text-slate-500">Phone:</span> {ref.phone}</p>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {/* Background Check & Drug Test */}
            {showPersonal && (
                <SectionHeader
                    eyebrow="Section 1b"
                    title="Background Check & Drug Test"
                    subtitle="Compliance and screening status."
                    count={[employee.background_check_consent !== undefined, !!employee.background_check_status, !!employee.drug_test_link, !!employee.drug_test_status].filter(Boolean).length}
                />
            )}
            {showPersonal && (
                <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="divide-y divide-slate-900/5 dark:divide-white/5">
                        <div className="flex items-center gap-4 p-5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                <ShieldCheck className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-400">Background Check Consent</p>
                                <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                                    {employee.background_check_consent ? 'Accepted' : 'Pending'}
                                </p>
                            </div>
                        </div>
                        {employee.background_check_status && (
                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                    <ShieldCheck className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-400">Background Check Result</p>
                                    <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white capitalize">{employee.background_check_status}</p>
                                </div>
                            </div>
                        )}
                        {employee.drug_test_link && (
                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                    <FileText className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-400">Drug Test Report</p>
                                    <a href={employee.drug_test_link} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                                        View Report <ArrowUpRight className="h-3 w-3" />
                                    </a>
                                </div>
                            </div>
                        )}
                        {employee.drug_test_status && (
                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                    <FileText className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-400">Drug Test Status</p>
                                    <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white capitalize">{employee.drug_test_status}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Onboarding Documents */}
            {showOnboarding && (
                <SectionHeader
                    eyebrow="Section 2"
                    title="Onboarding Documents"
                    subtitle="Resume, education proofs, government IDs, and supporting documents."
                    count={onboardingDocs.length}
                />
            )}
            {showOnboarding && (
                <div className="grid gap-4 md:grid-cols-2">
                    {onboardingDocs.map(doc => (
                        <HRDocumentCard
                            key={doc.id}
                            document={doc}
                            isLocked={employee.isLocked}
                            note={notes[doc.id] || ''}
                            processing={processing === `verify-${doc.id}` || processing === `reject-${doc.id}`}
                            onNoteChange={(value) => setNotes(prev => ({ ...prev, [doc.id]: value }))}
                            onVerify={() => onVerifyDoc(doc.id)}
                            onReject={() => onRejectDoc(doc.id)}
                            onToggleReupload={() => onToggleReupload(doc.id)}
                        />
                    ))}
                </div>
            )}

            {/* Employment Documents */}
            {showEmployment && (
                <SectionHeader
                    eyebrow="Section 3"
                    title="Employment Documents"
                    subtitle="Contract, payroll, and tax forms required for employment."
                    count={employmentDocs.length}
                />
            )}
            {showEmployment && (
                <div className="grid gap-4 md:grid-cols-2">
                    {employmentDocs.map(doc => (
                        <HRDocumentCard
                            key={doc.id}
                            document={doc}
                            isLocked={employee.isLocked}
                            note={notes[doc.id] || ''}
                            processing={processing === `verify-${doc.id}` || processing === `reject-${doc.id}`}
                            onNoteChange={(value) => setNotes(prev => ({ ...prev, [doc.id]: value }))}
                            onVerify={() => onVerifyDoc(doc.id)}
                            onReject={() => onRejectDoc(doc.id)}
                            onToggleReupload={() => onToggleReupload(doc.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION HEADER
   ────────────────────────────────────────────────────────────────────────── */
function SectionHeader({ eyebrow, title, subtitle, count }: { eyebrow: string; title: string; subtitle: string; count: number }) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
            <div>
                <p className="font-mono-tight text-[10px] uppercase tracking-[0.18em] text-slate-500">{eyebrow}</p>
                <h3 className="font-display mt-1 text-2xl font-medium tracking-tight text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            </div>
            <span className="font-mono-tight rounded-full border border-slate-900/10 bg-white px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-slate-500 dark:border-white/10 dark:bg-white/5">
                {count} {count === 1 ? 'item' : 'items'}
            </span>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PROGRESS RING / STATUS CELL
   ────────────────────────────────────────────────────────────────────────── */
function ProgressRing({ percent, verified, total }: { percent: number; verified: number; total: number }) {
    const radius = 42;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percent / 100) * circumference;
    return (
        <div className="relative">
            <svg width="110" height="110" viewBox="0 0 110 110" className="-rotate-90">
                <circle cx="55" cy="55" r={radius} fill="none" strokeWidth="6" className="stroke-slate-900/10 dark:stroke-white/10" />
                <circle
                    cx="55" cy="55" r={radius} fill="none" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    className="stroke-slate-900 transition-all duration-700 ease-out dark:stroke-white"
                    style={{ transition: 'stroke-dashoffset 0.7s ease-out' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-medium tabular-nums text-slate-900 dark:text-white">{percent}%</span>
                <span className="font-mono-tight text-[9px] uppercase tracking-[0.14em] text-slate-500">{verified}/{total}</span>
            </div>
        </div>
    );
}

function StatusCell({ icon: Icon, label, value, tone }: { icon: typeof CheckCircle2; label: string; value: number; tone: 'emerald' | 'amber' | 'rose' | 'slate' }) {
    const toneClass = {
        emerald: 'text-emerald-600 dark:text-emerald-400',
        amber: 'text-amber-600 dark:text-amber-400',
        rose: 'text-rose-600 dark:text-rose-400',
        slate: 'text-slate-500 dark:text-slate-400',
    }[tone];
    return (
        <div className="bg-white px-5 py-4 dark:bg-[#0B0B0C]">
            <div className="flex items-center gap-2">
                <Icon className={`h-3.5 w-3.5 ${toneClass}`} />
                <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-500">{label}</p>
            </div>
            <p className="font-display mt-1 text-2xl font-medium tabular-nums text-slate-900 dark:text-white">{value}</p>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   STATUS PILL (shared)
   ────────────────────────────────────────────────────────────────────────── */
const statusMeta: Record<FieldStatus, { label: string; chipClass: string; ringClass: string; accent: string; icon: typeof CheckCircle2 }> = {
    pending: {
        label: 'Awaiting',
        chipClass: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-400',
        ringClass: 'border-slate-900/10 dark:border-white/10',
        accent: 'bg-slate-300 dark:bg-slate-600',
        icon: Clock,
    },
    verification_pending: {
        label: 'To review',
        chipClass: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
        ringClass: 'border-amber-200 dark:border-amber-500/20',
        accent: 'bg-amber-500',
        icon: Eye,
    },
    verified: {
        label: 'Verified',
        chipClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
        ringClass: 'border-emerald-200 dark:border-emerald-500/20',
        accent: 'bg-emerald-500',
        icon: ShieldCheck,
    },
    rejected: {
        label: 'Needs clarification',
        chipClass: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
        ringClass: 'border-rose-200 dark:border-rose-500/20',
        accent: 'bg-rose-500',
        icon: XCircle,
    },
};

function StatusPill({ status }: { status: FieldStatus }) {
    const cfg = statusMeta[status] ?? statusMeta.pending;
    const Icon = cfg.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${cfg.chipClass}`}>
            <Icon className="h-3 w-3" />
            {cfg.label}
        </span>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PERSONAL INFO PANEL
   ────────────────────────────────────────────────────────────────────────── */
interface PersonalInfoPanelProps {
    fields: PersonalField[];
    isLocked: boolean;
    notes: Record<string, string>;
    processing: string | null;
    onNoteChange: (id: string, value: string) => void;
    onVerify: (id: string) => void;
    onReject: (id: string) => void;
    onToggleReupload: (id: string) => void;
}

function PersonalInfoPanel({ fields, isLocked, notes, processing, onNoteChange, onVerify, onReject, onToggleReupload }: PersonalInfoPanelProps) {
    const photoField = fields.find(f => f.id === 'photo');
    const otherFields = fields.filter(f => f.id !== 'photo');
    const [photoReviewOpen, setPhotoReviewOpen] = useState(false);

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-white/[0.03]">
            <div className="grid gap-0 lg:grid-cols-[260px_1fr]">
                {/* Photo column */}
                {photoField && (
                    <div className="border-b border-slate-900/5 p-6 lg:border-b-0 lg:border-r dark:border-white/5">
                        <p className="font-mono-tight text-[10px] uppercase tracking-[0.18em] text-slate-500">Photo</p>
                        <div className="mt-3 aspect-square w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-white/5">
                            {photoField.value ? (
                                <img
                                    src={photoField.value}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                        (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                                    }}
                                />
                            ) : null}
                            <div className={`flex h-full w-full items-center justify-center text-slate-400 ${photoField.value ? 'hidden' : ''}`}>
                                <User className="h-10 w-10" />
                            </div>
                        </div>
                        <div className="mt-3">
                            <StatusPill status={photoField.status} />
                        </div>
                        {!photoField.value && (
                            <p className="mt-2 truncate text-xs text-slate-500">Not uploaded</p>
                        )}

                        {photoField.value && (
                            <button
                                type="button"
                                onClick={() => setPhotoReviewOpen(o => !o)}
                                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-900/10 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5"
                            >
                                {photoReviewOpen ? 'Close review' : 'Review'}
                                <ChevronDown className={`h-3.5 w-3.5 transition ${photoReviewOpen ? 'rotate-180' : ''}`} />
                            </button>
                        )}
                        {photoReviewOpen && (
                            <PersonalActions
                                field={photoField}
                                isLocked={isLocked}
                                processing={processing === `verify-${photoField.id}` || processing === `reject-${photoField.id}`}
                                note={notes[photoField.id] || ''}
                                onNoteChange={(v) => onNoteChange(photoField.id, v)}
                                onVerify={() => onVerify(photoField.id)}
                                onReject={() => onReject(photoField.id)}
                                onToggleReupload={() => onToggleReupload(photoField.id)}
                            />
                        )}
                    </div>
                )}

                {/* Fields column */}
                <div className="divide-y divide-slate-900/5 dark:divide-white/5">
                    {otherFields.map(field => (
                        <PersonalRow
                            key={field.id}
                            field={field}
                            isLocked={isLocked}
                            processing={processing === `verify-${field.id}` || processing === `reject-${field.id}`}
                            note={notes[field.id] || ''}
                            onNoteChange={(v) => onNoteChange(field.id, v)}
                            onVerify={() => onVerify(field.id)}
                            onReject={() => onReject(field.id)}
                            onToggleReupload={() => onToggleReupload(field.id)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

function PersonalRow({
    field, isLocked, processing, note, onNoteChange, onVerify, onReject, onToggleReupload,
}: {
    field: PersonalField; isLocked: boolean; processing: boolean; note: string;
    onNoteChange: (v: string) => void; onVerify: () => void; onReject: () => void; onToggleReupload: () => void;
}) {
    const [open, setOpen] = useState(false);
    const Icon = PERSONAL_ICONS[field.id] ?? FileText;

    return (
        <div className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 text-slate-600 dark:bg-white/5 dark:text-slate-300">
                        <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                        <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-400">{FIELD_META[field.id]?.label || field.id}</p>
                        <p className="mt-0.5 truncate text-sm font-medium text-slate-900 dark:text-white">
                            {field.value || <span className="text-slate-400">Not provided</span>}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <StatusPill status={field.status} />
                    {field.value && (
                        <button
                            type="button"
                            onClick={() => setOpen(o => !o)}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-900/10 px-2 text-[11px] font-medium text-slate-600 transition hover:border-slate-900/30 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:border-white/30 dark:hover:text-white"
                        >
                            {open ? 'Close' : 'Review'}
                            <ChevronRight className={`h-3 w-3 transition ${open ? 'rotate-90' : ''}`} />
                        </button>
                    )}
                </div>
            </div>

            {field.status === 'rejected' && field.hrNotes && !open && (
                <div className="ml-11 mt-2 rounded-lg border border-rose-200/60 bg-rose-50/60 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-300">
                    <span className="font-mono-tight font-semibold uppercase tracking-wider">HR Note · </span>{field.hrNotes}
                </div>
            )}

            {open && (
                <PersonalActions
                    field={field}
                    isLocked={isLocked}
                    processing={processing}
                    note={note}
                    onNoteChange={onNoteChange}
                    onVerify={() => { onVerify(); setOpen(false); }}
                    onReject={() => { onReject(); setOpen(false); }}
                    onToggleReupload={onToggleReupload}
                />
            )}
        </div>
    );
}

function PersonalActions({
    field, isLocked, processing, note, onNoteChange, onVerify, onReject, onToggleReupload,
}: {
    field: PersonalField; isLocked: boolean; processing: boolean; note: string;
    onNoteChange: (v: string) => void; onVerify: () => void; onReject: () => void; onToggleReupload: () => void;
}) {
    if (field.status === 'verified') {
        return (
            <div className="mt-3 space-y-3 rounded-xl border border-slate-900/10 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-white/5">
                {!isLocked && (
                    <div>
                        <label className="font-mono-tight mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-slate-500">
                            Note for employee (optional)
                        </label>
                        <Textarea
                            value={note}
                            onChange={(e) => onNoteChange(e.target.value)}
                            placeholder="Explain why this needs to change…"
                            rows={2}
                        />
                    </div>
                )}
                <div className="flex flex-wrap gap-2">
                    <div className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" /> Verified
                    </div>
                    {!isLocked && (
                        <button
                            type="button"
                            onClick={onReject}
                            disabled={!field.value || processing}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                        >
                            {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} Reject
                        </button>
                    )}
                </div>
                {isLocked && (
                    <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                        <div className="flex items-center gap-2">
                            <Lock className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                Allow re-upload
                            </span>
                        </div>
                        <Switch checked={!!field.reuploadEnabled} onCheckedChange={onToggleReupload} />
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="mt-3 space-y-3 rounded-xl border border-slate-900/10 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-white/5">
            <div>
                <label className="font-mono-tight mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    Note for employee (optional)
                </label>
                <Textarea
                    value={note}
                    onChange={(e) => onNoteChange(e.target.value)}
                    placeholder="Explain what needs to change…"
                    rows={2}
                />
            </div>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={onVerify}
                    disabled={!field.value || processing}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                    {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve
                </button>
                <button
                    type="button"
                    onClick={onReject}
                    disabled={!field.value || processing}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:bg-transparent dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                    <X className="h-3.5 w-3.5" /> Request change
                </button>
            </div>
            {isLocked && (
                <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center gap-2">
                        <Lock className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Allow re-upload
                        </span>
                    </div>
                    <Switch checked={!!field.reuploadEnabled} onCheckedChange={onToggleReupload} />
                </div>
            )}
        </div>
    );
}

function ReuploadToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
    return (
        <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Allow re-upload
                </span>
            </div>
            <Switch checked={enabled} onCheckedChange={onToggle} />
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────────
   DOCUMENT CARD
   ────────────────────────────────────────────────────────────────────────── */
interface HRDocumentCardProps {
    document: DocumentItem;
    isLocked: boolean;
    note: string;
    processing: boolean;
    onNoteChange: (value: string) => void;
    onVerify: () => void;
    onReject: () => void;
    onToggleReupload: () => void;
}

function HRDocumentCard({ document, isLocked, note, processing, onNoteChange, onVerify, onReject, onToggleReupload }: HRDocumentCardProps) {
    const [showActions, setShowActions] = useState(false);
    const cfg = statusMeta[document.status] ?? statusMeta.pending;
    const meta = FIELD_META[document.id];
    const isDocLocked = document.status === 'verified';

    return (
        <div className={`group relative overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:bg-white/[0.03] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)] ${cfg.ringClass}`}>
            <span className={`absolute left-0 top-0 h-full w-[3px] ${cfg.accent}`} />

            <div className="p-5 pl-6">
                {/* Header */}
                <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="font-mono-tight mb-1 text-[10px] uppercase tracking-[0.16em] text-slate-400">
                            {document.section === 'onboarding' ? 'Onboarding' : 'Employment'}
                        </p>
                        <h3 className="font-display text-lg font-medium leading-tight text-slate-900 dark:text-white">
                            {meta?.label || document.id}
                        </h3>
                    </div>
                    <div className="flex items-center gap-2">
                        <StatusPill status={document.status} />
                        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-white/10 dark:bg-white/5">
                            {isDocLocked ? (
                                <Lock className="h-3 w-3 text-emerald-500" />
                            ) : (
                                <LockOpen className="h-3 w-3 text-slate-400" />
                            )}
                            <Switch
                                checked={document.reuploadEnabled}
                                onCheckedChange={onToggleReupload}
                            />
                        </div>
                    </div>
                </div>

                {meta?.description && (
                    <p className="mb-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{meta.description}</p>
                )}

                {/* Dropdown selection (read-only display of employee's choice) */}
                {meta?.typeOptions && (
                    <div className="mb-3 rounded-lg border border-slate-900/5 bg-slate-50/60 px-3 py-2 dark:border-white/5 dark:bg-white/5">
                        <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-slate-500">
                            Selected type
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                            {document.selectedType || <span className="text-slate-400">Not selected</span>}
                        </p>
                    </div>
                )}

                {/* File preview */}
                {document.fileName ? (
                    <div className="mb-3 space-y-2">
                        <div className="flex items-center gap-3 rounded-xl border border-slate-900/5 bg-slate-50/60 px-3 py-2.5 dark:border-white/5 dark:bg-white/5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm dark:bg-slate-800">
                                <FileText className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{document.fileName}</p>
                                {document.verifiedAt && (
                                    <p className="font-mono-tight text-[10px] text-slate-500">
                                        Verified {new Date(document.verifiedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </p>
                                )}
                            </div>
                            {document.fileUrl && (
                                <a
                                    href={document.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                                    aria-label="Open file"
                                >
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                            )}
                        </div>
                        
                    </div>
                ) : (
                    <div className="mb-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/40 px-3 py-4 text-center dark:border-white/10 dark:bg-white/[0.02]">
                        <p className="text-xs text-slate-500">No file uploaded yet</p>
                    </div>
                )}

                {/* HR rejection note */}
                {document.status === 'rejected' && document.hrNotes && (
                    <div className="mb-3 rounded-xl border border-rose-200/60 bg-rose-50/60 p-3 dark:border-rose-500/20 dark:bg-rose-500/5">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                            <div>
                                <p className="font-mono-tight text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                                    HR Note
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-rose-700 dark:text-rose-300">
                                    {document.hrNotes}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Verified */}
                {document.status === 'verified' && document.verifiedAt && (
                    <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verified on {new Date(document.verifiedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                )}

                {/* Review trigger */}
                {document.status === 'verification_pending' && !showActions && (
                    <button
                        type="button"
                        onClick={() => setShowActions(true)}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                    >
                        Review submission
                        <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                )}

                {/* Action drawer */}
                {showActions && document.status === 'verification_pending' && (
                    <div className="mt-4 space-y-3 rounded-xl border border-slate-900/10 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/5">
                        <div>
                            <label className="font-mono-tight mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-slate-500">
                                Note for employee (optional)
                            </label>
                            <Textarea
                                value={note}
                                onChange={(e) => onNoteChange(e.target.value)}
                                placeholder="Add a message they'll see if rejected…"
                                rows={2}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => { onVerify(); setShowActions(false); }}
                                disabled={processing}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve
                            </button>
                            <button
                                type="button"
                                onClick={() => { onReject(); setShowActions(false); }}
                                disabled={processing}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:bg-transparent dark:text-rose-400 dark:hover:bg-rose-500/10"
                            >
                                <X className="h-3.5 w-3.5" /> Reject
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowActions(false)}
                                className="inline-flex items-center justify-center rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:bg-transparent dark:text-slate-400 dark:hover:bg-white/5"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Re-upload toggle when locked */}
                {isLocked && (document.status === 'verified' || document.status === 'rejected') && (
                    <div className="mt-3">
                        <ReuploadToggle enabled={!!document.reuploadEnabled} onToggle={onToggleReupload} />
                    </div>
                )}
            </div>
        </div>
    );
}
