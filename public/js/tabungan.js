let setoranTargetId = null;

async function initTabungan() {
  document.getElementById('formTabungan').addEventListener('submit', submitTabungan);
  document.getElementById('btnTambahTabungan').addEventListener('click', () => {
    document.getElementById('formTabungan').reset();
    new bootstrap.Modal(document.getElementById('tabunganModal')).show();
  });
  document.getElementById('formSetoran').addEventListener('submit', submitSetoran);
  renderTabunganList();
}

async function renderTabunganList() {
  const rows = (await apiFetch('/tabungan')) || [];
  const wrap = document.getElementById('tabunganList');
  wrap.innerHTML = rows.map((t) => {
    const pct = Math.min(100, Math.round((t.jumlah_terkumpul / t.target_jumlah) * 100));
    return `
    <div class="col-md-6 col-lg-4">
      <div class="card-x h-100">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <div class="fw-bold" style="color:var(--navy)">${t.nama_target}</div>
            <div style="font-size:12px;color:var(--slate)">${t.deadline ? 'Target: ' + new Date(t.deadline).toLocaleDateString('id-ID') : 'Tanpa batas waktu'}</div>
          </div>
          <button class="btn btn-sm btn-light text-danger" onclick="hapusTabungan(${t.id})">×</button>
        </div>
        <div style="height:8px;background:#E4E9F0;border-radius:6px;overflow:hidden;">
          <div style="width:${pct}%;height:100%;background:var(--teal);"></div>
        </div>
        <div class="d-flex justify-content-between mt-2" style="font-size:12.5px;">
          <span>${formatRupiah(t.jumlah_terkumpul)}</span>
          <span class="text-muted">dari ${formatRupiah(t.target_jumlah)}</span>
        </div>
        <button class="btn btn-teal btn-sm w-100 mt-3" onclick="openSetoranModal(${t.id}, '${String(t.nama_target).replace(/'/g, "\\'")}')">+ Tambah Setoran</button>
      </div>
    </div>`;
  }).join('') || '<p class="text-muted">Belum ada target tabungan.</p>';
}

async function submitTabungan(e) {
  e.preventDefault();
  const body = {
    nama_target: document.getElementById('inputNamaTarget').value,
    target_jumlah: document.getElementById('inputTargetJumlah').value,
    deadline: document.getElementById('inputDeadlineTarget').value || null,
  };
  try {
    await apiFetch('/tabungan', { method: 'POST', body: JSON.stringify(body) });
    bootstrap.Modal.getInstance(document.getElementById('tabunganModal')).hide();
    renderTabunganList();
  } catch (err) {
    alert(err.message);
  }
}

async function hapusTabungan(id) {
  if (!confirm('Hapus target tabungan ini?')) return;
  await apiFetch('/tabungan/' + id, { method: 'DELETE' });
  renderTabunganList();
}

function openSetoranModal(id, nama) {
  setoranTargetId = id;
  document.getElementById('setoranTargetNama').textContent = nama;
  document.getElementById('formSetoran').reset();
  new bootstrap.Modal(document.getElementById('setoranModal')).show();
}

async function submitSetoran(e) {
  e.preventDefault();
  const jumlah = document.getElementById('inputJumlahSetoran').value;
  try {
    await apiFetch('/tabungan/' + setoranTargetId + '/setor', { method: 'POST', body: JSON.stringify({ jumlah }) });
    bootstrap.Modal.getInstance(document.getElementById('setoranModal')).hide();
    renderTabunganList();
  } catch (err) {
    alert(err.message);
  }
}
