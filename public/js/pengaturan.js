async function initPengaturan() {
  const user = getUser();
  if (user) {
    document.getElementById('inputProfilNama').value = user.nama;
    document.getElementById('inputProfilEmail').value = user.email;
  }
  document.getElementById('formProfil').addEventListener('submit', submitProfil);
  document.getElementById('formPassword').addEventListener('submit', submitPassword);
  document.getElementById('formKategoriBaru').addEventListener('submit', submitKategoriBaru);
  document.getElementById('btnBackup').addEventListener('click', backupData);
  renderKategoriSettings();
}

async function submitProfil(e) {
  e.preventDefault();
  const body = {
    nama: document.getElementById('inputProfilNama').value,
    email: document.getElementById('inputProfilEmail').value,
  };
  try {
    await apiFetch('/pengaturan/profil', { method: 'PUT', body: JSON.stringify(body) });
    setUser({ ...getUser(), ...body });
    document.getElementById('userName').textContent = body.nama;
    document.getElementById('userInitial').textContent = body.nama.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
    alert('Profil berhasil diperbarui.');
  } catch (err) {
    alert(err.message);
  }
}

async function submitPassword(e) {
  e.preventDefault();
  const body = {
    password_lama: document.getElementById('inputPasswordLama').value,
    password_baru: document.getElementById('inputPasswordBaru').value,
  };
  try {
    await apiFetch('/pengaturan/password', { method: 'PUT', body: JSON.stringify(body) });
    document.getElementById('formPassword').reset();
    alert('Password berhasil diubah.');
  } catch (err) {
    alert(err.message);
  }
}

async function renderKategoriSettings() {
  const rows = (await apiFetch('/pengaturan/kategori')) || [];
  const wrap = document.getElementById('kategoriList');
  wrap.innerHTML = rows.map((k) => `
    <span class="kategori-chip">
      ${k.nama} <small class="text-muted">(${k.tipe})</small>
      <button onclick="hapusKategori(${k.id})">×</button>
    </span>`).join('') || '<p class="text-muted">Belum ada kategori.</p>';
}

async function submitKategoriBaru(e) {
  e.preventDefault();
  const body = {
    nama: document.getElementById('inputNamaKategoriBaru').value,
    tipe: document.getElementById('inputTipeKategoriBaru').value,
  };
  try {
    await apiFetch('/pengaturan/kategori', { method: 'POST', body: JSON.stringify(body) });
    document.getElementById('formKategoriBaru').reset();
    renderKategoriSettings();
  } catch (err) {
    alert(err.message);
  }
}

async function hapusKategori(id) {
  if (!confirm('Hapus kategori ini?')) return;
  try {
    await apiFetch('/pengaturan/kategori/' + id, { method: 'DELETE' });
    renderKategoriSettings();
  } catch (err) {
    alert(err.message);
  }
}

async function backupData() {
  try {
    const res = await fetch('/api/pengaturan/backup', { headers: { Authorization: 'Bearer ' + getToken() } });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup_data.json';
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert('Gagal membuat backup.');
  }
}
