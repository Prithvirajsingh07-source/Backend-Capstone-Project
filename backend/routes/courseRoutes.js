const express = require('express');
const { body } = require('express-validator');
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollCourse,
  addResource,
  deleteResource,
  toggleResourceComplete,
  addDiscussion,
  replyDiscussion
} = require('../controllers/courseController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router
  .route('/')
  .get(getCourses)
  .post(
    protect,
    adminOnly,
    [
      body('title').trim().notEmpty().withMessage('Course title is required'),
      body('code').trim().notEmpty().withMessage('Course code is required'),
      body('description').trim().notEmpty().withMessage('Description is required')
    ],
    createCourse
  );

router
  .route('/:id')
  .get(protect, getCourseById)
  .put(protect, adminOnly, updateCourse)
  .delete(protect, adminOnly, deleteCourse);

router.post('/:id/enroll', protect, enrollCourse);

router.post('/:id/resources', protect, adminOnly, upload.single('file'), addResource);
router.delete('/:id/resources/:resourceId', protect, adminOnly, deleteResource);
router.post('/:id/resources/:resourceId/complete', protect, toggleResourceComplete);

router.post('/:id/discussions', protect, addDiscussion);
router.post('/:id/discussions/:discussionId/reply', protect, replyDiscussion);

module.exports = router;
