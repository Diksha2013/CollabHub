const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/internshipController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

const idRule = param('id').isMongoId().withMessage('Invalid internship id');

router.get('/', c.list);
router.get('/mine', protect, authorize('recruiter'), c.mine);
router.get('/applications/mine', protect, authorize('student'), c.myApplications);
router.patch('/applications/:appId', protect, authorize('recruiter'), [
  param('appId').isMongoId().withMessage('Invalid application id'),
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected'),
], validate, c.decide);

router.post('/', protect, authorize('recruiter'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('skills').optional().isArray().withMessage('Skills must be a list'),
  body('stipend').optional().isFloat({ min: 0 }).withMessage('Stipend cannot be negative'),
  body('openings').optional().isInt({ min: 1, max: 1000 }).withMessage('Openings must be a whole number of at least 1'),
  body('deadline').optional({ checkFalsy: true }).isISO8601().withMessage('Deadline must be a valid date'),
], validate, c.create);

router.get('/:id', optionalAuth, idRule, validate, c.getOne);
router.put('/:id', protect, authorize('recruiter'), idRule, [
  body('openings').optional().isInt({ min: 1, max: 1000 }).withMessage('Openings must be a whole number of at least 1'),
], validate, c.update);
router.delete('/:id', protect, authorize('recruiter'), idRule, validate, c.remove);
router.post('/:id/apply', protect, authorize('student'), idRule, [
  body('resumeLink').optional({ checkFalsy: true }).isURL().withMessage('Resume link must be a valid URL'),
], validate, c.apply);
router.get('/:id/applications', protect, authorize('recruiter'), idRule, validate, c.applications);

module.exports = router;
