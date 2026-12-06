const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    submissionText: {
      type: String,
      required: [true, 'Submission content or summary is required']
    },
    attachmentUrl: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['Submitted', 'Graded'],
      default: 'Submitted'
    },
    marksObtained: {
      type: Number,
      default: null
    },
    feedback: {
      type: String,
      default: ''
    },
    gradedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
