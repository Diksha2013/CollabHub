const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/projectController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { isGithubRepo } = require('../utils/github');

const projectRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('skills').optional().isArray().withMessage('Skills must be a list'),
  body('githubRepo').trim().notEmpty().withMessage('GitHub repository link is required').bail().custom(isGithubRepo),
  body('maxMembers').optional().isInt({ min: 1, max: 50 }).withMessage('Team size must be between 1 and 50'),
];
const idRule = param('id').isMongoId().withMessage('Invalid project id');

router.get('/', c.list);
router.get('/mine', protect, c.mine);                         // keep static routes above "/:id"
router.get('/applications/mine', protect, c.myApplications);
router.patch('/applications/:appId', protect, [
  param('appId').isMongoId().withMessage('Invalid application id'),
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be accepted or rejected'),
], validate, c.decide);

router.post('/', protect, authorize('student'), projectRules, validate, c.create);
router.get('/:id', optionalAuth, idRule, validate, c.getOne);
router.put('/:id', protect, idRule, [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('githubRepo').optional().trim().notEmpty().withMessage('GitHub repository link cannot be empty').bail().custom(isGithubRepo),
  body('status').optional().isIn(['open', 'in-progress', 'completed']).withMessage('Invalid status'),
], validate, c.update);
router.delete('/:id', protect, idRule, validate, c.remove);

router.post('/:id/apply', protect, authorize('student'), idRule, validate, c.apply);
router.get('/:id/applications', protect, idRule, validate, c.applications);
router.post('/:id/leave', protect, idRule, validate, c.leave);
router.delete('/:id/members/:userId', protect, idRule, param('userId').isMongoId(), validate, c.removeMember);

module.exports = router;
