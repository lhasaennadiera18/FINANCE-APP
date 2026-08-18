-- Jalankan file ini di MySQL untuk membuat database & tabel
CREATE DATABASE IF NOT EXISTS finance_app CHARACTER SET utf8mb4;
USE finance_app;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kategori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  tipe ENUM('pemasukan','pengeluaran') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS transaksi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  kategori_id INT,
  jumlah DECIMAL(14,2) NOT NULL,
  tipe ENUM('pemasukan','pengeluaran') NOT NULL,
  deskripsi VARCHAR(255),
  tanggal DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS budget (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  kategori_id INT NOT NULL,
  jumlah_budget DECIMAL(14,2) NOT NULL,
  periode ENUM('bulanan','mingguan') DEFAULT 'bulanan',
  bulan INT NOT NULL,
  tahun INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tabungan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  nama_target VARCHAR(150) NOT NULL,
  target_jumlah DECIMAL(14,2) NOT NULL,
  jumlah_terkumpul DECIMAL(14,2) DEFAULT 0,
  deadline DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tabungan_setoran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tabungan_id INT NOT NULL,
  jumlah DECIMAL(14,2) NOT NULL,
  tanggal TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tabungan_id) REFERENCES tabungan(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hutang_piutang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  tipe ENUM('hutang','piutang') NOT NULL,
  nama_pihak VARCHAR(150) NOT NULL,
  jumlah DECIMAL(14,2) NOT NULL,
  status ENUM('lunas','belum') DEFAULT 'belum',
  jatuh_tempo DATE,
  deskripsi VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
