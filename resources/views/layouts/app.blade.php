<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#111114">
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <title>FlipPlay —
        {{ $page === 'dashboard' ? 'Dashboard' : ($page === 'collection' ? 'Koleksi saya' : ($page === 'ratings' ? 'Rating saya' : 'Tautan saya')) }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body id="top" data-page="{{ $page }}">
    @include('partials.navigation')

    <main>
        @yield('content')
    </main>

    @include('partials.footer')
    @include('partials.modal-shell')
</body>

</html>
