import { Router } from 'express';
import { Attendance, isValidDate, STATUSES } from './attendance.model.js';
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

router.put('/', async (req, res) => {
  const { date, records } = req.body ?? {};
  if (!isValidDate(date)) return res.status(400).json({ message: 'Choose a valid date' });
  if (!Array.isArray(records) || records.length === 0 || !records.every((r) => STATUSES.includes(r?.status))) {
    return res.status(400).json({ message: 'Mark at least one student present or absent' });
  }

  const ids = [...new Set(records.map((r) => String(r.student)))];
  if ((await Student.countDocuments({ _id: { $in: ids } })) !== ids.length) {
    return res.status(400).json({ message: 'The register contains an unknown student' });
  }

  await Attendance.bulkWrite(records.map(({ student, status }) => ({
    updateOne: { filter: { student, date }, update: { $set: { status } }, upsert: true },
  })));
  res.json({ saved: ids.length });
});

export default router;
