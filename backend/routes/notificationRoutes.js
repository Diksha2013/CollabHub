const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/notificationController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.list);
router.patch('/read-all', c.markAllRead);
router.get('/settings', c.getSettings);
router.put('/settings', [
  body('email').optional().isBoolean().withMessage('email must be true/false'),
  body('project').optional().isBoolean().withMessage('project must be true/false'),
  body('internship').optional().isBoolean().withMessage('internship must be true/false'),
  body('application').optional().isBoolean().withMessage('application must be true/false'),
], validate, c.updateSettings);
router.patch('/:id/read', param('id').isMongoId(), validate, c.markRead);
router.delete('/:id', param('id').isMongoId(), validate, c.remove);

module.exports = router;
