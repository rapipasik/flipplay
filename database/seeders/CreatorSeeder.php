<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'creator@gmail.com'],
            [
                'name' => 'Creator FlipPlay',
                'password' => '11223344',
                'role' => 'creator',
            ]
        );
    }
}
