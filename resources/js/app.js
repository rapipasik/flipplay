import './bootstrap';

const API_BASE = `${window.location.origin}/api`;
const TOKEN_KEY = 'flipplay_token';
const USER_KEY = 'flipplay_user';
const RATING_LABELS = ['Sangat buruk', 'Buruk', 'Cukup', 'Baik', 'Sangat baik'];
const state = {
    token: localStorage.getItem(TOKEN_KEY),
    user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
    type: '',
    search: '',
    page: 1,
    lastPage: 1,
    view: document.body.dataset.page || 'dashboard',
    media: [],
    collection: [],
    ratings: [],
    shareLinks: [],
    activeMedia: null,
};

const elements = {
    grid: document.querySelector('#media-grid'),
    empty: document.querySelector('#empty-state'),
    count: document.querySelector('#results-count'),
    pagination: document.querySelector('#pagination'),
    pageLabel: document.querySelector('#page-label'),
    prev: document.querySelector('#prev-page'),
    next: document.querySelector('#next-page'),
    search: document.querySelector('#search-input'),
    title: document.querySelector('#catalog-title'),
    description: document.querySelector('#catalog-description'),
    authButton: document.querySelector('#auth-button'),
    profileButton: document.querySelector('#profile-button'),
    creatorButton: document.querySelector('#creator-add-button'),
    nav: document.querySelector('.main-nav'),
    menuToggle: document.querySelector('#menu-toggle'),
    backdrop: document.querySelector('#modal-backdrop'),
    modal: document.querySelector('#modal'),
    modalContent: document.querySelector('#modal-content'),
    toastRegion: document.querySelector('#toast-region'),
};

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    })[character]);
}

function mediaItems(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
}

async function api(path, options = {}) {
    const { anonymous = false, ...requestOptions } = options;
    const headers = { Accept: 'application/json', ...(requestOptions.headers || {}) };
    if (state.token && !anonymous) headers.Authorization = `Bearer ${state.token}`;
    if (requestOptions.body && !(requestOptions.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        requestOptions.body = JSON.stringify(requestOptions.body);
    }

    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, { ...requestOptions, headers });
    } catch {
        throw new Error('Tidak dapat terhubung ke server. Pastikan Laravel sedang berjalan.');
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
        if (response.status === 401 && state.token && !path.includes('/auth/login')) {
            clearSession();
        }
        const validationMessages = Object.values(payload.errors || {}).flat();
        throw new Error(validationMessages[0] || payload.message || 'Permintaan gagal. Silakan coba lagi.');
    }
    return payload;
}

function toast(message, isError = false) {
    const item = document.createElement('div');
    item.className = `toast${isError ? ' error' : ''}`;
    item.textContent = message;
    elements.toastRegion.append(item);
    window.setTimeout(() => item.remove(), 3500);
}

function showModal(content) {
    elements.modalContent.innerHTML = content;
    elements.backdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    elements.modal.querySelector('input, button:not(.modal-close), select')?.focus();
}

function closeModal() {
    elements.backdrop.classList.add('hidden');
    document.body.style.overflow = '';
    state.activeMedia = null;
}

function updateSessionUI() {
    if (state.user) {
        elements.authButton.classList.add('hidden');
        elements.profileButton.classList.remove('hidden');
        elements.profileButton.textContent = (state.user.name || 'U').trim().charAt(0).toUpperCase();
        elements.profileButton.title = state.user.name || 'Akun';
    } else {
        elements.authButton.classList.remove('hidden');
        elements.profileButton.classList.add('hidden');
    }
    elements.creatorButton.classList.toggle('hidden', state.user?.role !== 'creator' || state.view !== 'dashboard');
    document.querySelector('#ratings-nav').classList.toggle('hidden', !state.user);
    document.querySelector('#share-links-nav').classList.toggle('hidden', !state.user);
}

function setLoading() {
    elements.empty.classList.add('hidden');
    elements.pagination.classList.add('hidden');
    elements.count.textContent = 'Memuat...';
    elements.grid.innerHTML = Array.from({ length: 4 }, () => '<div class="loading-card" aria-hidden="true"></div>').join('');
}

function detailSummary(media) {
    return media.details?.summary
        || (media.type === 'Anime' ? `${media.episodes || '—'} episode` : `${media.duration_minutes || '—'} menit`);
}

function ratingFor(mediaId) {
    return state.ratings.find((rating) => Number(rating.media_id) === Number(mediaId));
}

function ratingStars(score) {
    return Array.from({ length: 5 }, (_, index) => `<span class="${index < score ? 'filled' : ''}">★</span>`).join('');
}

