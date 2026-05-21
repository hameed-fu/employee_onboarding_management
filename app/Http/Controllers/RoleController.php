<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index()
    {
        $roles = Role::with('permissions')->paginate(10);

        $roles->getCollection()->transform(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->getPermissionNames()->toArray(),
                'created_at' => $role->created_at->format('Y-m-d'),
            ];
        });

        return Inertia::render('roles/index', [
            'roles' => $roles,
        ]);
    }

    public function create()
    {
        $allPermissions = Permission::whereNotNull('parent_id')->pluck('name')->toArray();

        return Inertia::render('roles/create', [
            'permissions' => $allPermissions,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|unique:roles,name',
            'permissions' => 'required|array',
        ]);

        $role = Role::create([
            'name' => $request->name,
        ]);

        $role->syncPermissions($request->permissions);

        return redirect('/roles')->with('message', 'Role created successfully');
    }

    public function show(Role $role)
    {
        return Inertia::render('roles/show', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->getPermissionNames()->toArray(),
                'created_at' => $role->created_at->format('Y-m-d'),
            ],
        ]);
    }

    public function edit(Role $role)
    {
        $allPermissions = Permission::whereNotNull('parent_id')->pluck('name')->toArray();
        $rolePermissions = $role->getPermissionNames()->toArray();

        return Inertia::render('roles/edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $rolePermissions,
            ],
            'permissions' => $allPermissions,
        ]);
    }

    public function update(Request $request, Role $role)
    {
        $request->validate([
            'name' => 'required|string|unique:roles,name,' . $role->id,
            'permissions' => 'required|array',
        ]);

        $role->update([
            'name' => $request->name,
        ]);

        $role->syncPermissions($request->permissions);

        return redirect('/roles')->with('message', 'Role updated successfully');
    }

    public function destroy(Role $role)
    {
        $role->delete();

        return redirect('/roles')->with('message', 'Role deleted successfully');
    }
}