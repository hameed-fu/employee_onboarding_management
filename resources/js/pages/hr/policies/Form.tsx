import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';

interface Policy {
    id: number;
    slug: string;
    title: string;
    description: string | null;
    content: string | null;
    sort_order: number;
    is_active: boolean;
}

export default function PolicyForm({ policy }: { policy: Policy | null }) {
    const isEditing = !!policy;

    const form = useForm({
        title: policy?.title || '',
        slug: policy?.slug || '',
        description: policy?.description || '',
        content: policy?.content || '',
        sort_order: policy?.sort_order ?? 0,
        is_active: policy?.is_active ?? true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            form.put(`/hr/policies/${policy.id}`, { preserveScroll: true });
        } else {
            form.post('/hr/policies', { preserveScroll: true });
        }
    };

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    };

    return (
        <>
            <Head title={isEditing ? `Edit ${policy.title}` : 'New Policy'} />
            <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
                <Link
                    href="/hr/policies"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Policies
                </Link>

                <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-white/5">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {isEditing ? `Edit "${policy.title}"` : 'New Policy'}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {isEditing ? 'Update the policy content below.' : 'Create a new policy that employees will view and acknowledge during onboarding.'}
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Title <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(e) => {
                                        const title = e.target.value;
                                        form.setData('title', title);
                                        if (!isEditing) {
                                            form.setData('slug', generateSlug(title));
                                        }
                                    }}
                                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                />
                                {(form.errors as any).title && (
                                    <p className="mt-1 text-xs text-rose-500">{(form.errors as any).title}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Slug <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.data.slug}
                                    onChange={(e) => form.setData('slug', e.target.value)}
                                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                />
                                {(form.errors as any).slug && (
                                    <p className="mt-1 text-xs text-rose-500">{(form.errors as any).slug}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                            <textarea
                                rows={2}
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            />
                            {(form.errors as any).description && (
                                <p className="mt-1 text-xs text-rose-500">{(form.errors as any).description}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Content <span className="text-xs text-slate-500">(Markdown-style formatting supported)</span>
                            </label>
                            <textarea
                                rows={16}
                                value={form.data.content}
                                onChange={(e) => form.setData('content', e.target.value)}
                                className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            />
                            {(form.errors as any).content && (
                                <p className="mt-1 text-xs text-rose-500">{(form.errors as any).content}</p>
                            )}
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Sort Order
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={form.data.sort_order}
                                    onChange={(e) => form.setData('sort_order', parseInt(e.target.value) || 0)}
                                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Status</label>
                                <div className="mt-3 flex items-center gap-3">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="is_active"
                                            checked={form.data.is_active === true}
                                            onChange={() => form.setData('is_active', true)}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span className="text-sm text-slate-700 dark:text-slate-300">Active</span>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="is_active"
                                            checked={form.data.is_active === false}
                                            onChange={() => form.setData('is_active', false)}
                                            className="h-4 w-4 text-rose-600 focus:ring-rose-500"
                                        />
                                        <span className="text-sm text-slate-700 dark:text-slate-300">Inactive</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4">
                            <Link
                                href="/hr/policies"
                                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-60"
                            >
                                {form.processing ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                {isEditing ? 'Update Policy' : 'Create Policy'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
