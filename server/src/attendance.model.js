import mongoose from 'mongoose';

export const STATUSES = ['present', 'absent'];

const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.ObjectId, ref: 'Student', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD, so time zones cannot shift the day
  status: { type: String, required: true, enum: STATUSES },
});
attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);

export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
