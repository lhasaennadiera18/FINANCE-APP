async function initHutangPiutang() {
  document.getElementById('formHutangPiutang').addEventListener('submit', submitHutangPiutang);
  document.getElementById('btnTambahHutangPiutang').addEventListener('click', () => {
    document.getElementById('formHutangPiutang').reset();
    new bootstrap.Modal(document.getElementById('hutangPiutangModal')).show();
  });
  document.getElementById('filterTipeHP').addEventListener('change', renderHutangPiutangList);
  document.getElementById('filterStatusHP').addEventListener('change', renderHutangPiutangList);
  renderHutangPiutangList();
}

async function renderHutangPiutangList() {
  const tipe = document.getElementById('filterTipeHP').value;
  const status = document.getElementById('filterStatusHP').value;
  const params = new URLSearchParams();
  if (tipe) params.set('tipe', tipe);
  if (status) params.set('status', status);
  const rows = (await apiFetch('/hutang-piutang?' + params.toString())) || [];
  const tbody = document.getElementById('hpTbody');
  tbody.innerHTML = rows.map((h) => `
    <tr>
      <td><span class="badge-st ${h.tipe === 'hutang' ? 'b-alpha' : 'b-hadir'}">${h.tipe}</span></td>
      <td>${h.nama_pihak}</td>
      <td>${formatRupiah(h.jumlah)}</td>
      <td>${h.jatuh_tempo ? new Date(h.jatuh_tempo).toLocaleDateString('id-ID') : '-'}</td>
      <td><span class="badge-st ${h.status === 'lunas' ? 'b-hadir' : 'b-sakit'}">${h.status}</span></td>
      <td class="text-end">
        <button class="btn btn-sm btn-light" onclick="toggleStatusHP(${h.id})">${h.status === 'lunas' ? 'Batal Lunas' : 'Tandai Lunas'}</button>
        <button class="btn btn-sm btn-light text-danger" onclick="hapusHP(${h.id})">Hapus</button>
      </td>
    </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-3">Belum ada data</td></tr>';
}

async function submitHutangPiutang(e) {
  e.preventDefault();
  const body = {
    tipe: document.getElementById('inputTipeHP').value,
    nama_pihak: document.getElementById('inputNamaPihakHP').value,
    jumlah: document.getElementById('inputJumlahHP').value,
    jatuh_tempo: document.getElementById('inputJatuhTempoHP').value || null,
    deskripsi: document.getElementById('inputDeskripsiHP').value,
  };
  try {
    await apiFetch('/hutang-piutang', { method: 'POST', body: JSON.stringify(body) });
    bootstrap.Modal.getInstance(document.getElementById('hutangPiutangModal')).hide();
    renderHutangPiutangList();
  } catch (err) {
    alert(err.message);
  }
}

async function toggleStatusHP(id) {
  await apiFetch('/hutang-piutang/' + id + '/status', { method: 'PATCH' });
  renderHutangPiutangList();
}

async function hapusHP(id) {
  if (!confirm('Hapus data ini?')) return;
  await apiFetch('/hutang-piutang/' + id, { method: 'DELETE' });
  renderHutangPiutangList();
}
