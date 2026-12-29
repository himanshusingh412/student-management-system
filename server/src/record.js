import { Attendance } from './attendance.model.js';
import { Mark } from './mark.model.js';
import { Student } from './student.model.js';

// Everything known about one student: profile, attendance summary and marks
export async function getRecord(id) {
  const student = await Student.findById(id);
  if (!student) return null;

  const [total, present, marks] = await Promise.all([
    Attendance.countDocuments({ student: id }),
    Attendance.countDocuments({ student: id, status: 'present' }),
    Mark.find({ student: id }).sort({ subject: 1, exam: 1 }).select('-student'),
  ]);
  const percentage = total === 0 ? null : Math.round((present / total) * 100);
  return { student, attendance: { total, present, percentage }, marks };
}
