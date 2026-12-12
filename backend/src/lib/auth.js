import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

/** Password ko timing-safe tareeqe se milata hai. */
export function checkPassword(input) {
  if (!config.adminPassword) return false;
  return crypto.timingSafeEqual(sha256(input), sha256(config.adminPassword));
}

export function signToken() {
  return jwt.sign({ role: 'admin' }, config.jwtSecret, { expiresIn: '12h' });
}

/** Admin routes ke liye: "Authorization: Bearer <token>" zaroori hai. */
export function requireAdmin(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Login required' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.role !== 'admin') throw new Error('bad role');
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired, please log in again' });
  }
}
