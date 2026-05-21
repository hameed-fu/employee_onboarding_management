import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowRight,
    BadgeCheck,
    Briefcase,
    CheckCircle2,
    ClipboardList,
    FileText,
    FolderOpen,
    Globe,
    LogIn,
    Mail,
    Plane,
    Receipt,
    Shield,
    ShieldCheck,
    UploadCloud,
    UserPlus,
    Users,
    Wallet,
} from 'lucide-react';
import { dashboard, login, newEmployee } from '@/routes';
import WelcomeLayout from '@/layouts/welcome-layout';

type AuthUser = {
    user?: { name?: string } | null;
};

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<{ auth: AuthUser }>().props;
    const [activeTab, setActiveTab] = useState<'new' | 'existing'>('new');

    return (
        <WelcomeLayout>
            <main className="relative z-10 mx-auto max-w-7xl px-6 pt-12 pb-20 lg:px-10 lg:pt-20">
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/60 px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                            <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                            Your onboarding journey starts here
                        </div>

                        <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                            A warm welcome to{' '}
                            <span className="relative inline-block">
                                <span className="relative z-10 bg-linear-to-r from-indigo-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                                    Solve
                                </span>
                                <span className="absolute -bottom-1 left-0 right-0 z-0 h-3 bg-linear-to-r from-indigo-200 via-purple-200 to-fuchsia-200 opacity-60 dark:from-indigo-500/30 dark:via-purple-500/30 dark:to-fuchsia-500/30" />
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                            Complete your onboarding process, upload your documents, and get full access to everything you need — all in one beautifully simple place.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            {!auth?.user && canRegister && (
                                <a
                                    href={register().url}
                                    className="group inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-600 to-purple-600 px-7 py-3.5 text-base font-semibold text-white shadow-xl shadow-indigo-500/30 transition hover:shadow-indigo-500/50 hover:brightness-110"
                                >
                                    <UserPlus className="h-5 w-5" />
                                    Start onboarding
                                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                                </a>
                            )}
                            <a
                                href="#how-it-works"
                                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/60 px-7 py-3.5 text-base font-semibold text-slate-700 backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                            >
                                See how it works
                            </a>
                        </div>

                        <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                                Secure document uploads
                            </div>
                            <div className="flex items-center gap-2">
                                <BadgeCheck className="h-4 w-4 text-indigo-500" />
                                Guided step-by-step
                            </div>
                            <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4 text-purple-500" />
                                Access anywhere
                            </div>
                        </div>
                    </div>

                     
                </div>
            </main>

            <section className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
                <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 backdrop-blur sm:grid-cols-4 dark:border-white/10 dark:bg-white/5">
                    <Stat value="9" label="Onboarding steps" />
                    <Stat value="13+" label="Documents managed" />
                    <Stat value="6" label="Policy modules" />
                    <Stat value="100%" label="Paperless" />
                </div>
            </section>

            <section id="how-it-works" className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                        How it works
                    </div>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                        Four simple steps to get fully onboarded
                    </h2>
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                        Whether you're a brand new hire or an existing team member, the journey is guided and effortless.
                    </p>
                </div>

                <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <StepCard
                        number="01"
                        icon={<LogIn className="h-5 w-5" />}
                        title="Sign in securely"
                        description="Use the credentials provided to access your personal onboarding workspace."
                        gradient="from-indigo-500 to-purple-500"
                    />
                    <StepCard
                        number="02"
                        icon={<UserPlus className="h-5 w-5" />}
                        title="Personal information"
                        description="Tell us about yourself — contact details, photo, and emergency contact info."
                        gradient="from-purple-500 to-fuchsia-500"
                    />
                    <StepCard
                        number="03"
                        icon={<UploadCloud className="h-5 w-5" />}
                        title="Upload documents"
                        description="Submit your resume, IDs, transcripts, and required employment forms."
                        gradient="from-fuchsia-500 to-rose-500"
                    />
                    <StepCard
                        number="04"
                        icon={<ShieldCheck className="h-5 w-5" />}
                        title="Sign policies"
                        description="Review and sign company policies — handbook, NDA, code of conduct."
                        gradient="from-rose-500 to-amber-500"
                    />
                </div>
            </section>

            <section id="documents" className="relative z-10 mx-auto max-w-7xl px-6 py-12 lg:px-10">
                <div className="rounded-3xl border border-slate-200 bg-linear-to-br from-white to-slate-50 p-8 lg:p-14 dark:border-white/10 dark:from-white/5 dark:to-transparent">
                    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
                        <div>
                            <div className="inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
                                For new employees
                            </div>
                            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                                Every document, organized in one place
                            </h2>
                            <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                                Drag, drop, and submit. We'll keep everything safe and accessible whenever you or HR needs it.
                            </p>

                            <div className="mt-8 space-y-4">
                                <FeatureRow icon={<FileText className="h-5 w-5" />}>
                                    Resume, cover letter, and work history
                                </FeatureRow>
                                <FeatureRow icon={<BadgeCheck className="h-5 w-5" />}>
                                    Education transcripts (UG &amp; PG)
                                </FeatureRow>
                                <FeatureRow icon={<ShieldCheck className="h-5 w-5" />}>
                                    Government IDs, SSN, and passport
                                </FeatureRow>
                                <FeatureRow icon={<ClipboardList className="h-5 w-5" />}>
                                    Offer letter, W-4, I-9, and tax forms
                                </FeatureRow>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {documentCards.map((doc) => (
                                <div
                                    key={doc.title}
                                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-white/5"
                                >
                                    <div
                                        className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-linear-to-br ${doc.gradient} opacity-10 blur-2xl transition group-hover:opacity-30`}
                                    />
                                    <div
                                        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br ${doc.gradient} text-white shadow-lg`}
                                    >
                                        {doc.icon}
                                    </div>
                                    <h4 className="mt-4 font-semibold text-slate-900 dark:text-white">
                                        {doc.title}
                                    </h4>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {doc.subtitle}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section id="existing" className="relative z-10 mx-auto max-w-7xl px-6 py-12 lg:px-10">
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-indigo-950 to-purple-950 p-8 text-white lg:p-14">
                    <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-linear-to-br from-indigo-500/30 to-fuchsia-500/30 blur-3xl" />
                    <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-linear-to-br from-emerald-500/20 to-sky-500/20 blur-3xl" />

                    <div className="relative grid gap-12 lg:grid-cols-2 lg:gap-16">
                        <div>
                            <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-white/20 backdrop-blur">
                                For existing employees
                            </div>
                            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                                Your workspace, always within reach
                            </h2>
                            <p className="mt-4 text-lg text-slate-300">
                                Webmail, timesheets, leave requests, expense claims — and everything else you need to get work done.
                            </p>

                            <div className="mt-8">
                                <a
                                    href={login().url}
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-slate-900 transition hover:bg-slate-100"
                                >
                                    Log in to your portal
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {existingEmployeeTools.map((tool) => (
                                <div
                                    key={tool.label}
                                    className="group rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition hover:bg-white/10"
                                >
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
                                        {tool.icon}
                                    </div>
                                    <p className="mt-3 text-sm font-medium text-white">
                                        {tool.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section id="policies" className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10">
                <div className="mx-auto max-w-2xl text-center">
                    <div className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                        Policies &amp; agreements
                    </div>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                        Read. Agree. Sign. Submit.
                    </h2>
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                        All company policies are linked, version-controlled, and tracked the moment you sign off.
                    </p>
                </div>

                <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {policies.map((policy) => (
                        <div
                            key={policy.title}
                            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-500/30"
                        >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-slate-100 to-slate-200 text-slate-700 group-hover:from-indigo-100 group-hover:to-purple-100 group-hover:text-indigo-700 dark:from-white/10 dark:to-white/5 dark:text-slate-200 dark:group-hover:from-indigo-500/20 dark:group-hover:to-purple-500/20 dark:group-hover:text-indigo-300">
                                {policy.icon}
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                    {policy.title}
                                </h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    {policy.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 lg:px-10">
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-purple-600 to-fuchsia-600 p-10 text-center text-white lg:p-16">
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.4), transparent 40%), radial-gradient(circle at 70% 80%, rgba(255,255,255,0.3), transparent 40%)' }} />
                    <div className="relative">
                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                            Ready to begin your journey at Solve?
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl text-lg text-indigo-100">
                            Sign in or create your account to start onboarding today.
                        </p>
                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                            {auth?.user ? (
                                <a
                                    href={dashboard().url}
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-indigo-700 shadow-xl transition hover:bg-slate-100"
                                >
                                    Go to dashboard
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            ) : (
                                <>
                                    {/* {canRegister && (
                                        <a
                                            href={register().url}
                                            className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-indigo-700 shadow-xl transition hover:bg-slate-100"
                                        >
                                            Create account
                                            <ArrowRight className="h-4 w-4" />
                                        </a>
                                    )} */}
                                    <a
                                        href={login().url}
                                        className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
                                    >
                                        Sign in
                                    </a>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </WelcomeLayout>
    );
}

function ProgressItem({ label, status }: { label: string; status: 'done' | 'active' | 'pending' }) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-white/5">
            <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    status === 'done'
                        ? 'bg-emerald-500 text-white'
                        : status === 'active'
                          ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/20'
                          : 'bg-slate-200 text-slate-400 dark:bg-white/10 dark:text-slate-500'
                }`}
            >
                {status === 'done' ? (
                    <CheckCircle2 className="h-4 w-4" />
                ) : status === 'active' ? (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                ) : (
                    <span className="h-2 w-2 rounded-full bg-current" />
                )}
            </span>
            <span
                className={`text-sm font-medium ${
                    status === 'pending'
                        ? 'text-slate-500 dark:text-slate-400'
                        : 'text-slate-900 dark:text-white'
                }`}
            >
                {label}
            </span>
        </div>
    );
}

function QuickAccess({ icon, label }: { icon: React.ReactNode; label: string }) {
    return (
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/10">
            <span className="text-indigo-600 dark:text-indigo-400">{icon}</span>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{label}</span>
        </div>
    );
}

function Stat({ value, label }: { value: string; label: string }) {
    return (
        <div className="text-center">
            <div className="bg-linear-to-br from-indigo-600 to-purple-600 bg-clip-text text-3xl font-bold text-transparent sm:text-4xl">
                {value}
            </div>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">{label}</p>
        </div>
    );
}

function StepCard({
    number,
    icon,
    title,
    description,
    gradient,
}: {
    number: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    gradient: string;
}) {
    return (
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-white/5">
            <div
                className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-linear-to-br ${gradient} opacity-10 blur-2xl transition group-hover:opacity-30`}
            />
            <div className="flex items-start justify-between">
                <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br ${gradient} text-white shadow-lg`}
                >
                    {icon}
                </div>
                <span className="text-3xl font-bold text-slate-200 dark:text-white/10">{number}</span>
            </div>
            <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
        </div>
    );
}

function FeatureRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                {icon}
            </span>
            <p className="pt-1 text-base text-slate-700 dark:text-slate-200">{children}</p>
        </div>
    );
}

const documentCards = [
    {
        title: 'Personal Info',
        subtitle: 'Name, DOB, photo, contact',
        icon: <UserPlus className="h-5 w-5" />,
        gradient: 'from-indigo-500 to-purple-500',
    },
    {
        title: 'Resume & CV',
        subtitle: 'Cover letter, work history',
        icon: <FileText className="h-5 w-5" />,
        gradient: 'from-purple-500 to-fuchsia-500',
    },
    {
        title: 'Government IDs',
        subtitle: 'License, SSN, passport',
        icon: <ShieldCheck className="h-5 w-5" />,
        gradient: 'from-fuchsia-500 to-rose-500',
    },
    {
        title: 'Tax Forms',
        subtitle: 'W-4, I-9, local tax',
        icon: <Receipt className="h-5 w-5" />,
        gradient: 'from-rose-500 to-amber-500',
    },
];

const existingEmployeeTools = [
    { label: 'Webmail', icon: <Mail className="h-4 w-4" /> },
    { label: 'My Documents', icon: <FolderOpen className="h-4 w-4" /> },
    { label: 'Timesheets', icon: <ClipboardList className="h-4 w-4" /> },
    { label: 'Leave Requests', icon: <CheckCircle2 className="h-4 w-4" /> },
    { label: 'Time-off', icon: <BadgeCheck className="h-4 w-4" /> },
    { label: 'Travel Approval', icon: <Plane className="h-4 w-4" /> },
    { label: 'Expense Claims', icon: <Receipt className="h-4 w-4" /> },
    { label: 'IT & Assets', icon: <Shield className="h-4 w-4" /> },
    { label: 'Payroll & 401K', icon: <Wallet className="h-4 w-4" /> },
];

const policies = [
    {
        title: 'Employee Handbook',
        description: 'Our culture, values, and how we work together.',
        icon: <FileText className="h-5 w-5" />,
    },
    {
        title: 'Non-Disclosure Agreement',
        description: 'Protecting confidential company information.',
        icon: <ShieldCheck className="h-5 w-5" />,
    },
    {
        title: 'Payroll & Benefits',
        description: 'Compensation, insurance, and 401K details.',
        icon: <Wallet className="h-5 w-5" />,
    },
    {
        title: 'IT & Security',
        description: 'Acceptable use, data security, and privacy.',
        icon: <Shield className="h-5 w-5" />,
    },
    {
        title: 'Code of Conduct',
        description: 'Professional standards and ethics expectations.',
        icon: <Users className="h-5 w-5" />,
    },
    {
        title: 'Leave Policy',
        description: 'Vacation, sick, personal, and parental leave.',
        icon: <ClipboardList className="h-5 w-5" />,
    },
];