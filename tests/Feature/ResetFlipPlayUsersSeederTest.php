<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\ResetFlipPlayUsersSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ResetFlipPlayUsersSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_replaces_existing_users_with_the_admin_and_user_accounts(): void
    {
        User::factory()->create(['email' => 'old@example.com']);

        $this->seed(ResetFlipPlayUsersSeeder::class);

        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseHas('users', [
            'email' => 'admin@gmail.com',
            'role' => 'creator',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'user@gmail.com',
            'role' => 'user',
        ]);
        $this->assertTrue(Hash::check(
            'password123',
            User::query()->where('email', 'admin@gmail.com')->value('password'),
        ));
        $this->assertTrue(Hash::check(
            'password123',
            User::query()->where('email', 'user@gmail.com')->value('password'),
        ));
    }
}
