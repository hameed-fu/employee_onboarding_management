import { Link, usePage } from '@inertiajs/react';
import { BookOpen, FileCheck, LayoutGrid, Settings, Shield, Upload, Users } from 'lucide-react';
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
        title: 'Employee Verification',
        href: '/hr/employee-verification',
        icon: FileCheck,
        permission: 'Onboarding view',
    },
    {
        title: 'Policies',
        href: '/hr/policies',
        icon: BookOpen,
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

    const mainNavItems = navItems.filter((item) => {
        // Hide User Management from HR-only roles
        if (item.title === 'User Management' && isHrAdmin && !permissions.includes('Admin')) {
            return false;
        }
        if (!item.permission) return true;
        return permissions.includes(item.permission);
    });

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