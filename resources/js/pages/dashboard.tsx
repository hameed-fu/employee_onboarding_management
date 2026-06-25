import { Head, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    BarChart3,
    CheckCircle2,
    ChevronRight,
    Clock,
    ClipboardList,
    FileText,
    Lock,
    ShieldCheck,
    TrendingUp,
    Users,
    XCircle,
    Eye,
} from 'lucide-react';
import { dashboard } from '@/routes';

interface DashboardProps {
    stats: {
        totalEmployees?: number;
        activeOnboardings?: number;
        completedOnboardings?: number;
        totalPending?: number;
        totalInReview?: number;
        totalVerified?: number;
        totalRejected?: number;
        overallProgress?: number;
        totalFields?: number;
        verified?: number;
        pending?: number;
        inReview?: number;
        rejected?: number;
        progress?: number;
        currentStep?: number;
        status?: string;
        isLocked?: boolean;
        submittedAt?: string | null;
    } | null;
    recentActivity: Array<{
        user?: string;
        title?: string;
        action?: string;
        subtitle?: string;
        time?: string;
        type?: string;
        status?: string;
    }>;
    pendingItems?: Array<{
        field: string;
        status: string;
        notes: string | null;
    }>;
    departmentStats?: Array<{
        label: string;
        value: number;
        count: number;
    }>;
    user?: {
        name: string;
        email: string;
        employee_id: string | null;
    };
}

const FIELD_LABELS: Record<string, string> = {
    first_name: 'First Name',
    last_name: 'Last Name',
    date_of_birth: 'Date of Birth',
    photo: 'Profile Photo',
    home_address: 'Home Address',
    email: 'Email',
    contact_number: 'Contact Number',
    emergency_contact: 'Emergency Contact',
    ref1: 'Reference 1',
    ref2: 'Reference 2',
    ref3: 'Reference 3',
    resume: 'Resume',
    cover_letter: 'Cover Letter',
    ug_transcript: 'UG Transcript',
    pg_transcript: 'PG Transcript',
    government_id_1: 'Government ID 1',
    government_id_2: 'Government ID 2',
    passport: 'Passport',
    work_history: 'Work History',
    visa: 'Visa',
    work_authorization: 'Work Authorization',
    offer_letter: 'Offer Letter',
    direct_deposit: 'Direct Deposit',
    w4_form: 'W-4 Form',
    i9_form: 'I-9 Form',
    local_tax_form: 'Local Tax Form',
};

