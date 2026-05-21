import TablePagination from '@/components/table-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usePermission } from '@/hooks/user-permissions';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Shield } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Role Management',
        href: '/roles',
    },
];

interface Role {
    id: number;
    name: string;
    permissions: string[];
    created_at: string;
}

interface PaginatedRoles {
    current_page: number;
    data: Role[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: { url: string | null; label: string; active: boolean }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export default function Roles({ roles }: { roles: PaginatedRoles }) {
    const { flash } = usePage<{ flash: { message?: string } }>().props;
    const { can } = usePermission();

    useEffect(() => {
        if (flash.message) {
            toast.success(flash.message);
        }
    }, [flash.message]);

    function deleteRole(id: number) {
        if (confirm('Are you sure want to delete this role?')) {
            router.delete(`/roles/${id}`);
        }
    }

    return (
        <>
            <Head title="Role Management" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <section className="rounded-3xl border border-sidebar-border/70 bg-background p-6 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 p-3 text-white shadow-lg shadow-current/10">
                                <Shield className="size-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Role Management</p>
                                <h1 className="mt-2 text-3xl font-semibold text-foreground">All Roles</h1>
                            </div>
                        </div>
                        {can('Role create') && (
                            <Link href={'/roles/create'}>
                                <Button variant={'default'}>Add New Role</Button>
                            </Link>
                        )}
                    </div>

                    <div className="mt-8 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Permissions</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {roles.data.map((role, index) => (
                                    <TableRow className="odd:bg-slate-100 dark:odd:bg-slate-800" key={role.id}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell className="font-medium">{role.name}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap items-center gap-1">
                                                {role.permissions.slice(0, 4).map((perm, idx) => (
                                                    <Badge variant={'secondary'} key={idx} className="text-xs">
                                                        {perm}
                                                    </Badge>
                                                ))}
                                                {role.permissions.length > 4 && (
                                                    <Badge variant={'outline'} className="text-xs">
                                                        +{role.permissions.length - 4} more
                                                    </Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{role.created_at}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {can('Role edit') && (
                                                    <Link href={`/roles/${role.id}/edit`}>
                                                        <Button variant={'outline'} size={'sm'}>
                                                            Edit
                                                        </Button>
                                                    </Link>
                                                )}
                                                {can('Role delete') && role.name !== 'Admin' && (
                                                    <Button variant={'destructive'} size={'sm'} onClick={() => deleteRole(role.id)}>
                                                        Delete
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {roles.data.length > 0 ? (
                        <div className="mt-6">
                            <TablePagination total={roles.total} from={roles.from} to={roles.to} links={roles.links} />
                        </div>
                    ) : (
                        <div className="flex h-32 items-center justify-center text-muted-foreground">
                            No Results Found!
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Roles.layout = {
    breadcrumbs,
};

