const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');
const { validateSubmission } = require('../services/mlService');
const { normalizeUrl } = require('../config/normalizeUrl');

const router = express.Router();

// Keep in sync with ml/engine/validator.py ALLOWED_TYPES.
const ALLOWED_TYPES = ['video', 'lecture', 'article', 'paper', 'book', 'problem_set', 'simulation', 'game', 'unsolved_problem'];
const MAX_PER_HOUR = 10;
const ipLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 30, message: 'Too many submissions from this network. Try again later.' });

const toInt = (v, min, max, fallback) => {
  const n = parseInt(v, 10);
  return Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

function cleanUrl(raw) {
  try {
    const u = new URL(String(raw).trim());
    return u.protocol === 'http:' || u.protocol === 'https:' ? String(raw).trim() : null;
  } catch (e) {
    return null;
  }
}

// 1. Submit a resource (login required)
router.post('/', requireAuth, ipLimiter, async (req, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim().slice(0, 200);
    const type = String(body.type || '').trim().toLowerCase();
    const note = String(body.note || '').trim().slice(0, 1000);
    const sourceName = String(body.source_name || '').trim().slice(0, 120);
    const url = cleanUrl(body.url);

    if (title.length < 3) return res.status(400).json({ error: 'Title must be at least 3 characters.' });
    if (!url || url.length > 2048) return res.status(400).json({ error: 'Please enter a valid http(s) URL.' });
    if (!ALLOWED_TYPES.includes(type)) return res.status(400).json({ error: `Type must be one of: ${ALLOWED_TYPES.join(', ')}.` });

    const minutes = toInt(body.minutes, 1, 600, 15);
    const difficulty = toInt(body.difficulty, 1, 5, 2);
    const userId = req.user.user_id;

    // Per-user cap (this also protects the LLM quota)
    const recent = await db.query(
      `SELECT COUNT(*) AS n FROM RESOURCE_SUBMISSION WHERE user_id = $1 AND created_at > ${db.isPostgres ? "NOW() - INTERVAL '1 hour'" : "datetime('now', '-1 hour')"}`,
      [userId]
    );
    if (Number(recent.rows[0].n) >= MAX_PER_HOUR) {
      return res.status(429).json({ error: `Limit reached: ${MAX_PER_HOUR} submissions per hour.` });
    }

    let subtopicId = null;
    let subtopicName = '';
    if (body.subtopic_id !== undefined && body.subtopic_id !== null && body.subtopic_id !== '') {
      const sub = await db.query('SELECT subtopic_id, name FROM SUBTOPIC WHERE subtopic_id = $1', [toInt(body.subtopic_id, 1, 2147483647, -1)]);
      if (sub.rows.length === 0) return res.status(400).json({ error: 'Unknown subtopic.' });
      subtopicId = sub.rows[0].subtopic_id;
      subtopicName = sub.rows[0].name;
    }

    const validation = await validateSubmission({ title, url, type, subtopic_name: subtopicName, note });
    const status = validation.verdict === 'approved' ? 'approved' : validation.verdict === 'rejected' ? 'rejected' : 'pending';

    await db.transaction(async (c) => {
      let resourceId = null;
      if (status === 'approved') {
        // If the page is already in the catalog (even spelled differently: www, trailing slash, http)
        // we reuse that row. We never overwrite an existing resource or add a second copy.
        const wanted = normalizeUrl(url);
        const all = await c.query('SELECT resource_id, url FROM RESOURCE ORDER BY resource_id ASC');
        const found = all.rows.find((row) => normalizeUrl(row.url) === wanted);
        if (found) {
          resourceId = found.resource_id;
        } else {
          const ins = await c.query(
            `INSERT INTO RESOURCE (title, url, type, description, source_name, minutes, difficulty)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING resource_id`,
            [title, url, type, note, sourceName, minutes, difficulty]
          );
          resourceId = ins.rows[0].resource_id;
        }
        if (subtopicId) {
          await c.query('INSERT INTO SUBTOPIC_RESOURCE (subtopic_id, resource_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [subtopicId, resourceId]);
        }
      }
      await c.query(
        `INSERT INTO RESOURCE_SUBMISSION (user_id, subtopic_id, resource_id, title, url, type, note, status, llm_verdict, llm_reason)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [userId, subtopicId, resourceId, title, url, type, note, status, validation.verdict, validation.reason]
      );
    });

    res.status(201).json({
      success: true,
      status,
      verdict: validation.verdict,
      reason: validation.reason,
      message: status === 'approved'
        ? 'Verified and added to Corollary!'
        : status === 'rejected'
          ? 'Not accepted: ' + validation.reason
          : 'Received. It is waiting for review.',
    });
  } catch (err) {
    console.error('Resource submission error:', err);
    res.status(500).json({ error: 'Failed to process resource submission.' });
  }
});

// 2. Public list (rejected ones stay private to their author)
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT rs.submission_id, rs.title, rs.url, rs.type, rs.note, rs.status, rs.created_at,
             u.name AS submitter_name, s.name AS subtopic_name
      FROM RESOURCE_SUBMISSION rs
      LEFT JOIN USERS u ON rs.user_id = u.user_id
      LEFT JOIN SUBTOPIC s ON rs.subtopic_id = s.subtopic_id
      WHERE rs.status IN ('approved', 'pending', 'under_review')
      ORDER BY rs.created_at DESC
      LIMIT 50
    `);
    res.json({ submissions: result.rows });
  } catch (err) {
    console.error('Fetch submissions error:', err);
    res.status(500).json({ error: 'Failed to retrieve submissions.' });
  }
});

// 3. My submissions, including the verdict and reason
router.get('/my', requireAuth, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT rs.submission_id, rs.title, rs.url, rs.type, rs.note, rs.status, rs.llm_verdict, rs.llm_reason, rs.created_at,
             s.name AS subtopic_name
      FROM RESOURCE_SUBMISSION rs
      LEFT JOIN SUBTOPIC s ON rs.subtopic_id = s.subtopic_id
      WHERE rs.user_id = $1
      ORDER BY rs.created_at DESC
    `, [req.user.user_id]);
    res.json({ submissions: result.rows });
  } catch (err) {
    console.error('Fetch user submissions error:', err);
    res.status(500).json({ error: 'Failed to retrieve your submissions.' });
  }
});

module.exports = router;
