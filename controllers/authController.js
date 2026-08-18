const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const KATEGORI_DEFAULT = [
  ['Gaji', 'pemasukan'],
  ['Bonus', 'pemasukan'],
  ['Makanan', 'pengeluaran'],
  ['Transportasi', 'pengeluaran'],
  ['Belanja', 'pengeluaran'],
  ['Tagihan', 'pengeluaran'],
];

exports.register = async (req, res) => {
  try {
    const { nama, email, password } = req.body;
    if (!nama || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter.' });
    }
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar. Silakan masuk.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (nama, email, password_hash) VALUES (?, ?, ?)',
      [nama, email, hash]
    );
    for (const [namaKategori, tipe] of KATEGORI_DEFAULT) {
      await pool.query(
        'INSERT INTO kategori (user_id, nama, tipe) VALUES (?, ?, ?)',
        [result.insertId, namaKategori, tipe]
      );
    }
    return res.status(201).json({ message: 'Registrasi berhasil. Silakan masuk.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'rahasia_default',
      { expiresIn: '7d' }
    );
    return res.json({
      message: 'Login berhasil.',
      token,
      user: { id: user.id, nama: user.nama, email: user.email },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.me = async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, nama, email, created_at FROM users WHERE id = ?',
    [req.userId]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
  res.json(rows[0]);
};
