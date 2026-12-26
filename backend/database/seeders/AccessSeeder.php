<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class AccessSeeder extends Seeder
{
    // Every permission the API routes and the React client check
    private const PERMISSIONS = [
        'Dashboard' => ['view-dashboard'],
        'POS' => ['access-pos', 'create-order', 'edit-order', 'delete-order'],
        'Floor Plan' => ['view-floor-plan', 'manage-tables'],
        'Kitchen' => ['view-kitchen', 'manage-kitchen-orders'],
        'Menu' => ['view-menu', 'add-menu', 'edit-menu', 'delete-menu'],
        'Inventory' => ['view-inventory', 'add-inventory', 'edit-inventory', 'delete-inventory'],
        'Reports' => ['view-reports'],
        'Staff' => ['view-staff', 'add-staff', 'edit-staff', 'delete-staff'],
        'Security' => ['manage-permissions'],
    ];

    public function run(): void
    {
        foreach (self::PERMISSIONS as $module => $slugs) {
            foreach ($slugs as $slug) {
                Permission::firstOrCreate(
                    ['slug' => $slug],
                    ['permission_name' => ucwords(str_replace('-', ' ', $slug)), 'module' => $module]
                );
            }
        }

        $admin = Role::firstOrCreate(['role_name' => 'ADMIN']);
        $admin->permissions()->syncWithoutDetaching(Permission::pluck('id'));
    }
}
