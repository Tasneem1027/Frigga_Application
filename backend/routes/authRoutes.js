const router = require('express').Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const auth = require('../controllers/authController');
const { rateLimit } = require('express-rate-limit');
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], auth.register);
router.post('/login', limiter, [body('email').trim().isEmail().normalizeEmail().withMessage('A valid email is required'), body('password').notEmpty().withMessage('Password is required')], auth.login);
router.get('/me', protect, auth.me);
module.exports = router;
