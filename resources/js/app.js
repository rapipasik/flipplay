import './bootstrap';

const API_BASE = `${window.location.origin}/api`;
const TOKEN_KEY = 'flipplay_token';
const USER_KEY = 'flipplay_user';
const state = {
    token: localStorage.getItem(TOKEN_KEY),
    user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
    type: '',
    search: '',
    page: 1,
    lastPage: 1,
    view: 'discover',
    media: [],
    collection: [],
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
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(options.body);
    }

    let response;
    try {
        response = await fetch(`${API_BASE}${path}`, { ...options, headers });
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
    elements.creatorButton.classList.toggle('hidden', state.user?.role !== 'creator');
    document.querySelector('#banner-action').textContent = state.user ? 'Lihat koleksi ↗' : 'Buat koleksi ↗';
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

function posterMarkup(media, index, detail = false, overlay = '') {
    const className = detail ? 'detail-art' : `card-art art-${(index % 8) + 1}`;
    const title = escapeHtml(media.title || 'FlipPlay');
    const imageUrl = media.thumbnail_url;
    const image = imageUrl
        ? `<img src="${escapeHtml(imageUrl)}" alt="" loading="lazy" onerror="this.remove()">`
        : '';
    return `<div class="${className}" data-poster="${index}">
        ${image}
        ${overlay}
        <span class="art-sun"></span><span class="art-horizon"></span><span class="art-figure"></span>
        ${detail ? '' : `<span class="art-wordmark"><small>FLIPPLAY ORIGINALS</small>${title}</span>`}
    </div>`;
}

function cardMarkup(media, index) {
    const saved = state.collection.some((item) => Number(item.id) === Number(media.id));
    const adminActions = state.user?.role === 'creator'
        ? `<div class="card-admin-actions">
            <button class="small-action" data-action="edit" data-id="${Number(media.id)}">Ubah</button>
            <button class="small-action" data-action="delete" data-id="${Number(media.id)}">Hapus</button>
        </div>`
        : '';
    const overlay = `<span class="type-label">${escapeHtml(media.type)}</span>
        <button class="save-button${saved ? ' saved' : ''}" data-action="save" data-id="${Number(media.id)}" aria-label="${saved ? 'Hapus dari' : 'Simpan ke'} koleksi">${saved ? '♥' : '♡'}</button>`;
    return `<article class="media-card" data-action="detail" data-id="${Number(media.id)}" tabindex="0" aria-label="Lihat ${escapeHtml(media.title)}">
        ${posterMarkup(media, index, false, overlay)}
        <div class="card-copy">
            <div class="card-title-row"><h3 class="card-title">${escapeHtml(media.title)}</h3><span class="card-detail">${escapeHtml(detailSummary(media))}</span></div>
            <p class="card-genre">${escapeHtml(media.genre || 'Tanpa genre')}</p>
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

async function loadCatalog() {
    state.view = 'discover';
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
        link.classList.toggle('active', link.dataset.view === state.view);
    });
    document.querySelector('#banner-action').textContent = state.user ? 'Lihat koleksi ↗' : 'Buat koleksi ↗';
}

function refreshCurrentView() {
    return state.view === 'collection' ? loadCollection() : loadCatalog();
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
            ${state.user?.role === 'creator' ? '<button class="button button-quiet" data-action="creator-view">Buka Creator Studio</button>' : ''}
            <button class="button button-quiet" data-action="profile-collection">Lihat koleksi saya</button>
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
        showModal(`<div class="eyebrow section-eyebrow">${escapeHtml(media.type || 'CERITA')}</div>
            <div class="detail-layout">
                ${posterMarkup(media, Number(media.id), true)}
                <div class="detail-copy">
                    <h2 id="modal-title">${escapeHtml(media.title)}</h2>
                    <p>${escapeHtml(media.genre || 'Cerita pilihan FlipPlay')}</p>
                    <div class="detail-meta"><span>${escapeHtml(media.type)}</span><span>${escapeHtml(detailSummary(media))}</span></div>
                    <button class="button button-primary" data-action="save" data-id="${Number(media.id)}">${saved ? '♥ Tersimpan' : '♡ Simpan cerita'}</button>
                </div>
            </div>`);
    } catch (error) {
        toast(error.message, true);
    }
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
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    updateSessionUI();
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

document.addEventListener('click', async (event) => {
    const action = event.target.closest('[data-action]');
    if (action) {
        const { action: name, id } = action.dataset;
        if (name === 'detail') await openDetail(id);
        if (name === 'save') {
            event.stopPropagation();
            await saveToCollection(id);
        }
        if (name === 'edit') {
            event.stopPropagation();
            await editMedia(id);
        }
        if (name === 'delete') {
            event.stopPropagation();
            await deleteMedia(id);
        }
        if (name === 'auth-switch') openAuth(action.dataset.mode);
        if (name === 'profile-collection') {
            closeModal();
            state.type = '';
            state.search = '';
            elements.search.value = '';
            document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', !chip.dataset.type));
            await loadCollection();
            document.querySelector('#discover').scrollIntoView({ behavior: 'smooth' });
        }
        if (name === 'creator-view') {
            closeModal();
            state.view = 'discover';
            setActiveNav();
            document.querySelector('#discover').scrollIntoView({ behavior: 'smooth' });
        }
        if (name === 'logout') {
            try {
                if (state.token) await api('/auth/logout', { method: 'POST' });
            } catch (error) {
                toast(error.message, true);
            }
            clearSession();
            closeModal();
            toast('Kamu sudah keluar dari akun.');
            if (state.view === 'collection') await loadCatalog();
            else renderMedia(state.media, { count: `${state.media.length} cerita`, paginate: state.lastPage > 1 });
        }
        return;
    }

    if (event.target === elements.backdrop || event.target.closest('#modal-close')) closeModal();
    if (event.target.closest('.nav-link')) {
        const link = event.target.closest('.nav-link');
        event.preventDefault();
        if (link.dataset.view === 'collection') await loadCollection();
        else {
            state.type = '';
            state.search = '';
            state.page = 1;
            elements.search.value = '';
            document.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('selected', !chip.dataset.type));
            await loadCatalog();
        }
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
document.querySelector('#banner-action').addEventListener('click', () => {
    if (state.user) loadCollection();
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
    }
    await loadCatalog();
}

initialize();