export default function Dashboard() {
    const { stats, recentActivity, pendingItems, departmentStats, user } = usePage<DashboardProps>().props;
    const isEmployeeView = stats && 'totalFields' in stats;

    if (!stats) {
        return (
            <>
                <Head title="Dashboard" />
                <div className="flex h-full flex-1 items-center justify-center">
                    <div className="text-center">
                        <FileText className="mx-auto h-12 w-12 text-slate-400" />
                        <h2 className="mt-4 text-lg font-medium text-slate-900 dark:text-white">No onboarding data</h2>
                        <p className="mt-1 text-sm text-slate-500">Start your onboarding to see progress here.</p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {isEmployeeView ? (
                    <EmployeeDashboard stats={stats} recentActivity={recentActivity} pendingItems={pendingItems || []} user={user} />
                ) : (
                    <HRDashboard stats={stats} recentActivity={recentActivity} departmentStats={departmentStats || []} />
                )}
            </div>
        </>
    );
}

function EmployeeDashboard({ stats, recentActivity, pendingItems, user }: { stats: NonNullable<DashboardProps['stats']>; recentActivity: DashboardProps['recentActivity']; pendingItems: NonNullable<DashboardProps['pendingItems']>; user?: DashboardProps['user'] }) {
    const stepLabels = ['Personal Information', 'Onboarding Documents', 'Employment Documents', 'Policy Sign-off'];
    const currentStepLabel = stepLabels[(stats.currentStep || 1) - 1] || 'Personal Information';

    const statusBadge = {
        draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-400' },
        submitted: { label: 'Submitted', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
        under_review: { label: 'Under Review', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' },
        approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
        rejected: { label: 'Needs Updates', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' },
    }[stats.status || 'draft'];

    return (
        <>
            {/* Welcome header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {user?.employee_id && <span className="font-mono text-indigo-600 dark:text-indigo-400">{user.employee_id}</span>}
                        {user?.employee_id && ' · '}
                        Step {stats.currentStep}: {currentStepLabel}
                        {stats.submittedAt && ` · Submitted ${new Date(stats.submittedAt).toLocaleDateString()}`}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusBadge.cls}`}>
                        {stats.isLocked && <Lock className="h-3 w-3" />}
                        {statusBadge.label}
                    </span>
                </div>
            </div>

            {/* Progress overview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500">Overall completion</p>
                        <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{stats.progress}%</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>{stats.verified} verified</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                            <Clock className="h-4 w-4" />
                            <span>{stats.inReview} in review</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                            <XCircle className="h-4 w-4" />
                            <span>{stats.rejected} needs update</span>
                        </div>
                    </div>
                </div>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${stats.progress}%` }}
                    />
                </div>
            </div>

            {/* Pending items alert */}
            {pendingItems.length > 0 && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-500/20 dark:bg-rose-500/5">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                                {pendingItems.length} item{pendingItems.length > 1 ? 's' : ''} need{pendingItems.length === 1 ? 's' : ''} your attention
                            </p>
                            <ul className="mt-2 space-y-1.5">
                                {pendingItems.slice(0, 5).map((item) => (
                                    <li key={item.field} className="flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                                        <ChevronRight className="mt-0.5 h-3 w-3 shrink-0" />
                                        <span>
                                            <strong>{FIELD_LABELS[item.field] || item.field}</strong>
                                            {item.notes && ` — ${item.notes}`}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick actions */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <a
                    href="/employee/onboarding"
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm dark:border-white/10 dark:bg-white/5"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">Continue Onboarding</p>
                        <p className="text-xs text-slate-500">Complete your documents</p>
                    </div>
                </a>
                <a
                    href="/employee/onboarding"
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm dark:border-white/10 dark:bg-white/5"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">View Status</p>
                        <p className="text-xs text-slate-500">Check verification progress</p>
                    </div>
                </a>
            </div>

            {/* Recent activity */}
            {recentActivity.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
                    <h3 className="text-sm font-medium text-slate-500">Recent Activity</h3>
                    <div className="mt-4 space-y-3">
                        {recentActivity.map((item, i) => (
                            <div key={i} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                                <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-white/10">
                                    <ChevronRight className="h-3 w-3 text-slate-500" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
                                    <p className="text-xs text-slate-500">{item.subtitle}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}

function HRDashboard({ stats, recentActivity, departmentStats }: { stats: NonNullable<DashboardProps['stats']>; recentActivity: DashboardProps['recentActivity']; departmentStats: NonNullable<DashboardProps['departmentStats']> }) {
    return (
        <>
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">HR Dashboard</h1>
                <p className="mt-1 text-sm text-slate-500">Overview of employee onboarding across the organization.</p>
            </div>

            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    icon={Users}
                    label="Total Employees"
                    value={stats.totalEmployees || 0}
                    description="In onboarding system"
                    accent="from-indigo-500 to-purple-500"
                />
                <StatCard
                    icon={ClipboardList}
                    label="Active Onboardings"
                    value={stats.activeOnboardings || 0}
                    description="Currently in progress"
                    accent="from-sky-500 to-blue-500"
                />
                <StatCard
                    icon={CheckCircle2}
                    label="Completed"
                    value={stats.completedOnboardings || 0}
                    description="Fully verified"
                    accent="from-emerald-500 to-green-500"
                />
                <StatCard
                    icon={TrendingUp}
                    label="Overall Progress"
                    value={`${stats.overallProgress || 0}%`}
                    description="Fields verified"
                    accent="from-amber-500 to-yellow-500"
                />
            </div>

            {/* Document status breakdown */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatusCard icon={Clock} label="Pending" value={stats.totalPending || 0} tone="slate" />
                <StatusCard icon={Eye} label="In Review" value={stats.totalInReview || 0} tone="amber" />
                <StatusCard icon={CheckCircle2} label="Verified" value={stats.totalVerified || 0} tone="emerald" />
                <StatusCard icon={XCircle} label="Rejected" value={stats.totalRejected || 0} tone="rose" />
            </div>

            {/* Main content grid */}
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
                {/* Recent activity */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-slate-500">Recent Activity</h3>
                        <BarChart3 className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="mt-4 space-y-3">
                        {recentActivity.length === 0 ? (
                            <p className="py-8 text-center text-sm text-slate-400">No recent activity.</p>
                        ) : (
                            recentActivity.map((item, i) => (
                                <div key={i} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                                    <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-white/10">
                                        <ChevronRight className="h-3 w-3 text-slate-500" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                                            {item.user} — {item.action}
                                        </p>
                                        <p className="text-xs text-slate-500">{item.time}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick actions */}
                <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
                        <h3 className="text-sm font-medium text-slate-500">Quick Actions</h3>
                        <div className="mt-4 space-y-2">
                            <a
                                href="/hr/employee-verification"
                                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                            >
                                Review Documents
                                <ChevronRight className="h-4 w-4" />
                            </a>
                            <a
                                href="/users"
                                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                            >
                                Manage Users
                                <ChevronRight className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Department stats */}
            {departmentStats.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
                    <h3 className="text-sm font-medium text-slate-500">Department Overview</h3>
                    <div className="mt-4 space-y-4">
                        {departmentStats.map((dept) => (
                            <div key={dept.label}>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{dept.label}</span>
                                    <span className="text-slate-500">{dept.count} employees · {dept.value}%</span>
                                </div>
                                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                        style={{ width: `${dept.value}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}

function StatCard({ icon: Icon, label, value, description, accent }: { icon: typeof Users; label: string; value: string | number; description: string; accent: string }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
                </div>
                <div className={`rounded-xl bg-gradient-to-br ${accent} p-2.5 text-white shadow-lg`}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">{description}</p>
        </div>
    );
}

function StatusCard({ icon: Icon, label, value, tone }: { icon: typeof Clock; label: string; value: number; tone: 'slate' | 'amber' | 'emerald' | 'rose' }) {
    const toneClass = {
        slate: 'text-slate-500 dark:text-slate-400',
        amber: 'text-amber-600 dark:text-amber-400',
        emerald: 'text-emerald-600 dark:text-emerald-400',
        rose: 'text-rose-600 dark:text-rose-400',
    }[tone];
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 ${toneClass}`} />
                <p className="text-xs text-slate-500">{label}</p>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        </div>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
