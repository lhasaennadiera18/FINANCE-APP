const pool = require('../config/db');

exports.list = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tabungan WHERE user_id=? ORDER BY id DESC', [req.userId]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nama_target, target_jumlah, deadline } = req.body;
    if (!nama_target || !target_jumlah) {
      return res.status(400).json({ message: 'Nama target dan jumlah target wajib diisi.' });
    }
    const [result] = await pool.query(
      'INSERT INTO tabungan (user_id, nama_target, target_jumlah, jumlah_terkumpul, deadline) VALUES (?,?,?,0,?)',
      [req.userId, nama_target, target_jumlah, deadline || null]
    );
    res.status(201).json({ message: 'Target tabungan berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_target, target_jumlah, deadline } = req.body;
    const [result] = await pool.query(
      'UPDATE tabungan SET nama_target=?, target_jumlah=?, deadline=? WHERE id=? AND user_id=?',
      [nama_target, target_jumlah, deadline || null, id, req.userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Target tabungan tidak ditemukan.' });
    res.json({ message: 'Target tabungan berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM tabungan WHERE id=? AND user_id=?', [id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Target tabungan tidak ditemukan.' });
    res.json({ message: 'Target tabungan berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.setor = async (req, res) => {
  try {
    const { id } = req.params;
    const { jumlah } = req.body;
    if (!jumlah || jumlah <= 0) return res.status(400).json({ message: 'Jumlah setoran tidak valid.' });
    const [rows] = await pool.query('SELECT id FROM tabungan WHERE id=? AND user_id=?', [id, req.userId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Target tabungan tidak ditemukan.' });
    await pool.query('UPDATE tabungan SET jumlah_terkumpul = jumlah_terkumpul + ? WHERE id=?', [jumlah, id]);
    await pool.query('INSERT INTO tabungan_setoran (tabungan_id, jumlah) VALUES (?,?)', [id, jumlah]);
    res.json({ message: 'Setoran berhasil dicatat.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
