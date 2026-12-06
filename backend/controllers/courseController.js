const { validationResult } = require('express-validator');
const Course = require('../models/Course');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

// @desc    Get all courses (with search & category filter)
// @route   GET /api/courses
exports.getCourses = async (req, res) => {
  try {
    const { search, category, level } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (level && level !== 'All') {
      query.level = level;
    }

    const courses = await Course.find(query).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch courses', error: error.message });
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('enrolledStudents', 'name email department');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching course details', error: error.message });
  }
};

// @desc    Create a new course (Admin)
// @route   POST /api/courses
exports.createCourse = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const { title, code, description, category, level, duration } = req.body;

    const existing = await Course.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: 'Course code already exists' });
    }

    const course = await Course.create({
      title,
      code,
      description,
      category,
      level,
      duration,
      instructor: req.user._id,
      instructorName: req.user.name
    });

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create course', error: error.message });
  }
};

// @desc    Update a course (Admin)
// @route   PUT /api/courses/:id
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const { title, code, description, category, level, duration } = req.body;
    course.title = title || course.title;
    course.code = code || course.code;
    course.description = description || course.description;
    course.category = category || course.category;
    course.level = level || course.level;
    course.duration = duration || course.duration;

    const updated = await course.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update course', error: error.message });
  }
};

// @desc    Delete a course (Admin)
// @route   DELETE /api/courses/:id
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    await Assignment.deleteMany({ course: course._id });
    await Submission.deleteMany({ course: course._id });
    await User.updateMany(
      { enrolledCourses: course._id },
      { $pull: { enrolledCourses: course._id } }
    );
    await course.deleteOne();

    res.json({ message: 'Course and associated records deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete course', error: error.message });
  }
};

// @desc    Enroll student in a course
// @route   POST /api/courses/:id/enroll
exports.enrollCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const alreadyEnrolled = course.enrolledStudents.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    course.enrolledStudents.push(req.user._id);
    await course.save();

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { enrolledCourses: course._id }
    });

    res.json({ message: 'Successfully enrolled in course', course });
  } catch (error) {
    res.status(500).json({ message: 'Enrollment failed', error: error.message });
  }
};

// @desc    Upload/Add learning resource (PDF/Note/Link) to course (Admin)
// @route   POST /api/courses/:id/resources
exports.addResource = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const { title, type, description, content, externalUrl } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Resource title is required' });
    }

    let fileUrl = externalUrl || '';
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    course.resources.push({
      title,
      type: req.file ? 'pdf' : type || 'note',
      description: description || '',
      content: content || '',
      fileUrl
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add learning resource', error: error.message });
  }
};

// @desc    Delete a resource from course (Admin)
// @route   DELETE /api/courses/:id/resources/:resourceId
exports.deleteResource = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    course.resources = course.resources.filter(
      (r) => r._id.toString() !== req.params.resourceId
    );
    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete resource', error: error.message });
  }
};

// @desc    Mark a resource as completed by Student
// @route   POST /api/courses/:id/resources/:resourceId/complete
exports.toggleResourceComplete = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const resId = req.params.resourceId;
    const exists = user.completedResources.some((id) => id.toString() === resId);

    if (exists) {
      user.completedResources = user.completedResources.filter((id) => id.toString() !== resId);
    } else {
      user.completedResources.push(resId);
    }

    await user.save();
    res.json({ completedResources: user.completedResources });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update resource progress' });
  }
};

// @desc    Post a question in Course Q&A Discussion Forum (Feature 1)
// @route   POST /api/courses/:id/discussions
exports.addDiscussion = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Question text cannot be empty' });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    course.discussions.unshift({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      question: question.trim(),
      replies: []
    });

    await course.save();
    res.status(201).json(course.discussions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to post discussion' });
  }
};

// @desc    Reply to a discussion thread
// @route   POST /api/courses/:id/discussions/:discussionId/reply
exports.replyDiscussion = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Reply message cannot be empty' });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const thread = course.discussions.id(req.params.discussionId);
    if (!thread) {
      return res.status(404).json({ message: 'Discussion thread not found' });
    }

    thread.replies.push({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      message: message.trim()
    });

    await course.save();
    res.status(201).json(course.discussions);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add reply' });
  }
};
