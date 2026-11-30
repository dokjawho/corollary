const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/secret');

function readUser(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return null;
  }
}

// 401 unless a valid token is sent.
const requireAuth = (req, res, next) => {
  const user = readUser(req);
  if (!user) return res.status(401).json({ error: 'Please log in to continue.' });
  req.user = user;
  next();
};

// Guests allowed; req.user is null for them.
const optionalAuth = (req, res, next) => {
  req.user = readUser(req);
  next();
};

module.exports = { requireAuth, optionalAuth };
