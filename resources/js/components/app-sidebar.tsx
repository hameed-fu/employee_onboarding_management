import { Link, usePage } from '@inertiajs/react';
import { BookOpen, ExternalLink, FileCheck, LayoutGrid, Mail, Settings, Shield, Upload, Users } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const employeeNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'My Onboarding',
        href: '/employee/onboarding',
        icon: Upload,
    },
    {
        title: 'Email',
        href: 'http://webmail.solve-global.com/',
        icon: Mail,
        external: true,
    },
    {
        title: 'Settings',
        href: '/settings',
        icon: Settings,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
        permission: 'Dashboard view',
    },
    {
        title: 'User Management',
        href: '/users',
        icon: Users,
        permission: 'User view',
    },
    {
        title: 'Role Management',
        href: '/roles',
        icon: Shield,
        permission: 'Role view',
    },
    {
        title: 'Onboarding',
        icon: FileCheck,
        permission: 'Onboarding view',
        children: [
            {
                title: 'Employees',
                href: '/hr/employees',
                permission: 'Employee view',
            },
            {
                title: 'Employee Verification',
                href: '/hr/employee-verification',
                permission: 'Employee Verification view',
            },
        ],
    },
    {
        title: 'Policies',
        href: '/hr/policies',
        icon: BookOpen,
    },
    {
        title: 'Email',
        href: 'http://webmail.solve-global.com/',
        icon: Mail,
        external: true,
    },
    {
        title: 'Settings',
        href: '/settings',
        icon: Settings,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props as {
        auth: {
            permissions: string[];
            roles: string[];
            is_hr_admin: boolean;
            is_employee: boolean;
            user?: { name?: string; email?: string } | null;
        }
    };

    const permissions = auth?.permissions ?? [];
    const roles = auth?.roles ?? [];
    const isHrAdmin = auth?.is_hr_admin ?? false;
    const isEmployee = auth?.is_employee ?? false;

    const navItems = isEmployee ? employeeNavItems : adminNavItems;

    const hasPermission = (permission?: string) => {
        if (!permission) return true;
        return permissions.includes(permission);
    };

    const mainNavItems = navItems
        .filter((item) => {
            if (item.title === 'User Management' && isHrAdmin && !permissions.includes('Admin')) {
                return false;
            }
            return hasPermission(item.permission);
        })
        .map((item) => ({
            ...item,
            children: item.children?.filter((child) => hasPermission(child.permission)),
        }));

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}