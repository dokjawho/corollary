const express = require('express');
const db = require('../config/db');

const router = express.Router();

// 1. Get Subjects
router.get('/subjects', async (req, res) => {
  try {
    const result = await db.query('SELECT subject_id, name FROM SUBJECT ORDER BY subject_id ASC');
    const subjects = result.rows;

    res.json({
      subjects: subjects.map(s => ({
        ...s,
        is_active: true,
        tagline: 'Vectors, transformations, eigen-spaces, and deep geometric intuition.'
      })),
      // Future subjects for UI "Coming Soon" display ONLY (not in DB)
      coming_soon: [
        { name: 'Multivariable Calculus', tagline: 'Gradients, vector fields, line integrals & differential forms.' },
        { name: 'Probability & Measure', tagline: 'Stochastic processes, random walks & probability spaces.' },
        { name: 'Statistics & Inference', tagline: 'Bayesian thinking, maximum likelihood & hypothesis geometry.' },
        { name: 'Number Theory', tagline: 'Modular arithmetic, primes, elliptic curves & cryptography.' },
        { name: 'Graph Theory', tagline: 'Networks, spectral graphs, connectivity & famous coloring problems.' }
      ]
    });
  } catch (err) {
    console.error('Fetch subjects error:', err);
    res.status(500).json({ error: 'Failed to retrieve subjects.' });
  }
});

// 2. Get Curriculum (Chapters & Subtopics)
router.get('/curriculum/:subjectId?', async (req, res) => {
  try {
    const subjectId = parseInt(req.params.subjectId || '1', 10);
    if (!Number.isInteger(subjectId)) return res.status(400).json({ error: 'Invalid subject id.' });

    // Fetch chapters
    const chaptersRes = await db.query(
      'SELECT chapter_id, subject_id, name, sort_order FROM CHAPTER WHERE subject_id = $1 ORDER BY sort_order ASC',
      [subjectId]
    );

    const chapters = chaptersRes.rows;

    // Fetch subtopics mapped to chapters
    const subtopicsRes = await db.query(`
      SELECT 
        s.subtopic_id,
        s.name,
        s.description,
        cs.chapter_id,
        cs.sort_order
      FROM SUBTOPIC s
      JOIN CHAPTER_SUBTOPIC cs ON s.subtopic_id = cs.subtopic_id
      JOIN CHAPTER c ON cs.chapter_id = c.chapter_id
      WHERE c.subject_id = $1
      ORDER BY cs.chapter_id ASC, cs.sort_order ASC
    `, [subjectId]);

    const subtopics = subtopicsRes.rows;

    // Nest subtopics inside their corresponding chapters
    const structured = chapters.map(ch => ({
      ...ch,
      subtopics: subtopics.filter(sub => sub.chapter_id === ch.chapter_id)
    }));

    res.json({
      subject_id: Number(subjectId),
      chapters: structured
    });
  } catch (err) {
    console.error('Fetch curriculum error:', err);
    res.status(500).json({ error: 'Failed to retrieve curriculum.' });
  }
});

module.exports = router;
