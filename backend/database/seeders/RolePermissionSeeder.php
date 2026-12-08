<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    /**
     * Every permission the application checks. A permission only has an effect
     * if a route or policy uses its key, so the list lives in code. Which role
     * holds which permission is stored in the database and Super Admin can change it.
     */
    public const PERMISSIONS = [
        'roles.manage',
        'companies.manage',
        'departments.manage',
        'positions.manage',
        'reporting.manage',
        'users.manage',
        'leave-types.manage',
        'leave.view-all',
        'work-arrangements.view-all',
        'imports.view',
        'attendance.view',
    ];

    /**
     * Starting permissions for the system roles. Super Admin always gets all of them.
     */
    private const HR_ADMIN = [
        'companies.manage',
        'departments.manage',
        'positions.manage',
        'reporting.manage',
        'users.manage',
        'leave-types.manage',
        'leave.view-all',
        'work-arrangements.view-all',
        'imports.view',
        'attendance.view',
    ];

    /**
     * Safe to run again: adds missing permissions, keeps Super Admin complete,
     * and only sets the starting permissions for roles that are created now.
     */
    public function run(): void
    {
        foreach (self::PERMISSIONS as $key) {
            Permission::firstOrCreate(['key' => $key]);
        }

        $superAdmin = Role::firstOrCreate(['key' => 'super_admin'], ['name' => 'Super Admin', 'is_system' => true]);
        $hrAdmin = Role::firstOrCreate(['key' => 'hr_admin'], ['name' => 'HR Admin', 'is_system' => true]);

        $superAdmin->permissions()->sync(Permission::pluck('id'));

        if ($hrAdmin->wasRecentlyCreated) {
            $hrAdmin->permissions()->sync(Permission::whereIn('key', self::HR_ADMIN)->pluck('id'));
        }

        // Employees need no permissions: what they can do with their own
        // requests is decided per record by policies.
        Role::firstOrCreate(['key' => 'employee'], ['name' => 'Employee', 'is_system' => true]);
    }
}
