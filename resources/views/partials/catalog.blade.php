<section class="catalog section-wrap" id="discover">
    <div class="section-heading">
        <div>
            <div class="eyebrow section-eyebrow">
                {{ $page === 'dashboard' ? 'PILIHAN CERITA' : ($page === 'collection' ? 'TERSIMPAN UNTUKMU' : ($page === 'ratings' ? 'NILAI VERSIMU' : 'TAUTAN BERBAGI')) }}
            </div>
            <h2 id="catalog-title">
                {{ $page === 'dashboard' ? 'Jelajahi koleksi' : ($page === 'collection' ? 'Koleksi saya' : ($page === 'ratings' ? 'Rating saya' : 'Tautan saya')) }}<span
                    class="heading-period">.</span></h2>
            <p class="section-description" id="catalog-description">
                {{ $page === 'dashboard' ? 'Ada dunia baru yang menunggumu.' : ($page === 'collection' ? 'Semua cerita yang kamu simpan, ada di sini.' : ($page === 'ratings' ? 'Nilai yang pernah kamu berikan untuk setiap cerita.' : 'Bagikan cerita favoritmu melalui tautan yang berlaku selama 24 jam.')) }}
            </p>
        </div>
        <div class="catalog-tools">
            <label class="search-box" for="search-input">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5"></circle>
                    <path d="m16 16 4 4"></path>
                </svg>
                <input id="search-input" type="search" placeholder="Cari judul..." autocomplete="off">
                <kbd>/</kbd>
            </label>
            @if ($page === 'share-links')
                <a class="button button-primary creator-entry" href="{{ route('dashboard') }}">Jelajahi katalog</a>
            @endif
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
