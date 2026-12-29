import { Router } from 'express';
import { Mark } from './mark.model.js';
import { Student } from './student.model.js';

const router = Router();

router.post('/', async (req, res) => {
  const { student, subject, exam, score, maxScore } = req.body ?? {};
  if (!(await Student.exists({ _id: String(student) }))) {
    return res.status(404).json({ message: 'Student not found' });
  }
  res.status(201).json(await Mark.create({ student, subject, exam, score, maxScore }));
});

router.delete('/:id', async (req, res) => {
  const mark = await Mark.findByIdAndDelete(req.params.id);
  if (!mark) return res.status(404).json({ message: 'Marks not found' });
  res.json({ message: 'Marks deleted' });
});

export default router;
