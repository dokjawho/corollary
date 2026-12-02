/**
 * One query() function for two engines:
 *   - DATABASE_URL set   -> PostgreSQL / Supabase (production)
 *   - DATABASE_URL empty -> local SQLite file (zero-setup dev; needs Node 22.5+)
 * Routes write PostgreSQL-style SQL ($1, $2 ...). Do not reuse the same $n twice in one statement.
 * On boot (both engines) it creates missing tables, seeds an empty database from seedData.js,
 * then syncs the catalog (new chapters/topics/resources, repaired links, retired links, duplicates).
 */
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');
require('dotenv').config();

const { SUBJECT, CHAPTERS, SUBTOPICS, QUIZ_QUESTIONS, RESOURCES, RETIRED_URLS, RENAMED_URLS } = require('./seedData');
const { normalizeUrl } = require('./normalizeUrl');

const connectionString = process.env.DATABASE_URL;
const isPostgres = Boolean(connectionString);
let pool = null;
let sqliteDb = null;

if (isPostgres) {
  const needsSsl = /supabase\.(co|com)/.test(connectionString) || process.env.NODE_ENV === 'production';
  pool = new Pool({
    connectionString,
    max: parseInt(process.env.PG_POOL_MAX, 10) || 5,
    ssl: needsSsl ? { rejectUnauthorized: false } : false,
  });
  pool.on('error', (err) => console.error('Idle PostgreSQL client error:', err.message));
} else {
  const { DatabaseSync } = require('node:sqlite');
  const dbFile = process.env.SQLITE_PATH || path.resolve(__dirname, '../../../database/corollary.sqlite');
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  sqliteDb = new DatabaseSync(dbFile);
  console.log(`SQLite database: ${dbFile}`);
}

