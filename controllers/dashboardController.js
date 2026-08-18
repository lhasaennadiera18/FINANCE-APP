const pool = require('../config/db');

exports.summary = async (req, res) => {
  try {
    const userId = req.userId;
    const now = new Date();
    const bulan = now.getMonth() + 1;
    const tahun = now.getFullYear();

    const [[totals]] = await pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN tipe='pemasukan' THEN jumlah ELSE 0 END),0) AS total_pemasukan,
        COALESCE(SUM(CASE WHEN tipe='pengeluaran' THEN jumlah ELSE 0 END),0) AS total_pengeluaran
       FROM transaksi WHERE user_id=? AND MONTH(tanggal)=? AND YEAR(tanggal)=?`,
      [userId, bulan, tahun]
    );

    const [[tabunganTotal]] = await pool.query(
      'SELECT COALESCE(SUM(jumlah_terkumpul),0) AS total_tabungan FROM tabungan WHERE user_id=?',
      [userId]
    );

    const [[hpTotal]] = await pool.query(
      `SELECT
        COALESCE(SUM(CASE WHEN tipe='hutang' AND status='belum' THEN jumlah ELSE 0 END),0) AS total_hutang,
        COALESCE(SUM(CASE WHEN tipe='piutang' AND status='belum' THEN jumlah ELSE 0 END),0) AS total_piutang
       FROM hutang_piutang WHERE user_id=?`,
      [userId]
    );

    const [transaksiTerbaru] = await pool.query(
      `SELECT t.*, k.nama AS kategori_nama FROM transaksi t
       LEFT JOIN kategori k ON k.id = t.kategori_id
       WHERE t.user_id=? ORDER BY t.tanggal DESC, t.id DESC LIMIT 5`,
      [userId]
    );

    res.json({
      total_pemasukan: totals.total_pemasukan,
      total_pengeluaran: totals.total_pengeluaran,
      saldo: totals.total_pemasukan - totals.total_pengeluaran,
      total_tabungan: tabunganTotal.total_tabungan,
      total_hutang: hpTotal.total_hutang,
      total_piutang: hpTotal.total_piutang,
      transaksi_terbaru: transaksiTerbaru,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};
