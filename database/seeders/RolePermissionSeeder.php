<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run()
    {
        $modules = ['User', 'Role', 'Onboarding', 'Document', 'Dashboard', 'Employee', 'Employee Verification'];
        $actions = ['view', 'edit', 'delete', 'create'];

        foreach ($modules as $module) {
            $parent = Permission::firstOrCreate([
                'name' => $module,
                'guard_name' => 'web',
            ]);

            foreach ($actions as $action) {
                Permission::firstOrCreate([
                    'name' => "{$module} {$action}",
                    'guard_name' => 'web',
                    'parent_id' => $parent->id,
                ]);
            }
        }

        $adminRole = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $adminRole->syncPermissions(Permission::all());

        $hrAdminRole = Role::firstOrCreate(['name' => 'HR Admin', 'guard_name' => 'web']);
        $hrAdminRole->syncPermissions([
            'Onboarding view',
            'Onboarding edit',
            'Document view',
            'Document edit',
            'User view',
            'Dashboard view',
            'Employee view',
            'Employee create',
            'Employee edit',
            'Employee Verification view',
            'Employee Verification edit',
        ]);

        $employeeRole = Role::firstOrCreate(['name' => 'Employee', 'guard_name' => 'web']);
        $employeeRole->syncPermissions([
            'Onboarding view',
            'Onboarding create',
            'Document view',
            'Document create',
            'Dashboard view',
        ]);

        $newEmployeeRole = Role::firstOrCreate(['name' => 'New Employee', 'guard_name' => 'web']);
        $newEmployeeRole->syncPermissions([
            'Onboarding view',
            'Onboarding create',
            'Document view',
            'Document create',
            'Dashboard view',
        ]);

        $admin = User::firstOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name'     => 'Administrator',
                'password' => Hash::make('12345678'),
            ]
        );
        $admin->assignRole($adminRole);

        $hrAdmin = User::firstOrCreate(
            ['email' => 'hr@solve.com'],
            [
                'name'     => 'HR Admin',
                'password' => Hash::make('12345678'),
            ]
        );
        $hrAdmin->assignRole($hrAdminRole);

        $employee = User::firstOrCreate(
            ['email' => 'employee@solve.com'],
            [
                'name'     => 'John Employee',
                'password' => Hash::make('12345678'),
            ]
        );
        $employee->assignRole($employeeRole);

        $newEmployee = User::firstOrCreate(
            ['email' => 'new@solve.com'],
            [
                'name'     => 'Jane New',
                'password' => Hash::make('12345678'),
            ]
        );
        $newEmployee->assignRole($newEmployeeRole);
    }
}