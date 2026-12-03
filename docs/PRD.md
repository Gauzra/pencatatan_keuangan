# Product Requirements Document (PRD)

## 1. Ringkasan

**Nama produk:** Cawang — Pencatatan Keuangan  
**Jenis produk:** Aplikasi web pencatatan keuangan usaha kecil  
**Status:** MVP untuk project challenge; beberapa laporan masih dihitung di sisi frontend.

Cawang membantu pemilik usaha mencatat transaksi secara terstruktur dan melihat ringkasan keuangan. Setiap transaksi terhubung dengan kategori dan jurnal debit-kredit. Data kategori serta transaksi dibatasi per pengguna.

## 2. Masalah

Pemilik usaha kecil sering mencatat pemasukan dan pengeluaran tanpa pemisahan periode, kategori, atau dampaknya terhadap kas dan modal. Hal ini menyulitkan pemantauan transaksi dan penyusunan laporan sederhana.

## 3. Tujuan

- Memudahkan pengguna memasukkan dan meninjau transaksi usaha.
- Mengelompokkan transaksi menggunakan kategori yang terhubung ke akun.
- Membentuk jurnal debit-kredit secara konsisten untuk transaksi yang dicatat.
- Menyajikan ringkasan dashboard dan laporan keuangan berbasis periode.
- Menjaga data setiap pengguna tetap terpisah.

## 4. Pengguna

Pemilik atau pengelola usaha kecil yang perlu mencatat transaksi kas/bank dan memantau hasil usaha tanpa harus mengelola jurnal secara manual.

## 5. Cakupan MVP

### Autentikasi dan data pengguna

- Pengguna dapat mendaftar, login, melihat sesi pengguna aktif, dan logout.
- Kategori dan transaksi dimiliki oleh pengguna yang membuatnya.
- Pengguna hanya dapat membaca atau mengubah data miliknya.

### Pencatatan transaksi

- Data transaksi meliputi tanggal, kategori, nominal, metode pembayaran, dan keterangan.
- Jenis transaksi meliputi pemasukan, pengeluaran, modal awal, setoran modal, dan prive.
- Transaksi yang berhasil dicatat menghasilkan jurnal debit dan kredit berdasarkan akun kategori.
- Pengguna dapat melihat, mengubah, dan menghapus transaksi sesuai aturan yang berlaku pada aplikasi.

### Dashboard

- Menampilkan pemasukan, pengeluaran, saldo kas, dan laba bersih.
- Menyediakan filter tanggal mulai dan akhir.
- Perubahan transaksi harus tercermin setelah data dashboard dimuat ulang.

### Laporan

- Laba rugi menyajikan pendapatan, beban, dan laba/rugi bersih dalam periode.
- Arus kas mengelompokkan arus kas ke aktivitas operasi, investasi, dan pendanaan.
- Perubahan modal menunjukkan saldo awal, perubahan selama periode, laba/rugi, prive, dan saldo akhir.
- Neraca menyajikan aset, liabilitas, dan ekuitas pada periode yang dipilih.
- Laporan menyediakan filter rentang tanggal yang konsisten.
- Prive merupakan pengurang ekuitas pemilik; prive tidak dicatat sebagai beban pada laba rugi.

## 6. Aturan akuntansi produk

- Setiap jurnal harus seimbang: total debit sama dengan total kredit.
- Modal awal dan setoran modal menambah kas/bank serta ekuitas, bukan pendapatan usaha.
- Prive mengurangi kas/bank dan ekuitas, bukan beban usaha.
- Pemasukan dan pengeluaran operasional memengaruhi laba rugi sesuai akun yang dipetakan pada kategori.
- Saldo kas dihitung dari saldo awal ditambah penerimaan kas dikurangi pengeluaran kas sesuai transaksi yang sudah diposting.
- Filter periode bersifat inklusif terhadap tanggal awal dan tanggal akhir.
- Pengguna tidak boleh melihat atau mengubah transaksi pengguna lain.

## 7. Alur utama

1. Pengguna mendaftar atau login.
2. Sistem menyediakan kategori awal untuk pengguna.
3. Pengguna mencatat transaksi dengan memilih tanggal, kategori, metode pembayaran, nominal, dan keterangan.
4. Backend menyimpan transaksi dan membuat jurnalnya.
5. Dashboard serta halaman transaksi memuat data pengguna.
6. Pengguna memilih periode untuk melihat laporan yang relevan.

## 8. Kebutuhan nonfungsional

- Antarmuka web responsif dan berbahasa Indonesia.
- Backend menyediakan API Laravel dan validasi input.
- SQLite digunakan sebagai database lokal untuk setup dan demo.
- Password disimpan melalui hashing framework; autentikasi menggunakan sesi.
- Rahasia konfigurasi dan database lokal tidak dimasukkan ke repository.

## 9. Di luar cakupan saat ini

- Multi-cabang dan multi-usaha.
- Persediaan, POS, faktur, rekonsiliasi bank, dan integrasi pembayaran.
- Ekspor laporan PDF/Excel.
- Endpoint laporan backend khusus.
- Manajemen hak akses selain pemilik akun.
- Deployment dan pengelolaan rahasia produksi.

## 10. Catatan implementasi dan batasan saat ini

- React berada di `frontend/`; Laravel berada di `backend/`.
- API transaksi, kategori, autentikasi, dan ringkasan dashboard tersedia pada backend.
- Endpoint laporan khusus belum didefinisikan; perhitungan tampilan laporan saat ini dilakukan di frontend dari data transaksi yang diambil dari API.
- Seeder membuat bagan akun dan kategori awal untuk pengguna yang sudah ada; pengguna baru dapat membuat akun melalui halaman Register.
- PRD ini mendokumentasikan cakupan project saat ini dan tidak menyatakan bahwa laporan telah diverifikasi sebagai kepatuhan penuh terhadap standar akuntansi atau kebutuhan pajak.

