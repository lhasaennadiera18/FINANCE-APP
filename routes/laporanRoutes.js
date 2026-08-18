const router = require('express').Router();
const ctrl = require('../controllers/laporanController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/summary', ctrl.summary);
router.get('/per-kategori', ctrl.perKategori);
router.get('/export', ctrl.exportCsv);

module.exports = router;
