import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BreadcrumbItem } from '@/types/navigation';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    AtSign,
    CheckCircle2,
    Eye,
    EyeOff,
    Info,
    Loader2,
    Lock,
    Search,
    Shield,
    UserPlus,
    Users as UsersIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'User Management', href: '/users' },
    { title: 'Create User', href: '/users/create' },
];

    
export default function CreateUsers({ roles }: { roles: string[] }) {
    const { data, setData, post, errors, processing } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        roles: [] as string[],
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [roleSearch, setRoleSearch] = useState('');

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        post('/users');
    }

    const toggleRole = (role: string) => {
        if (data.roles.includes(role)) {
            setData(
                'roles',
                data.roles.filter((r) => r !== role),
            );
        } else {
            setData('roles', [...data.roles, role]);
        }
    };

    const filteredRoles = useMemo(() => {
        if (!roleSearch.trim()) return roles;
        return roles.filter((r) => r.toLowerCase().includes(roleSearch.toLowerCase()));
    }, [roles, roleSearch]);

    // Simple password strength indicator
    const passwordStrength = useMemo(() => {
        const pw = data.password;
        if (!pw) return { score: 0, label: '', color: '' };
        let score = 0;
        if (pw.length >= 8) score++;
        if (/[A-Z]/.test(pw)) score++;
        if (/[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw)) score++;

        if (score <= 1) return { score, label: 'Weak', color: 'bg-red-400' };
        if (score === 2) return { score, label: 'Fair', color: 'bg-amber-400' };
        if (score === 3) return { score, label: 'Good', color: 'bg-sky-400' };
        return { score, label: 'Strong', color: 'bg-emerald-500' };
    }, [data.password]);

    const passwordsMatch =
        data.password.length > 0 &&
        data.password_confirmation.length > 0 &&
        data.password === data.password_confirmation;

    // Initials preview
    const getInitials = (name: string) => {
        if (!name.trim()) return '?';
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    return (
        <>
            <Head title="Create User" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <section className="rounded-2xl border border-border/60 bg-background shadow-sm">
                    {/* Header */}
                    <div className="flex flex-col gap-4 border-b border-border/40 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400">
                                <UserPlus className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                                    Create User
                                </h1>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    Add a new team member and assign their roles
                                </p>
                            </div>
                        </div>
                        <Link href={'/users'}>
                            <Button variant={'outline'} className="gap-2">
                                <ArrowLeft className="size-4" />
                                Back to Users
                            </Button>
                        </Link>
                    </div>

                    <form onSubmit={submit}>
                        {/* Personal Information */}
                        <div className="border-b border-border/40 p-6">
                            <div className="mb-5 flex items-center gap-2">
                                <Info className="size-4 text-sky-600" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Personal Information
                                </h2>
                            </div>

                            <div className="grid gap-5 md:grid-cols-[auto,1fr]">
                                 

                                {/* Name + Email */}
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <Label htmlFor="name" className="text-sm font-medium">
                                            Full Name
                                            <span className="ml-1 text-red-500">*</span>
                                        </Label>
                                        <div className="relative mt-2">
                                            <UsersIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                id="name"
                                                type="text"
                                                placeholder="John Doe"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                aria-invalid={!!errors.name}
                                                className="pl-9"
                                            />
                                        </div>
                                        <InputError message={errors.name} />
                                    </div>

                                    <div>
                                        <Label htmlFor="email" className="text-sm font-medium">
                                            Email Address
                                            <span className="ml-1 text-red-500">*</span>
                                        </Label>
                                        <div className="relative mt-2">
                                            <AtSign className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="john@example.com"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                aria-invalid={!!errors.email}
                                                className="pl-9"
                                            />
                                        </div>
                                        <InputError message={errors.email} />
                                    </div>
                                </div>
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2 mt-4">
                                <div>
                                    <Label htmlFor="password" className="text-sm font-medium">
                                        Password
                                        <span className="ml-1 text-red-500">*</span>
                                    </Label>
                                    <div className="relative mt-2">
                                        <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            aria-invalid={!!errors.password}
                                            className="px-9"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((s) => !s)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                            tabIndex={-1}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="size-4" />
                                            ) : (
                                                <Eye className="size-4" />
                                            )}
                                        </button>
                                    </div>
                                    <InputError message={errors.password} />

                                    {/* Password Strength */}
                                    {data.password && (
                                        <div className="mt-2">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-muted-foreground">
                                                    Strength
                                                </span>
                                                <span
                                                    className={`font-medium ${
                                                        passwordStrength.label === 'Strong'
                                                            ? 'text-emerald-600'
                                                            : passwordStrength.label === 'Good'
                                                              ? 'text-sky-600'
                                                              : passwordStrength.label === 'Fair'
                                                                ? 'text-amber-600'
                                                                : 'text-red-500'
                                                    }`}
                                                >
                                                    {passwordStrength.label}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex gap-1">
                                                {[1, 2, 3, 4].map((i) => (
                                                    <div
                                                        key={i}
                                                        className={`h-1 flex-1 rounded-full transition-colors ${
                                                            i <= passwordStrength.score
                                                                ? passwordStrength.color
                                                                : 'bg-slate-200 dark:bg-slate-800'
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="password_confirmation"
                                        className="text-sm font-medium"
                                    >
                                        Confirm Password
                                        <span className="ml-1 text-red-500">*</span>
                                    </Label>
                                    <div className="relative mt-2">
                                        <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="password_confirmation"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData('password_confirmation', e.target.value)
                                            }
                                            className="px-9"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword((s) => !s)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                            tabIndex={-1}
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff className="size-4" />
                                            ) : (
                                                <Eye className="size-4" />
                                            )}
                                        </button>
                                    </div>

                                    {/* Match indicator */}
                                    {data.password_confirmation && (
                                        <p
                                            className={`mt-2 flex items-center gap-1.5 text-xs ${
                                                passwordsMatch ? 'text-emerald-600' : 'text-red-500'
                                            }`}
                                        >
                                            <CheckCircle2 className="size-3.5" />
                                            {passwordsMatch
                                                ? 'Passwords match'
                                                : 'Passwords do not match'}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <p className="mt-4 text-xs text-muted-foreground">
                                Use at least 8 characters with a mix of uppercase, numbers, and
                                symbols for a strong password.
                            </p>
                        </div>

                       

                         

                        {/* Roles */}
                        <div className="border-b border-border/40 p-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2">
                                    <Shield className="size-4 text-violet-600" />
                                    <h2 className="text-base font-semibold text-foreground">
                                        Assign Roles
                                    </h2>
                                    <span className="ml-1 rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                                        {data.roles.length} selected
                                    </span>
                                </div>

                                {roles.length > 6 && (
                                    <div className="relative w-full sm:max-w-xs">
                                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            type="search"
                                            placeholder="Search roles..."
                                            value={roleSearch}
                                            onChange={(e) => setRoleSearch(e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                )}
                            </div>

                            {filteredRoles.length > 0 ? (
                                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                    {filteredRoles.map((role) => {
                                        const checked = data.roles.includes(role);
                                        return (
                                            <label
                                                key={role}
                                                htmlFor={role}
                                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-all ${
                                                    checked
                                                        ? 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-200'
                                                        : 'border-border/50 bg-background hover:border-border hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                                }`}
                                            >
                                                <Checkbox
                                                    id={role}
                                                    checked={checked}
                                                    onCheckedChange={() => toggleRole(role)}
                                                />
                                                <Shield
                                                    className={`size-3.5 ${
                                                        checked
                                                            ? 'text-violet-600'
                                                            : 'text-muted-foreground'
                                                    }`}
                                                />
                                                <span className="font-medium capitalize">
                                                    {role}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="mt-5 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/60 py-10">
                                    <div className="rounded-full bg-slate-50 p-3 dark:bg-slate-900/40">
                                        <Search className="size-5 text-muted-foreground" />
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        No roles match your search
                                    </p>
                                </div>
                            )}

                            <InputError message={errors.roles} />

                            {data.roles.length === 0 && roles.length > 0 && (
                                <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                                    <Info className="size-3.5" />
                                    Select at least one role to define this user's permissions.
                                </p>
                            )}
                        </div>

                        {/* Footer / Action Buttons */}
                        <div className="flex flex-col-reverse items-stretch gap-3 bg-slate-50/40 p-4 dark:bg-slate-900/20 sm:flex-row sm:items-center sm:justify-end sm:rounded-b-2xl">
                            <Link href={'/users'}>
                                <Button
                                    type="button"
                                    variant={'outline'}
                                    className="w-full sm:w-auto"
                                >
                                    Cancel
                                </Button>
                            </Link>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full gap-2 sm:w-auto"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="size-4 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="size-4" />
                                        Create User
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </section>
            </div>
        </>
    );
}

CreateUsers.layout = {
    breadcrumbs,
};


