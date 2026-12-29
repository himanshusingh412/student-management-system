import { Router } from 'express';
import { Attendance } from './attendance.model.js';
import { toCsv } from './csv.js';
import { Mark } from './mark.model.js';
import { hashPassword, isValidPassword, MIN_PASSWORD_LENGTH } from './password.js';
import { getRecord } from './record.js';
import { Student } from './student.model.js';

const PAGE_SIZE = 10;
const SORTS = {
  rollNo: { rollNo: 1 },
  name: { name: 1, rollNo: 1 },
  cgpa: { cgpa: -1, rollNo: 1 },
};
const router = Router();

function pickFields(body) {
  const { rollNo, name, email, branch, semester, cgpa } = body ?? {};
  return { rollNo, name, email, branch, semester, cgpa };
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Only accept plain strings, so query objects cannot reach MongoDB
function buildFilter({ branch, semester, search }) {
  const filter = {};
  if (/^[1-8]$/.test(semester)) filter.semester = Number(semester);
  if (typeof branch === 'string' && branch) filter.branch = branch;
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: pattern }, { rollNo: pattern }, { email: pattern }];
  }
  return filter;
}

router.get('/', async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const filter = buildFilter(req.query);
  const sort = Object.hasOwn(SORTS, req.query.sort) ? SORTS[req.query.sort] : SORTS.rollNo;

  const [students, total] = await Promise.all([
    Student.find(filter).sort(sort).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
    Student.countDocuments(filter),
  ]);
  res.json({ students, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
});

router.get('/stats', async (req, res) => {
  const branches = await Student.aggregate([
    { $group: { _id: '$branch', count: { $sum: 1 }, averageCgpa: { $avg: '$cgpa' } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, branch: '$_id', count: 1, averageCgpa: { $round: ['$averageCgpa', 2] } } },
  ]);
  res.json(branches);
});

router.get('/export', async (req, res) => {
  const students = await Student.find(buildFilter(req.query)).sort({ rollNo: 1 }).lean();
  const rows = students.map((s) => [s.rollNo, s.name, s.email, s.branch, s.semester, s.cgpa]);
  res.attachment('students.csv');
  res.send(toCsv(['Roll number', 'Name', 'Email', 'Branch', 'Semester', 'CGPA'], rows));
});

router.get('/:id', async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json(student);
});

router.get('/:id/record', async (req, res) => {
  const record = await getRecord(req.params.id);
  if (!record) return res.status(404).json({ message: 'Student not found' });
  res.json(record);
});

router.post('/', async (req, res) => {
  res.status(201).json(await Student.create(pickFields(req.body)));
});

router.put('/:id', async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  student.set(pickFields(req.body));
  res.json(await student.save());
});

router.put('/:id/password', async (req, res) => {
  const { password } = req.body ?? {};
  if (!isValidPassword(password)) {
    return res.status(400).json({ message: `Use at least ${MIN_PASSWORD_LENGTH} characters` });
  }
  const passwordHash = await hashPassword(password);
  const student = await Student.findByIdAndUpdate(req.params.id, { passwordHash });
  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json({ message: 'Password saved' });
});

router.delete('/:id', async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found' });
  await Promise.all([
    Attendance.deleteMany({ student: student._id }),
    Mark.deleteMany({ student: student._id }),
  ]);
  res.json({ message: 'Student deleted' });
});

export default router;
