import { createHash, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { verifyPassword } from './password.js';
import { Student } from './student.model.js';

// Hash both sides so the compared buffers always have the same length
function safeEqual(a, b) {
  const digest = (value) => createHash('sha256').update(String(value)).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function createAuth(config) {
  const signToken = (sub, role) => jwt.sign({ sub, role }, config.jwtSecret, { expiresIn: '8h' });

  async function login(req, res) {
    const { username, password } = req.body ?? {};
    const validUser = safeEqual(username, config.adminUsername);
    const validPassword = safeEqual(password, config.adminPassword);
    if (validUser && validPassword) {
      return res.json({ token: signToken(config.adminUsername, 'admin'), role: 'admin' });
    }

    // Students log in with their roll number
    const rollNo = String(username).trim().toUpperCase();
    const student = await Student.findOne({ rollNo }).select('+passwordHash');
    if (await verifyPassword(password, student?.passwordHash)) {
      return res.json({ token: signToken(student.id, 'student'), role: 'student' });
    }
    res.status(401).json({ message: 'Wrong username or password' });
  }

  // Usage: requireRole('admin') or requireRole('admin', 'student')
  const requireRole = (...roles) => (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    try {
      if (scheme !== 'Bearer') throw new Error('No token');
      req.user = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({ message: 'Please log in again' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have access to this' });
    }
    next();
  };

  return { login, requireRole };
}
