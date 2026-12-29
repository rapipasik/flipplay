<header class="topbar">
    <a class="brand" href="{{ route('dashboard') }}" aria-label="FlipPlay beranda">
        <span class="brand-mark">f<span>.</span></span>
        <span>flipplay</span>
    </a>
    <nav class="main-nav" aria-label="Navigasi utama">
        <a class="nav-link {{ $page === 'dashboard' ? 'active' : '' }}" data-nav-page="dashboard"
            href="{{ route('dashboard') }}">Dashboard</a>
        <a class="nav-link {{ $page === 'collection' ? 'active' : '' }}" data-nav-page="collection"
            href="{{ route('collection') }}">Koleksi saya</a>
        <a class="nav-link {{ $page === 'ratings' ? 'active' : '' }}" id="ratings-nav" data-nav-page="ratings"
            href="{{ route('ratings') }}">Rating saya</a>
        <a class="nav-link {{ $page === 'share-links' ? 'active' : '' }} hidden" id="share-links-nav" data-nav-page="share-links"
            href="{{ route('share-links') }}">Tautan saya</a>
    </nav>
    <div class="topbar-actions">
        <button class="icon-button menu-toggle" id="menu-toggle" aria-label="Buka navigasi" aria-expanded="false">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16"></path>
            </svg>
        </button>
        <button class="icon-button mobile-search-toggle" id="mobile-search-toggle" aria-label="Cari judul">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5"></circle>
                <path d="m16 16 4 4"></path>
            </svg>
        </button>
        <button class="button button-quiet" id="auth-button">Masuk</button>
        <button class="avatar-button hidden" id="profile-button" aria-label="Akun pengguna"></button>
    </div>
</header>
