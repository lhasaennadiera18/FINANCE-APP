const pool = require('../config/db');

exports.list = async (req, res) => {
  try {
    const now = new Date();
    const bulan = req.query.bulan || now.getMonth() + 1;
    const tahun = req.query.tahun || now.getFullYear();
    const [rows] = await pool.query(
      `SELECT b.*, k.nama AS kategori_nama,
         COALESCE((SELECT SUM(tr.jumlah) FROM transaksi tr
           WHERE tr.user_id = b.user_id AND tr.kategori_id = b.kategori_id
           AND tr.tipe = 'pengeluaran'
           AND MONTH(tr.tanggal) = b.bulan AND YEAR(tr.tanggal) = b.tahun), 0) AS terpakai
       FROM budget b
       LEFT JOIN kategori k ON k.id = b.kategori_id
       WHERE b.user_id = ? AND b.bulan = ? AND b.tahun = ?
       ORDER BY b.id DESC`,
      [req.userId, bulan, tahun]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { kategori_id, jumlah_budget, periode } = req.body;
    if (!kategori_id || !jumlah_budget) {
      return res.status(400).json({ message: 'Kategori dan jumlah budget wajib diisi.' });
    }
    const now = new Date();
    const [result] = await pool.query(
      'INSERT INTO budget (user_id, kategori_id, jumlah_budget, periode, bulan, tahun) VALUES (?,?,?,?,?,?)',
      [req.userId, kategori_id, jumlah_budget, periode || 'bulanan', now.getMonth() + 1, now.getFullYear()]
    );
    res.status(201).json({ message: 'Budget berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { jumlah_budget, periode } = req.body;
    const [result] = await pool.query(
      'UPDATE budget SET jumlah_budget=?, periode=? WHERE id=? AND user_id=?',
      [jumlah_budget, periode, id, req.userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Budget tidak ditemukan.' });
    res.json({ message: 'Budget berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM budget WHERE id=? AND user_id=?', [id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Budget tidak ditemukan.' });
    res.json({ message: 'Budget berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
