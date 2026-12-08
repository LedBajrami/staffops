<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * One account per role for local development. Password for all: "password".
     * The Super Admin is created first, so it gets id 1.
     */
    public function run(): void
    {
        $this->call(RolePermissionSeeder::class);

        $accounts = [
            ['Super Admin', 'superadmin@staffops.test', 'super_admin'],
            ['HR Admin', 'hr@staffops.test', 'hr_admin'],
            ['Employee', 'employee@staffops.test', 'employee'],
        ];

        foreach ($accounts as [$name, $email, $roleKey]) {
            User::factory()->create([
                'name' => $name,
                'email' => $email,
                'role_id' => Role::where('key', $roleKey)->value('id'),
            ]);
        }
    }
}