function posterMarkup(media, index, detail = false, overlay = '') {
    const hasImage = Boolean(media.thumbnail_url);
    const imageFit = media.thumbnail_fit === 'contain' ? ' fit-contain' : '';
    const className = detail
        ? `detail-art${hasImage ? ' has-image' : ''}${imageFit}`
        : `card-art art-${(index % 8) + 1}${hasImage ? ' has-image' : ''}${imageFit}`;
    const title = escapeHtml(media.title || 'FlipPlay');
    const imageUrl = media.thumbnail_url;
    const image = imageUrl
        ? `<img src="${escapeHtml(imageUrl)}" alt="" loading="lazy" onerror="this.remove()">`
        : '';
    const credit = media.thumbnail_source_url && media.thumbnail_credit
        ? `<div class="image-credit">
            <a data-action="image-credit" href="${escapeHtml(media.thumbnail_source_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(media.thumbnail_credit)}</a>
            ${media.thumbnail_license_url
        ? `<a data-action="image-credit" href="${escapeHtml(media.thumbnail_license_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(media.thumbnail_license || 'License')}</a>`
        : `<span>${escapeHtml(media.thumbnail_license || '')}</span>`}
        </div>`
        : '';
    const fallbackArtwork = hasImage
        ? ''
        : '<span class="art-sun"></span><span class="art-horizon"></span><span class="art-figure"></span>';
    return `<div class="${className}" data-poster="${index}">
        ${image}
        ${overlay}
        ${credit}
        ${fallbackArtwork}
        ${detail || hasImage ? '' : `<span class="art-wordmark"><small>FLIPPLAY ORIGINALS</small>${title}</span>`}
    </div>`;
}

function cardMarkup(media, index) {
    const saved = state.collection.some((item) => Number(item.id) === Number(media.id));
    const ownRating = ratingFor(media.id);
    const adminActions = state.user?.role === 'creator'
        ? `<div class="card-admin-actions">
            <button class="small-action" data-action="edit" data-id="${Number(media.id)}">Ubah</button>
            <button class="small-action" data-action="delete" data-id="${Number(media.id)}">Hapus</button>
        </div>`
        : '';
    const ratingAction = `<button class="small-action rating-trigger" data-action="rate" data-id="${Number(media.id)}">${ownRating ? `${ownRating.rating} ★ · Ubah rating` : '☆ Beri rating'}</button>`;
    const overlay = `<span class="type-label">${escapeHtml(media.type)}</span>
        <button class="save-button${saved ? ' saved' : ''}" data-action="save" data-id="${Number(media.id)}" aria-label="${saved ? 'Hapus dari' : 'Simpan ke'} koleksi">${saved ? '♥' : '♡'}</button>`;
    return `<article class="media-card" style="--card-index:${index % 8}" data-action="detail" data-id="${Number(media.id)}" tabindex="0" aria-label="Lihat ${escapeHtml(media.title)}">
        ${posterMarkup(media, index, false, overlay)}
        <div class="card-copy">
            <div class="card-title-row"><h3 class="card-title">${escapeHtml(media.title)}</h3><span class="card-detail">${escapeHtml(detailSummary(media))}</span></div>
            <p class="card-genre">${escapeHtml(media.genre || 'Tanpa genre')}</p>
            <div class="card-admin-actions">${ratingAction}<button class="small-action" data-action="create-share" data-id="${Number(media.id)}">↗ Bagikan</button></div>
            ${adminActions}
        </div>
    </article>`;
}

function renderMedia(items, { count = '', paginate = false } = {}) {
    elements.grid.innerHTML = items.map(cardMarkup).join('');
    elements.empty.classList.toggle('hidden', items.length > 0);
    elements.grid.classList.toggle('hidden', items.length === 0);
    elements.count.textContent = count;
    elements.pagination.classList.toggle('hidden', !paginate || state.lastPage <= 1);
    elements.pageLabel.textContent = `Halaman ${state.page} dari ${state.lastPage}`;
    elements.prev.disabled = state.page <= 1;
    elements.next.disabled = state.page >= state.lastPage;
}

function ratingCardMarkup(record, index) {
    const media = record.media;
    if (!media) return '';
    const overlay = `<span class="type-label">${escapeHtml(media.type)}</span>`;
    return `<article class="media-card rating-card" style="--card-index:${index % 8}" data-action="detail" data-id="${Number(media.id)}" tabindex="0" aria-label="Lihat rating untuk ${escapeHtml(media.title)}">
        ${posterMarkup(media, index, false, overlay)}
        <div class="card-copy">
            <div class="card-title-row"><h3 class="card-title">${escapeHtml(media.title)}</h3><span class="card-detail">${escapeHtml(detailSummary(media))}</span></div>
            <p class="card-genre">${escapeHtml(media.genre || 'Tanpa genre')}</p>
            <div class="rating-summary"><span class="rating-stars">${ratingStars(record.rating)}</span><strong>${record.rating}/5</strong><span>${RATING_LABELS[record.rating - 1]}</span></div>
            <div class="card-admin-actions">
                <button class="small-action" data-action="edit-rating" data-id="${Number(record.id)}">Ubah rating</button>
                <button class="small-action" data-action="delete-rating" data-id="${Number(record.id)}">Hapus rating</button>
            </div>
        </div>
    </article>`;
}

function renderRatings() {
    const filtered = state.ratings.filter((record) => {
        const media = record.media;
        if (!media) return false;
        const matchesType = !state.type || media.type === state.type;
        const matchesSearch = !state.search || media.title.toLowerCase().includes(state.search.toLowerCase());
        return matchesType && matchesSearch;
    });
    elements.grid.innerHTML = filtered.map(ratingCardMarkup).join('');
    elements.empty.classList.toggle('hidden', filtered.length > 0);
    elements.grid.classList.toggle('hidden', filtered.length === 0);
    elements.count.textContent = `${filtered.length} rating`;
    elements.pagination.classList.add('hidden');
}

function shareLinkMarkup(link, index) {
    const media = link.media || {};
    const expired = new Date(link.expires_at).getTime() <= Date.now();
    const status = link.revoked_at ? 'Dicabut' : (expired ? 'Kedaluwarsa' : 'Aktif');
    const expiry = new Date(link.expires_at).toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
    const overlay = `<span class="type-label">${escapeHtml(media.type || 'MEDIA')}</span>`;

    return `<article class="media-card share-link-card" style="--card-index:${index % 8}">
        ${posterMarkup(media, index, false, overlay)}
        <div class="card-copy">
            <div class="card-title-row"><h3 class="card-title">${escapeHtml(media.title || 'Media dihapus')}</h3></div>
            <p class="card-genre">${escapeHtml(media.genre || '')}</p>
            <p class="share-link-expiry ${link.revoked_at || expired ? 'inactive' : ''}">${status} · Berakhir ${escapeHtml(expiry)}</p>
            <div class="card-admin-actions">
                <button class="small-action" data-action="copy-share-url" data-url="${escapeHtml(link.url)}">Salin tautan</button>
                ${link.revoked_at ? '' : `<button class="small-action" data-action="revoke-share" data-token="${escapeHtml(link.token)}">Cabut</button>`}
            </div>
        </div>
    </article>`;
}

function renderShareLinks() {
    const filtered = state.shareLinks.filter((link) => {
        const media = link.media || {};
        return (!state.type || media.type === state.type)
            && (!state.search || media.title.toLowerCase().includes(state.search.toLowerCase()));
    });
    elements.grid.innerHTML = filtered.map(shareLinkMarkup).join('');
    elements.empty.classList.toggle('hidden', filtered.length > 0);
    elements.grid.classList.toggle('hidden', filtered.length === 0);
    elements.count.textContent = `${filtered.length} tautan`;
    elements.pagination.classList.add('hidden');
}

async function loadCatalog() {
    state.view = 'dashboard';
    setActiveNav();
    elements.title.textContent = 'Jelajahi koleksi';
    elements.description.textContent = 'Ada dunia baru yang menunggumu.';
    setLoading();
    const query = new URLSearchParams({ page: String(state.page) });
    if (state.search) query.set('search', state.search);
    if (state.type) query.set('type', state.type);
    try {
        const payload = await api(`/media?${query}`);
        state.media = mediaItems(payload);
        state.lastPage = Number(payload.meta?.last_page || 1);
        renderMedia(state.media, { count: `${payload.meta?.total ?? state.media.length} cerita`, paginate: true });
    } catch (error) {
        showEmptyError(error.message);
    }
}

async function loadCollection() {
    state.view = 'collection';
    setActiveNav();
    if (!state.user) {
        openAuth('login', 'Masuk untuk melihat koleksimu.');
        return;
    }
    elements.title.textContent = 'Koleksi saya';
    elements.description.textContent = 'Semua cerita yang kamu simpan, ada di sini.';
    setLoading();
    try {
        const payload = await api(`/users/${Number(state.user.id)}/collection`);
        state.collection = mediaItems(payload.collection);
        const filtered = state.collection.filter((media) => {
            const matchesType = !state.type || media.type === state.type;
            const matchesSearch = !state.search || media.title.toLowerCase().includes(state.search.toLowerCase());
            return matchesType && matchesSearch;
        });
        renderMedia(filtered, { count: `${filtered.length} cerita tersimpan` });
    } catch (error) {
        showEmptyError(error.message);
    }
}

async function loadRatings() {
    state.view = 'ratings';
    setActiveNav();
    if (!state.user) {
        openAuth('login', 'Masuk untuk melihat rating yang kamu berikan.');
        return;
    }
    elements.title.textContent = 'Rating saya';
    elements.description.textContent = 'Nilai yang pernah kamu berikan untuk setiap cerita.';
    setLoading();
    try {
        const payload = await api('/ratings');
        state.ratings = mediaItems(payload);
        renderRatings();
    } catch (error) {
        showEmptyError(error.message);
    }
}

async function loadShareLinks() {
    state.view = 'share-links';
    setActiveNav();
    if (!state.user) {
        openAuth('login', 'Masuk untuk melihat dan mengelola tautan milikmu.');
        return;
    }

    elements.title.textContent = 'Tautan saya';
    elements.description.textContent = 'Tautan yang kedaluwarsa tetap tersimpan sampai kamu mencabutnya.';
    setLoading();
    try {
        const payload = await api('/share-links');
        state.shareLinks = mediaItems(payload);
        renderShareLinks();
    } catch (error) {
        showEmptyError(error.message);
    }
}

function showEmptyError(message) {
    elements.grid.innerHTML = '';
    elements.grid.classList.add('hidden');
    elements.pagination.classList.add('hidden');
    elements.count.textContent = '';
    elements.empty.classList.remove('hidden');
    elements.empty.querySelector('h3').textContent = 'Tidak dapat memuat cerita';
    elements.empty.querySelector('p').textContent = message;
    elements.empty.querySelector('.text-button').textContent = 'Coba lagi ↗';
}

function setActiveNav() {
    document.querySelectorAll('.nav-link').forEach((link) => {
        link.classList.toggle('active', link.dataset.navPage === state.view);
    });
}

function refreshCurrentView() {
    if (state.view === 'collection') return loadCollection();
    if (state.view === 'ratings') return loadRatings();
    if (state.view === 'share-links') return loadShareLinks();
    return loadCatalog();
}

function openAuth(mode = 'login', notice = '') {
    const isRegister = mode === 'register';
    showModal(`<div class="eyebrow section-eyebrow">SELAMAT DATANG DI FLIPPLAY</div>
        <h1 class="modal-heading" id="modal-title">${isRegister ? 'Mulai cerita baru.' : 'Senang bertemu lagi.'}</h1>
        <p class="modal-subtitle">${escapeHtml(notice || (isRegister ? 'Buat akun untuk menyimpan semua favoritmu.' : 'Masuk untuk menemukan kembali koleksi favoritmu.'))}</p>
        <form class="form-stack" id="auth-form" data-mode="${mode}">
            ${isRegister ? '<div class="form-field"><label for="auth-name">Nama</label><input id="auth-name" name="name" autocomplete="name" placeholder="Namamu" required maxlength="255"></div>' : ''}
            <div class="form-field"><label for="auth-email">Email</label><input id="auth-email" name="email" type="email" autocomplete="email" placeholder="nama@email.com" required></div>
            <div class="form-field"><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" placeholder="${isRegister ? 'Minimal 8 karakter' : 'Password kamu'}" minlength="${isRegister ? '8' : '1'}" required></div>
            <p class="form-message hidden" id="form-message"></p>
            <button class="button button-primary form-submit" type="submit">${isRegister ? 'Buat akun' : 'Masuk ke FlipPlay'} <span>↗</span></button>
        </form>
        <p class="form-switch">${isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" data-action="auth-switch" data-mode="${isRegister ? 'login' : 'register'}">${isRegister ? 'Masuk' : 'Daftar gratis'}</button></p>`);
}

