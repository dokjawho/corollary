/**
 * Moderator tool for community submissions that are waiting for review.
 *   node scripts/moderate.js list
 *   node scripts/moderate.js approve <submission_id>   (creates the resource and links it to the subtopic)
 *   node scripts/moderate.js reject  <submission_id>
 * Uses whatever database backend/.env points to (SQLite file, or Supabase via DATABASE_URL).
 * Minutes/difficulty are not stored on a submission, so approved resources get 15 min / difficulty 2.
 * Adjust them afterwards in the RESOURCE table if needed.
 */
const path = require('path');
require(require.resolve('dotenv', { paths: [path.resolve(__dirname, '../backend')] })).config({ path: path.resolve(__dirname, '../backend/.env') });
const db = require('../backend/src/config/db');
const { normalizeUrl } = require('../backend/src/config/normalizeUrl');

async function main() {
  await db.ready;
  const [cmd, rawId] = process.argv.slice(2);
  const id = parseInt(rawId, 10);

  if (cmd === 'list') {
    const rows = (await db.query(
      `SELECT rs.submission_id, rs.type, rs.title, rs.url, s.name AS subtopic, rs.llm_reason
       FROM RESOURCE_SUBMISSION rs LEFT JOIN SUBTOPIC s ON s.subtopic_id = rs.subtopic_id
       WHERE rs.status = 'pending' ORDER BY rs.created_at`
    )).rows;
    if (rows.length === 0) console.log('Nothing waiting for review.');
    for (const r of rows) console.log(`#${r.submission_id} [${r.type}] ${r.title}\n   ${r.url}\n   subtopic: ${r.subtopic || '(none)'} | check said: ${r.llm_reason}\n`);
  } else if ((cmd === 'approve' || cmd === 'reject') && Number.isInteger(id)) {
    await db.transaction(async (c) => {
      const sub = (await c.query("SELECT * FROM RESOURCE_SUBMISSION WHERE submission_id = $1 AND status = 'pending'", [id])).rows[0];
      if (!sub) throw new Error(`No pending submission #${id}.`);
      if (cmd === 'reject') {
        await c.query("UPDATE RESOURCE_SUBMISSION SET status = 'rejected' WHERE submission_id = $1", [id]);
        return;
      }
      // Reuse the row if the page is already in the catalog under another spelling of the link.
      const wanted = normalizeUrl(sub.url);
      const existing = (await c.query('SELECT resource_id, url FROM RESOURCE ORDER BY resource_id ASC')).rows.find((r) => normalizeUrl(r.url) === wanted);
      let resourceId;
      if (existing) {
        resourceId = existing.resource_id;
      } else {
        const res = await c.query(
          `INSERT INTO RESOURCE (title, url, type, description, source_name, minutes, difficulty)
           VALUES ($1, $2, $3, $4, '', 15, 2) RETURNING resource_id`,
          [sub.title, sub.url, sub.type, sub.note || '']
        );
        resourceId = res.rows[0].resource_id;
      }
      if (sub.subtopic_id) {
        await c.query('INSERT INTO SUBTOPIC_RESOURCE (subtopic_id, resource_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [sub.subtopic_id, resourceId]);
      }
      await c.query("UPDATE RESOURCE_SUBMISSION SET status = 'approved', resource_id = $1 WHERE submission_id = $2", [resourceId, id]);
    });
    console.log(`Submission #${id} ${cmd === 'approve' ? 'approved and published' : 'rejected'}.`);
  } else {
    console.log('Usage: node scripts/moderate.js list | approve <id> | reject <id>');
  }
}

main().then(() => process.exit(0)).catch((e) => { console.error(e.message); process.exit(1); });
