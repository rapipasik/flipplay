<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ResetFlipPlayUsersSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            User::query()->delete();

            $admin = User::create([
                'name' => 'Admin FlipPlay',
                'email' => 'admin@gmail.com',
                'password' => 'password123',
            ]);
            $admin->role = 'creator';
            $admin->save();

            $user = User::create([
                'name' => 'Pengguna FlipPlay',
                'email' => 'user@gmail.com',
                'password' => 'password123',
            ]);
            $user->role = 'user';
            $user->save();
        });
    }
}