function openProfile() {
    const name = escapeHtml(state.user?.name || 'Pengguna FlipPlay');
    const email = escapeHtml(state.user?.email || '');
    const roleLabel = state.user?.role === 'creator' ? 'Creator' : 'Anggota FlipPlay';
    showModal(`<div class="profile-panel">
        <div class="profile-avatar">${escapeHtml(name.charAt(0).toUpperCase())}</div>
        <h2 id="modal-title">${name}</h2><p>${email}<br>${roleLabel}</p>
        <div class="profile-actions">
            ${state.user?.role === 'creator' ? '<a class="button button-quiet" href="/dashboard">Buka Creator Studio</a>' : ''}
            <a class="button button-quiet" href="/collection">Lihat koleksi saya</a>
            <a class="button button-quiet" href="/ratings">Lihat rating saya</a>
            <a class="button button-quiet" href="/share-links">Kelola tautan saya</a>
            <button class="button button-quiet" data-action="logout">Keluar dari akun</button>
        </div>
    </div>`);
}

async function openDetail(id) {
    try {
        const payload = await api(`/media/${Number(id)}`);
        const media = payload.data || payload;
        state.activeMedia = media;
        const saved = state.collection.some((item) => Number(item.id) === Number(media.id));
        const ownRating = ratingFor(media.id);
        showModal(`<div class="eyebrow section-eyebrow">${escapeHtml(media.type || 'CERITA')}</div>
            <div class="detail-layout">
                ${posterMarkup(media, Number(media.id), true)}
                <div class="detail-copy">
                    <h2 id="modal-title">${escapeHtml(media.title)}</h2>
                    <p>${escapeHtml(media.genre || 'Cerita pilihan FlipPlay')}</p>
                    <div class="detail-meta"><span>${escapeHtml(media.type)}</span><span>${escapeHtml(detailSummary(media))}</span></div>
                    ${ownRating ? `<div class="rating-summary"><span class="rating-stars">${ratingStars(ownRating.rating)}</span><strong>${ownRating.rating}/5</strong></div>` : ''}
                    <div class="detail-actions">
                        <button class="button button-primary" data-action="rate" data-id="${Number(media.id)}">${ownRating ? 'Ubah rating' : '☆ Beri rating'}</button>
                        <button class="button button-quiet" data-action="save" data-id="${Number(media.id)}">${saved ? '♥ Tersimpan' : '♡ Simpan cerita'}</button>
                        <button class="button button-quiet" data-action="create-share" data-id="${Number(media.id)}">↗ Buat tautan</button>
                    </div>
                </div>
            </div>`);
    } catch (error) {
        toast(error.message, true);
    }
}

