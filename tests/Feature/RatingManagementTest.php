<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\Rating;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RatingManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_create_list_update_and_delete_a_rating(): void
    {
        $user = User::factory()->create();
        $media = $this->createMedia();
        $this->actingAs($user, 'api');

        $this->postJson('/api/ratings', [
            'media_id' => $media->id,
            'rating' => 4,
            'user_id' => User::factory()->create()->id,
        ])->assertCreated()
            ->assertJsonPath('data.rating', 4)
            ->assertJsonPath('data.media.id', $media->id);

        $rating = Rating::query()->firstOrFail();
        $this->assertSame($user->id, $rating->user_id);

        $this->postJson('/api/ratings', [
            'media_id' => $media->id,
            'rating' => 5,
        ])->assertConflict();

        $this->getJson('/api/ratings')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.rating', 4);

        $this->putJson("/api/ratings/{$rating->id}", ['rating' => 2])
            ->assertOk()
            ->assertJsonPath('data.rating', 2);

        $this->deleteJson("/api/ratings/{$rating->id}")->assertOk();
        $this->assertDatabaseMissing('ratings', ['id' => $rating->id]);
    }

    public function test_rating_validation_only_accepts_integer_values_between_one_and_five(): void
    {
        $user = User::factory()->create();
        $media = $this->createMedia();
        $this->actingAs($user, 'api');

        foreach ([0, 6, 2.5, 'good'] as $value) {
            $this->postJson('/api/ratings', [
                'media_id' => $media->id,
                'rating' => $value,
            ])->assertUnprocessable();
        }

        $this->assertDatabaseCount('ratings', 0);
    }

    public function test_users_can_only_list_update_and_delete_their_own_ratings(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $media = $this->createMedia();
        $rating = Rating::create([
            'user_id' => $owner->id,
            'media_id' => $media->id,
            'rating' => 3,
        ]);

        $this->actingAs($otherUser, 'api');

        $this->getJson('/api/ratings')->assertOk()->assertJsonCount(0, 'data');
        $this->putJson("/api/ratings/{$rating->id}", ['rating' => 5])->assertNotFound();
        $this->deleteJson("/api/ratings/{$rating->id}")->assertNotFound();
        $this->assertDatabaseHas('ratings', [
            'id' => $rating->id,
            'user_id' => $owner->id,
            'rating' => 3,
        ]);
    }

    public function test_rating_routes_require_authentication(): void
    {
        $media = $this->createMedia();

        $this->getJson('/api/ratings')->assertUnauthorized();
        $this->postJson('/api/ratings', ['media_id' => $media->id, 'rating' => 4])->assertUnauthorized();
    }

    private function createMedia(): Media
    {
        return Media::create([
            'title' => fake()->unique()->sentence(3),
            'type' => 'Film',
            'genre' => 'Drama',
            'duration_minutes' => 100,
        ]);
    }
}
