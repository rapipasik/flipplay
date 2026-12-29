<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_each_frontend_route_renders_its_page_view(): void
    {
        $this->get('/dashboard')
            ->assertOk()
            ->assertSee('data-page="dashboard"', false)
            ->assertSee('Satu tempat.');

        $this->get('/collection')
            ->assertOk()
            ->assertSee('data-page="collection"', false)
            ->assertSee('Koleksi yang kamu suka.');

        $this->get('/ratings')
            ->assertOk()
            ->assertSee('data-page="ratings"', false)
            ->assertSee('Rating dari sudut pandangmu.');
    }
}
