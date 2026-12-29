import { Router } from 'express';
import { getRecord } from './record.js';

const router = Router();

// The ID comes from the token, so students can only ever see their own record
router.get('/', async (req, res) => {
  const record = await getRecord(req.user.sub);
  if (!record) return res.status(401).json({ message: 'This account no longer exists' });
  res.json(record);
});

export default router;
