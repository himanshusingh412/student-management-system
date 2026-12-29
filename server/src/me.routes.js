import { Router } from 'express';
import { hashPassword, isValidPassword, MIN_PASSWORD_LENGTH, verifyPassword } from './password.js';
import { getRecord } from './record.js';
import { Student } from './student.model.js';

const router = Router();

// The ID comes from the token, so students can only ever see their own record
router.get('/', async (req, res) => {
  const record = await getRecord(req.user.sub);
  if (!record) return res.status(401).json({ message: 'This account no longer exists' });
  res.json(record);
});

router.put('/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  const student = await Student.findById(req.user.sub).select('+passwordHash');
  if (!(await verifyPassword(currentPassword, student?.passwordHash))) {
    return res.status(400).json({ message: 'Current password is wrong' });
  }
  if (!isValidPassword(newPassword)) {
    return res.status(400).json({ message: `Use at least ${MIN_PASSWORD_LENGTH} characters` });
  }
  await Student.updateOne({ _id: student._id }, { passwordHash: await hashPassword(newPassword) });
  res.json({ message: 'Password changed' });
});

export default router;
