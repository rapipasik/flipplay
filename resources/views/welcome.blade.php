<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#111114">
    <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
    <title>FlipPlay — Temukan cerita favoritmu</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <header class="topbar">
        <a class="brand" href="#" aria-label="FlipPlay beranda">
            <span class="brand-mark">f<span>.</span></span>
            <span>flipplay</span>
        </a>
        <nav class="main-nav" aria-label="Navigasi utama">
            <a class="nav-link active" href="#discover" data-view="discover">Jelajahi</a>
            <a class="nav-link" href="#collection" data-view="collection">Koleksi saya</a>
        </nav>
        <div class="topbar-actions">
            <button class="icon-button mobile-search-toggle" id="mobile-search-toggle" aria-label="Cari judul">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path></svg>
            </button>
            <button class="button button-quiet" id="auth-button">Masuk</button>
            <button class="avatar-button hidden" id="profile-button" aria-label="Akun pengguna"></button>
        </div>
    </header>

    <main>
        <section class="hero" aria-labelledby="hero-title">
            <div class="hero-copy">
                <div class="eyebrow"><span class="eyebrow-dot"></span> TEMPAT CERITA BERMULA</div>
                <h1 id="hero-title">Satu tempat.<br><span>Banyak dunia.</span></h1>
                <p>Temukan anime dan film yang akan jadi cerita favoritmu berikutnya.</p>
                <a class="button button-primary hero-cta" href="#discover">Jelajahi koleksi <span aria-hidden="true">↗</span></a>
                <div class="hero-proof"><span class="proof-avatars"><i>✦</i><i>◈</i><i>✳</i></span><span>Temukan tontonan, simpan ceritamu.</span></div>
            </div>
            <div class="hero-art" aria-label="Ilustrasi pilihan FlipPlay">
                <div class="hero-art-glow"></div>
                <div class="hero-orbit orbit-one"></div>
                <div class="hero-orbit orbit-two"></div>
                <div class="hero-sticker sticker-top">YOUR NEXT<br>FAVORITE</div>
                <div class="hero-poster">
                    <div class="poster-sun"></div><div class="poster-mountain"></div><div class="poster-mountain mountain-back"></div>
                    <div class="poster-person"></div>
                    <div class="poster-caption"><span>FLIPPLAY PICKS</span><strong>Find your<br>next story.</strong></div>
                    <span class="poster-index">01 — 04</span>
                </div>
                <div class="hero-sticker sticker-bottom"><span>✦</span> WATCH<br> SOMETHING<br> WONDERFUL</div>
                <div class="hero-art-caption">CURATED FOR YOUR NEXT<br>COUCH MOMENT <span>✳</span></div>
            </div>
            <a href="#discover" class="hero-scroll" aria-label="Gulir ke katalog"><span></span> SCROLL TO EXPLORE</a>
        </section>

        <section class="catalog section-wrap" id="discover">
            <div class="section-heading">
                <div>
                    <div class="eyebrow section-eyebrow">PILIHAN CERITA</div>
                    <h2 id="catalog-title">Jelajahi koleksi<span class="heading-period">.</span></h2>
                    <p class="section-description" id="catalog-description">Ada dunia baru yang menunggumu.</p>
                </div>
                <div class="catalog-tools">
                    <label class="search-box" for="search-input">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4 4"></path></svg>
                        <input id="search-input" type="search" placeholder="Cari judul..." autocomplete="off">
                        <kbd>/</kbd>
                    </label>
                    <button class="button button-primary creator-entry hidden" id="creator-add-button">＋ Tambah media</button>
                </div>
            </div>
            <div class="catalog-bar">
                <div class="filter-group" role="group" aria-label="Filter jenis media">
                    <button class="filter-chip selected" data-type="">Semua</button>
                    <button class="filter-chip" data-type="Anime">Anime <span>✦</span></button>
                    <button class="filter-chip" data-type="Film">Film <span>▰</span></button>
                </div>
                <div class="results-count" id="results-count"></div>
            </div>
            <div class="media-grid" id="media-grid" aria-live="polite"></div>
            <div class="empty-state hidden" id="empty-state">
                <span class="empty-icon">◌</span>
                <h3>Belum ada cerita di sini</h3>
                <p>Coba kata kunci atau filter yang berbeda.</p>
                <button class="text-button" id="reset-filters">Hapus semua filter <span>↗</span></button>
            </div>
            <div class="pagination hidden" id="pagination">
                <button class="button button-quiet" id="prev-page">← Sebelumnya</button>
                <span id="page-label"></span>
                <button class="button button-quiet" id="next-page">Berikutnya →</button>
            </div>
        </section>

        <section class="bottom-banner">
            <div class="banner-mark">f<span>.</span></div>
            <div><p class="eyebrow">CERITA LEBIH SERU BERSAMA</p><h2>Simpan yang kamu suka.<br><span>Temukan yang berikutnya.</span></h2></div>
            <button class="button button-light" id="banner-action">Buat koleksi <span>↗</span></button>
            <div class="banner-sparkle sparkle-one">✳</div><div class="banner-sparkle sparkle-two">✦</div>
        </section>
    </main>

    <footer class="footer">
        <a class="brand footer-brand" href="#"><span class="brand-mark">f<span>.</span></span><span>flipplay</span></a>
        <p>Untuk semua cerita yang membuat kita merasa.</p>
        <span class="footer-note">DIBUAT UNTUK PECINTA CERITA <span>✦</span></span>
    </footer>

    <div class="modal-backdrop hidden" id="modal-backdrop">
        <section class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button class="modal-close" id="modal-close" aria-label="Tutup">×</button>
            <div id="modal-content"></div>
        </section>
    </div>
    <div class="toast-region" id="toast-region" aria-live="polite" aria-atomic="true"></div>
</body>
</html>
