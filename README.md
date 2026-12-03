# Cawang — Pencatatan Keuangan

Aplikasi pencatatan keuangan sederhana untuk usaha kecil. Frontend menggunakan React + Vite, backend menggunakan Laravel API, dan database lokal menggunakan SQLite.

## Fitur

- Register, login, dan logout dengan sesi Laravel.
- Kategori transaksi per pengguna.
- Pencatatan pemasukan, pengeluaran, modal awal, setoran modal, dan prive.
- Jurnal debit-kredit dibuat untuk transaksi.
- Dashboard dengan filter rentang tanggal.
- Laporan laba rugi, arus kas, perubahan modal, dan neraca dengan filter periode.
- Data transaksi dan kategori dipisahkan berdasarkan pengguna.

## Kebutuhan

- PHP **8.4.1 atau lebih baru** dan ekstensi `pdo_sqlite`.
- Composer 2.
- Node.js 20.19+ atau 22.12+ dan npm.

Versi PHP mengikuti kebutuhan dependency pada `composer.lock`. Pastikan terminal memakai PHP yang sama dengan Laragon jika kamu menjalankannya melalui Laragon.

## Menjalankan di Windows PowerShell

Buka dua terminal dari folder utama repository.

### 1. Siapkan backend

```powershell
cd backend
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
if (!(Test-Path database/database.sqlite)) { New-Item database/database.sqlite -ItemType File }
php artisan migrate --seed
php artisan serve --host 127.0.0.1 --port 8000
```

Perintah di atas hanya menyalin `.env.example` jika `.env` belum ada. Pastikan `.env` memakai `DB_CONNECTION=sqlite`. Migrasi membuat tabel aplikasi dan tabel pendukung untuk sesi, cache, serta antrean.

### 2. Siapkan frontend

Di terminal kedua:

```powershell
cd frontend
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`. Vite meneruskan request `/api` ke backend di `http://127.0.0.1:8000`.

## Catatan

- `backend/.env` dan database SQLite lokal tidak untuk diunggah ke GitHub. Gunakan `backend/.env.example` sebagai template konfigurasi.
- Endpoint laporan khusus belum tersedia di backend; tampilan laporan React saat ini menghitung laporan dari transaksi yang dimuat melalui API.
- Lihat [docs/PRD.md](docs/PRD.md) untuk kebutuhan produk dan cakupan fitur.

