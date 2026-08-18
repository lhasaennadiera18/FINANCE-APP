async function initBudget() {
  await loadKategoriPengeluaranUntukBudget();
  document.getElementById('formBudget').addEventListener('submit', submitBudget);
  document.getElementById('btnTambahBudget').addEventListener('click', () => new bootstrap.Modal(document.getElementById('budgetModal')).show());
  renderBudgetList();
}

async function loadKategoriPengeluaranUntukBudget() {
  const kategori = (await apiFetch('/pengaturan/kategori')) || [];
  const sel = document.getElementById('inputKategoriBudget');
  sel.innerHTML = kategori.filter((k) => k.tipe === 'pengeluaran').map((k) => `<option value="${k.id}">${k.nama}</option>`).join('');
}

async function renderBudgetList() {
  const rows = (await apiFetch('/budget')) || [];
  const wrap = document.getElementById('budgetList');
  wrap.innerHTML = rows.map((b) => {
    const pct = Math.min(100, Math.round((b.terpakai / b.jumlah_budget) * 100));
    const over = Number(b.terpakai) > Number(b.jumlah_budget);
    return `
    <div class="card-x mb-3">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <div>
          <div class="fw-bold" style="color:var(--navy)">${b.kategori_nama}</div>
          <div style="font-size:12.5px;color:var(--slate)">${formatRupiah(b.terpakai)} dari ${formatRupiah(b.jumlah_budget)}</div>
        </div>
        <button class="btn btn-sm btn-light text-danger" onclick="hapusBudget(${b.id})">Hapus</button>
      </div>
      <div style="height:8px;background:#E4E9F0;border-radius:6px;overflow:hidden;">
        <div style="width:${pct}%;height:100%;background:${over ? 'var(--red)' : 'var(--teal)'};"></div>
      </div>
      ${over ? '<div class="mt-1" style="font-size:12px;color:var(--red);font-weight:600;">⚠ Melebihi budget</div>' : ''}
    </div>`;
  }).join('') || '<p class="text-muted">Belum ada budget bulan ini.</p>';
}

async function submitBudget(e) {
  e.preventDefault();
  const body = {
    kategori_id: document.getElementById('inputKategoriBudget').value,
    jumlah_budget: document.getElementById('inputJumlahBudget').value,
  };
  try {
    await apiFetch('/budget', { method: 'POST', body: JSON.stringify(body) });
    document.getElementById('formBudget').reset();
    bootstrap.Modal.getInstance(document.getElementById('budgetModal')).hide();
    renderBudgetList();
  } catch (err) {
    alert(err.message);
  }
}

async function hapusBudget(id) {
  if (!confirm('Hapus budget ini?')) return;
  await apiFetch('/budget/' + id, { method: 'DELETE' });
  renderBudgetList();
}
