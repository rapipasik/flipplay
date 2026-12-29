<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->string('thumbnail_source_url')->nullable();
            $table->string('thumbnail_credit')->nullable();
            $table->string('thumbnail_license')->nullable();
            $table->string('thumbnail_license_url')->nullable();
            $table->string('thumbnail_fit')->default('cover');
        });
    }

    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropColumn([
                'thumbnail_source_url',
                'thumbnail_credit',
                'thumbnail_license',
                'thumbnail_license_url',
                'thumbnail_fit',
            ]);
        });
    }
};
