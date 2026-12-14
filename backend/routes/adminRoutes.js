const router = require('express').Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/adminController');
router.use(protect, authorize('ADMIN'));
router.get('/dashboard', c.dashboard);
router.get('/complaints', require('../controllers/complaintController').getComplaints);
router.patch('/complaints/:id/status', [
  body('status').isIn(['Reported', 'Under Inspection', 'Conservation Started', 'Resolved']).withMessage('Invalid complaint status'),
  body('remarks').optional().isLength({ max: 500 }).withMessage('Remarks must not exceed 500 characters')
], c.updateStatus);
router.get('/users', c.users);
module.exports = router;
