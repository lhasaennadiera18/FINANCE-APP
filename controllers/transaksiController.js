const pool = require('../config/db');

exports.list = async (req, res) => {
  try {
    const { kategori_id, tipe, q, dari, sampai } = req.query;
    let sql = `SELECT t.*, k.nama AS kategori_nama FROM transaksi t
               LEFT JOIN kategori k ON k.id = t.kategori_id
               WHERE t.user_id = ?`;
    const params = [req.userId];
    if (kategori_id) { sql += ' AND t.kategori_id = ?'; params.push(kategori_id); }
    if (tipe) { sql += ' AND t.tipe = ?'; params.push(tipe); }
    if (q) { sql += ' AND t.deskripsi LIKE ?'; params.push(`%${q}%`); }
    if (dari) { sql += ' AND t.tanggal >= ?'; params.push(dari); }
    if (sampai) { sql += ' AND t.tanggal <= ?'; params.push(sampai); }
    sql += ' ORDER BY t.tanggal DESC, t.id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { kategori_id, jumlah, tipe, deskripsi, tanggal } = req.body;
    if (!jumlah || !tipe || !tanggal) {
      return res.status(400).json({ message: 'Jumlah, tipe, dan tanggal wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO transaksi (user_id, kategori_id, jumlah, tipe, deskripsi, tanggal) VALUES (?,?,?,?,?,?)',
      [req.userId, kategori_id || null, jumlah, tipe, deskripsi || '', tanggal]
    );
    res.status(201).json({ message: 'Transaksi berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { kategori_id, jumlah, tipe, deskripsi, tanggal } = req.body;
    const [result] = await pool.query(
      `UPDATE transaksi SET kategori_id=?, jumlah=?, tipe=?, deskripsi=?, tanggal=?
       WHERE id=? AND user_id=?`,
      [kategori_id || null, jumlah, tipe, deskripsi || '', tanggal, id, req.userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });
    res.json({ message: 'Transaksi berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM transaksi WHERE id=? AND user_id=?', [id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });
    res.json({ message: 'Transaksi berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
