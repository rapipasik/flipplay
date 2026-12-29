<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\ShareLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ShareLinkController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $links = $request->user()
            ->shareLinks()
            ->with('media')
            ->latest()
            ->get()
            ->map(fn (ShareLink $link) => $this->linkData($link));

        return response()->json(['data' => $links]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'media_id' => ['required', 'integer', 'exists:media,id'],
        ]);

        $link = $request->user()->shareLinks()->create([
            'media_id' => $validated['media_id'],
            'token' => Str::random(48),
            'expires_at' => now()->addHours(24),
        ]);
        $link->load('media');

        return response()->json(['data' => $this->linkData($link)], 201);
    }

    public function show(string $token): JsonResponse
    {
        $link = ShareLink::query()
            ->where('token', $token)
            ->whereNull('revoked_at')
            ->where('expires_at', '>', now())
            ->with('media')
            ->firstOrFail();

        $media = $link->media;
        $thumbnailUrl = $media->thumbnail_remote_url
            ?: ($media->thumbnail ? asset('storage/'.$media->thumbnail) : null);

        return response()->json([
            'data' => [
                'title' => $media->title,
                'type' => $media->type,
                'genre' => $media->genre,
                'thumbnail_url' => $thumbnailUrl,
                'details' => $media->type === 'Anime'
                    ? ['episodes' => $media->episodes]
                    : ['duration_minutes' => $media->duration_minutes],
            ],
        ])->header('Cache-Control', 'no-store');
    }

    public function destroy(Request $request, string $token): JsonResponse
    {
        $link = $request->user()
            ->shareLinks()
            ->where('token', $token)
            ->firstOrFail();

        if ($link->revoked_at === null) {
            $link->forceFill(['revoked_at' => now()])->save();
        }

        return response()->json(['message' => 'Tautan berhasil dicabut.']);
    }

    private function linkData(ShareLink $link): array
    {
        $media = $link->media;
        $thumbnailUrl = $media->thumbnail_remote_url
            ?: ($media->thumbnail ? asset('storage/'.$media->thumbnail) : null);

        return [
            'token' => $link->token,
            'url' => url('/share/'.$link->token),
            'created_at' => $link->created_at->toISOString(),
            'expires_at' => $link->expires_at->toISOString(),
            'revoked_at' => $link->revoked_at?->toISOString(),
            'media' => [
                'title' => $media->title,
                'type' => $media->type,
                'genre' => $media->genre,
                'thumbnail_url' => $thumbnailUrl,
            ],
        ];
    }
}
