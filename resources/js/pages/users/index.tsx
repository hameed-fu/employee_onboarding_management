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
import { type PaginatedUsers } from '@/types/users';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Calendar,
    Hash,
    Mail,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Shield,
    Trash2,
    User as UserIcon,
    Users as UsersIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User Management',
        href: '/users',
    },
];

export default function Users({ users }: { users: PaginatedUsers }) {
    const { flash } = usePage<{ flash: { message?: string } }>().props;
    const { can } = usePermission();
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    function deleteUser(id: number, name: string) {
        if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            router.delete(`/users/${id}`, {
                onSuccess: () => toast.success('User deleted successfully'),
            });
        }
    }

    const filteredUsers = users.data.filter(
        (user) =>
            user.name.toLowerCase().includes(search.toLowerCase()) ||
            user.email.toLowerCase().includes(search.toLowerCase()),
    );

    // Helper to get initials from name
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    // Generate a consistent light pastel color based on name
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
            <Head title="User Management" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <section className="rounded-2xl border border-border/60 bg-background p-6 shadow-sm">
                    {/* Header Section */}
                    <div className="flex flex-col gap-4 border-b border-border/40 pb-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                                <UsersIcon className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">All Users</h1>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    Manage your team members and their permissions
                                </p>
                            </div>
                        </div>
                        {can('User create') && (
                            <Link href={'/users/create'}>
                                <Button variant={'default'} className="gap-2">
                                    <Plus className="size-4" />
                                    Add New User
                                </Button>
                            </Link>
                        )}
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
                            Showing <span className="font-medium text-foreground">{filteredUsers.length}</span> of{' '}
                            <span className="font-medium text-foreground">{users.total}</span> users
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
                                                <Shield className="size-3.5" />
                                                Roles
                                            </div>
                                        </TableHead>
                                        <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="size-3.5" />
                                                Created At
                                            </div>
                                        </TableHead>
                                        <TableHead className="text-right font-medium text-slate-600 dark:text-slate-300">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((user, index) => (
                                            <TableRow
                                                key={user.id}
                                                className="border-border/40 transition-colors hover:bg-sky-50/30 dark:hover:bg-slate-800/30"
                                            >
                                                <TableCell className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                                                    {user.employee_id || `#${(users.from ?? 0) + index}`}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`flex size-9 items-center justify-center rounded-full ${getAvatarColor(
                                                                user.name,
                                                            )} text-sm font-semibold`}
                                                        >
                                                            {getInitials(user.name)}
                                                        </div>
                                                        <span className="font-medium text-foreground">{user.name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <a
                                                        href={`mailto:${user.email}`}
                                                        className="text-sm text-muted-foreground transition-colors hover:text-sky-600"
                                                    >
                                                        {user.email}
                                                    </a>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        {user.roles.length > 0 ? (
                                                            user.roles.map((role, idx) => (
                                                                <Badge
                                                                    variant={'outline'}
                                                                    key={idx}
                                                                    className="gap-1 border-sky-200 bg-sky-50 font-normal text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300"
                                                                >
                                                                    <Shield className="size-3" />
                                                                    {role}
                                                                </Badge>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs italic text-muted-foreground">
                                                                No role
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-sm text-muted-foreground">
                                                        {user.created_at}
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
                                                        <DropdownMenuContent align="end" className="w-44">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            {can('User edit') && (
                                                                <DropdownMenuItem asChild>
                                                                    <Link
                                                                        href={`/users/${user.id}/edit`}
                                                                        className="flex w-full cursor-pointer items-center gap-2"
                                                                    >
                                                                        <Pencil className="size-4" />
                                                                        Edit User
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                            )}
                                                            {can('User edit') && can('User delete') && (
                                                                <DropdownMenuSeparator />
                                                            )}
                                                            {can('User delete') && (
                                                                <DropdownMenuItem
                                                                    onClick={() => deleteUser(user.id, user.name)}
                                                                    className="flex cursor-pointer items-center gap-2 text-red-600 focus:bg-red-50 focus:text-red-700 dark:focus:bg-red-950/30 dark:focus:text-red-400"
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                    Delete User
                                                                </DropdownMenuItem>
                                                            )}
                                                            {!can('User edit') && !can('User delete') && (
                                                                <DropdownMenuItem disabled>
                                                                    No actions available
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6}>
                                                <div className="flex flex-col items-center justify-center gap-3 py-12">
                                                    <div className="rounded-full bg-slate-50 p-4 dark:bg-slate-900/40">
                                                        <UsersIcon className="size-7 text-muted-foreground" />
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="font-medium text-foreground">No users found</p>
                                                        <p className="mt-1 text-sm text-muted-foreground">
                                                            {search
                                                                ? 'Try adjusting your search query'
                                                                : 'Get started by adding a new user'}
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
                    {users.data.length > 0 && (
                        <div className="mt-6">
                            <TablePagination
                                total={users.total}
                                from={users.from}
                                to={users.to}
                                links={users.links}
                            />
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Users.layout = {
    breadcrumbs,
};


