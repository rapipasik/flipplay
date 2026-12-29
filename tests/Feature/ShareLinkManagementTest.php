<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\ShareLink;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShareLinkManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_create_and_list_links_with_backend_expiry(): void
    {
        $user = User::factory()->create();
        $media = $this->createMedia();
        $this->actingAs($user, 'api');

        $response = $this->postJson('/api/share-links', ['media_id' => $media->id])
            ->assertCreated()
            ->assertJsonPath('data.media.title', $media->title)
            ->assertJsonPath('data.media.type', 'Film');

        $token = $response->json('data.token');
        $this->assertIsString($token);
        $this->assertGreaterThanOrEqual(20, strlen($token));

        $link = ShareLink::query()->where('token', $token)->firstOrFail();
        $this->assertSame($user->id, $link->user_id);
        $this->assertSame($media->id, $link->media_id);
        $this->assertEqualsWithDelta(86400, now()->diffInSeconds($link->expires_at), 2);

        $this->getJson('/api/share-links')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.token', $token)
            ->assertJsonPath('data.0.media.title', $media->title)
            ->assertJsonPath('data.0.expires_at', $link->expires_at->toISOString());

        $link->update(['expires_at' => now()->subSecond()]);
        $this->getJson('/api/share-links')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.token', $token);
    }

    public function test_public_link_only_returns_media_data_and_rejects_expired_or_revoked_tokens(): void
    {
        $user = User::factory()->create(['name' => 'Private Owner', 'email' => 'owner@example.test']);
        $media = $this->createMedia();
        $link = $this->createLink($user, $media);

        $this->getJson("/api/share-links/{$link->token}")
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    'title' => $media->title,
                    'type' => 'Film',
                    'genre' => 'Drama',
                    'thumbnail_url' => null,
                    'details' => ['duration_minutes' => 100],
                ],
            ])
            ->assertDontSee('Private Owner')
            ->assertDontSee('owner@example.test');

        $link->update(['expires_at' => now()->subSecond()]);
        $this->getJson("/api/share-links/{$link->token}")
            ->assertNotFound()
            ->assertJsonMissingPath('data');

        $link->update(['expires_at' => now()->addHour(), 'revoked_at' => now()]);
        $this->getJson("/api/share-links/{$link->token}")
            ->assertNotFound()
            ->assertJsonMissingPath('data');

        $this->getJson('/api/share-links/not-a-real-token')
            ->assertNotFound()
            ->assertJsonMissingPath('data');
    }

    public function test_users_can_only_list_or_revoke_their_own_links(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $link = $this->createLink($owner, $this->createMedia());

        $this->actingAs($otherUser, 'api');
        $this->getJson('/api/share-links')->assertOk()->assertJsonCount(0, 'data');
        $this->deleteJson("/api/share-links/{$link->token}")->assertNotFound();

        $this->assertNull($link->fresh()->revoked_at);

        $this->actingAs($owner, 'api');
        $this->deleteJson("/api/share-links/{$link->token}")->assertOk();
        $this->assertNotNull($link->fresh()->revoked_at);
        $this->getJson("/api/share-links/{$link->token}")->assertNotFound();
        $this->getJson('/api/share-links')->assertJsonCount(1, 'data');
    }

    public function test_private_link_endpoints_require_authentication_and_validate_media(): void
    {
        $this->getJson('/api/share-links')->assertUnauthorized();
        $this->postJson('/api/share-links', ['media_id' => 1])->assertUnauthorized();
        $this->deleteJson('/api/share-links/sometoken')->assertUnauthorized();

        $this->actingAs(User::factory()->create(), 'api');
        $this->postJson('/api/share-links', ['media_id' => 999])->assertUnprocessable();
        $this->assertDatabaseCount('share_links', 0);
    }

    public function test_one_media_can_have_multiple_share_links(): void
    {
        $user = User::factory()->create();
        $media = $this->createMedia();
        $this->actingAs($user, 'api');

        $firstToken = $this->postJson('/api/share-links', ['media_id' => $media->id])
            ->assertCreated()
            ->json('data.token');
        $secondToken = $this->postJson('/api/share-links', ['media_id' => $media->id])
            ->assertCreated()
            ->json('data.token');

        $this->assertNotSame($firstToken, $secondToken);
        $this->assertDatabaseCount('share_links', 2);
        $this->assertDatabaseHas('share_links', ['media_id' => $media->id]);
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

    private function createLink(User $user, Media $media): ShareLink
    {
        return $user->shareLinks()->create([
            'media_id' => $media->id,
            'token' => str()->random(48),
            'expires_at' => now()->addDay(),
        ]);
    }
}
