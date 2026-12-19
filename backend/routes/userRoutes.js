const router = require('express').Router();
const { param } = require('express-validator');
const c = require('../controllers/userController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.get('/:id', protect, param('id').isMongoId().withMessage('Invalid user id'), validate, c.getProfile);

module.exports = router;
