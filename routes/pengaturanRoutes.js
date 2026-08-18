const router = require('express').Router();
const ctrl = require('../controllers/pengaturanController');
const auth = require('../middleware/auth');

router.use(auth);
router.put('/profil', ctrl.updateProfile);
router.put('/password', ctrl.changePassword);
router.get('/kategori', ctrl.listKategori);
router.post('/kategori', ctrl.createKategori);
router.delete('/kategori/:id', ctrl.removeKategori);
router.get('/backup', ctrl.backup);

module.exports = router;
