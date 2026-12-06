const express = require('express');
const {
  getCourseAssignments,
  createAssignment,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission
} = require('../controllers/assignmentController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/course/:courseId', protect, getCourseAssignments);
router.post('/', protect, adminOnly, createAssignment);
router.post('/:id/submit', protect, upload.single('file'), submitAssignment);
router.get('/:id/submissions', protect, adminOnly, getAssignmentSubmissions);
router.put('/submission/:submissionId/grade', protect, adminOnly, gradeSubmission);

module.exports = router;
