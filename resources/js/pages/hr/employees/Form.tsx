import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    FileCheck,
    Home,
    Loader2,
    Lock,
    Mail,
    MapPin,
    Phone,
    Save,
    UserPlus,
    Users as UsersIcon,
} from 'lucide-react';

interface EmployeeFormData {
    id?: number;
    name: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    date_of_birth: string | null;
    home_address: string | null;
    contact_number: string | null;
    emergency_contact_name: string | null;
    emergency_contact_number: string | null;
    status?: string;
    ref1_name?: string | null;
    ref1_title?: string | null;
    ref1_company?: string | null;
    ref1_email?: string | null;
    ref1_phone?: string | null;
    ref2_name?: string | null;
    ref2_title?: string | null;
    ref2_company?: string | null;
    ref2_email?: string | null;
    ref2_phone?: string | null;
    ref3_name?: string | null;
    ref3_title?: string | null;
    ref3_company?: string | null;
    ref3_email?: string | null;
    ref3_phone?: string | null;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Employees', href: '/hr/employees' },
    { title: 'Employee Form', href: '' },
];

export default function EmployeeForm({ employee }: { employee: EmployeeFormData | null }) {
    const isEditing = !!employee;

    const { data, setData, post, put, errors, processing } = useForm({
        name: employee?.name || '',
        email: employee?.email || '',
        first_name: employee?.first_name || '',
        last_name: employee?.last_name || '',
        date_of_birth: employee?.date_of_birth || '',
        home_address: employee?.home_address || '',
        contact_number: employee?.contact_number || '',
        emergency_contact_name: employee?.emergency_contact_name || '',
        emergency_contact_number: employee?.emergency_contact_number || '',
        ref1_name: employee?.ref1_name || '',
        ref1_title: employee?.ref1_title || '',
        ref1_company: employee?.ref1_company || '',
        ref1_email: employee?.ref1_email || '',
        ref1_phone: employee?.ref1_phone || '',
        ref2_name: employee?.ref2_name || '',
        ref2_title: employee?.ref2_title || '',
        ref2_company: employee?.ref2_company || '',
        ref2_email: employee?.ref2_email || '',
        ref2_phone: employee?.ref2_phone || '',
        ref3_name: employee?.ref3_name || '',
        ref3_title: employee?.ref3_title || '',
        ref3_company: employee?.ref3_company || '',
        ref3_email: employee?.ref3_email || '',
        ref3_phone: employee?.ref3_phone || '',
        status: employee?.status || 'draft',
        ...(isEditing ? {} : { password: '', password_confirmation: '' }),
    });

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (isEditing) {
            put(`/hr/employees/${employee!.id}`, { preserveScroll: true });
        } else {
            post('/hr/employees', { preserveScroll: true });
        }
    }

    return (
        <>
            <Head title={isEditing ? 'Edit Employee' : 'Add Employee'} />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <section className="rounded-2xl border border-border/60 bg-background shadow-sm">
                    {/* Header */}
                    <div className="flex flex-col gap-4 border-b border-border/40 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`rounded-xl p-2.5 ${isEditing ? 'bg-amber-50 text-amber-600' : 'bg-sky-50 text-sky-600'}`}>
                                <UserPlus className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                                    {isEditing ? 'Edit Employee' : 'Add New Employee'}
                                </h1>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    {isEditing ? 'Update employee personal information' : 'Create a new employee account'}
                                </p>
                            </div>
                        </div>
                        <Link href={'/hr/employees'}>
                            <Button variant={'outline'} className="gap-2">
                                <ArrowLeft className="size-4" />
                                Back to Employees
                            </Button>
                        </Link>
                    </div>

                    <form onSubmit={submit}>
                        {/* Account Credentials */}
                        <div className="border-b border-border/40 p-6">
                            <div className="mb-5 flex items-center gap-2">
                                <Mail className="size-4 text-sky-600" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Account Credentials
                                </h2>
                            </div>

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
                                        <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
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

                                {!isEditing && (
                                    <>
                                        <div>
                                            <Label htmlFor="password" className="text-sm font-medium">
                                                Password
                                                <span className="ml-1 text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-2">
                                                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    id="password"
                                                    type="password"
                                                    placeholder="••••••••"
                                                    value={data.password}
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    aria-invalid={!!errors.password}
                                                    className="pl-9"
                                                />
                                            </div>
                                            <InputError message={errors.password} />
                                        </div>
                                        <div>
                                            <Label htmlFor="password_confirmation" className="text-sm font-medium">
                                                Confirm Password
                                                <span className="ml-1 text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-2">
                                                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    id="password_confirmation"
                                                    type="password"
                                                    placeholder="••••••••"
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    aria-invalid={!!errors.password_confirmation}
                                                    className="pl-9"
                                                />
                                            </div>
                                            <InputError message={errors.password_confirmation} />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Personal Information */}
                        <div className="border-b border-border/40 p-6">
                            <div className="mb-5 flex items-center gap-2">
                                <UsersIcon className="size-4 text-violet-600" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Personal Information
                                </h2>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <Label htmlFor="first_name" className="text-sm font-medium">
                                        First Name
                                    </Label>
                                    <div className="relative mt-2">
                                        <UsersIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="first_name"
                                            type="text"
                                            placeholder="John"
                                            value={data.first_name}
                                            onChange={(e) => setData('first_name', e.target.value)}
                                            aria-invalid={!!errors.first_name}
                                            className="pl-9"
                                        />
                                    </div>
                                    <InputError message={errors.first_name} />
                                </div>

                                <div>
                                    <Label htmlFor="last_name" className="text-sm font-medium">
                                        Last Name
                                    </Label>
                                    <div className="relative mt-2">
                                        <UsersIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="last_name"
                                            type="text"
                                            placeholder="Doe"
                                            value={data.last_name}
                                            onChange={(e) => setData('last_name', e.target.value)}
                                            aria-invalid={!!errors.last_name}
                                            className="pl-9"
                                        />
                                    </div>
                                    <InputError message={errors.last_name} />
                                </div>

                                <div>
                                    <Label htmlFor="date_of_birth" className="text-sm font-medium">
                                        Date of Birth
                                    </Label>
                                    <div className="relative mt-2">
                                        <Calendar className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="date_of_birth"
                                            type="date"
                                            value={data.date_of_birth}
                                            onChange={(e) => setData('date_of_birth', e.target.value)}
                                            aria-invalid={!!errors.date_of_birth}
                                            className="pl-9"
                                        />
                                    </div>
                                    <InputError message={errors.date_of_birth} />
                                </div>

                                <div>
                                    <Label htmlFor="contact_number" className="text-sm font-medium">
                                        Contact Number
                                    </Label>
                                    <div className="relative mt-2">
                                        <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="contact_number"
                                            type="tel"
                                            placeholder="+1 (555) 123-4567"
                                            value={data.contact_number}
                                            onChange={(e) => setData('contact_number', e.target.value)}
                                            aria-invalid={!!errors.contact_number}
                                            className="pl-9"
                                        />
                                    </div>
                                    <InputError message={errors.contact_number} />
                                </div>
                            </div>

                            <div className="mt-5">
                                <Label htmlFor="home_address" className="text-sm font-medium">
                                    Home Address
                                </Label>
                                <div className="relative mt-2">
                                    <Home className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                                    <Textarea
                                        id="home_address"
                                        placeholder="123 Main Street, Apt 4B, New York, NY 10001"
                                        value={data.home_address}
                                        onChange={(e) => setData('home_address', e.target.value)}
                                        aria-invalid={!!errors.home_address}
                                        className="pl-9 min-h-[80px]"
                                    />
                                </div>
                                <InputError message={errors.home_address} />
                            </div>
                        </div>

                        {/* Emergency Contact */}
                        <div className="border-b border-border/40 p-6">
                            <div className="mb-5 flex items-center gap-2">
                                <MapPin className="size-4 text-rose-600" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Emergency Contact
                                </h2>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <Label htmlFor="emergency_contact_name" className="text-sm font-medium">
                                        Emergency Contact Name
                                    </Label>
                                    <div className="relative mt-2">
                                        <UsersIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="emergency_contact_name"
                                            type="text"
                                            placeholder="Jane Doe"
                                            value={data.emergency_contact_name}
                                            onChange={(e) => setData('emergency_contact_name', e.target.value)}
                                            aria-invalid={!!errors.emergency_contact_name}
                                            className="pl-9"
                                        />
                                    </div>
                                    <InputError message={errors.emergency_contact_name} />
                                </div>

                                <div>
                                    <Label htmlFor="emergency_contact_number" className="text-sm font-medium">
                                        Emergency Contact Number
                                    </Label>
                                    <div className="relative mt-2">
                                        <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            id="emergency_contact_number"
                                            type="tel"
                                            placeholder="+1 (555) 987-6543"
                                            value={data.emergency_contact_number}
                                            onChange={(e) => setData('emergency_contact_number', e.target.value)}
                                            aria-invalid={!!errors.emergency_contact_number}
                                            className="pl-9"
                                        />
                                    </div>
                                    <InputError message={errors.emergency_contact_number} />
                                </div>
                            </div>
                        </div>

                        {/* Reference Contacts */}
                        <div className="border-b border-border/40 p-6">
                            <div className="mb-5 flex items-center gap-2">
                                <UsersIcon className="size-4 text-indigo-600" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Reference Contacts
                                </h2>
                            </div>
                            <p className="mb-4 text-xs text-muted-foreground">Provide three professional references.</p>

                            {[1, 2, 3].map((num) => {
                                const p = (name: string) => `ref${num}_${name}` as const;
                                return (
                                    <div key={num} className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50/30 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/5">
                                        <p className="mb-3 text-sm font-semibold text-indigo-800 dark:text-indigo-300">Reference #{num}</p>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor={p('name')} className="text-sm font-medium">Name</Label>
                                                <Input id={p('name')} type="text" placeholder="Full name"
                                                    value={data[p('name')]} onChange={(e) => setData(p('name'), e.target.value)}
                                                    aria-invalid={!!errors[p('name')]} />
                                                <InputError message={errors[p('name')]} />
                                            </div>
                                            <div>
                                                <Label htmlFor={p('title')} className="text-sm font-medium">Title</Label>
                                                <Input id={p('title')} type="text" placeholder="Manager, Director, etc."
                                                    value={data[p('title')]} onChange={(e) => setData(p('title'), e.target.value)}
                                                    aria-invalid={!!errors[p('title')]} />
                                                <InputError message={errors[p('title')]} />
                                            </div>
                                            <div>
                                                <Label htmlFor={p('company')} className="text-sm font-medium">Company</Label>
                                                <Input id={p('company')} type="text" placeholder="Company name"
                                                    value={data[p('company')]} onChange={(e) => setData(p('company'), e.target.value)}
                                                    aria-invalid={!!errors[p('company')]} />
                                                <InputError message={errors[p('company')]} />
                                            </div>
                                            <div>
                                                <Label htmlFor={p('email')} className="text-sm font-medium">Email</Label>
                                                <Input id={p('email')} type="email" placeholder="ref@example.com"
                                                    value={data[p('email')]} onChange={(e) => setData(p('email'), e.target.value)}
                                                    aria-invalid={!!errors[p('email')]} />
                                                <InputError message={errors[p('email')]} />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <Label htmlFor={p('phone')} className="text-sm font-medium">Phone Number</Label>
                                                <Input id={p('phone')} type="tel" placeholder="+1 (555) 000-0000"
                                                    value={data[p('phone')]} onChange={(e) => setData(p('phone'), e.target.value)}
                                                    aria-invalid={!!errors[p('phone')]} />
                                                <InputError message={errors[p('phone')]} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {isEditing && (
                            <div className="border-b border-border/40 p-6">
                                <div className="mb-5 flex items-center gap-2">
                                    <FileCheck className="size-4 text-emerald-600" />
                                    <h2 className="text-base font-semibold text-foreground">
                                        Onboarding Status
                                    </h2>
                                </div>

                                <div className="max-w-xs">
                                    <Label htmlFor="status" className="text-sm font-medium">
                                        Status
                                    </Label>
                                    <div className="relative mt-2">
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            aria-invalid={!!errors.status}
                                            className="block w-full rounded-xl border border-border/50 bg-background px-3 py-2.5 text-sm text-foreground shadow-xs focus:border-ring focus:outline-none focus:ring-[3px] focus:ring-ring/50"
                                        >
                                            <option value="draft">Draft</option>
                                            <option value="submitted">Submitted</option>
                                            <option value="under_review">Under Review</option>
                                            <option value="approved">Approved</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </div>
                                    <InputError message={errors.status} />
                                </div>
                            </div>
                        )}

                        {/* Footer */}
                        <div className="flex flex-col-reverse items-stretch gap-3 bg-slate-50/40 p-4 dark:bg-slate-900/20 sm:flex-row sm:items-center sm:justify-end sm:rounded-b-2xl">
                            <Link href={'/hr/employees'}>
                                <Button type="button" variant={'outline'} className="w-full sm:w-auto">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing} className="w-full gap-2 sm:w-auto">
                                {processing ? (
                                    <>
                                        <Loader2 className="size-4 animate-spin" />
                                        {isEditing ? 'Updating...' : 'Creating...'}
                                    </>
                                ) : (
                                    <>
                                        <Save className="size-4" />
                                        {isEditing ? 'Update Employee' : 'Create Employee'}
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

EmployeeForm.layout = {
    breadcrumbs,
};
