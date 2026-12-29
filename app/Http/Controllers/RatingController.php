<?php

namespace App\Http\Controllers;

use App\Http\Resources\RatingResource;
use App\Models\Rating;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RatingController extends Controller
{
    public function index(): JsonResponse
    {
        $ratings = Rating::query()
            ->with('media')
            ->where('user_id', auth('api')->id())
            ->latest()
            ->get();

        return response()->json([
            'data' => RatingResource::collection($ratings),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'media_id' => ['required', 'integer', 'exists:media,id'],
            'rating' => ['required', 'integer', 'between:1,5'],
        ], [
            'media_id.required' => 'Pilih media yang akan diberi rating.',
            'media_id.exists' => 'Media tidak ditemukan.',
            'rating.required' => 'Nilai rating wajib diisi.',
            'rating.integer' => 'Nilai rating harus berupa bilangan bulat.',
            'rating.between' => 'Nilai rating harus antara 1 dan 5.',
        ]);

        $userId = auth('api')->id();
        if (Rating::query()->where('user_id', $userId)->where('media_id', $validated['media_id'])->exists()) {
            return response()->json([
                'message' => 'Kamu sudah memberi rating untuk media ini. Ubah rating yang sudah ada.',
            ], 409);
        }

        try {
            $rating = Rating::create([
                'user_id' => $userId,
                'media_id' => $validated['media_id'],
                'rating' => $validated['rating'],
            ]);
        } catch (UniqueConstraintViolationException) {
            return response()->json([
                'message' => 'Kamu sudah memberi rating untuk media ini. Ubah rating yang sudah ada.',
            ], 409);
        }

        $rating->load('media');

        return (new RatingResource($rating))
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, Rating $rating): RatingResource
    {
        $this->ensureRatingOwner($rating);

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
        ], [
            'rating.required' => 'Nilai rating wajib diisi.',
            'rating.integer' => 'Nilai rating harus berupa bilangan bulat.',
            'rating.between' => 'Nilai rating harus antara 1 dan 5.',
        ]);

        $rating->update(['rating' => $validated['rating']]);
        $rating->load('media');

        return new RatingResource($rating);
    }

    public function destroy(Rating $rating): JsonResponse
    {
        $this->ensureRatingOwner($rating);
        $rating->delete();

        return response()->json([
            'message' => 'Rating berhasil dihapus.',
        ]);
    }

    private function ensureRatingOwner(Rating $rating): void
    {
        abort_unless($rating->user_id === auth('api')->id(), 404, 'Rating tidak ditemukan.');
    }
}
