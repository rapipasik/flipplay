<?php

namespace Tests\Feature;

use App\Models\Media;
use Database\Seeders\CatalogMediaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogMediaSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_ten_titles_per_type_with_licensed_images_idempotently(): void
    {
        $this->seed(CatalogMediaSeeder::class);
        $this->seed(CatalogMediaSeeder::class);

        $this->assertDatabaseCount('media', 20);
        $this->assertSame(10, Media::query()->where('type', 'Anime')->count());
        $this->assertSame(10, Media::query()->where('type', 'Film')->count());

        foreach (Media::query()->get() as $media) {
            $this->assertStringStartsWith('https://', $media->thumbnail_remote_url);
            $this->assertStringStartsWith('https://commons.wikimedia.org/wiki/File:', $media->thumbnail_source_url);
            $this->assertNotEmpty($media->thumbnail_credit);
            $this->assertNotEmpty($media->thumbnail_license);
            $this->assertContains($media->thumbnail_fit, ['cover', 'contain']);
        }

        $this->getJson('/api/media?type=Anime')
            ->assertOk()
            ->assertJsonPath('data.0.thumbnail_url', Media::query()->where('title', 'Attack on Titan')->value('thumbnail_remote_url'));
    }
}
