<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\Staff;
use App\Models\StaffRole;
use Illuminate\Database\Seeder;

class StaffSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Sample data for the staff screen
        $staff = [
            ['Sarah Jenkins', 'Head Chef', 'sarah.j@restopos.com', '0300 0000001', 95000],
            ['Marcus Chen', 'Floor Manager', 'marcus.c@restopos.com', '0300 0000002', 85000],
        ];

        foreach ($staff as [$name, $role, $email, $phone, $salary]) {
            Staff::firstOrCreate(['email' => $email], [
                'full_name' => $name,
                'role_id' => StaffRole::firstOrCreate(['role_name' => $role])->id,
                'phone_number' => $phone,
                'status' => 'active',
                'joining_date' => now()->toDateString(),
                'salary' => $salary,
            ]);
        }
    }
}
