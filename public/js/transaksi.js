let kategoriCacheTransaksi = [];

async function initTransaksi() {
  await loadKategoriUntukTransaksi();
  document.getElementById('formTransaksi').addEventListener('submit', submitTransaksi);
  document.getElementById('filterTipeTransaksi').addEventListener('change', renderTransaksiList);
  document.getElementById('searchTransaksi').addEventListener('input', renderTransaksiList);
  document.getElementById('btnTambahTransaksi').addEventListener('click', () => openTransaksiModal());
  renderTransaksiList();
}

async function loadKategoriUntukTransaksi() {
  kategoriCacheTransaksi = (await apiFetch('/pengaturan/kategori')) || [];
  const sel = document.getElementById('inputKategoriTransaksi');
  sel.innerHTML = kategoriCacheTransaksi.map((k) => `<option value="${k.id}">${k.nama} (${k.tipe})</option>`).join('');
}

async function renderTransaksiList() {
  const tipe = document.getElementById('filterTipeTransaksi').value;
  const q = document.getElementById('searchTransaksi').value;
  const params = new URLSearchParams();
  if (tipe) params.set('tipe', tipe);
  if (q) params.set('q', q);
  const rows = (await apiFetch('/transaksi?' + params.toString())) || [];
  const tbody = document.getElementById('transaksiTbody');
  tbody.innerHTML = rows.map((t) => `
    <tr>
      <td>${new Date(t.tanggal).toLocaleDateString('id-ID')}</td>
      <td>${t.kategori_nama || '-'}</td>
      <td>${t.deskripsi || '-'}</td>
      <td><span class="badge-st ${t.tipe === 'pemasukan' ? 'b-hadir' : 'b-alpha'}">${t.tipe}</span></td>
      <td class="text-end">${formatRupiah(t.jumlah)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-light" onclick='openTransaksiModal(${JSON.stringify(t).replace(/'/g, "&#39;")})'>Edit</button>
        <button class="btn btn-sm btn-light text-danger" onclick="hapusTransaksi(${t.id})">Hapus</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-3">Tidak ada transaksi</td></tr>';
}

function openTransaksiModal(t) {
  document.getElementById('formTransaksi').reset();
  document.getElementById('transaksiId').value = t ? t.id : '';
  document.getElementById('transaksiModalLabel').textContent = t ? 'Edit Transaksi' : 'Tambah Transaksi';
  if (t) {
    document.getElementById('inputKategoriTransaksi').value = t.kategori_id;
    document.getElementById('inputJumlahTransaksi').value = t.jumlah;
    document.getElementById('inputTipeTransaksi').value = t.tipe;
    document.getElementById('inputDeskripsiTransaksi').value = t.deskripsi || '';
    document.getElementById('inputTanggalTransaksi').value = String(t.tanggal).slice(0, 10);
  } else {
    document.getElementById('inputTanggalTransaksi').value = new Date().toISOString().slice(0, 10);
  }
  new bootstrap.Modal(document.getElementById('transaksiModal')).show();
}

async function submitTransaksi(e) {
  e.preventDefault();
  const id = document.getElementById('transaksiId').value;
  const body = {
    kategori_id: document.getElementById('inputKategoriTransaksi').value,
    jumlah: document.getElementById('inputJumlahTransaksi').value,
    tipe: document.getElementById('inputTipeTransaksi').value,
    deskripsi: document.getElementById('inputDeskripsiTransaksi').value,
    tanggal: document.getElementById('inputTanggalTransaksi').value,
  };
  try {
    if (id) await apiFetch('/transaksi/' + id, { method: 'PUT', body: JSON.stringify(body) });
    else await apiFetch('/transaksi', { method: 'POST', body: JSON.stringify(body) });
    bootstrap.Modal.getInstance(document.getElementById('transaksiModal')).hide();
    renderTransaksiList();
  } catch (err) {
    alert(err.message);
  }
}

async function hapusTransaksi(id) {
  if (!confirm('Hapus transaksi ini?')) return;
  await apiFetch('/transaksi/' + id, { method: 'DELETE' });
  renderTransaksiList();
}
