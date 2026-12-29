<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\RatingController;
use App\Http\Controllers\ShareLinkController;
use App\Http\Controllers\UserCollectionController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

Route::apiResource('media', MediaController::class)
    ->parameters(['media' => 'media'])
    ->only(['index', 'show']);

Route::get('/share-links/{token}', [ShareLinkController::class, 'show']);

Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });

    Route::get('/users/{user}/collection', [UserCollectionController::class, 'index']);
    Route::post('/users/{user}/collection', [UserCollectionController::class, 'store']);
    Route::delete('/users/{user}/collection/{media}', [UserCollectionController::class, 'destroy']);

    Route::get('/ratings', [RatingController::class, 'index']);
    Route::post('/ratings', [RatingController::class, 'store']);
    Route::put('/ratings/{rating}', [RatingController::class, 'update']);
    Route::delete('/ratings/{rating}', [RatingController::class, 'destroy']);

    Route::get('/share-links', [ShareLinkController::class, 'index']);
    Route::post('/share-links', [ShareLinkController::class, 'store']);
    Route::delete('/share-links/{token}', [ShareLinkController::class, 'destroy']);

    Route::middleware('role:creator')->group(function () {
        Route::apiResource('media', MediaController::class)
            ->parameters(['media' => 'media'])
            ->except(['index', 'show']);
    });
});
