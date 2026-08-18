const router = require('express').Router();
const ctrl = require('../controllers/hutangPiutangController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/', ctrl.list);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.patch('/:id/status', ctrl.toggleStatus);
router.delete('/:id', ctrl.remove);

module.exports = router;