async function openRatingEditor(mediaId, existingRating = ratingFor(mediaId)) {
    if (!state.user) {
        openAuth('login', 'Masuk untuk memberi rating pada cerita.');
        return;
    }

    let media = state.media.find((item) => Number(item.id) === Number(mediaId))
        || state.collection.find((item) => Number(item.id) === Number(mediaId))
        || existingRating?.media;
    if (!media) {
        try {
            const payload = await api(`/media/${Number(mediaId)}`);
            media = payload.data || payload;
        } catch (error) {
            toast(error.message, true);
            return;
        }
    }

    showModal(`<div class="eyebrow section-eyebrow">RATING PRIBADI</div>
        <h1 class="modal-heading" id="modal-title">${existingRating ? 'Ubah rating.' : 'Bagaimana ceritanya?'}</h1>
        <p class="modal-subtitle">${escapeHtml(media.title)} · Beri nilai dari 1 sampai 5.</p>
        <form class="form-stack" id="rating-form" data-media-id="${Number(media.id)}" data-rating-id="${existingRating ? Number(existingRating.id) : ''}">
            <fieldset class="rating-picker">
                <legend>Pilih nilai rating</legend>
                ${RATING_LABELS.map((label, index) => {
                    const value = index + 1;
                    return `<label class="rating-option">
                        <input type="radio" name="rating" value="${value}"${Number(existingRating?.rating) === value ? ' checked' : ''} required>
                        <span>${value}</span><small>${label}</small>
                    </label>`;
                }).join('')}
            </fieldset>
            <p class="form-message hidden" id="form-message"></p>
            <button class="button button-primary form-submit" type="submit">${existingRating ? 'Simpan perubahan' : 'Kirim rating'} <span>↗</span></button>
            ${existingRating ? `<button class="button button-quiet form-submit" type="button" data-action="delete-rating" data-id="${Number(existingRating.id)}">Hapus rating</button>` : ''}
        </form>`);
}

