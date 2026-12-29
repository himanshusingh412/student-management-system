import path from 'node:path';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import attendanceRoutes from './attendance.routes.js';
import { createAuth } from './auth.js';
import markRoutes from './mark.routes.js';
import meRoutes from './me.routes.js';
import { createNoticeRoutes } from './notice.routes.js';
import studentRoutes from './student.routes.js';

const CLIENT_DIR = path.join(import.meta.dirname, '../../client/dist');

export function createApp(config) {
  const app = express();
  const { login, requireRole } = createAuth(config);

  // Render puts one proxy in front of the app; needed for correct client IPs
  app.set('trust proxy', 1);
  // Without this exception, browsers may force https on a local http server
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ database: connected ? 'connected' : 'disconnected' });
  });

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { message: 'Too many attempts. Try again in 15 minutes.' },
  });
  app.post('/api/login', loginLimiter, login);
  app.use('/api/students', requireRole('admin'), studentRoutes);
  app.use('/api/attendance', requireRole('admin'), attendanceRoutes);
  app.use('/api/marks', requireRole('admin'), markRoutes);
  app.use('/api/me', requireRole('student'), meRoutes);
  app.use('/api/notices', createNoticeRoutes(requireRole));
  app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

  // In production, Express also serves the built React app
  app.use(express.static(CLIENT_DIR));

  app.use((err, req, res, next) => {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors).map((e) => e.message).join('. ');
      return res.status(400).json({ message });
    }
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid student ID' });
    if (err.code === 11000) {
      const message = err.keyPattern?.rollNo
        ? 'A student with this roll number already exists'
        : 'Marks for this subject and exam already exist';
      return res.status(409).json({ message });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'Invalid JSON body' });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  });

  return app;
}
