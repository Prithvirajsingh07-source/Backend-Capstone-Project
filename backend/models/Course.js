const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['pdf', 'note', 'video', 'link'], default: 'note' },
    description: { type: String, default: '' },
    content: { type: String, default: '' },
    fileUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

const replySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userRole: { type: String, required: true },
    message: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const discussionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userRole: { type: String, required: true },
    question: { type: String, required: true, trim: true },
    replies: [replySchema]
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Course description is required']
    },
    category: {
      type: String,
      required: true,
      enum: ['Web Development', 'Data Science', 'Algorithms', 'Database Systems', 'Cloud & DevOps', 'AI & ML'],
      default: 'Web Development'
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate'
    },
    duration: {
      type: String,
      default: '8 Weeks'
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    instructorName: {
      type: String,
      required: true
    },
    resources: [resourceSchema],
    discussions: [discussionSchema],
    enrolledStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