function openMediaForm(media = null) {
    const editing = Boolean(media);
    const type = media?.type || 'Anime';
    showModal(`<div class="eyebrow section-eyebrow">CREATOR STUDIO</div>
        <h1 class="modal-heading" id="modal-title">${editing ? 'Edit cerita.' : 'Tambah cerita.'}</h1>
        <p class="modal-subtitle">${editing ? 'Perbarui detail judul di katalog FlipPlay.' : 'Tambahkan anime atau film baru ke katalog.'}</p>
        <form class="form-stack" id="media-form" data-id="${editing ? Number(media.id) : ''}">
            <div class="form-field"><label for="media-title">Judul</label><input id="media-title" name="title" value="${escapeHtml(media?.title || '')}" required maxlength="255" placeholder="Contoh: Spirited Away"></div>
            <div class="form-field"><label for="media-type">Jenis media</label><select id="media-type" name="type"><option value="Anime"${type === 'Anime' ? ' selected' : ''}>Anime</option><option value="Film"${type === 'Film' ? ' selected' : ''}>Film</option></select></div>
            <div class="form-field"><label for="media-genre">Genre</label><input id="media-genre" name="genre" value="${escapeHtml(media?.genre || '')}" required maxlength="255" placeholder="Contoh: Fantasy, Adventure"></div>
            <div class="form-field ${type === 'Film' ? 'hidden' : ''}" data-field="episodes"><label for="media-episodes">Jumlah episode</label><input id="media-episodes" name="episodes" type="number" min="1" value="${media?.episodes || ''}" ${type === 'Anime' ? 'required' : ''} placeholder="12"></div>
            <div class="form-field ${type === 'Anime' ? 'hidden' : ''}" data-field="duration"><label for="media-duration">Durasi (menit)</label><input id="media-duration" name="duration_minutes" type="number" min="1" value="${media?.duration_minutes || ''}" ${type === 'Film' ? 'required' : ''} placeholder="120"></div>
            <div class="form-field"><label for="media-thumbnail">Poster / thumbnail <span class="card-genre">(opsional, maks. 2 MB)</span></label><input id="media-thumbnail" name="thumbnail" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></div>
            <p class="form-message hidden" id="form-message"></p>
            <button class="button button-primary form-submit" type="submit">${editing ? 'Simpan perubahan' : 'Tambahkan ke katalog'} <span>↗</span></button>
        </form>`);
}

