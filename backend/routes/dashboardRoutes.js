const express = require('express');
const { getStudentDashboard, getAdminDashboard } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/student', protect, getStudentDashboard);
router.get('/admin', protect, adminOnly, getAdminDashboard);

module.exports = router;
