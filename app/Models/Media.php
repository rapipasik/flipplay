<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = [
        'title',
        'type',
        'genre',
        'episodes',
        'duration_minutes',
        'thumbnail',
        'thumbnail_remote_url',
        'thumbnail_source_url',
        'thumbnail_credit',
        'thumbnail_license',
        'thumbnail_license_url',
        'thumbnail_fit',
    ];

    protected $casts = [
        'episodes' => 'integer',
        'duration_minutes' => 'integer',
    ];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    public function ratings(): HasMany
    {
        return $this->hasMany(Rating::class);
    }

    public function shareLinks(): HasMany
    {
        return $this->hasMany(ShareLink::class);
    }
}