function clearSession() {
    state.token = null;
    state.user = null;
    state.collection = [];
    state.ratings = [];
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    updateSessionUI();
}

async function submitRating(form) {
    const ratingId = form.dataset.ratingId;
    const mediaId = Number(form.dataset.mediaId);
    const selected = new FormData(form).get('rating');
    const submit = form.querySelector('[type=submit]');
    const message = form.querySelector('#form-message');
    submit.disabled = true;
    submit.textContent = 'Menyimpan...';
    message.classList.add('hidden');
    try {
        await api(ratingId ? `/ratings/${Number(ratingId)}` : '/ratings', {
            method: ratingId ? 'PUT' : 'POST',
            body: ratingId ? { rating: Number(selected) } : { media_id: mediaId, rating: Number(selected) },
        });
        closeModal();
        toast(ratingId ? 'Rating berhasil diperbarui.' : 'Rating berhasil disimpan.');
        await loadRatingsIfNeeded();
        await refreshCurrentView();
    } catch (error) {
        message.textContent = error.message;
        message.classList.remove('hidden');
        submit.disabled = false;
        submit.textContent = ratingId ? 'Simpan perubahan ↗' : 'Kirim rating ↗';
    }
}

async function deleteRating(id) {
    try {
        await api(`/ratings/${Number(id)}`, { method: 'DELETE' });
        state.ratings = state.ratings.filter((rating) => Number(rating.id) !== Number(id));
        closeModal();
        toast('Rating berhasil dihapus.');
        await refreshCurrentView();
    } catch (error) {
        toast(error.message, true);
    }
}

async function saveToCollection(id) {
    if (!state.user) {
        openAuth('login', 'Masuk dulu untuk menyimpan cerita favoritmu.');
        return;
    }
    const isSaved = state.collection.some((item) => Number(item.id) === Number(id));
    try {
        if (isSaved) {
            await api(`/users/${Number(state.user.id)}/collection/${Number(id)}`, { method: 'DELETE' });
            state.collection = state.collection.filter((item) => Number(item.id) !== Number(id));
            toast('Cerita dihapus dari koleksimu.');
        } else {
            await api(`/users/${Number(state.user.id)}/collection`, { method: 'POST', body: { media_id: Number(id) } });
            const media = state.media.find((item) => Number(item.id) === Number(id))
                || state.activeMedia;
            if (media) state.collection = [...state.collection, media];
            toast('Cerita tersimpan di koleksimu.');
        }
        if (state.activeMedia?.id === Number(id)) {
            openDetail(id);
        } else {
            refreshCurrentView();
        }
    } catch (error) {
        toast(error.message, true);
    }
}

async function submitAuth(form) {
    const mode = form.dataset.mode;
    const values = Object.fromEntries(new FormData(form).entries());
    const message = form.querySelector('#form-message');
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    submit.textContent = 'Mohon tunggu...';
    message.classList.add('hidden');
    try {
        if (mode === 'register') {
            await api('/auth/register', { method: 'POST', body: values });
            openAuth('login', 'Akun berhasil dibuat. Silakan masuk untuk mulai menyimpan cerita.');
            document.querySelector('#auth-email').value = values.email;
            toast('Akun FlipPlay berhasil dibuat.');
            return;
        }
        const result = await api('/auth/login', { method: 'POST', body: { email: values.email, password: values.password } });
        state.token = result.token;
        state.user = result.user;
        localStorage.setItem(TOKEN_KEY, state.token);
        localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        updateSessionUI();
        closeModal();
        toast(`Selamat datang, ${state.user.name}!`);
        await loadCollectionIfNeeded();
        await loadRatingsIfNeeded();
        await refreshCurrentView();
    } catch (error) {
        message.textContent = error.message;
        message.classList.remove('hidden');
        submit.disabled = false;
        submit.textContent = mode === 'register' ? 'Buat akun ↗' : 'Masuk ke FlipPlay ↗';
    }
}

