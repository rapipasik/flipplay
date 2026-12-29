<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#111114">
    <meta name="referrer" content="no-referrer">
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <title>FlipPlay — Media yang dibagikan</title>
    @vite(['resources/css/app.css', 'resources/js/shared.js'])
</head>

<body class="shared-page" data-share-token="{{ $token }}">
    <main class="shared-shell" id="shared-media" aria-live="polite">
        <a class="brand shared-brand" href="{{ route('dashboard') }}">
            <span class="brand-mark">f<span>.</span></span>
            <span>flipplay</span>
        </a>
        <p class="shared-status" id="shared-status">Memuat cerita...</p>
        <div class="shared-content hidden" id="shared-content">
            <div class="eyebrow section-eyebrow" id="shared-type"></div>
            <div class="shared-layout">
                <div class="detail-art" id="shared-cover"></div>
                <div>
                    <h1 id="shared-title"></h1>
                    <p class="shared-genre" id="shared-genre"></p>
                    <p class="shared-detail" id="shared-detail"></p>
                    <a class="button button-primary" href="{{ route('dashboard') }}">Jelajahi FlipPlay <span>↗</span></a>
                </div>
            </div>
        </div>
    </main>
</body>

</html>
