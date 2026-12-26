<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $role = Role::where('role_name', 'ADMIN')->firstOrFail();

        // Local development account only. Access is checked per user, so grant every permission here.
        $admin = User::firstOrCreate(
            ['email' => 'admin@restopos.com'],
            ['name' => 'Admin User', 'password' => Hash::make('admin123'), 'role_id' => $role->id]
        );
        $admin->permissions()->syncWithoutDetaching(Permission::pluck('id'));
    }
}