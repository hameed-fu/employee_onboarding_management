import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Folder,
    Info,
    Loader2,
    Lock,
    Save,
    Search,
    Shield,
    ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Role Management', href: '/roles' },
    { title: 'Edit Role', href: '' },
];

interface Role {
    id: number;
    name: string;
    permissions: string[];
}

export default function EditRoles({ role, permissions }: { role: Role; permissions: string[] }) {
    const { data, setData, put, errors, processing } = useForm({
        name: role.name,
        permissions: role.permissions,
    });

    const [search, setSearch] = useState('');

    const groupedPermissions = useMemo(() => {
        const groups: Record<string, string[]> = {};
        permissions.forEach((p) => {
            const [module] = p.split(' ');
            if (!groups[module]) groups[module] = [];
            groups[module].push(p);
        });
        return groups;
    }, [permissions]);

    // Filter groups based on search
    const filteredGroups = useMemo(() => {
        if (!search.trim()) return groupedPermissions;
        const q = search.toLowerCase();
        const result: Record<string, string[]> = {};
        Object.entries(groupedPermissions).forEach(([module, perms]) => {
            if (module.toLowerCase().includes(q)) {
                result[module] = perms;
            } else {
                const matched = perms.filter((p) => p.toLowerCase().includes(q));
                if (matched.length) result[module] = matched;
            }
        });
        return result;
    }, [groupedPermissions, search]);

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        put(`/roles/${role.id}`);
    }

    const allSelected =
        data.permissions.length === permissions.length && permissions.length > 0;

    const toggleAll = (checked: boolean) => {
        setData('permissions', checked ? [...permissions] : []);
    };

    const toggleModule = (module: string, checked: boolean) => {
        const modulePerms = groupedPermissions[module];
        if (checked) {
            setData('permissions', [...new Set([...data.permissions, ...modulePerms])]);
        } else {
            setData(
                'permissions',
                data.permissions.filter((p) => !modulePerms.includes(p)),
            );
        }
    };

    const isModuleChecked = (module: string) =>
        groupedPermissions[module].every((p) => data.permissions.includes(p));

    const isModulePartiallyChecked = (module: string) => {
        const modulePerms = groupedPermissions[module];
        const selected = modulePerms.filter((p) => data.permissions.includes(p)).length;
        return selected > 0 && selected < modulePerms.length;
    };

    const getModuleSelectedCount = (module: string) => {
        return groupedPermissions[module].filter((p) => data.permissions.includes(p)).length;
    };

    // Extract action label from a permission (e.g. "User create" -> "create")
    const getActionLabel = (permission: string, module: string) => {
        return permission.replace(module, '').trim() || permission;
    };

    return (
        <>
            <Head title="Edit Role" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                {/* Header Section */}
                <section className="rounded-2xl border border-border/60 bg-background p-6 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                                <Shield className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                                    Edit Role
                                </h1>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    Update the "{role.name}" role and its permissions
                                </p>
                            </div>
                        </div>
                        <Link href={'/roles'}>
                            <Button variant={'outline'} className="gap-2">
                                <ArrowLeft className="size-4" />
                                Back to Roles
                            </Button>
                        </Link>
                    </div>
                </section>

                <form onSubmit={submit} className="flex flex-col gap-6">
                    {/* Role Name Section */}
                    <section className="rounded-2xl border border-border/60 bg-background p-6 shadow-sm">
                        <div className="mb-5 flex items-center gap-2">
                            <Info className="size-4 text-sky-600" />
                            <h2 className="text-base font-semibold text-foreground">
                                Role Information
                            </h2>
                        </div>

                        <div className="max-w-2xl">
                            <Label htmlFor="name" className="text-sm font-medium">
                                Role Name
                                <span className="ml-1 text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="e.g. Administrator, Editor, Viewer"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                aria-invalid={!!errors.name}
                                className="mt-2"
                            />
                            <InputError message={errors.name} />
                            <p className="mt-2 text-xs text-muted-foreground">
                                Choose a clear, descriptive name that reflects this role's purpose.
                            </p>
                        </div>
                    </section>

                    {/* Permissions Section */}
                    <section className="rounded-2xl border border-border/60 bg-background p-6 shadow-sm">
                        {/* Permissions Header */}
                        <div className="flex flex-col gap-4 border-b border-border/40 pb-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2">
                                <Lock className="size-4 text-violet-600" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Permissions
                                </h2>
                                <span className="ml-1 rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                                    {data.permissions.length} / {permissions.length} selected
                                </span>
                            </div>

                            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-slate-50/60 px-3 py-2 dark:bg-slate-900/40">
                                <Checkbox
                                    id="check_all"
                                    checked={allSelected}
                                    onCheckedChange={(checked) => toggleAll(!!checked)}
                                />
                                <Label
                                    htmlFor="check_all"
                                    className="cursor-pointer text-sm font-medium"
                                >
                                    Select All Permissions
                                </Label>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="mt-5">
                            <div className="relative w-full sm:max-w-sm">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search permissions or modules..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        {/* Permission Groups */}
                        <div className="mt-6">
                            {Object.keys(filteredGroups).length > 0 ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {Object.entries(filteredGroups).map(([module, perms]) => {
                                        const selectedCount = getModuleSelectedCount(module);
                                        const totalCount = groupedPermissions[module].length;
                                        const isChecked = isModuleChecked(module);
                                        const isPartial = isModulePartiallyChecked(module);

                                        return (
                                            <div
                                                key={module}
                                                className={`group rounded-xl border bg-background p-4 transition-all ${
                                                    isChecked
                                                        ? 'border-violet-200 bg-violet-50/30 dark:border-violet-900/60 dark:bg-violet-950/20'
                                                        : isPartial
                                                          ? 'border-sky-200 bg-sky-50/30 dark:border-sky-900/60 dark:bg-sky-950/20'
                                                          : 'border-border/50 hover:border-border'
                                                }`}
                                            >
                                                {/* Module Header */}
                                                <div className="flex items-center justify-between border-b border-border/40 pb-3">
                                                    <div className="flex items-center gap-3">
                                                        <Checkbox
                                                            id={`check_${module}`}
                                                            checked={isChecked}
                                                            onCheckedChange={(checked) =>
                                                                toggleModule(module, !!checked)
                                                            }
                                                        />
                                                        <Label
                                                            htmlFor={`check_${module}`}
                                                            className="flex cursor-pointer items-center gap-2 text-sm font-semibold"
                                                        >
                                                            <Folder
                                                                className={`size-4 ${
                                                                    isChecked
                                                                        ? 'text-violet-600'
                                                                        : isPartial
                                                                          ? 'text-sky-600'
                                                                          : 'text-muted-foreground'
                                                                }`}
                                                            />
                                                            {module}
                                                        </Label>
                                                    </div>
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                                            isChecked
                                                                ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                                                                : isPartial
                                                                  ? 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                                                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                                        }`}
                                                    >
                                                        {selectedCount}/{totalCount}
                                                    </span>
                                                </div>

                                                {/* Permission Items */}
                                                <div className="mt-3 grid grid-cols-2 gap-2">
                                                    {perms.map((permission) => {
                                                        const checked =
                                                            data.permissions.includes(permission);
                                                        return (
                                                            <label
                                                                key={permission}
                                                                htmlFor={permission}
                                                                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-sm transition-colors ${
                                                                    checked
                                                                        ? 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-200'
                                                                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                                                }`}
                                                            >
                                                                <Checkbox
                                                                    id={permission}
                                                                    checked={checked}
                                                                    onCheckedChange={(value) => {
                                                                        if (value) {
                                                                            setData('permissions', [
                                                                                ...data.permissions,
                                                                                permission,
                                                                            ]);
                                                                        } else {
                                                                            setData(
                                                                                'permissions',
                                                                                data.permissions.filter(
                                                                                    (p) =>
                                                                                        p !==
                                                                                        permission,
                                                                                ),
                                                                            );
                                                                        }
                                                                    }}
                                                                />
                                                                <span className="capitalize">
                                                                    {getActionLabel(
                                                                        permission,
                                                                        module,
                                                                    )}
                                                                </span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/60 py-12">
                                    <div className="rounded-full bg-slate-50 p-4 dark:bg-slate-900/40">
                                        <Search className="size-6 text-muted-foreground" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-medium text-foreground">
                                            No permissions found
                                        </p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Try a different search term
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Permission Error */}
                        {errors.permissions && (
                            <div className="mt-4">
                                <InputError message={errors.permissions} />
                            </div>
                        )}

                        {/* Selected Summary */}
                        {data.permissions.length > 0 ? (
                            <div className="mt-6 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300">
                                <CheckCircle2 className="size-4 shrink-0" />
                                <span>
                                    <strong>{data.permissions.length}</strong> permission
                                    {data.permissions.length === 1 ? '' : 's'} selected across{' '}
                                    <strong>
                                        {
                                            Object.keys(groupedPermissions).filter(
                                                (m) => getModuleSelectedCount(m) > 0,
                                            ).length
                                        }
                                    </strong>{' '}
                                    module
                                    {Object.keys(groupedPermissions).filter(
                                        (m) => getModuleSelectedCount(m) > 0,
                                    ).length === 1
                                        ? ''
                                        : 's'}
                                </span>
                            </div>
                        ) : (
                            <div className="mt-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
                                <Info className="size-4 shrink-0" />
                                <span>
                                    Warning: This role will have no permissions assigned.
                                </span>
                            </div>
                        )}
                    </section>

                    {/* Action Buttons */}
                    <section className="rounded-2xl border border-border/60 bg-background p-4 shadow-sm">
                        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
                            <Link href={'/roles'}>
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
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <Save className="size-4" />
                                        Update Role
                                    </>
                                )}
                            </Button>
                        </div>
                    </section>
                </form>
            </div>
        </>
    );
}

EditRoles.layout = {
    breadcrumbs,
};