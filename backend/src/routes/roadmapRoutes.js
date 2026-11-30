const express = require('express');
const db = require('../config/db');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');
const { generateRoadmap } = require('../services/mlService');

const router = express.Router();
const STATUSES = ['todo', 'in_progress', 'completed'];
const MAX_ROADMAPS_PER_USER = 20;
const generateLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 40 });

const isId = (v) => /^\d{1,9}$/.test(String(v));
router.param('id', (req, res, next, id) => (isId(id) ? next() : res.status(404).json({ error: 'Roadmap not found.' })));

// answers must be { "<question_id>": 1..10 } using ids that exist. Missing questions default to 5.
async function parseAnswers(raw) {
  if (raw === undefined || raw === null) raw = {};
  if (typeof raw !== 'object' || Array.isArray(raw)) return { error: 'answers must be an object of question_id: score.' };
  const valid = new Set((await db.query('SELECT question_id FROM QUIZ_QUESTION')).rows.map((r) => Number(r.question_id)));
  const answers = {};
  for (const id of valid) answers[id] = 5;
  for (const [key, value] of Object.entries(raw)) {
    const qid = Number(key);
    const score = Number(value);
    if (!valid.has(qid)) return { error: `Unknown question id ${key}.` };
    if (!Number.isInteger(score) || score < 1 || score > 10) return { error: `Answer for question ${key} must be a whole number from 1 to 10.` };
    answers[qid] = score;
  }
  return { answers };
}

async function loadCurriculum() {
  const [chapters, subtopics, chapter_subtopics, resources, subtopic_resources] = await Promise.all([
    db.query('SELECT * FROM CHAPTER ORDER BY sort_order ASC'),
    db.query('SELECT * FROM SUBTOPIC ORDER BY subtopic_id ASC'),
    db.query('SELECT * FROM CHAPTER_SUBTOPIC ORDER BY sort_order ASC'),
    db.query('SELECT * FROM RESOURCE ORDER BY resource_id ASC'),
    db.query('SELECT * FROM SUBTOPIC_RESOURCE'),
  ]);
  return {
    chapters: chapters.rows,
    subtopics: subtopics.rows,
    chapter_subtopics: chapter_subtopics.rows,
    resources: resources.rows,
    subtopic_resources: subtopic_resources.rows,
  };
}

// Saves a roadmap for a user and makes it their active one.
async function persistRoadmap(userId, answers, items) {
  return db.transaction(async (c) => {
    await c.query('UPDATE ROADMAP SET is_active = false WHERE user_id = $1', [userId]);
    const rm = await c.query('INSERT INTO ROADMAP (user_id, is_active) VALUES ($1, true) RETURNING roadmap_id', [userId]);
    const roadmapId = rm.rows[0].roadmap_id;
    for (const [qid, score] of Object.entries(answers)) {
      await c.query('INSERT INTO QUIZ_ANSWER (roadmap_id, question_id, score) VALUES ($1, $2, $3)', [roadmapId, Number(qid), score]);
    }
    const seen = new Set();
    let order = 1;
    for (const item of items) {
      if (seen.has(item.resource_id)) continue;
      seen.add(item.resource_id);
      await c.query(
        'INSERT INTO ROADMAP_ITEM (roadmap_id, resource_id, sort_order, status) VALUES ($1, $2, $3, $4)',
        [roadmapId, item.resource_id, order++, STATUSES.includes(item.status) ? item.status : 'todo']
      );
    }
    // keep only the newest few so one account cannot grow the table forever
    await c.query(
      `DELETE FROM ROADMAP WHERE user_id = $1 AND roadmap_id NOT IN
         (SELECT roadmap_id FROM ROADMAP WHERE user_id = $2 ORDER BY created_at DESC, roadmap_id DESC LIMIT ${MAX_ROADMAPS_PER_USER})`,
      [userId, userId]
    );
    return roadmapId;
  });
}

// 1. Generate. Guests get the roadmap back and nothing is written; the browser keeps it.
//    Logged-in users get it saved to their account.
router.post('/generate', optionalAuth, generateLimiter, async (req, res) => {
  try {
    const parsed = await parseAnswers((req.body || {}).answers);
    if (parsed.error) return res.status(400).json({ error: parsed.error });

    const curriculum = await loadCurriculum();
    const { items, personalized } = await generateRoadmap({ ...curriculum, quiz_answers: parsed.answers });

    let roadmapId = null;
    if (req.user) roadmapId = await persistRoadmap(req.user.user_id, parsed.answers, items);

    res.status(201).json({
      success: true,
      roadmap_id: roadmapId,
      is_guest: !req.user,
      personalized,
      answers: parsed.answers,
      items,
    });
  } catch (err) {
    console.error('Roadmap generation error:', err);
    res.status(500).json({ error: 'Failed to generate roadmap.' });
  }
});

