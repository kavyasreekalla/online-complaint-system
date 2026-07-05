const express = require('express');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getComplaints).post(authorize('citizen', 'admin'), createComplaint);
router.route('/:id').get(getComplaintById);
router.patch('/:id/status', authorize('agent', 'admin'), updateComplaintStatus);

module.exports = router;
