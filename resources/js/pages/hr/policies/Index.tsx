import { Head, Link, router } from '@inertiajs/react';
import { FileText, Plus, Pencil, Trash2, Eye, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface Policy {
    id: number;
    slug: string;
    title: string;
    description: string | null;
    sort_order: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export default function PolicyIndex({ policies }: { policies: Policy[] }) {
    const [processing, setProcessing] = useState<string | null>(null);

    const handleDelete = (policy: Policy) => {
        if (!confirm(`Delete "${policy.title}"? This cannot be undone.`)) return;
        setProcessing(`delete-${policy.id}`);
        router.delete(`/hr/policies/${policy.id}`, {
            preserveScroll: true,
            onFinish: () => setProcessing(null),
        });
    };

    return (
        <>
            <Head title="Policy Management" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                            Policy Management
                        </h1>
                        <p className="mt-2 text-slate-600 dark:text-slate-400">
                            Create and edit company policies that employees must acknowledge during onboarding.
                        </p>
                    </div>
                    <Link
                        href="/hr/policies/create"
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700"
                    >
                        <Plus className="h-4 w-4" />
                        New Policy
                    </Link>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5">
                    {policies.length === 0 ? (
                        <div className="flex flex-col items-center py-16">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5">
                                <FileText className="h-6 w-6 text-slate-400" />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">No policies yet</h3>
                            <p className="mt-1 text-sm text-slate-500">Create your first policy to get started.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-white/10">
                                    <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Order</th>
                                    <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Title</th>
                                    <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Slug</th>
                                    <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                                    <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                                {policies.map((policy) => (
                                    <tr key={policy.id} className="transition hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                                            {policy.sort_order}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                                            {policy.title}
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                                            {policy.slug}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                                policy.is_active
                                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                    : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                                            }`}>
                                                {policy.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/policies/${policy.slug}`}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/5"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    View
                                                </Link>
                                                <Link
                                                    href={`/hr/policies/${policy.id}/edit`}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 dark:border-white/10 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(policy)}
                                                    disabled={processing === `delete-${policy.id}`}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/20 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                                >
                                                    {processing === `delete-${policy.id}` ? (
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    )}
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </>
    );
}
