const pool = require('../config/db');

exports.list = async (req, res) => {
  try {
    const { tipe, status } = req.query;
    let sql = 'SELECT * FROM hutang_piutang WHERE user_id=?';
    const params = [req.userId];
    if (tipe) { sql += ' AND tipe=?'; params.push(tipe); }
    if (status) { sql += ' AND status=?'; params.push(status); }
    sql += ' ORDER BY jatuh_tempo ASC, id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { tipe, nama_pihak, jumlah, jatuh_tempo, deskripsi } = req.body;
    if (!tipe || !nama_pihak || !jumlah) {
      return res.status(400).json({ message: 'Tipe, nama pihak, dan jumlah wajib diisi.' });
    }
    const [result] = await pool.query(
      `INSERT INTO hutang_piutang (user_id, tipe, nama_pihak, jumlah, status, jatuh_tempo, deskripsi)
       VALUES (?,?,?,?,'belum',?,?)`,
      [req.userId, tipe, nama_pihak, jumlah, jatuh_tempo || null, deskripsi || '']
    );
    res.status(201).json({ message: 'Data berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_pihak, jumlah, jatuh_tempo, deskripsi } = req.body;
    const [result] = await pool.query(
      'UPDATE hutang_piutang SET nama_pihak=?, jumlah=?, jatuh_tempo=?, deskripsi=? WHERE id=? AND user_id=?',
      [nama_pihak, jumlah, jatuh_tempo || null, deskripsi || '', id, req.userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Data tidak ditemukan.' });
    res.json({ message: 'Data berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT status FROM hutang_piutang WHERE id=? AND user_id=?', [id, req.userId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Data tidak ditemukan.' });
    const newStatus = rows[0].status === 'lunas' ? 'belum' : 'lunas';
    await pool.query('UPDATE hutang_piutang SET status=? WHERE id=?', [newStatus, id]);
    res.json({ message: `Status diubah menjadi ${newStatus}.`, status: newStatus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM hutang_piutang WHERE id=? AND user_id=?', [id, req.userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Data tidak ditemukan.' });
    res.json({ message: 'Data berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
