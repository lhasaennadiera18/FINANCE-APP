requireAuth();
const currentUser = getUser();
if (currentUser) {
  document.getElementById('userName').textContent = currentUser.nama;
  document.getElementById('userInitial').textContent = currentUser.nama.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

const titles = {
  dashboard: 'Dashboard',
  transaksi: 'Transaksi',
  budget: 'Budget',
  laporan: 'Laporan',
  tabungan: 'Tabungan',
  hutangpiutang: 'Hutang / Piutang',
  pengaturan: 'Pengaturan',
};

const initFns = {
  dashboard: initDashboard,
  transaksi: initTransaksi,
  budget: initBudget,
  laporan: initLaporan,
  tabungan: initTabungan,
  hutangpiutang: initHutangPiutang,
  pengaturan: initPengaturan,
};
const loaded = {};

document.querySelectorAll('.nav-pill[data-target]').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.nav-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    const t = pill.dataset.target;
    document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
    document.getElementById('panel-' + t).classList.add('active');
    document.getElementById('pageTitle').textContent = titles[t];
    if (!loaded[t]) { initFns[t](); loaded[t] = true; }
    if (window.innerWidth <= 900) document.getElementById('sidebar').classList.remove('open');
  });
});

document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  clearToken();
  window.location.href = 'index.html';
});

initDashboard();
loaded.dashboard = true;
