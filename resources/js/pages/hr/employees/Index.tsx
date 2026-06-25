import TablePagination from '@/components/table-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePermission } from '@/hooks/user-permissions';
import { type BreadcrumbItem } from '@/types';
import { type PaginatedEmployees } from '@/types/employees';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle,
    ExternalLink,
    FileCheck,
    Hash,
    Mail,
    MoreHorizontal,
    Pencil,
    Phone,
    Plus,
    Printer,
    Search,
    Trash2,
    User as UserIcon,
    Users as UsersIcon,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Employees',
        href: '/hr/employees',
    },
];

export default function Employees({ employees }: { employees: PaginatedEmployees }) {
    const { flash } = usePage<{ flash: { message?: string } }>().props;
    const { can } = usePermission();
    const [search, setSearch] = useState('');
    const [printStatusFilter, setPrintStatusFilter] = useState('all');

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    const [statusLoading, setStatusLoading] = useState<number | null>(null);

    function deleteEmployee(id: number, name: string) {
        if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            router.delete(`/hr/employees/${id}`, {
                onSuccess: () => toast.success('Employee deleted successfully'),
            });
        }
    }

    function updateStatus(id: number, status: string) {
        setStatusLoading(id);
        router.patch(`/hr/employees/${id}/status`, { status }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Status updated successfully');
                setStatusLoading(null);
            },
            onError: () => {
                toast.error('Failed to update status');
                setStatusLoading(null);
            },
        });
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'draft':
                return <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">Draft</Badge>;
            case 'submitted':
                return <Badge variant="outline" className="border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300">Submitted</Badge>;
            case 'under_review':
                return <Badge variant="outline" className="border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-300">Under Review</Badge>;
            case 'approved':
                return <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">Approved</Badge>;
            case 'rejected':
                return <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">Rejected</Badge>;
            default:
                return <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-900/50 dark:bg-slate-950/30 dark:text-slate-300">No Onboarding</Badge>;
        }
    };

    const filteredEmployees = employees.data.filter(
        (employee) =>
            employee.name.toLowerCase().includes(search.toLowerCase()) ||
            employee.email.toLowerCase().includes(search.toLowerCase()),
    );

    const printAll = () => {
        const params = new URLSearchParams();
        if (printStatusFilter !== 'all') params.set('status', printStatusFilter);
        const qs = params.toString();
        window.open(`/hr/employees/print${qs ? '?' + qs : ''}`, '_blank');
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    const getAvatarColor = (name: string) => {
        const colors = [
            'bg-sky-100 text-sky-700',
            'bg-violet-100 text-violet-700',
            'bg-pink-100 text-pink-700',
            'bg-emerald-100 text-emerald-700',
            'bg-amber-100 text-amber-700',
            'bg-indigo-100 text-indigo-700',
            'bg-rose-100 text-rose-700',
            'bg-teal-100 text-teal-700',
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    return (
        <>
            <Head title="Employees" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <section className="rounded-2xl border border-border/60 bg-background p-6 shadow-sm">
                    {/* Header Section */}
                    <div className="flex flex-col gap-4 border-b border-border/40 pb-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                                <UsersIcon className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">All Employees</h1>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    Manage employee accounts and their personal information
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <select
                                value={printStatusFilter}
                                onChange={(e) => setPrintStatusFilter(e.target.value)}
                                className="h-9 rounded-lg border border-border/60 bg-background px-3 text-xs font-medium text-foreground outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                            >
                                <option value="all">All Statuses</option>
                                <option value="draft">Draft</option>
                                <option value="submitted">Submitted</option>
                                <option value="under_review">Under Review</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                            <Button variant="outline" className="gap-2" onClick={printAll}>
                                <Printer className="size-4" />
                                Print
                            </Button>
                            {can('Onboarding view') && (
                                <Link href={'/hr/employees/create'}>
                                    <Button variant={'default'} className="gap-2">
                                        <Plus className="size-4" />
                                        Add New Employee
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-sm">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Showing <span className="font-medium text-foreground">{filteredEmployees.length}</span> of{' '}
                            <span className="font-medium text-foreground">{employees.total}</span> employees
                        </p>
                    </div>

                    {/* Table */}
                    <div className="mt-6 overflow-hidden rounded-xl border border-border/50">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-border/40 bg-slate-50/80 hover:bg-slate-50/80 dark:bg-slate-900/40 dark:hover:bg-slate-900/40">
                                                <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                                    <div className="flex items-center gap-2">
                                                        <Hash className="size-3.5" />
                                                        Employee ID
                                                    </div>
                                                </TableHead>
                                        <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <UserIcon className="size-3.5" />
                                                Name
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Mail className="size-3.5" />
                                                Email
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Phone className="size-3.5" />
                                                Contact
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <FileCheck className="size-3.5" />
                                                Status
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="size-3.5" />
                                                Created
                                            </div>
                                        </TableHead>
                                        <TableHead className="text-right font-medium text-slate-600 dark:text-slate-300">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredEmployees.length > 0 ? (
                                        filteredEmployees.map((employee, index) => (
                                            <TableRow
                                                key={employee.id}
                                                className="border-border/40 transition-colors hover:bg-sky-50/30 dark:hover:bg-slate-800/30"
                                            >
                                                <TableCell className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                                                    {employee.employee_id || `#${(employees.from ?? 0) + index}`}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`flex size-9 items-center justify-center rounded-full ${getAvatarColor(
                                                                employee.name,
                                                            )} text-sm font-semibold`}
                                                        >
                                                            {getInitials(employee.name)}
                                                        </div>
                                                        <span className="font-medium text-foreground">{employee.name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <a
                                                        href={`mailto:${employee.email}`}
                                                        className="text-sm text-muted-foreground transition-colors hover:text-sky-600"
                                                    >
                                                        {employee.email}
                                                    </a>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {employee.contact_number || '—'}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(employee.status)}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {employee.created_at}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="size-8 p-0 hover:bg-sky-50 data-[state=open]:bg-sky-50 dark:hover:bg-slate-800 dark:data-[state=open]:bg-slate-800"
                                                            >
                                                                <span className="sr-only">Open menu</span>
                                                                <MoreHorizontal className="size-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-52">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            {can('Onboarding view') && (
                                                                <DropdownMenuItem asChild>
                                                                    <Link
                                                                        href={`/hr/employee-verification?selected=${employee.id}`}
                                                                        className="flex w-full cursor-pointer items-center gap-2"
                                                                    >
                                                                        <ExternalLink className="size-4" />
                                                                        View Onboarding
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                            )}
                                                            {can('Onboarding view') && (
                                                                <DropdownMenuItem asChild>
                                                                    <Link
                                                                        href={`/hr/employees/${employee.id}/edit`}
                                                                        className="flex w-full cursor-pointer items-center gap-2"
                                                                    >
                                                                        <Pencil className="size-4" />
                                                                        Edit Employee
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                            )}
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuLabel className="text-xs text-muted-foreground">
                                                                Change Status
                                                            </DropdownMenuLabel>
                                                            {['draft', 'submitted', 'under_review', 'approved', 'rejected'].map((s) => (
                                                                <DropdownMenuItem
                                                                    key={s}
                                                                    disabled={statusLoading === employee.id || employee.status === s}
                                                                    onClick={() => updateStatus(employee.id, s)}
                                                                    className="flex cursor-pointer items-center gap-2 capitalize"
                                                                >
                                                                    {s === 'approved' ? (
                                                                        <CheckCircle className="size-4 text-emerald-600" />
                                                                    ) : s === 'rejected' ? (
                                                                        <XCircle className="size-4 text-red-600" />
                                                                    ) : (
                                                                        <FileCheck className="size-4 text-muted-foreground" />
                                                                    )}
                                                                    {s.replace('_', ' ')}
                                                                    {employee.status === s && (
                                                                        <span className="ml-auto text-xs text-muted-foreground">(current)</span>
                                                                    )}
                                                                </DropdownMenuItem>
                                                            ))}
                                                            <DropdownMenuSeparator />
                                                            {can('Onboarding view') && (
                                                                <DropdownMenuItem
                                                                    onClick={() => deleteEmployee(employee.id, employee.name)}
                                                                    className="flex cursor-pointer items-center gap-2 text-red-600 focus:bg-red-50 focus:text-red-700 dark:focus:bg-red-950/30 dark:focus:text-red-400"
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                    Delete Employee
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7}>
                                                <div className="flex flex-col items-center justify-center gap-3 py-12">
                                                    <div className="rounded-full bg-slate-50 p-4 dark:bg-slate-900/40">
                                                        <UsersIcon className="size-7 text-muted-foreground" />
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="font-medium text-foreground">No employees found</p>
                                                        <p className="mt-1 text-sm text-muted-foreground">
                                                            {search
                                                                ? 'Try adjusting your search query'
                                                                : 'Get started by adding a new employee'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>

                    {/* Pagination */}
                    {employees.data.length > 0 && (
                        <div className="mt-6">
                            <TablePagination
                                total={employees.total}
                                from={employees.from}
                                to={employees.to}
                                links={employees.links}
                            />
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Employees.layout = {
    breadcrumbs,
};
