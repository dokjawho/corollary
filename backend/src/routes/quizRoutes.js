const express = require('express');
const db = require('../config/db');
const { QUIZ_QUESTIONS } = require('../config/seedData');

const router = express.Router();

// The DB stores only question_text. Slider labels live in seedData.js, matched by question_id.
const META = Object.fromEntries(QUIZ_QUESTIONS.map((q) => [q.question_id, q]));

router.get('/questions', async (req, res) => {
  try {
    const result = await db.query('SELECT question_id, question_text, sort_order FROM QUIZ_QUESTION ORDER BY sort_order ASC');
    if (result.rows.length === 0) return res.status(503).json({ error: 'Quiz questions are not seeded in the database.' });
    const questions = result.rows.map((q) => {
      const m = META[q.question_id] || {};
      return { ...q, low_label: m.low_label || 'Low', high_label: m.high_label || 'High', description: m.description || '' };
    });
    res.json({ questions });
  } catch (err) {
    console.error('Fetch quiz questions error:', err);
    res.status(500).json({ error: 'Failed to load quiz questions.' });
  }
});

module.exports = router;
