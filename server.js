require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const transaksiRoutes = require('./routes/transaksiRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const laporanRoutes = require('./routes/laporanRoutes');
const tabunganRoutes = require('./routes/tabunganRoutes');
const hutangPiutangRoutes = require('./routes/hutangPiutangRoutes');
const pengaturanRoutes = require('./routes/pengaturanRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/tabungan', tabunganRoutes);
app.use('/api/hutang-piutang', hutangPiutangRoutes);
app.use('/api/pengaturan', pengaturanRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
