# FlipPlay — Fullstack Web App (Laravel REST API + Vanilla JS Frontend)

Aplikasi katalog media (Anime & Film) dengan autentikasi JWT, role-based access control (`user` & `creator`), Creator Studio untuk pengelolaan konten & upload thumbnail, serta dokumentasi API.

## Teknologi yang Digunakan

- **Backend**: Laravel, MySQL, JWT Auth (`auth:api`), Storage Link
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (`fetch` API, `FormData`, `localStorage`)
- **Testing**: Postman Collection

## Cara Menjalankan Backend (`flipplay-api`)

1. Masuk ke folder backend:
    ```bash
    cd flipplay-api
    ```
2. Install dependency:
    ```bash
    composer install
    ```
3. Salin `.env.example` menjadi `.env`:
    ```bash
    cp .env.example .env
    ```
4. Sesuaikan konfigurasi database di `.env` (`DB_DATABASE=flipplay_db`, `DB_USERNAME=root`, `DB_PASSWORD=`).
5. Generate key & JWT secret:
    ```bash
    php artisan key:generate
    php artisan jwt:secret
    ```
6. Jalankan migrasi database & storage link:
    ```bash
    php artisan migrate
    php artisan storage:link
    ```
7. Pastikan `config/cors.php` mengizinkan origin frontend (`http://127.0.0.1:5500` dan `http://localhost:5500`), lalu jalankan:
    ```bash
    php artisan config:clear
    php artisan serve
    ```
    Backend berjalan di: `http://127.0.0.1:8000`

## Menjalankan Frontend FlipPlay

Frontend katalog sekarang terintegrasi dengan Laravel dan menggunakan API pada origin yang sama.

1. Pastikan database sudah dimigrasi dan backend siap dijalankan.
2. Dari folder project, jalankan Vite:
    ```bash
    npm install
    npm run dev
    ```
3. Di terminal lain, jalankan Laravel:
    ```bash
    php artisan serve
    ```
4. Buka `http://127.0.0.1:8000`. Navigasi membuka halaman terpisah: `/dashboard` untuk katalog, `/collection` untuk koleksi, `/ratings` untuk rating, dan `/share-links` untuk tautan berbagi pribadi. Dari kartu media di katalog, pilih **Bagikan** untuk membuat tautan. Halaman publik tautan menggunakan `/share/{token}`. Dashboard menyediakan pencarian dan filter Anime/Film; creator dapat mengelola katalog. Pada layar kecil, gunakan tombol hamburger.

Untuk membuat bundle frontend production, jalankan `npm run build`.

## Mengisi Katalog Demo

Seeder katalog menambahkan 10 judul anime dan 10 film dengan gambar terkait dari Wikimedia Commons. Kredit, sumber, dan lisensi setiap gambar ditampilkan pada cover; URL gambar memerlukan koneksi internet. Seeder bersifat idempotent dan tidak menghapus media atau akun lain:

```bash
php artisan db:seed --class=CatalogMediaSeeder
php artisan storage:link
```

Gambar meliputi foto cosplay, lokasi film, dan logo berlisensi terbuka atau domain publik; gambar tidak semuanya poster resmi.

## Akun Demo

| Role                    | Email              | Password      |
| :---------------------- | :----------------- | :------------ |
| Admin (role `creator`)  | `admin@gmail.com`  | `password123` |
| User                    | `user@gmail.com`   | `password123` |

Jalankan `php artisan db:seed --class=ResetFlipPlayUsersSeeder` untuk mengganti seluruh akun yang ada dengan dua akun di atas. Seeder ini menghapus akun lama beserta koleksinya; gunakan hanya pada database development.

## Struktur Folder

- `flipplay-api/` — REST API Laravel (Auth JWT, CRUD Media, Collection, File Upload)
- `resources/views/welcome.blade.php` — Halaman frontend FlipPlay
- `resources/css/app.css` dan `resources/js/app.js` — Tampilan dan interaksi frontend (Vite)
- `resources/js/shared.js` dan `resources/views/pages/shared-media.blade.php` — Tampilan publik untuk media yang dibagikan
- `README.md` — Panduan menjalankan aplikasi dan dokumentasi endpoint API
- `FlipPlay_API.postman_collection.json` — Postman Collection untuk pengujian endpoint

## Dokumentasi Endpoint API

