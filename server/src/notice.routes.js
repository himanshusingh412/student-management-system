import { Router } from 'express';
import { Notice } from './notice.model.js';

export function createNoticeRoutes(requireRole) {
  const router = Router();

  router.get('/', requireRole('admin', 'student'), async (req, res) => {
    res.json(await Notice.find().sort({ createdAt: -1 }).limit(50));
  });

  router.post('/', requireRole('admin'), async (req, res) => {
    const { title, body } = req.body ?? {};
    res.status(201).json(await Notice.create({ title, body }));
  });

  router.delete('/:id', requireRole('admin'), async (req, res) => {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    res.json({ message: 'Notice deleted' });
  });

  return router;
}
