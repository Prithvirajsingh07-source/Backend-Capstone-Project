const User = require('../models/User');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

// @desc    Get student academic progress analytics
// @route   GET /api/dashboard/student
exports.getStudentDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('enrolledCourses');
    const enrolledCourses = user.enrolledCourses || [];
    const courseIds = enrolledCourses.map((c) => c._id);

    const assignments = await Assignment.find({ course: { $in: courseIds } });
    const submissions = await Submission.find({ student: req.user._id }).populate('assignment', 'title maxMarks');

    const courseProgress = enrolledCourses.map((course) => {
      const totalRes = course.resources.length;
      const doneRes = course.resources.filter((r) =>
        user.completedResources.some((cr) => cr.toString() === r._id.toString())
      ).length;

      const courseAssignments = assignments.filter(
        (a) => a.course.toString() === course._id.toString()
      );
      const doneAssignments = courseAssignments.filter((a) =>
        submissions.some((s) => s.assignment && s.assignment._id.toString() === a._id.toString())
      ).length;

      const totalItems = totalRes + courseAssignments.length;
      const completedItems = doneRes + doneAssignments;
      const progressPercent = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

      return {
        courseId: course._id,
        title: course.title,
        code: course.code,
        category: course.category,
        instructorName: course.instructorName,
        totalResources: totalRes,
        completedResources: doneRes,
        totalAssignments: courseAssignments.length,
        completedAssignments: doneAssignments,
        progressPercent,
        certificateEligible: totalItems > 0 && progressPercent === 100
      };
    });

    const gradedSubs = submissions.filter((s) => s.status === 'Graded' && s.assignment);
    const avgScore =
      gradedSubs.length > 0
        ? Math.round(
            gradedSubs.reduce((acc, s) => acc + (s.marksObtained / s.assignment.maxMarks) * 100, 0) /
              gradedSubs.length
          )
        : 0;

    res.json({
      student: {
        name: user.name,
        email: user.email,
        department: user.department
      },
      stats: {
        enrolledCount: enrolledCourses.length,
        totalAssignments: assignments.length,
        submittedCount: submissions.length,
        gradedCount: gradedSubs.length,
        averageScore: avgScore
      },
      courseProgress,
      recentSubmissions: submissions.slice(0, 6)
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load student dashboard', error: error.message });
  }
};

// @desc    Get admin overview analytics
// @route   GET /api/dashboard/admin
exports.getAdminDashboard = async (req, res) => {
  try {
    const totalCourses = await Course.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalAssignments = await Assignment.countDocuments();
    const pendingGrades = await Submission.countDocuments({ status: 'Submitted' });

    const courses = await Course.find().sort({ createdAt: -1 });
    const recentSubmissions = await Submission.find()
      .populate('student', 'name email')
      .populate('course', 'title code')
      .populate('assignment', 'title maxMarks')
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({
      stats: {
        totalCourses,
        totalStudents,
        totalAssignments,
        pendingGrades
      },
      courses,
      recentSubmissions
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin dashboard', error: error.message });
  }
};
