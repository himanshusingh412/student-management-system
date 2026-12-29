import { Router } from 'express';
import { Attendance, isValidDate } from './attendance.model.js';
import { BRANCHES, Student } from './student.model.js';

const router = Router();

// The register: every student of a branch, with their status on that date
router.get('/', async (req, res) => {
  const { date, branch } = req.query;
  if (!isValidDate(date)) return res.status(400).json({ message: 'Choose a valid date' });
  if (!BRANCHES.includes(branch)) return res.status(400).json({ message: 'Choose a valid branch' });

  const students = await Student.find({ branch }).sort({ rollNo: 1 }).select('rollNo name semester').lean();
  const records = await Attendance.find({ date, student: { $in: students.map((s) => s._id) } }).lean();
  const statusByStudent = new Map(records.map((r) => [String(r.student), r.status]));
  res.json(students.map((s) => ({ ...s, status: statusByStudent.get(String(s._id)) ?? null })));
});

export default router;
