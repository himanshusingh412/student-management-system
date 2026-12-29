import mongoose from 'mongoose';

export const EXAMS = ['PA1', 'PA2', 'End Term'];

const markSchema = new mongoose.Schema({
  student: { type: mongoose.ObjectId, ref: 'Student', required: true },
  subject: { type: String, required: true, trim: true, maxlength: 60 },
  exam: { type: String, required: true, enum: EXAMS },
  maxScore: { type: Number, required: true, min: 1, max: 1000 },
  score: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator(value) { return value <= this.maxScore; },
      message: 'Score cannot be more than the maximum score',
    },
  },
});
markSchema.index({ student: 1, subject: 1, exam: 1 }, { unique: true });

export const Mark = mongoose.model('Mark', markSchema);
