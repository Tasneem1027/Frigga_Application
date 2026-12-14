const router = require('express').Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const c = require('../controllers/complaintController');
const validate = [
  body('title').trim().isLength({ min: 5, max: 120 }),
  body('description').trim().isLength({ min: 10, max: 2000 }),
  body('category').isIn(['Roads', 'Garbage', 'Water Supply', 'Drainage', 'Streetlights', 'Other']),
  body('location').trim().isLength({ min: 3, max: 300 })
];
router.use(protect);
router.route('/').post(validate, c.createComplaint).get(c.getComplaints);
router.route('/:id').get(c.getComplaint).put(validate, c.updateComplaint).delete(c.deleteComplaint);
module.exports = router;
