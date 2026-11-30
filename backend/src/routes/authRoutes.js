const express = require('express');
const crypto = require('crypto');
const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/secret');

const router = express.Router();
const pbkdf2 = promisify(crypto.pbkdf2);

// Passwords are never stored. We store  sha256:<iterations>:<salt>:<hash>  where hash is
// PBKDF2-HMAC-SHA256. Plain SHA-256 is far too fast to protect passwords; PBKDF2 repeats it
// hundreds of thousands of times with a random per-user salt.
const ITERATIONS = 600000;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = (await pbkdf2(password, salt, ITERATIONS, 32, 'sha256')).toString('hex');
  return `sha256:${ITERATIONS}:${salt}:${hash}`;
}

async function verifyPassword(password, stored) {
  const parts = String(stored || '').split(':');
  let iterations, salt, expected;
  if (parts[0] === 'sha256' && parts.length === 4) [, iterations, salt, expected] = parts;
  else if (parts[0] === 'sha256' && parts.length === 3) { iterations = '100000'; [, salt, expected] = parts; } // older rows
  else return false;
  const computed = await pbkdf2(password, salt, parseInt(iterations, 10), expected.length / 2, 'sha256');
  const expectedBuf = Buffer.from(expected, 'hex');
  return computed.length === expectedBuf.length && crypto.timingSafeEqual(computed, expectedBuf);
}

let dummyHash = null; // burned on unknown emails so response time does not reveal which emails exist

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, email: user.email, name: user.name },
    JWT_SECRET,
    { algorithm: 'HS256', expiresIn: JWT_EXPIRES_IN }
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: 'Too many attempts. Try again in a few minutes.' });

router.post('/register', authLimiter, async (req, res) => {
  try {
    const { email, password, name } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || typeof name !== 'string' || !email || !password || !name.trim()) {
      return res.status(400).json({ error: 'Please provide name, email, and password.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();
    if (cleanEmail.length > 254 || !EMAIL_RE.test(cleanEmail)) return res.status(400).json({ error: 'Please enter a valid email.' });
    if (cleanName.length > 60) return res.status(400).json({ error: 'Name is too long (max 60 characters).' });
    if (password.length < 8 || password.length > 128) return res.status(400).json({ error: 'Password must be 8 to 128 characters.' });

    const existing = await db.query('SELECT user_id FROM USERS WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) return res.status(409).json({ error: 'An account with this email already exists.' });

    const result = await db.query(
      'INSERT INTO USERS (email, password_hash, name) VALUES ($1, $2, $3) RETURNING user_id, email, name',
      [cleanEmail, await hashPassword(password), cleanName]
    );
    const user = result.rows[0];
    res.status(201).json({ message: 'Account created.', token: signToken(user), user });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password || password.length > 128) {
      return res.status(400).json({ error: 'Please provide email and password.' });
    }
    const result = await db.query(
      'SELECT user_id, email, password_hash, name FROM USERS WHERE email = $1',
      [email.toLowerCase().trim()]
    );
    const row = result.rows[0];
    if (!row) {
      dummyHash = dummyHash || (await hashPassword('not-a-real-password'));
      await verifyPassword(password, dummyHash);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (!(await verifyPassword(password, row.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const user = { user_id: row.user_id, email: row.email, name: row.name };
    res.json({ message: 'Logged in.', token: signToken(user), user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to log in.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const result = await db.query('SELECT user_id, email, name, created_at FROM USERS WHERE user_id = $1', [req.user.user_id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Fetch me error:', err);
    res.status(500).json({ error: 'Failed to retrieve profile.' });
  }
});

module.exports = router;