const SQLITE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS SUBJECT (
    subject_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );
  CREATE TABLE IF NOT EXISTS CHAPTER (
    chapter_id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER NOT NULL REFERENCES SUBJECT(subject_id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS SUBTOPIC (
    subtopic_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT
  );
  CREATE TABLE IF NOT EXISTS CHAPTER_SUBTOPIC (
    chapter_id INTEGER NOT NULL REFERENCES CHAPTER(chapter_id) ON DELETE CASCADE,
    subtopic_id INTEGER NOT NULL REFERENCES SUBTOPIC(subtopic_id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (chapter_id, subtopic_id)
  );
  CREATE TABLE IF NOT EXISTS RESOURCE (
    resource_id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    description TEXT,
    source_name TEXT,
    minutes INTEGER,
    difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5)
  );
  CREATE TABLE IF NOT EXISTS SUBTOPIC_RESOURCE (
    subtopic_id INTEGER NOT NULL REFERENCES SUBTOPIC(subtopic_id) ON DELETE CASCADE,
    resource_id INTEGER NOT NULL REFERENCES RESOURCE(resource_id) ON DELETE CASCADE,
    PRIMARY KEY (subtopic_id, resource_id)
  );
  CREATE TABLE IF NOT EXISTS QUIZ_QUESTION (
    question_id INTEGER PRIMARY KEY AUTOINCREMENT,
    question_text TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS USERS (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS ROADMAP (
    roadmap_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES USERS(user_id) ON DELETE SET NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS QUIZ_ANSWER (
    roadmap_id INTEGER NOT NULL REFERENCES ROADMAP(roadmap_id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES QUIZ_QUESTION(question_id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    PRIMARY KEY (roadmap_id, question_id)
  );
  CREATE TABLE IF NOT EXISTS ROADMAP_ITEM (
    roadmap_id INTEGER NOT NULL REFERENCES ROADMAP(roadmap_id) ON DELETE CASCADE,
    resource_id INTEGER NOT NULL REFERENCES RESOURCE(resource_id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
    PRIMARY KEY (roadmap_id, resource_id)
  );
  CREATE TABLE IF NOT EXISTS RESOURCE_SUBMISSION (
    submission_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES USERS(user_id) ON DELETE SET NULL,
    subtopic_id INTEGER REFERENCES SUBTOPIC(subtopic_id) ON DELETE SET NULL,
    resource_id INTEGER REFERENCES RESOURCE(resource_id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT NOT NULL,
    note TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'under_review')),
    llm_verdict TEXT,
    llm_reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_chapter_subject ON CHAPTER(subject_id, sort_order);
  CREATE INDEX IF NOT EXISTS idx_chapter_subtopic_order ON CHAPTER_SUBTOPIC(chapter_id, sort_order);
  CREATE INDEX IF NOT EXISTS idx_subtopic_resource_subtopic ON SUBTOPIC_RESOURCE(subtopic_id);
  CREATE INDEX IF NOT EXISTS idx_subtopic_resource_resource ON SUBTOPIC_RESOURCE(resource_id);
  CREATE INDEX IF NOT EXISTS idx_roadmap_user ON ROADMAP(user_id);
  CREATE INDEX IF NOT EXISTS idx_roadmap_item_order ON ROADMAP_ITEM(roadmap_id, sort_order);
  CREATE INDEX IF NOT EXISTS idx_resource_submission_status ON RESOURCE_SUBMISSION(status);
  CREATE INDEX IF NOT EXISTS idx_resource_type ON RESOURCE(type);
`;

// SQLite only accepts numbers, strings, null and buffers.
const sqliteParam = (v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);

const query = async (text, params = []) => {
  if (isPostgres) return pool.query(text, params);

  const sql = text.replace(/\$\d+/g, '?');
  const args = params.map(sqliteParam);
  if (/^\s*(BEGIN|COMMIT|ROLLBACK)\b/i.test(text)) {
    sqliteDb.exec(sql);
    return { rows: [], rowCount: 0 };
  }
  const stmt = sqliteDb.prepare(sql);
  if (/^\s*(SELECT|WITH)\b/i.test(text) || /\bRETURNING\b/i.test(text)) {
    const rows = stmt.all(...args);
    return { rows, rowCount: rows.length };
  }
  const result = stmt.run(...args);
  return { rows: [], rowCount: Number(result.changes) };
};

// Run fn(client) inside BEGIN/COMMIT, ROLLBACK on error. SQLite has one connection, so a lock
// keeps two requests from opening nested transactions.
let sqliteLock = Promise.resolve();
async function transaction(fn) {
  let client;
  let release;
  if (isPostgres) {
    client = await pool.connect();
    release = () => client.release();
  } else {
    const previous = sqliteLock;
    let unlock;
    sqliteLock = new Promise((resolve) => { unlock = resolve; });
    await previous;
    client = { query };
    release = unlock;
  }
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch (e) { /* connection already gone */ }
    throw err;
  } finally {
    release();
  }
}

async function ensureSchema() {
  if (!isPostgres) {
    sqliteDb.exec(SQLITE_SCHEMA);
    return;
  }
  const { rows } = await query("SELECT to_regclass('public.subject') AS t");
  if (!rows[0].t) {
    const file = path.resolve(__dirname, '../../../database/schema.sql');
    console.log('Empty PostgreSQL database: creating tables from database/schema.sql');
    await query(fs.readFileSync(file, 'utf8'));
  }
}

// Seed only into empty tables, all or nothing, so a half-seeded database cannot happen.
async function seedIfEmpty() {
  await transaction(async (c) => {
    const count = async (table) => Number((await c.query(`SELECT COUNT(*) AS n FROM ${table}`)).rows[0].n);

    if ((await count('SUBJECT')) === 0) {
      await c.query('INSERT INTO SUBJECT (subject_id, name) VALUES ($1, $2)', [SUBJECT.subject_id, SUBJECT.name]);
    }
    if ((await count('CHAPTER')) === 0) {
      for (const ch of CHAPTERS) {
        await c.query('INSERT INTO CHAPTER (chapter_id, subject_id, name, sort_order) VALUES ($1, $2, $3, $4)',
          [ch.chapter_id, ch.subject_id, ch.name, ch.sort_order]);
      }
    }
    if ((await count('SUBTOPIC')) === 0) {
      for (const s of SUBTOPICS) {
        await c.query('INSERT INTO SUBTOPIC (subtopic_id, name, description) VALUES ($1, $2, $3)', [s.subtopic_id, s.name, s.description]);
        await c.query('INSERT INTO CHAPTER_SUBTOPIC (chapter_id, subtopic_id, sort_order) VALUES ($1, $2, $3)', [s.chapter_id, s.subtopic_id, s.sort_order]);
      }
    }
    if ((await count('QUIZ_QUESTION')) === 0) {
      for (const q of QUIZ_QUESTIONS) {
        await c.query('INSERT INTO QUIZ_QUESTION (question_id, question_text, sort_order) VALUES ($1, $2, $3)', [q.question_id, q.question_text, q.sort_order]);
      }
    }
    if ((await count('RESOURCE')) === 0) {
      for (const r of RESOURCES) {
        await c.query(
          'INSERT INTO RESOURCE (resource_id, title, url, type, description, source_name, minutes, difficulty) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (url) DO NOTHING',
          [r.resource_id, r.title, r.url, r.type, r.description, r.source_name, r.minutes, r.difficulty]
        );
        for (const stId of r.subtopic_ids || []) {
          await c.query('INSERT INTO SUBTOPIC_RESOURCE (subtopic_id, resource_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [stId, r.resource_id]);
        }
      }
    }
  });
}

// Brings an existing database up to date with seedData.js without touching users, roadmaps or
// submissions. Safe to run on every boot (it changes nothing when nothing is out of date):
//   - adds missing chapters, subtopics and resources, and missing resource-to-topic links
//   - repairs links listed in RENAMED_URLS, deletes links listed in RETIRED_URLS
//   - merges rows that point at the same page (see normalizeUrl.js), keeping the oldest row
// Resources that are in seedData.js are kept in line with it (title, description, ...).
// Resources that came from user submissions are never edited here.
async function syncCatalog() {
  const stats = { added: 0, removed: 0, merged: 0 };
  await transaction(async (c) => {
    const exists = async (sql, params) => (await c.query(sql, params)).rows.length > 0;
    const loadResources = async () => {
      const map = new Map(); // normalized url -> resource_id
      for (const row of (await c.query('SELECT resource_id, url FROM RESOURCE ORDER BY resource_id ASC')).rows) {
        const key = normalizeUrl(row.url);
        if (!map.has(key)) map.set(key, row.resource_id);
      }
      return map;
    };
    const deleteResource = async (id) => {
      await c.query('DELETE FROM SUBTOPIC_RESOURCE WHERE resource_id = $1', [id]);
      await c.query('DELETE FROM ROADMAP_ITEM WHERE resource_id = $1', [id]);
      await c.query('UPDATE RESOURCE_SUBMISSION SET resource_id = NULL WHERE resource_id = $1', [id]);
      await c.query('DELETE FROM RESOURCE WHERE resource_id = $1', [id]);
    };

    // chapters and subtopics
    for (const ch of CHAPTERS) {
      if (await exists('SELECT 1 FROM CHAPTER WHERE chapter_id = $1', [ch.chapter_id])) {
        await c.query('UPDATE CHAPTER SET name = $1, sort_order = $2 WHERE chapter_id = $3', [ch.name, ch.sort_order, ch.chapter_id]);
      } else {
        await c.query('INSERT INTO CHAPTER (chapter_id, subject_id, name, sort_order) VALUES ($1, $2, $3, $4)', [ch.chapter_id, ch.subject_id, ch.name, ch.sort_order]);
      }
    }
    for (const st of SUBTOPICS) {
      if (await exists('SELECT 1 FROM SUBTOPIC WHERE subtopic_id = $1', [st.subtopic_id])) {
        await c.query('UPDATE SUBTOPIC SET name = $1, description = $2 WHERE subtopic_id = $3', [st.name, st.description, st.subtopic_id]);
      } else {
        await c.query('INSERT INTO SUBTOPIC (subtopic_id, name, description) VALUES ($1, $2, $3)', [st.subtopic_id, st.name, st.description]);
      }
      if (await exists('SELECT 1 FROM CHAPTER_SUBTOPIC WHERE chapter_id = $1 AND subtopic_id = $2', [st.chapter_id, st.subtopic_id])) {
        await c.query('UPDATE CHAPTER_SUBTOPIC SET sort_order = $1 WHERE chapter_id = $2 AND subtopic_id = $3', [st.sort_order, st.chapter_id, st.subtopic_id]);
      } else {
        await c.query('INSERT INTO CHAPTER_SUBTOPIC (chapter_id, subtopic_id, sort_order) VALUES ($1, $2, $3)', [st.chapter_id, st.subtopic_id, st.sort_order]);
      }
    }

    // retired and repaired links
    let byUrl = await loadResources();
    for (const url of RETIRED_URLS) {
      const id = byUrl.get(normalizeUrl(url));
      if (id) { await deleteResource(id); stats.removed++; }
    }
    byUrl = await loadResources();
    for (const [oldUrl, newUrl] of Object.entries(RENAMED_URLS)) {
      const oldId = byUrl.get(normalizeUrl(oldUrl));
      if (!oldId) continue;
      if (byUrl.has(normalizeUrl(newUrl))) { await deleteResource(oldId); stats.removed++; } // new link already present
      else await c.query('UPDATE RESOURCE SET url = $1 WHERE resource_id = $2', [newUrl, oldId]);
    }

    // catalog resources
    byUrl = await loadResources();
    for (const r of RESOURCES) {
      let id = byUrl.get(normalizeUrl(r.url));
      if (id) {
        await c.query(
          'UPDATE RESOURCE SET title = $1, url = $2, type = $3, description = $4, source_name = $5, minutes = $6, difficulty = $7 WHERE resource_id = $8',
          [r.title, r.url, r.type, r.description, r.source_name, r.minutes, r.difficulty, id]
        );
      } else {
        const ins = await c.query(
          'INSERT INTO RESOURCE (title, url, type, description, source_name, minutes, difficulty) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING resource_id',
          [r.title, r.url, r.type, r.description, r.source_name, r.minutes, r.difficulty]
        );
        id = ins.rows[0].resource_id;
        byUrl.set(normalizeUrl(r.url), id);
        stats.added++;
      }
      for (const stId of r.subtopic_ids || []) {
        await c.query('INSERT INTO SUBTOPIC_RESOURCE (subtopic_id, resource_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [stId, id]);
      }
    }

    // rows that point at the same page: keep the oldest, move everything onto it
    const seen = new Map();
    for (const row of (await c.query('SELECT resource_id, url FROM RESOURCE ORDER BY resource_id ASC')).rows) {
      const key = normalizeUrl(row.url);
      if (!seen.has(key)) { seen.set(key, row.resource_id); continue; }
      const keep = seen.get(key);
      const dup = row.resource_id;
      await c.query(
        'INSERT INTO SUBTOPIC_RESOURCE (subtopic_id, resource_id) SELECT subtopic_id, $1 FROM SUBTOPIC_RESOURCE WHERE resource_id = $2 ON CONFLICT DO NOTHING',
        [keep, dup]
      );
      await c.query(
        'UPDATE ROADMAP_ITEM SET resource_id = $1 WHERE resource_id = $2 AND roadmap_id NOT IN (SELECT roadmap_id FROM ROADMAP_ITEM WHERE resource_id = $3)',
        [keep, dup, keep]
      );
      await c.query('UPDATE RESOURCE_SUBMISSION SET resource_id = $1 WHERE resource_id = $2', [keep, dup]);
      await deleteResource(dup);
      stats.merged++;
    }
  });
  return stats;
}

// Rows were inserted with explicit ids, so Postgres sequences must catch up or the next
// INSERT without an id collides with an existing row. Safe to run on every boot.
async function syncSequences() {
  const targets = [['subject', 'subject_id'], ['chapter', 'chapter_id'], ['subtopic', 'subtopic_id'], ['resource', 'resource_id'], ['quiz_question', 'question_id']];
  for (const [table, col] of targets) {
    await query(`SELECT setval(pg_get_serial_sequence('${table}', '${col}'), COALESCE((SELECT MAX(${col}) FROM ${table}), 0) + 1, false)`);
  }
}

const ready = (async () => {
  await ensureSchema();
  await seedIfEmpty();
  if (isPostgres) await syncSequences(); // before the sync, which inserts resources without ids
  const sync = await syncCatalog();
  if (isPostgres) await syncSequences();
  if (sync.added || sync.removed || sync.merged) {
    console.log(`Catalog sync: ${sync.added} added, ${sync.removed} removed, ${sync.merged} duplicates merged.`);
  }
  const n = Number((await query('SELECT COUNT(*) AS n FROM RESOURCE')).rows[0].n);
  console.log(`Database ready (${isPostgres ? 'PostgreSQL' : 'SQLite'}), ${n} resources.`);
})();

module.exports = { query, transaction, ready, isPostgres, syncCatalog };