async function loadCollectionIfNeeded() {
    if (!state.user || !state.token) return;
    try {
        const payload = await api(`/users/${Number(state.user.id)}/collection`);
        state.collection = mediaItems(payload.collection);
    } catch (error) {
        if (state.token) toast(error.message, true);
    }
}

async function loadRatingsIfNeeded() {
    if (!state.user || !state.token) return;
    try {
        const payload = await api('/ratings');
        state.ratings = mediaItems(payload);
    } catch (error) {
        if (state.token) toast(error.message, true);
    }
}

async function submitMedia(form) {
    const formData = new FormData(form);
    const id = form.dataset.id;
    if (formData.get('type') === 'Anime') {
        formData.delete('duration_minutes');
    } else {
        formData.delete('episodes');
    }
    if (id) formData.append('_method', 'PATCH');
    const submit = form.querySelector('[type=submit]');
    const message = form.querySelector('#form-message');
    submit.disabled = true;
    submit.textContent = 'Menyimpan...';
    message.classList.add('hidden');
    try {
        await api(id ? `/media/${Number(id)}` : '/media', { method: 'POST', body: formData });
        closeModal();
        toast(id ? 'Perubahan berhasil disimpan.' : 'Cerita berhasil ditambahkan.');
        await loadCatalog();
    } catch (error) {
        message.textContent = error.message;
        message.classList.remove('hidden');
        submit.disabled = false;
        submit.textContent = id ? 'Simpan perubahan ↗' : 'Tambahkan ke katalog ↗';
    }
}

async function editMedia(id) {
    const media = state.media.find((item) => Number(item.id) === Number(id));
    if (media) openMediaForm(media);
}

async function deleteMedia(id) {
    const media = state.media.find((item) => Number(item.id) === Number(id));
    if (!media || !window.confirm(`Hapus "${media.title}" dari katalog?`)) return;
    try {
        await api(`/media/${Number(id)}`, { method: 'DELETE' });
        toast('Cerita berhasil dihapus.');
        await loadCatalog();
    } catch (error) {
        toast(error.message, true);
    }
}

async function createShareLink(mediaId) {
    if (!state.user) {
        openAuth('login', 'Masuk untuk membuat tautan berbagi.');
        return;
    }

    try {
        const payload = await api('/share-links', {
            method: 'POST',
            body: { media_id: Number(mediaId) },
        });
        const link = payload.data;
        showModal(`<div class="eyebrow section-eyebrow">TAUTAN BERHASIL DIBUAT</div>
            <h1 class="modal-heading" id="modal-title">Bagikan cerita ini.</h1>
            <p class="modal-subtitle">${escapeHtml(link.media.title)} · Berlaku sampai ${escapeHtml(new Date(link.expires_at).toLocaleString('id-ID'))}.</p>
            <div class="share-url-row">
                <input id="share-url" type="text" value="${escapeHtml(link.url)}" readonly aria-label="Tautan berbagi">
                <button class="button button-primary" data-action="copy-share-url" data-url="${escapeHtml(link.url)}">Salin</button>
            </div>`);
        toast('Tautan berbagi berlaku selama 24 jam.');
        if (state.view === 'share-links') await loadShareLinks();
    } catch (error) {
        toast(error.message, true);
    }
}

async function revokeShareLink(token) {
    if (!window.confirm('Cabut tautan ini? Tautan tidak dapat dibuka lagi.')) return;
    try {
        await api(`/share-links/${encodeURIComponent(token)}`, { method: 'DELETE' });
        toast('Tautan berhasil dicabut.');
        await loadShareLinks();
    } catch (error) {
        toast(error.message, true);
    }
}