// 2. Save a roadmap the browser was holding (guest -> account). Replaces the old "claim" route.
router.post('/save', requireAuth, async (req, res) => {
  try {
    const { items } = req.body || {};
    const parsed = await parseAnswers((req.body || {}).answers);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    if (!Array.isArray(items) || items.length === 0 || items.length > 500) {
      return res.status(400).json({ error: 'items must be a list of 1 to 500 resources.' });
    }
    const ids = [...new Set(items.map((i) => Number(i && i.resource_id)))];
    if (ids.some((n) => !Number.isInteger(n) || n < 1)) return res.status(400).json({ error: 'Invalid resource id in items.' });

    const known = await db.query(`SELECT resource_id FROM RESOURCE WHERE resource_id IN (${ids.map((_, i) => `$${i + 1}`).join(',')})`, ids);
    if (known.rows.length !== ids.length) return res.status(400).json({ error: 'Some resources no longer exist. Generate a fresh roadmap.' });

    const clean = items.map((i) => ({ resource_id: Number(i.resource_id), status: i.status }));
    const roadmapId = await persistRoadmap(req.user.user_id, parsed.answers, clean);
    res.status(201).json({ success: true, roadmap_id: roadmapId });
  } catch (err) {
    console.error('Save roadmap error:', err);
    res.status(500).json({ error: 'Failed to save roadmap.' });
  }
});

// 3. List my roadmaps
router.get('/my/all', requireAuth, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT r.roadmap_id, r.created_at, r.is_active,
             COUNT(ri.resource_id) AS total_items,
             COUNT(CASE WHEN ri.status = 'completed' THEN 1 END) AS completed_items
      FROM ROADMAP r
      LEFT JOIN ROADMAP_ITEM ri ON r.roadmap_id = ri.roadmap_id
      WHERE r.user_id = $1
      GROUP BY r.roadmap_id, r.created_at, r.is_active
      ORDER BY r.created_at DESC, r.roadmap_id DESC
    `, [req.user.user_id]);
    res.json({ roadmaps: result.rows });
  } catch (err) {
    console.error('Fetch my roadmaps error:', err);
    res.status(500).json({ error: 'Failed to retrieve your roadmaps.' });
  }
});

// 4. One roadmap. Owner only (404 for everyone else, so ids cannot be probed).
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const rm = await db.query(
      'SELECT roadmap_id, user_id, created_at, is_active FROM ROADMAP WHERE roadmap_id = $1 AND user_id = $2',
      [req.params.id, req.user.user_id]
    );
    if (rm.rows.length === 0) return res.status(404).json({ error: 'Roadmap not found.' });

    // A resource can sit under several subtopics. Order so the earliest one in the curriculum wins, then dedupe.
    const rows = (await db.query(`
      SELECT ri.resource_id, ri.sort_order, ri.status,
             r.title AS resource_title, r.url AS resource_url, r.type AS resource_type,
             r.description, r.source_name, r.minutes, r.difficulty,
             s.subtopic_id, s.name AS subtopic_name, c.chapter_id, c.name AS chapter_name
      FROM ROADMAP_ITEM ri
      JOIN RESOURCE r ON ri.resource_id = r.resource_id
      LEFT JOIN SUBTOPIC_RESOURCE sr ON r.resource_id = sr.resource_id
      LEFT JOIN SUBTOPIC s ON sr.subtopic_id = s.subtopic_id
      LEFT JOIN CHAPTER_SUBTOPIC cs ON s.subtopic_id = cs.subtopic_id
      LEFT JOIN CHAPTER c ON cs.chapter_id = c.chapter_id
      WHERE ri.roadmap_id = $1
      ORDER BY ri.sort_order ASC, c.sort_order ASC, cs.sort_order ASC
    `, [req.params.id])).rows;
    const seen = new Set();
    const items = rows.filter((row) => !seen.has(row.resource_id) && seen.add(row.resource_id));

    const answers = (await db.query('SELECT question_id, score FROM QUIZ_ANSWER WHERE roadmap_id = $1', [req.params.id])).rows;
    res.json({ roadmap: { ...rm.rows[0], is_owner: true, is_guest: false, items, answers } });
  } catch (err) {
    console.error('Fetch roadmap error:', err);
    res.status(500).json({ error: 'Failed to retrieve roadmap.' });
  }
});

// 5. Update progress on one item. Owner only.
router.patch('/:id/item/:resourceId', requireAuth, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) return res.status(400).json({ error: "Status must be 'todo', 'in_progress', or 'completed'." });
    if (!isId(req.params.resourceId)) return res.status(404).json({ error: 'Item not found.' });

    const result = await db.query(
      `UPDATE ROADMAP_ITEM SET status = $1
       WHERE roadmap_id = $2 AND resource_id = $3
         AND roadmap_id IN (SELECT roadmap_id FROM ROADMAP WHERE roadmap_id = $4 AND user_id = $5)`,
      [status, req.params.id, req.params.resourceId, req.params.id, req.user.user_id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Item not found.' });
    res.json({ success: true, status });
  } catch (err) {
    console.error('Update item status error:', err);
    res.status(500).json({ error: 'Failed to update item status.' });
  }
});

module.exports = router;
