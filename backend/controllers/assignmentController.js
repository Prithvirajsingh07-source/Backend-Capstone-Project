const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Course = require('../models/Course');

// @desc    Get assignments for a specific course (plus student submission status)
// @route   GET /api/assignments/course/:courseId
exports.getCourseAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId }).sort({ dueDate: 1 });

    if (req.user.role === 'student') {
      const submissions = await Submission.find({
        course: req.params.courseId,
        student: req.user._id
      });

      const enriched = assignments.map((a) => {
        const sub = submissions.find((s) => s.assignment.toString() === a._id.toString());
        return {
          ...a.toObject(),
          submission: sub || null
        };
      });
      return res.json(enriched);
    }

    // For Admin: attach submission count
    const enrichedAdmin = await Promise.all(
      assignments.map(async (a) => {
        const count = await Submission.countDocuments({ assignment: a._id });
        return { ...a.toObject(), submissionCount: count };
      })
    );

    res.json(enrichedAdmin);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load assignments', error: error.message });
  }
};

// @desc    Create a new assignment (Admin)
// @route   POST /api/assignments
exports.createAssignment = async (req, res) => {
  try {
    const { courseId, title, description, dueDate, maxMarks } = req.body;

    if (!courseId || !title || !description || !dueDate) {
      return res.status(400).json({ message: 'All assignment fields are required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const assignment = await Assignment.create({
      course: courseId,
      title,
      description,
      dueDate,
      maxMarks: maxMarks || 100,
      createdBy: req.user._id
    });

    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create assignment', error: error.message });
  }
};

// @desc    Submit an assignment (Student)
// @route   POST /api/assignments/:id/submit
exports.submitAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const { submissionText, linkUrl } = req.body;
    if (!submissionText || !submissionText.trim()) {
      return res.status(400).json({ message: 'Submission text or solution explanation is required' });
    }

    let attachmentUrl = linkUrl || '';
    if (req.file) {
      attachmentUrl = `/uploads/${req.file.filename}`;
    }

    const existing = await Submission.findOne({
      assignment: assignment._id,
      student: req.user._id
    });

    if (existing) {
      existing.submissionText = submissionText;
      if (attachmentUrl) existing.attachmentUrl = attachmentUrl;
      existing.status = 'Submitted';
      await existing.save();
      return res.json(existing);
    }

    const submission = await Submission.create({
      assignment: assignment._id,
      course: assignment.course,
      student: req.user._id,
      submissionText,
      attachmentUrl
    });

    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json({ message: 'Assignment submission failed', error: error.message });
  }
};

// @desc    Get all submissions for an assignment (Admin)
// @route   GET /api/assignments/:id/submissions
exports.getAssignmentSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name email department')
      .populate('assignment', 'title maxMarks');
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch submissions', error: error.message });
  }
};

// @desc    Grade a student submission (Admin)
// @route   PUT /api/assignments/submission/:submissionId/grade
exports.gradeSubmission = async (req, res) => {
  try {
    const { marksObtained, feedback } = req.body;
    const submission = await Submission.findById(req.params.submissionId).populate('assignment');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    const numericMarks = Number(marksObtained);
    if (isNaN(numericMarks) || numericMarks < 0 || numericMarks > submission.assignment.maxMarks) {
      return res.status(400).json({
        message: `Marks must be between 0 and ${submission.assignment.maxMarks}`
      });
    }

    submission.marksObtained = numericMarks;
    submission.feedback = feedback || '';
    submission.status = 'Graded';
    submission.gradedAt = new Date();

    await submission.save();
    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: 'Failed to grade submission', error: error.message });
  }
};
