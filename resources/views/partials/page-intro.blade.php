<section class="page-intro section-wrap">
    <div class="eyebrow section-eyebrow">RUANG PRIBADIMU</div>
    <h1>{{ $page === 'collection' ? 'Koleksi yang kamu suka.' : ($page === 'ratings' ? 'Rating dari sudut pandangmu.' : 'Tautan yang kamu bagikan.') }}</h1>
    <p>{{ $page === 'collection' ? 'Semua cerita favoritmu, tersimpan rapi di satu tempat.' : ($page === 'ratings' ? 'Lihat dan kelola penilaian yang pernah kamu berikan.' : 'Kelola tautan media yang kamu bagikan. Tautan aktif berlaku selama 24 jam.') }}
    </p>
    <span class="intro-orbit" aria-hidden="true">✳</span>
</section>
