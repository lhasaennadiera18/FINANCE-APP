const bcrypt = require('bcryptjs');
const pool = require('../config/db');

exports.updateProfile = async (req, res) => {
  try {
    const { nama, email } = req.body;
    if (!nama || !email) return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
    await pool.query('UPDATE users SET nama=?, email=? WHERE id=?', [nama, email, req.userId]);
    res.json({ message: 'Profil berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { password_lama, password_baru } = req.body;
    if (!password_lama || !password_baru) {
      return res.status(400).json({ message: 'Password lama dan baru wajib diisi.' });
    }
    if (password_baru.length < 6) {
      return res.status(400).json({ message: 'Password baru minimal 6 karakter.' });
    }
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE id=?', [req.userId]);
    const match = await bcrypt.compare(password_lama, rows[0].password_hash);
    if (!match) return res.status(401).json({ message: 'Password lama salah.' });
    const hash = await bcrypt.hash(password_baru, 10);
    await pool.query('UPDATE users SET password_hash=? WHERE id=?', [hash, req.userId]);
    res.json({ message: 'Password berhasil diubah.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.listKategori = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM kategori WHERE user_id=? ORDER BY tipe, nama', [req.userId]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.createKategori = async (req, res) => {
  try {
    const { nama, tipe } = req.body;
    if (!nama || !tipe) return res.status(400).json({ message: 'Nama dan tipe kategori wajib diisi.' });
    const [result] = await pool.query('INSERT INTO kategori (user_id, nama, tipe) VALUES (?,?,?)', [req.userId, nama, tipe]);
    res.status(201).json({ message: 'Kategori berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.removeKategori = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM kategori WHERE id=? AND user_id=?', [id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
    res.json({ message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.backup = async (req, res) => {
  try {
    const userId = req.userId;
    const [transaksi] = await pool.query('SELECT * FROM transaksi WHERE user_id=?', [userId]);
    const [budget] = await pool.query('SELECT * FROM budget WHERE user_id=?', [userId]);
    const [tabungan] = await pool.query('SELECT * FROM tabungan WHERE user_id=?', [userId]);
    const [hutangPiutang] = await pool.query('SELECT * FROM hutang_piutang WHERE user_id=?', [userId]);
    const [kategori] = await pool.query('SELECT * FROM kategori WHERE user_id=?', [userId]);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=backup_data.json');
    res.send(JSON.stringify({ transaksi, budget, tabungan, hutangPiutang, kategori }, null, 2));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