document.addEventListener('click', async (event) => {
    const action = event.target.closest('[data-action]');
    if (action) {
        const { action: name, id } = action.dataset;
        if (name === 'detail') await openDetail(id);
        if (name === 'save') {
            event.stopPropagation();
            await saveToCollection(id);
        }
        if (name === 'rate') {
            event.stopPropagation();
            await openRatingEditor(id);
        }
        if (name === 'edit-rating') {
            event.stopPropagation();
            const rating = state.ratings.find((item) => Number(item.id) === Number(id));
            if (rating) await openRatingEditor(rating.media_id, rating);
        }
        if (name === 'delete-rating') {
            event.stopPropagation();
            if (window.confirm('Hapus rating ini?')) await deleteRating(id);
        }
        if (name === 'edit') {
            event.stopPropagation();
            await editMedia(id);
        }
        if (name === 'delete') {
            event.stopPropagation();
            await deleteMedia(id);
        }
        if (name === 'create-share') {
            event.stopPropagation();
            await createShareLink(id);
        }
        if (name === 'copy-share-url') {
            event.stopPropagation();
            try {
                await navigator.clipboard.writeText(action.dataset.url);
                toast('Tautan berhasil disalin.');
            } catch {
                toast('Tidak dapat menyalin tautan. Silakan salin secara manual.', true);
            }
        }
        if (name === 'revoke-share') {
            event.stopPropagation();
            await revokeShareLink(action.dataset.token);
        }
        if (name === 'auth-switch') openAuth(action.dataset.mode);
        if (name === 'logout') {
            try {
                if (state.token) await api('/auth/logout', { method: 'POST' });
            } catch (error) {
                toast(error.message, true);
            }
            clearSession();
            closeModal();
            toast('Kamu sudah keluar dari akun.');
            if (state.view !== 'dashboard') window.location.assign('/dashboard');
            else renderMedia(state.media, { count: `${state.media.length} cerita`, paginate: state.lastPage > 1 });
        }
        return;
    }

    if (event.target === elements.backdrop || event.target.closest('#modal-close')) closeModal();
    if (event.target.closest('.nav-link')) {
        elements.nav.classList.remove('open');
        elements.menuToggle.setAttribute('aria-expanded', 'false');
        elements.menuToggle.setAttribute('aria-label', 'Buka navigasi');
        return;
    }
    const filter = event.target.closest('.filter-chip');
    if (filter) {
        document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', chip === filter));
        state.type = filter.dataset.type;
        state.page = 1;
        await refreshCurrentView();
    }
});

document.addEventListener('submit', async (event) => {
    if (event.target.id === 'auth-form') {
        event.preventDefault();
        await submitAuth(event.target);
    }
    if (event.target.id === 'media-form') {
        event.preventDefault();
        await submitMedia(event.target);
    }
    if (event.target.id === 'rating-form') {
        event.preventDefault();
        await submitRating(event.target);
    }
});

document.addEventListener('change', (event) => {
    if (event.target.id !== 'media-type') return;
    const isAnime = event.target.value === 'Anime';
    const episodes = document.querySelector('[data-field=episodes]');
    const duration = document.querySelector('[data-field=duration]');
    episodes.classList.toggle('hidden', !isAnime);
    duration.classList.toggle('hidden', isAnime);
    episodes.querySelector('input').required = isAnime;
    duration.querySelector('input').required = !isAnime;
});

let searchTimer;
elements.search.addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    state.search = elements.search.value.trim();
    state.page = 1;
    searchTimer = window.setTimeout(refreshCurrentView, 300);
});
elements.prev.addEventListener('click', () => {
    if (state.page > 1) {
        state.page -= 1;
        loadCatalog();
    }
});
elements.next.addEventListener('click', () => {
    if (state.page < state.lastPage) {
        state.page += 1;
        loadCatalog();
    }
});
document.querySelector('#auth-button').addEventListener('click', () => openAuth());
elements.profileButton.addEventListener('click', openProfile);
elements.creatorButton.addEventListener('click', () => openMediaForm());
elements.menuToggle.addEventListener('click', () => {
    const isOpen = elements.nav.classList.toggle('open');
    elements.menuToggle.setAttribute('aria-expanded', String(isOpen));
    elements.menuToggle.setAttribute('aria-label', isOpen ? 'Tutup navigasi' : 'Buka navigasi');
});
document.querySelector('#footer-account').addEventListener('click', (event) => {
    event.preventDefault();
    if (state.user) openProfile();
    else openAuth('register');
});
document.querySelector('#reset-filters').addEventListener('click', () => {
    if (elements.empty.querySelector('h3').textContent === 'Tidak dapat memuat cerita') {
        refreshCurrentView();
        return;
    }
    state.type = '';
    state.search = '';
    state.page = 1;
    elements.search.value = '';
    document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', !chip.dataset.type));
    refreshCurrentView();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !elements.backdrop.classList.contains('hidden')) closeModal();
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        event.preventDefault();
        elements.search.focus();
    }
    if (event.key === 'Enter' && event.target.matches('.media-card')) openDetail(event.target.dataset.id);
});

async function initialize() {
    const requestedType = new URLSearchParams(window.location.search).get('type');
    state.type = ['Anime', 'Film'].includes(requestedType) ? requestedType : '';
    document.querySelectorAll('.filter-chip').forEach((chip) => {
        chip.classList.toggle('selected', chip.dataset.type === state.type);
    });

    updateSessionUI();
    if (state.token) {
        try {
            const result = await api('/auth/me');
            state.user = result.user;
            localStorage.setItem(USER_KEY, JSON.stringify(state.user));
        } catch {
            clearSession();
        }
        updateSessionUI();
        if (state.token) await loadCollectionIfNeeded();
        await loadRatingsIfNeeded();
    }
    if (state.view === 'collection') await loadCollection();
    else if (state.view === 'ratings') await loadRatings();
    else if (state.view === 'share-links') await loadShareLinks();
    else await loadCatalog();
}

initialize();
