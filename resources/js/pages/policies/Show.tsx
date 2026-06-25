import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, FileText } from 'lucide-react';

interface Policy {
    id: number;
    slug: string;
    title: string;
    description: string | null;
    content: string | null;
}

export default function PolicyShow({ policy }: { policy: Policy }) {
    const { auth } = usePage<{ auth: { is_employee: boolean } }>().props;

    return (
        <>
            <Head title={policy.title} />
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
                {auth.is_employee && (
                    <Link
                        href="/employee/onboarding"
                        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Onboarding
                    </Link>
                )}

                {!auth.is_employee && (
                    <Link
                        href="/hr/policies"
                        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Go back to policies
                    </Link>
                )}


                <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-white/5">
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-500 text-white">
                        <FileText className="h-6 w-6" />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {policy.title}
                    </h1>

                    {policy.description && (
                        <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
                            {policy.description}
                        </p>
                    )}

                    <hr className="my-8 border-slate-200 dark:border-white/10" />

                    {policy.content ? (
                        <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:mt-8 prose-h2:text-xl prose-h3:mt-6 prose-h3:text-lg prose-p:leading-relaxed prose-ul:list-disc prose-li:marker:text-slate-400">
                            {policy.content.split('\n').map((line, i) => {
                                if (line.startsWith('## ')) {
                                    return <h2 key={i} className="mb-4 mt-8 text-xl font-semibold text-slate-900 dark:text-white">{line.slice(3)}</h2>;
                                }
                                if (line.startsWith('### ')) {
                                    return <h3 key={i} className="mb-3 mt-6 text-lg font-semibold text-slate-900 dark:text-white">{line.slice(4)}</h3>;
                                }
                                if (line.startsWith('- **')) {
                                    const match = line.match(/- \*\*(.+?)\*\*: (.+)/);
                                    if (match) {
                                        return (
                                            <p key={i} className="mb-2 text-sm text-slate-700 dark:text-slate-300">
                                                <strong className="text-slate-900 dark:text-white">{match[1]}:</strong>{' '}
                                                {match[2]}
                                            </p>
                                        );
                                    }
                                }
                                if (line.startsWith('- ')) {
                                    return <li key={i} className="ml-6 list-disc text-sm text-slate-700 dark:text-slate-300">{line.slice(2)}</li>;
                                }
                                if (line.trim() === '') {
                                    return <div key={i} className="h-2" />;
                                }
                                return <p key={i} className="mb-2 text-sm text-slate-700 dark:text-slate-300">{line}</p>;
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">No content available yet.</p>
                    )}
                </div>
            </div>
        </>
    );
}
