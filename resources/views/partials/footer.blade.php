<footer class="footer">
    <div class="footer-main">
        <div class="footer-about">
            <a class="brand footer-brand" href="{{ route('dashboard') }}"><span
                    class="brand-mark">f<span>.</span></span><span>flipplay</span></a>
            <p>Tempat cerita hebat menemukan penontonnya. Cari, simpan, dan beri nilai pada dunia yang kamu suka.
            </p>
            <span class="footer-made">DIRANCANG UNTUK PECINTA CERITA <span>✦</span></span>
        </div>
        <div class="footer-column">
            <span class="footer-heading">JELAJAHI</span>
            <a href="{{ route('dashboard') }}">Dashboard</a>
            <a href="{{ route('dashboard', ['type' => 'Anime']) }}">Anime pilihan</a>
            <a href="{{ route('dashboard', ['type' => 'Film']) }}">Film pilihan</a>
        </div>
        <div class="footer-column">
            <span class="footer-heading">RUANG SAYA</span>
            <a href="{{ route('collection') }}">Koleksi saya</a>
            <a href="{{ route('ratings') }}">Rating saya</a>
            <a href="#top" id="footer-account">Akun FlipPlay <span>↗</span></a>
        </div>
        <div class="footer-note">
            <span class="footer-note-mark">f<span>.</span></span>
            <span>YOUR NEXT<br>FAVORITE STORY.</span>
        </div>
    </div>
    <div class="footer-bottom">
        <span>© {{ date('Y') }} FlipPlay</span>
        <span> <b>✳</b></span>
        <a href="#top">Kembali ke atas ↑</a>
    </div>
</footer>
