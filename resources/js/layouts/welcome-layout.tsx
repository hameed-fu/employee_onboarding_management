import { Head, Link, usePage } from '@inertiajs/react';
import { ReactNode, useState } from 'react';
import { ArrowRight, Menu, Sparkles, User, Users, X } from 'lucide-react';
import { dashboard , login, newEmployee } from '@/routes';

type AuthUser = {
    user?: { name?: string } | null;
};

interface WelcomeLayoutProps {
    children: ReactNode;
    title?: string;
}

export default function WelcomeLayout({ children, title = 'Solve | Employee Onboarding' }: WelcomeLayoutProps) {
    const { auth } = usePage<{ auth: AuthUser }>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [employeeDropdownOpen, setEmployeeDropdownOpen] = useState(false);

    return (
        <>
            <Head title={title} />

            <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#070713] dark:text-slate-100">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full bg-linear-to-br from-indigo-400/40 via-fuchsia-400/30 to-transparent blur-3xl dark:from-indigo-600/30 dark:via-fuchsia-600/20" />
                    <div className="absolute top-1/3 -right-32 h-[520px] w-[520px] rounded-full bg-linear-to-br from-sky-400/30 via-emerald-300/20 to-transparent blur-3xl dark:from-sky-500/25 dark:via-emerald-500/15" />
                    <div
                        className="absolute inset-0 opacity-[0.04] dark:opacity-[0.07]"
                        style={{
                            backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
                            backgroundSize: '32px 32px',
                        }}
                    />
                </div>

                <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
                    <Link href="" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 via-purple-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-lg font-semibold tracking-tight">
                            Solve
                            <span className="ml-1.5 hidden text-xs font-medium text-slate-500 sm:inline-block dark:text-slate-400">
                                / Onboarding
                            </span>
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex dark:text-slate-300">
                        <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white">
                            How it works
                        </a>
                        <a href="#documents" className="hover:text-slate-900 dark:hover:text-white">
                            Documents
                        </a>
                        <div className="relative">
                            <button
                                onClick={() => setEmployeeDropdownOpen(!employeeDropdownOpen)}
                                className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                            >
                                Employees
                                <svg
                                    className={`h-4 w-4 transition-transform ${employeeDropdownOpen ? 'rotate-180' : ''}`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {employeeDropdownOpen && (
                                <div className="absolute top-full left-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-2 shadow-xl dark:border-white/10 dark:bg-white/5">
                                    <Link
                                        href={newEmployee().url}
                                        className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                                    >
                                        <User className="h-4 w-4" />
                                        New Employee
                                    </Link>
                                    <Link
                                        href={login().url}
                                        className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                                    >
                                        <Users className="h-4 w-4" />
                                        Existing Employee
                                    </Link>
                                </div>
                            )}
                        </div>
                        <a href="#policies" className="hover:text-slate-900 dark:hover:text-white">
                            Policies
                        </a>
                    </nav>

                    <div className="flex items-center gap-3">
                        {auth?.user ? (
                            <Link
                                href={dashboard().url}
                                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                            >
                                Dashboard
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login().url}
                                    className="hidden rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:text-slate-900 sm:inline-flex dark:text-slate-200 dark:hover:text-white"
                                >
                                    Log in
                                </Link>
                                <Link
                                    
                                    className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-600 to-purple-600 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50 hover:brightness-110"
                                >
                                    Get started
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </>
                        )}

                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
                        >
                            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </header>

                {mobileMenuOpen && (
                    <div className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-slate-50 px-6 py-4 dark:border-white/10 dark:bg-[#070713] lg:hidden">
                        <nav className="flex flex-col gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                            <a
                                href="#how-it-works"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10"
                            >
                                How it works
                            </a>
                            <a
                                href="#documents"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10"
                            >
                                Documents
                            </a>
                            <div className="border-t border-slate-200 pt-2 dark:border-white/10">
                                <p className="mb-2 px-3 text-xs font-semibold uppercase text-slate-400">Employees</p>
                                <Link
                                    href={newEmployee().url}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10"
                                >
                                    <User className="h-4 w-4" />
                                    New Employee
                                </Link>
                                <Link
                                    href={login().url}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10"
                                >
                                    <Users className="h-4 w-4" />
                                    Existing Employee
                                </Link>
                            </div>
                            <a
                                href="#policies"
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-white/10"
                            >
                                Policies
                            </a>
                        </nav>
                    </div>
                )}

                {children}

                <footer className="relative z-10 border-t border-slate-200 dark:border-white/10">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row lg:px-10">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-fuchsia-500">
                                <Sparkles className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                Solve · Employee Onboarding
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            © {new Date().getFullYear()} Solve. HR Helpdesk · Approvals · Access control.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}