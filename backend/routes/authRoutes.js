const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { isGithubProfile } = require('../utils/github');

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'recruiter']).withMessage('Role must be student or recruiter'),
  body('githubLink').optional({ checkFalsy: true }).trim().custom(isGithubProfile),
], validate, c.register);

router.post('/login', [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
], validate, c.login);

router.get('/me', protect, c.me);
router.put('/profile', protect, [
  body('skills').optional().isArray().withMessage('Skills must be a list'),
  body('githubLink').optional({ checkFalsy: true }).trim().custom(isGithubProfile),
  body('bio').optional().isLength({ max: 500 }).withMessage('Bio is limited to 500 characters'),
], validate, c.updateProfile);

module.exports = router;
