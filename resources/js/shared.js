const status = document.querySelector('#shared-status');
const content = document.querySelector('#shared-content');

async function loadSharedMedia() {
    const token = document.body.dataset.shareToken;

    try {
        const response = await fetch(`${window.location.origin}/api/share-links/${encodeURIComponent(token)}`, {
            headers: { Accept: 'application/json' },
            cache: 'no-store',
        });

        if (!response.ok) {
            throw new Error('Tautan tidak ditemukan, sudah dicabut, atau telah kedaluwarsa.');
        }

        const payload = await response.json();
        const media = payload.data;
        document.querySelector('#shared-type').textContent = media.type;
        document.querySelector('#shared-title').textContent = media.title;
        document.querySelector('#shared-genre').textContent = media.genre || '';
        document.querySelector('#shared-detail').textContent = media.type === 'Anime'
            ? `${media.details.episodes ?? '—'} episode`
            : `${media.details.duration_minutes ?? '—'} menit`;

        if (media.thumbnail_url) {
            const image = document.createElement('img');
            image.src = media.thumbnail_url;
            image.alt = `Cover ${media.title}`;
            image.loading = 'lazy';
            image.referrerPolicy = 'no-referrer';
            document.querySelector('#shared-cover').append(image);
        }

        document.title = `FlipPlay — ${media.title}`;
        status.classList.add('hidden');
        content.classList.remove('hidden');
    } catch (error) {
        status.textContent = error.message || 'Tautan tidak dapat dibuka.';
        status.classList.add('shared-error');
    }
}

loadSharedMedia();
