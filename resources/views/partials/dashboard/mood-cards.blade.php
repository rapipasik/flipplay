<section class="mood-section section-wrap" aria-labelledby="mood-title">
    <div class="mood-heading">
        <div class="eyebrow section-eyebrow">MULAI DARI SINI</div>
        <h2 id="mood-title">Lagi ingin ke mana<span class="heading-period">?</span></h2>
        <p>Pilih dunia yang cocok dengan suasana hatimu hari ini.</p>
    </div>
    <a class="mood-card mood-anime" href="{{ route('dashboard', ['type' => 'Anime']) }}#discover">
        <span class="mood-index">01 <i>— ANIME</i></span>
        <span class="mood-symbol">✳</span>
        <strong>Petualangan<br>dimulai di sini.</strong>
        <span class="mood-link">Jelajahi anime <b>↗</b></span>
    </a>
    <a class="mood-card mood-film" href="{{ route('dashboard', ['type' => 'Film']) }}#discover">
        <span class="mood-index">02 <i>— FILM</i></span>
        <span class="mood-symbol">◒</span>
        <strong>Satu film.<br>Banyak rasa.</strong>
        <span class="mood-link">Temukan film <b>↗</b></span>
    </a>
    <a class="mood-card mood-collection" href="{{ route('collection') }}">
        <span class="mood-index">03 <i>— MILIKMU</i></span>
        <span class="mood-symbol">♡</span>
        <strong>Simpan cerita<br>favoritmu.</strong>
        <span class="mood-link">Buka koleksi <b>↗</b></span>
    </a>
</section>