| Method   | Endpoint                               | Auth        | Role              | Deskripsi                                                                |
| :------- | :------------------------------------- | :---------- | :---------------- | :----------------------------------------------------------------------- |
| `POST`   | `/api/auth/register`                   | Tidak       | Publik            | Mendaftarkan akun pengguna baru                                          |
| `POST`   | `/api/auth/login`                      | Tidak       | Publik            | Login dan mengembalikan token JWT beserta data user                      |
| `GET`    | `/api/auth/me`                         | Ya (Bearer) | `user`, `creator` | Mengambil profil pengguna yang sedang login                              |
| `POST`   | `/api/auth/logout`                     | Ya (Bearer) | `user`, `creator` | Mengakhiri sesi login (invalidate token)                                 |
| `GET`    | `/api/media`                           | Tidak       | Publik            | Menampilkan daftar media (mendukung `search`, `type`, dan pagination)    |
| `GET`    | `/api/media/{media}`                   | Tidak       | Publik            | Menampilkan detail satu media                                            |
| `POST`   | `/api/media`                           | Ya (Bearer) | `creator`         | Menambahkan media baru (mendukung upload `thumbnail` via `FormData`)     |
| `PATCH`  | `/api/media/{media}`                   | Ya (Bearer) | `creator`         | Mengubah data media (gunakan `POST` + `_method=PATCH` untuk upload file) |
| `DELETE` | `/api/media/{media}`                   | Ya (Bearer) | `creator`         | Menghapus media beserta file thumbnail-nya                               |
| `GET`    | `/api/users/{user}/collection`         | Ya (Bearer) | `user`, `creator` | Menampilkan koleksi media milik user                                     |
| `POST`   | `/api/users/{user}/collection`         | Ya (Bearer) | `user`, `creator` | Menambahkan media ke koleksi user                                        |
| `DELETE` | `/api/users/{user}/collection/{media}` | Ya (Bearer) | `user`, `creator` | Menghapus media dari koleksi user                                        |
| `GET`    | `/api/ratings`                         | Ya (Bearer) | `user`, `creator` | Menampilkan rating milik pengguna yang sedang login                    |
| `POST`   | `/api/ratings`                         | Ya (Bearer) | `user`, `creator` | Memberi rating `{ "media_id": 1, "rating": 5 }` (nilai bulat 1–5)       |
| `PUT`    | `/api/ratings/{rating}`                | Ya (Bearer) | `user`, `creator` | Mengubah nilai rating milik sendiri                                     |
| `DELETE` | `/api/ratings/{rating}`                | Ya (Bearer) | `user`, `creator` | Menghapus rating milik sendiri                                          |
| `GET`    | `/api/share-links`                     | Ya (Bearer) | `user`, `creator` | Menampilkan tautan milik pengguna yang sedang login                   |
| `POST`   | `/api/share-links`                     | Ya (Bearer) | `user`, `creator` | Membuat tautan untuk `{ "media_id": 1 }`; masa berlaku 24 jam           |
| `DELETE` | `/api/share-links/{token}`              | Ya (Bearer) | `user`, `creator` | Mencabut tautan milik sendiri                                          |
| `GET`    | `/api/share-links/{token}`              | Tidak       | Publik            | Membuka tautan aktif dan mengembalikan informasi media saja           |

Setiap kombinasi pengguna dan media hanya boleh memiliki satu rating. Identitas pengguna diambil dari token JWT; `user_id` yang dikirim client tidak digunakan. Rating bernilai integer 1–5: sangat buruk, buruk, cukup, baik, dan sangat baik. Endpoint rating hanya mengembalikan data pengguna yang sedang login.

### Tautan berbagi

Semua endpoint tautan berbagi kecuali endpoint buka tautan publik memerlukan header `Authorization: Bearer <token>`. Backend menggunakan pengguna dari token autentikasi; klien tidak mengirim `user_id` atau waktu kedaluwarsa.

1. Pilih media pada `/dashboard`, lalu tekan **Bagikan**. Frontend mengirim:

    ```http
    POST /api/share-links
    Authorization: Bearer <token>
    Content-Type: application/json
    ```

    ```json
    { "media_id": 1 }
    ```

    Backend menghasilkan token acak 48 karakter dan menentukan `expires_at` tepat 24 jam setelah pembuatan. Respons `201` berisi `data.token`, `data.url`, `data.created_at`, `data.expires_at`, dan ringkasan media. URL publik yang dapat dibagikan berbentuk `/share/{token}`.

2. Buka `/share-links` atau panggil `GET /api/share-links` untuk melihat tautan milik akun yang sedang login, judul media, status, dan waktu kedaluwarsa. Tautan kedaluwarsa tetap ada di daftar sampai dicabut. Tautan yang dicabut juga tetap tercatat dan ditandai sebagai dicabut.

3. Siapa pun dapat membuka URL `/share/{token}` tanpa login. Halaman mengambil data melalui `GET /api/share-links/{token}`. Respons endpoint publik hanya berisi data media (`title`, `type`, `genre`, `thumbnail_url`, dan detail durasi/episode); data pengguna/pembuat tautan tidak disertakan.

4. Pemilik dapat mencabut tautannya melalui tombol **Cabut** atau `DELETE /api/share-links/{token}`. Hanya pemilik yang dapat melihat daftar atau mencabut tautan tersebut. Tautan yang tidak ditemukan, kedaluwarsa, atau dicabut ditolak dengan HTTP `404` dan tidak mengembalikan data media.

Untuk menguji kedaluwarsa tanpa menunggu 24 jam, ubah `expires_at` langsung pada tabel `share_links`, misalnya:

```sql
UPDATE share_links
SET expires_at = CURRENT_TIMESTAMP
WHERE token = '<token-yang-diuji>';
```
