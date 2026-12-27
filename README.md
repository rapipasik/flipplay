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
4. Buka `http://127.0.0.1:8000`. Halaman katalog menyediakan pencarian, filter Anime/Film, login/registrasi, koleksi pribadi, serta Creator Studio untuk akun creator.

Untuk membuat bundle frontend production, jalankan `npm run build`.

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
- `API.md` — Dokumentasi lengkap endpoint API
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
