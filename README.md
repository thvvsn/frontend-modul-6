<div align="center">

# ▶ FlipPlay Web Frontend

### Antarmuka Katalog Media Digital & Creator Studio berbasis Vanilla JavaScript

![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Responsive%20UI-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Backend](https://img.shields.io/badge/Backend-FlipPlay%20Laravel%20API-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![Responsive](https://img.shields.io/badge/Responsive-Desktop%20%7C%20Tablet%20%7C%20Mobile-2563EB?style=flat-square)

**Achmad Althof Avisena** (`202410370110306`) — Praktikum Pemrograman Web, Universitas Muhammadiyah Malang

[Repository Backend FlipPlay (Laravel API)](<URL_REPO_BACKEND>)

</div>

---

## Deskripsi Singkat Proyek

**FlipPlay Web Frontend** adalah antarmuka web sisi klien (*client-side*) untuk platform katalog media digital **FlipPlay** yang dibangun menggunakan **HTML5**, **CSS3**, dan **Vanilla JavaScript (ES6+)** murni tanpa framework frontend.

Aplikasi ini terhubung langsung ke **FlipPlay REST API** (Laravel 12 + MySQL + JWT Authentication) menggunakan `Fetch API` untuk menyajikan:
- **Katalog Media Publik** dengan pencarian judul, pagination, dan penayangan gambar thumbnail dari server API.
- **Koleksi Pribadi Pengguna** yang terproteksi oleh JWT Bearer Token.
- **Creator Studio** khusus akun ber-role `creator` untuk mengelola data media (CRUD penuh) lengkap dengan unggahan gambar thumbnail menggunakan `FormData`.
- **Antarmuka Modern & Responsif** dengan tema terang bergradasi, navbar sticky *glassmorphism*, kurva SVG wave, skeleton loading, notifikasi toast/alert, dan animasi scroll berbasis `IntersectionObserver`.

---

## Daftar Fitur & Cara Penggunaan

### 1. Katalog Publik (`index.html`)
- Menampilkan seluruh daftar media publik dari endpoint `GET /api/media?page=...&search=...`.
- Setiap kartu media menampilkan gambar thumbnail dari `media.thumbnail_url` (dengan fallback poster gradasi otomatis jika `thumbnail_url` kosong atau gagal dimuat), tipe media, badge genre, durasi, dan judul.
- **Cara penggunaan**:
  1. Buka `index.html` melalui Live Server.
  2. Ketik kata kunci pada kolom pencarian lalu tekan **Cari** (atau klik ikon silang untuk mereset pencarian).
  3. Gunakan tombol pagination (**Sebelumnya**, nomor halaman, **Berikutnya**) di bagian bawah katalog untuk berpindah halaman.

### 2. Autentikasi Frontend (`register.html`, `login.html`, & Logout)
- **Register (`register.html`)**: Mendaftarkan akun baru melalui `POST /api/auth/register` dengan field `name`, `email`, dan `password` (minimal 8 karakter). Akun baru otomatis memperoleh role `user`.
- **Login (`login.html`)**: Memanggil `POST /api/auth/login` menggunakan `fetch` langsung. Respons `result.access_token`, `result.user.role`, dan objek `result.user` disimpan ke `localStorage` dengan key `token`, `userRole`, dan `user`. Tersedia tombol **Akun Demo Cepat** (klik untuk mengisi form otomatis) serta tombol tampil/sembunyikan password.
- **Logout**: Klik tombol **Logout** di navbar; fungsi `logout()` di `js/api.js` memanggil `POST /api/auth/logout` melalui `apiFetch` di dalam blok `try...finally`, lalu membersihkan `token`, `userRole`, dan `user` dari `localStorage` sebelum mengarahkan ke `./login.html`.

### 3. Role-Based UI & Route Guard (`index.html` & `creator-studio.html`)
- **Navigasi Adaptif**: Di `index.html`, menu **Creator Studio** (`#nav-creator-link`) secara default tersembunyi (`.hidden`) dan hanya ditampilkan jika `userRole === 'creator'`. Untuk tamu dan role `user`, menu ini disembunyikan total.
- **Route Guard**: Saat `creator-studio.html` dibuka, fungsi `runCreatorRouteGuard()` di `js/creator.js` langsung memeriksa keberadaan `token` dan apakah `userRole === 'creator'`. Jika tidak memenuhi syarat, konten studio (`#studio-shell`) tetap disembunyikan, layar **Akses Ditolak** (`#guard-screen`) ditampilkan, pesan error disimpan ke `localStorage`, lalu halaman dialihkan otomatis ke `./login.html`.

### 4. Koleksi Pribadi (`index.html` — Section Koleksi Saya)
- Khusus pengguna yang sudah login (`user` maupun `creator`), section **Koleksi Pribadi Saya** memuat daftar koleksi melalui `GET /api/users/{id}/collection`.
- **Cara penggunaan**:
  1. Klik tombol **Simpan ke Koleksi** pada kartu media di katalog untuk menambahkan media (`POST /api/users/{id}/collection`).
  2. Klik **Hapus dari Koleksi** pada katalog atau di section Koleksi Saya untuk menghapus media (`DELETE /api/users/{id}/collection/{mediaId}`).
  3. Klik tombol **Muat Ulang Koleksi** untuk menyegarkan data koleksi atau menguji respons proteksi JWT (`401`).

### 5. Creator Studio (`creator-studio.html`)
- Menyediakan manajemen konten media lengkap untuk akun ber-role `creator`:
  - **Read**: Memuat daftar media melalui `GET /api/creator-studio/media?page=...&search=...` dengan pencarian, tombol **Muat Ulang**, dan pagination.
  - **Create**: Isi form **Tambah Media Baru** (`title`, `type`, `genre`, `duration_minutes` opsional, dan `thumbnail` opsional), lalu klik **Simpan Media** (`POST /api/creator-studio/media`).
  - **Update**: Klik tombol **Edit** pada salah satu kartu media agar form berpindah ke *Edit Mode* lengkap dengan data lama dan pratinjau thumbnail aktif. Klik **Perbarui Media** untuk mengirim perubahan (`POST /api/creator-studio/media/{id}` dengan `_method=PATCH`), atau klik **Batal Edit** untuk kembali ke mode tambah.
  - **Delete**: Klik tombol **Hapus**, konfirmasi pada dialog `confirm(...)`, lalu media beserta thumbnail-nya akan dihapus melalui `DELETE /api/creator-studio/media/{id}`.

### 6. Upload Thumbnail (`FormData`) & Penayangan URL Gambar
- Form Creator Studio membungkus seluruh field termasuk berkas gambar `<input type="file" id="thumbnail" accept="image/*">` ke dalam objek `FormData`.
- Wrapper `apiFetch()` di `js/api.js` secara otomatis **tidak** menambahkan header `Content-Type: application/json` saat body berupa `FormData`, sehingga browser mengatur `multipart/form-data` beserta *boundary* secara valid.
- **Pratinjau & Batasan File**: Gambar yang dipilih langsung tampil pada kotak pratinjau beserta nama & ukuran file. Mengacu pada validasi backend (`StoreMediaRequest`), format yang didukung adalah **JPG, JPEG, PNG, atau WEBP** dengan ukuran maksimal **2MB**.
- Gambar yang tersimpan di backend ditayangkan kembali melalui properti `media.thumbnail_url` (berbasis `APP_URL=http://127.0.0.1:8000` dan symlink `public/storage`).

### 7. Loading State & Penanganan Error
- **Loading State**:
  - Tombol submit/aksi otomatis dinonaktifkan (`disabled = true`) dan menampilkan spinner + teks proses melalui `setButtonLoading()` selama request berlangsung, lalu dipulihkan kembali di blok `finally`.
  - Daftar katalog, koleksi, dan media studio menampilkan *skeleton shimmer cards* (`renderSkeletonCards()`) saat data sedang dimuat.
- **Penanganan Error**:
  - **422 Unprocessable Entity (Validasi Form)**: Pesan error dari `error.body.errors` dipetakan langsung ke bawah masing-masing field (`#error-name`, `#error-email`, `#error-password`, `#error-title`, `#error-type`, `#error-genre`, `#error-duration_minutes`, `#error-thumbnail`) beserta highlight `.is-invalid`.
  - **403 Forbidden (Akses Ditolak Backend)**: Jika role tidak berizin (misalnya `localStorage` dimanipulasi), aplikasi menampilkan banner error *"Akses ditolak (403)"* dengan aman tanpa crash.
  - **401 Unauthorized (Sesi Berakhir)**: `apiFetch()` memanggil `handleExpiredSession()` yang menghapus `token`, `userRole`, dan `user` dari `localStorage`, menyimpan pesan peringatan sesi berakhir, lalu mengalihkan ke `./login.html`.
  - **409 Conflict & Network Error**: Duplikasi koleksi (`409`) ditangani dengan notifikasi toast dan sinkronisasi ulang; gangguan koneksi server menampilkan panel error dengan tombol **Coba Muat Ulang**.

---

## Alur Kerja Aplikasi (End-to-End Flow)

```mermaid
flowchart TD
    A["Buka index.html (Mode Tamu)"] --> B["Muat Katalog Publik GET /api/media"]
    B --> C{"Sudah Login?"}
    C -- "Belum (Guest)" --> D["Jelajahi Katalog, Cari & Pagination"]
    D --> E["Login / Register (login.html / register.html)"]
    E --> F["Simpan token, userRole & user ke Local Storage"]
    F --> C

    C -- "Role: user" --> G["Navbar Tanpa Menu Creator Studio"]
    G --> H["Kelola Koleksi Pribadi (GET / POST / DELETE)"]
    G --> I["Uji Akses Langsung creator-studio.html"]
    I --> J["Route Guard Menolak & Redirect ke login.html"]

    C -- "Role: creator" --> K["Menu Creator Studio Muncul di Navbar"]
    K --> L["Buka creator-studio.html (Lolos Route Guard)"]
    L --> M["CRUD Media + Upload FormData & Validasi 422"]

    H --> N{"Token Dihapus / Expired?"}
    M --> N
    N -- "Ya (HTTP 401)" --> O["handleExpiredSession: Clear Storage & Redirect login.html"]
    N -- "Klik Logout" --> P["POST /api/auth/logout -> Clear Storage -> login.html"]
```

### Rincian Skenario Pengujian End-to-End
1. **Alur Tamu (Guest)**:
   - Buka `index.html` tanpa login → katalog media tampil, pencarian & pagination aktif, menu **Creator Studio** tidak tampil, dan section Koleksi menampilkan ajakan masuk/daftar.
2. **Alur Pengguna (`user`)**:
   - Login menggunakan akun `althof@flipplay.test` → badge role `user` tampil di navbar, menu **Creator Studio** tetap tersembunyi.
   - Simpan dan hapus media pada section **Koleksi Pribadi Saya**.
   - **Uji Route Guard**: Ketik langsung URL `creator-studio.html` di browser → layar **Akses Ditolak** muncul dan otomatis diarahkan kembali ke `login.html`.
   - **Uji 403 Backend**: Ubah `userRole` di `Local Storage` DevTools dari `user` menjadi `creator`, lalu buka `creator-studio.html` → API Laravel menolak dengan status `403 Forbidden` dan UI menampilkan pesan *"Akses ditolak (403)"* tanpa crash.
3. **Alur Kreator (`creator`)**:
   - Login menggunakan akun `creator@flipplay.test` → menu **Creator Studio** muncul di navbar.
   - Masuk ke `creator-studio.html` → uji validasi `422` dengan mengirim form kosong atau file non-gambar/terlalu besar, lalu tambahkan media baru beserta upload gambar `FormData`.
   - Klik **Edit** untuk memperbarui detail/thumbnail (`POST` + `_method=PATCH`), dan klik **Hapus** untuk menghapus media setelah konfirmasi.
4. **Alur Keamanan Sesi (401 & Logout)**:
   - Saat login, buka **DevTools → Application → Local Storage** lalu hapus key `token`.
   - Klik **Muat Ulang Koleksi** atau tombol aksi terproteksi lainnya → server membalas `401 Unauthorized` → `apiFetch` memicu `handleExpiredSession()`, membersihkan seluruh sesi, dan mengarahkan ke `login.html` dengan banner peringatan sesi berakhir.
   - Login kembali lalu klik **Logout** → `POST /api/auth/logout` dipanggil, `localStorage` dibersihkan, dan diarahkan ke `login.html` dengan notifikasi keluar berhasil.

---

## Ringkasan Endpoint API yang Dikonsumsi

Base URL default: `http://127.0.0.1:8000/api` (dikonfigurasi di `js/config.js`).

| Method | Endpoint | Auth | Role | Kegunaan di Frontend |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/media?page={n}&search={q}` | Tidak | Publik | Mengambil daftar katalog media publik, pencarian judul, dan metadata pagination (`js/home.js`). |
| `POST` | `/api/auth/register` | Tidak | Publik | Mendaftarkan akun pengguna baru dan menampilkan validasi 422 per field (`js/auth.js`). |
| `POST` | `/api/auth/login` | Tidak | Publik | Autentikasi email & password via `fetch` langsung untuk mendapatkan `access_token` dan data `user` (`js/auth.js`). |
| `POST` | `/api/auth/logout` | Ya (Bearer JWT) | `user`, `creator` | Mengakhiri sesi dan mem-blacklist token JWT aktif sebelum membersihkan `localStorage` (`js/api.js`). |
| `GET` | `/api/users/{id}/collection` | Ya (Bearer JWT) | `user`, `creator` | Menampilkan daftar koleksi pribadi pengguna serta menyinkronkan status tombol katalog (`js/home.js`). |
| `POST` | `/api/users/{id}/collection` | Ya (Bearer JWT) | `user`, `creator` | Menambahkan media (`media_id`) ke koleksi pribadi pengguna (`js/home.js`). |
| `DELETE` | `/api/users/{id}/collection/{mediaId}` | Ya (Bearer JWT) | `user`, `creator` | Menghapus media tertentu dari koleksi pribadi pengguna (`js/home.js`). |
| `GET` | `/api/creator-studio/media?page={n}&search={q}` | Ya (Bearer JWT) | `creator` | Mengambil daftar media di halaman Creator Studio dengan pencarian & pagination (`js/creator.js`). |
| `POST` | `/api/creator-studio/media` | Ya (Bearer JWT) | `creator` | Menambahkan media baru menggunakan `FormData` beserta unggahan file `thumbnail` (`js/creator.js`). |
| `POST` (`_method=PATCH`) | `/api/creator-studio/media/{id}` | Ya (Bearer JWT) | `creator` | Memperbarui data media dan/atau thumbnail melalui `FormData` (*Laravel Method Spoofing*) (`js/creator.js`). |
| `DELETE` | `/api/creator-studio/media/{id}` | Ya (Bearer JWT) | `creator` | Menghapus media beserta file thumbnail-nya secara permanen setelah konfirmasi (`js/creator.js`). |

---

## Struktur Folder Proyek

```text
frontend-flipplay/
├── .gitignore            # Mengabaikan file sistem lokal (.DS_Store, log, folder editor)
├── README.md             # Dokumentasi lengkap frontend FlipPlay (Modul 6 & Pra-UAP)
├── index.html            # Halaman utama katalog media publik, pencarian, pagination & koleksi user
├── login.html            # Halaman login dengan layout split card dan tombol akun demo cepat
├── register.html         # Halaman pendaftaran akun baru dengan validasi per field
├── creator-studio.html   # Halaman Creator Studio khusus role creator (CRUD + upload thumbnail)
├── css/
│   └── style.css         # Styling terpusat, variabel gradasi, kurva SVG, responsif & animasi
└── js/
    ├── config.js         # Konfigurasi terpusat API_BASE_URL
    ├── api.js            # Wrapper apiFetch, helper auth/localStorage, handleExpiredSession, logout & UI helper
    ├── animations.js     # Modul animasi scroll berbasis IntersectionObserver untuk elemen statis & dinamis
    ├── auth.js           # Logika halaman login dan register
    ├── home.js           # Logika katalog publik, pencarian, pagination, navigasi role & koleksi pribadi
    └── creator.js        # Route guard creator, daftar media studio, FormData Create/Update & Delete media
```

---

## Prasyarat, Konfigurasi & Cara Menjalankan

### Prasyarat
1. **MySQL** dalam keadaan aktif dan database `flipplay_api` sudah termigrasi serta terisi seeder (`php artisan migrate --seed`).
2. **Backend Laravel FlipPlay** berjalan di `http://127.0.0.1:8000` (`php artisan serve`), konfigurasi CORS mengizinkan origin frontend (`config/cors.php`), `APP_URL=http://127.0.0.1:8000` pada `.env`, dan symlink storage sudah dibuat (`php artisan storage:link`).
3. **Visual Studio Code** dengan ekstensi **Live Server** (Ritwick Dey) terpasang.

### 1. Clone Repository
```bash
git clone https://github.com/thvvsn/frontend-modul-6.git
cd frontend-modul-6
```

### 2. Konfigurasi Base URL API
Buka file `js/config.js` dan pastikan `API_BASE_URL` mengarah ke server backend Laravel yang aktif:
```js
const API_BASE_URL = 'http://127.0.0.1:8000/api';
```

### 3. Menjalankan Frontend dengan Live Server
1. Buka folder proyek di Visual Studio Code.
2. Klik kanan file `index.html`, lalu pilih **Open with Live Server** (atau klik tombol **Go Live** di status bar kanan bawah VS Code).
3. Aplikasi akan otomatis terbuka di browser pada `http://127.0.0.1:5500/index.html` atau `http://localhost:5500/index.html`.

---

## Akun Demo

Akun berikut tersedia sesuai seeder backend FlipPlay (juga dapat diisi langsung melalui tombol **Akun Demo Cepat** pada halaman `login.html`):

| Role | Email | Password | Hak Akses Utama |
| :--- | :--- | :--- | :--- |
| `user` | `althof@flipplay.test` | `password123` | Menjelajahi katalog publik dan mengelola Koleksi Pribadi (menu Creator Studio tersembunyi). |
| `creator` | `creator@flipplay.test` | `password123` | Seluruh akses `user` ditambah akses penuh ke **Creator Studio** (CRUD media & upload thumbnail). |
