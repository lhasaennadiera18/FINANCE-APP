# DompetKu — Aplikasi Keuangan Pribadi

Full-stack: **Node.js + Express** (backend) & **MySQL** (database), frontend **HTML + Bootstrap 5 + Chart.js**.
Alurnya mengikuti flowchart: Landing Page → Auth (Login/Register) → Dashboard → Transaksi, Budget, Laporan, Tabungan, Hutang/Piutang, Pengaturan → Logout.

## 1. Prasyarat
- Node.js versi 18 ke atas
- MySQL / MariaDB aktif di komputer/server

## 2. Instalasi

```bash
cd finance-app
npm install
```

## 3. Setup Database

1. Buka MySQL (via terminal `mysql -u root -p` atau lewat phpMyAdmin/HeidiSQL).
2. Jalankan isi file `db/schema.sql` — ini otomatis membuat database `finance_app` beserta semua tabelnya.

```bash
mysql -u root -p < db/schema.sql
```

## 4. Konfigurasi Environment

Salin `.env.example` menjadi `.env`, lalu isi sesuai kredensial MySQL-mu:

```bash
cp .env.example .env
```

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=isi_password_mysql_kamu
DB_NAME=finance_app
JWT_SECRET=ganti_dengan_teks_acak_yang_panjang
```

## 5. Menjalankan Aplikasi

```bash
npm start
```

Lalu buka `http://localhost:3000` di browser.

## 6. Struktur Alur (sesuai flowchart)

- **Landing Page** (`index.html`) — jika sudah login, otomatis diarahkan ke Dashboard.
- **Halaman Auth** (`login.html`, `register.html`) — validasi data, jika gagal tetap di halaman auth.
- **Dashboard** (`app.html`) — ringkasan saldo, pemasukan/pengeluaran, tabungan, hutang/piutang.
- **6 Modul** dapat diakses dari sidebar setelah login:
  - Transaksi — tambah/edit/hapus/filter/cari
  - Budget — atur batas belanja per kategori + progress bar
  - Laporan — grafik tren & per kategori, ekspor CSV
  - Tabungan — target + setoran progresif
  - Hutang/Piutang — catat & tandai status lunas
  - Pengaturan — profil, ubah password, kelola kategori, backup data (JSON)
- **Logout** — menghapus sesi dan kembali ke Landing Page.

## 7. Struktur Folder

```
finance-app/
├── server.js              # entry point Express
├── config/db.js           # koneksi MySQL
├── middleware/auth.js     # verifikasi JWT
├── controllers/           # logika tiap modul
├── routes/                # endpoint API tiap modul
├── db/schema.sql          # skema database
└── public/                # frontend (HTML, CSS, JS)
    ├── index.html          # landing page
    ├── login.html / register.html
    ├── app.html            # dashboard + semua modul (SPA)
    ├── css/style.css
    └── js/                 # logic tiap modul + api.js (helper fetch)
```

## Catatan Keamanan untuk Produksi
- Ganti `JWT_SECRET` dengan nilai acak yang kuat, jangan gunakan nilai contoh.
- Aktifkan HTTPS jika di-deploy ke server publik.
- Password sudah di-hash dengan bcrypt sebelum disimpan — jangan pernah menyimpan password polos.
