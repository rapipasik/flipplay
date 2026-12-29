<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome', ['page' => 'dashboard'])->name('home');
Route::view('/dashboard', 'welcome', ['page' => 'dashboard'])->name('dashboard');
Route::view('/collection', 'welcome', ['page' => 'collection'])->name('collection');
Route::view('/ratings', 'welcome', ['page' => 'ratings'])->name('ratings');
Route::view('/share-links', 'welcome', ['page' => 'share-links'])->name('share-links');
Route::get('/share/{token}', function (string $token) {
    return response()
        ->view('pages.shared-media', ['token' => $token])
        ->header('Cache-Control', 'no-store');
})->name('shared-media');
