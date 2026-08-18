let laporanLineChart, laporanKategoriChart;

async function initLaporan() {
  document.getElementById('btnTerapkanLaporan').addEventListener('click', loadLaporan);
  document.getElementById('btnExportCsv').addEventListener('click', exportLaporanCsv);
  loadLaporan();
}

function laporanQuery() {
  const periode = document.getElementById('filterPeriodeLaporan').value;
  const dari = document.getElementById('filterDariLaporan').value;
  const sampai = document.getElementById('filterSampaiLaporan').value;
  const params = new URLSearchParams({ periode });
  if (dari) params.set('dari', dari);
  if (sampai) params.set('sampai', sampai);
  return params.toString();
}

async function loadLaporan() {
  const summary = (await apiFetch('/laporan/summary?' + laporanQuery())) || [];
  const perKategori = (await apiFetch('/laporan/per-kategori?' + laporanQuery())) || [];

  if (typeof Chart === 'undefined') return;

  if (laporanLineChart) laporanLineChart.destroy();
  laporanLineChart = new Chart(document.getElementById('laporanLineChart'), {
    type: 'line',
    data: {
      labels: summary.map((s) => String(s.label)),
      datasets: [
        { label: 'Pemasukan', data: summary.map((s) => s.pemasukan), borderColor: '#2D9C8F', backgroundColor: 'rgba(45,156,143,.12)', tension: 0.3, fill: true },
        { label: 'Pengeluaran', data: summary.map((s) => s.pengeluaran), borderColor: '#E0654F', backgroundColor: 'rgba(224,101,79,.12)', tension: 0.3, fill: true },
      ],
    },
    options: { plugins: { legend: { position: 'bottom' } } },
  });

  if (laporanKategoriChart) laporanKategoriChart.destroy();
  const pengeluaranKategori = perKategori.filter((k) => k.tipe === 'pengeluaran');
  laporanKategoriChart = new Chart(document.getElementById('laporanKategoriChart'), {
    type: 'doughnut',
    data: {
      labels: pengeluaranKategori.map((k) => k.kategori || 'Tanpa kategori'),
      datasets: [{
        data: pengeluaranKategori.map((k) => k.total),
        backgroundColor: ['#2D9C8F', '#E8A94D', '#4C7CE0', '#E0654F', '#8B7FD1', '#5CB8B2'],
        borderWidth: 0,
      }],
    },
    options: { cutout: '65%', plugins: { legend: { position: 'bottom' } } },
  });
}

async function exportLaporanCsv() {
  try {
    const res = await fetch('/api/laporan/export?' + laporanQuery(), {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan_keuangan.csv';
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert('Gagal mengekspor laporan.');
  }
}
