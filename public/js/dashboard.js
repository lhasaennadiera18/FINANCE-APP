let dashDonutChart;

async function initDashboard() {
  try {
    const data = await apiFetch('/dashboard/summary');
    if (!data) return;

    document.getElementById('dashSaldo').textContent = formatRupiah(data.saldo);
    document.getElementById('dashPemasukan').textContent = formatRupiah(data.total_pemasukan);
    document.getElementById('dashPengeluaran').textContent = formatRupiah(data.total_pengeluaran);
    document.getElementById('dashTabungan').textContent = formatRupiah(data.total_tabungan);
    document.getElementById('dashHutang').textContent = formatRupiah(data.total_hutang);
    document.getElementById('dashPiutang').textContent = formatRupiah(data.total_piutang);

    const tbody = document.getElementById('dashTransaksiTerbaru');
    tbody.innerHTML = data.transaksi_terbaru.map((t) => `
      <tr>
        <td>${new Date(t.tanggal).toLocaleDateString('id-ID')}</td>
        <td>${t.kategori_nama || '-'}</td>
        <td>${t.deskripsi || '-'}</td>
        <td><span class="badge-st ${t.tipe === 'pemasukan' ? 'b-hadir' : 'b-alpha'}">${t.tipe}</span></td>
        <td class="text-end fw-semibold">${formatRupiah(t.jumlah)}</td>
      </tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">Belum ada transaksi</td></tr>';

    if (typeof Chart !== 'undefined') {
      if (dashDonutChart) dashDonutChart.destroy();
      dashDonutChart = new Chart(document.getElementById('dashDonut'), {
        type: 'doughnut',
        data: {
          labels: ['Pemasukan', 'Pengeluaran'],
          datasets: [{ data: [data.total_pemasukan, data.total_pengeluaran], backgroundColor: ['#2D9C8F', '#E0654F'], borderWidth: 0 }],
        },
        options: { cutout: '70%', plugins: { legend: { position: 'bottom' } } },
      });
    }
  } catch (err) {
    console.error(err);
  }
}
