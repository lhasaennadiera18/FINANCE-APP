const pool = require('../config/db');

exports.summary = async (req, res) => {
  try {
    const { periode, dari, sampai } = req.query;
    let groupExpr = 'DATE(tanggal)';
    if (periode === 'bulanan') groupExpr = "DATE_FORMAT(tanggal, '%Y-%m')";
    if (periode === 'mingguan') groupExpr = 'YEARWEEK(tanggal, 3)';

    let sql = `SELECT ${groupExpr} AS label,
        SUM(CASE WHEN tipe='pemasukan' THEN jumlah ELSE 0 END) AS pemasukan,
        SUM(CASE WHEN tipe='pengeluaran' THEN jumlah ELSE 0 END) AS pengeluaran
      FROM transaksi WHERE user_id=?`;
    const params = [req.userId];
    if (dari) { sql += ' AND tanggal >= ?'; params.push(dari); }
    if (sampai) { sql += ' AND tanggal <= ?'; params.push(sampai); }
    sql += ' GROUP BY label ORDER BY label ASC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.perKategori = async (req, res) => {
  try {
    const { dari, sampai } = req.query;
    let sql = `SELECT k.nama AS kategori, t.tipe, SUM(t.jumlah) AS total
      FROM transaksi t LEFT JOIN kategori k ON k.id = t.kategori_id
      WHERE t.user_id=?`;
    const params = [req.userId];
    if (dari) { sql += ' AND t.tanggal >= ?'; params.push(dari); }
    if (sampai) { sql += ' AND t.tanggal <= ?'; params.push(sampai); }
    sql += ' GROUP BY k.nama, t.tipe ORDER BY total DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

exports.exportCsv = async (req, res) => {
  try {
    const { dari, sampai } = req.query;
    let sql = `SELECT t.tanggal, t.tipe, k.nama AS kategori, t.deskripsi, t.jumlah
      FROM transaksi t LEFT JOIN kategori k ON k.id = t.kategori_id WHERE t.user_id=?`;
    const params = [req.userId];
    if (dari) { sql += ' AND t.tanggal >= ?'; params.push(dari); }
    if (sampai) { sql += ' AND t.tanggal <= ?'; params.push(sampai); }
    sql += ' ORDER BY t.tanggal ASC';
    const [rows] = await pool.query(sql, params);

    let csv = 'Tanggal,Tipe,Kategori,Deskripsi,Jumlah\n';
    rows.forEach((r) => {
      csv += `${r.tanggal},${r.tipe},${r.kategori || ''},"${(r.deskripsi || '').replace(/"/g, '""')}",${r.jumlah}\n`;
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=laporan_keuangan.csv');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
