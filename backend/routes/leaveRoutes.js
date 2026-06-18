const express = require('express');
const router = express.Router();
const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus,
  getDashboardStats,
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/stats', protect, getDashboardStats);

router.post('/', protect, authorizeRoles('employee'), applyLeave);
router.get('/my-leaves', protect, authorizeRoles('employee'), getMyLeaves);

router.get('/', protect, authorizeRoles('manager'), getAllLeaves);
router.patch('/:id/status', protect, authorizeRoles('manager'), updateLeaveStatus);

module.exports = router;
