/**
 * End-to-end checks for Corollary. Run:  npm test      (from the repo root)
 *
 * - Uses a throwaway SQLite file, so your dev database is never touched.
 * - Set TEST_DATABASE_URL=postgres://... to run the same checks against PostgreSQL / Supabase
 *   (use a scratch project or database, it creates test users and submissions).
 * - Uses a local fake Gemini server so the "LLM approves" path is tested without a real key.
 * - Skips the ML daemon on purpose and uses the one-shot Python fallback, so it needs python3 only.
 */
const http = require('http');
const os = require('os');
const path = require('path');
const fs = require('fs');

const tmpDb = path.join(os.tmpdir(), `corollary_test_${process.pid}.sqlite`);
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || '';
process.env.SQLITE_PATH = tmpDb;
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = require('crypto').randomBytes(32).toString('hex');
process.env.ML_SERVICE_URL = 'http://127.0.0.1:9'; // nothing listens here, forces the Python CLI path
process.env.GEMINI_API_KEY = 'test-key';

const FAKE_PORT = 5099;
const TEST_PORT = 5088;
process.env.GEMINI_API_BASE = `http://127.0.0.1:${FAKE_PORT}`;

// Fake Gemini: the title decides the verdict, so each test controls it.
const fakeGemini = http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => { body += d; });
  req.on('end', () => {
    const prompt = JSON.parse(body).contents[0].parts[0].text;
    let out = { verdict: 'under_review', reason: 'fake: unsure' };
    if (prompt.includes('APPROVE-ME')) out = { verdict: 'approved', reason: 'fake: looks good' };
    if (prompt.includes('REJECT-ME')) out = { verdict: 'rejected', reason: 'fake: spam' };
    if (prompt.includes('GARBAGE-ME')) out = { verdict: 'launch-the-missiles', reason: 'x' };
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }));
  });
});

const db = require('../backend/src/config/db');
const seed = require('../backend/src/config/seedData');
const { normalizeUrl } = require('../backend/src/config/normalizeUrl');
const app = require('../backend/src/app');
const server = http.createServer(app);
const base = `http://localhost:${TEST_PORT}/api`;

let passed = 0;
let total = 0;
function assert(cond, msg) {
  total++;
  if (cond) { passed++; console.log(`  PASS ${msg}`); }
  else { console.error(`  FAIL ${msg}`); process.exitCode = 1; }
}

async function call(method, route, { token, body } = {}) {
  const res = await fetch(base + route, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* not json */ }
  return { status: res.status, json };
}

async function newUser(label) {
  const email = `${label}_${Date.now()}_${Math.floor(Math.random() * 1e6)}@test.dev`;
  const r = await call('POST', '/auth/register', { body: { name: label, email, password: 'correct horse battery' } });
  return { email, token: r.json.token, id: r.json.user.user_id, res: r };
}

const NEUTRAL = { 1: 5, 2: 5, 3: 5, 4: 5, 5: 5, 6: 5 };

async function main() {
  await db.ready;
  await new Promise((r) => fakeGemini.listen(FAKE_PORT, r));
  await new Promise((r) => server.listen(TEST_PORT, r));
  console.log(`\nCorollary checks (${db.isPostgres ? 'PostgreSQL' : 'SQLite'})\n`);

  console.log('1. Database and seed');
  const count = async (t) => Number((await db.query(`SELECT COUNT(*) AS n FROM ${t}`)).rows[0].n);
  assert((await count('CHAPTER')) === 12, '12 chapters (10 topic chapters + Start Here + Applications)');
  assert((await count('SUBTOPIC')) === 35, '35 subtopics');
  assert((await count('RESOURCE')) >= 80, 'at least 80 resources');
  assert((await count('QUIZ_QUESTION')) === 6, '6 quiz questions');
  const allRes = (await db.query('SELECT resource_id, url, type, difficulty FROM RESOURCE')).rows;
  const keys = allRes.map((r) => normalizeUrl(r.url));
  assert(new Set(keys).size === keys.length, 'no page is in the catalog twice (compared after normalizing www, slashes, arXiv versions)');
  const dupSeed = new Set(seed.RESOURCES.map((r) => normalizeUrl(r.url)));
  assert(dupSeed.size === seed.RESOURCES.length, 'seedData.js itself has no duplicate links');
  assert(allRes.every((r) => ['video', 'lecture', 'article', 'paper', 'book', 'problem_set', 'simulation', 'game', 'unsolved_problem'].includes(r.type) && r.difficulty >= 1 && r.difficulty <= 5), 'every resource has an allowed type and difficulty 1..5');
  assert(seed.RETIRED_URLS.every((u) => !keys.includes(normalizeUrl(u))), 'retired (wrong or invented) links are gone');
  const emptyTopics = (await db.query('SELECT s.name FROM SUBTOPIC s WHERE NOT EXISTS (SELECT 1 FROM SUBTOPIC_RESOURCE sr WHERE sr.subtopic_id = s.subtopic_id)')).rows;
  assert(emptyTopics.length === 0, 'every subtopic has at least one resource');
  const guide = ['https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/', 'https://linear.axler.net/', 'https://hefferon.net/linearalgebra/', 'https://ee263.stanford.edu/', 'https://mml-book.github.io/', 'https://textbooks.math.gatech.edu/ila/', 'https://linear.ups.edu/', 'https://www.ulaff.net/', 'https://arxiv.org/abs/0909.4061', 'https://arxiv.org/abs/1609.02907', 'https://arxiv.org/abs/quant-ph/9605043', 'https://doi.org/10.1007/BF02288367'].map(normalizeUrl);
  assert(guide.every((g) => keys.includes(g)), 'resources from the professor guide are in the table');
  const health = (await call('GET', '/health')).json;
  assert(health.status === 'online', 'health endpoint reports online and reaches the database');
  const q = (await call('GET', '/quiz/questions')).json.questions;
  assert(q.length === 6 && q.every((x) => x.low_label && x.high_label), 'quiz questions carry slider labels');

  console.log('\n2. Accounts');
  const alice = await newUser('alice');
  assert(alice.res.status === 201 && !!alice.token, 'register returns 201 and a token');
  const row = (await db.query('SELECT password_hash FROM USERS WHERE email = $1', [alice.email])).rows[0];
  assert(/^sha256:\d+:[0-9a-f]{32}:[0-9a-f]{64}$/.test(row.password_hash), 'stored value is salted PBKDF2-SHA256, not the password');
  assert(!row.password_hash.includes('correct horse'), 'no plaintext password in the database');
  assert((await call('POST', '/auth/login', { body: { email: alice.email, password: 'correct horse battery' } })).status === 200, 'login works');
  assert((await call('POST', '/auth/login', { body: { email: alice.email, password: 'wrong password!!' } })).status === 401, 'wrong password is 401');
  assert((await call('POST', '/auth/login', { body: { email: 'nobody@test.dev', password: 'whatever123' } })).status === 401, 'unknown email is 401');
  assert((await call('POST', '/auth/register', { body: { name: 'x', email: alice.email, password: 'correct horse battery' } })).status === 409, 'duplicate email is 409');
  assert((await call('POST', '/auth/register', { body: { name: 'x', email: 'not-an-email', password: 'correct horse battery' } })).status === 400, 'bad email is 400');
  assert((await call('POST', '/auth/register', { body: { name: 'x', email: 'a@b.co', password: 'short' } })).status === 400, 'short password is 400');
  assert((await call('GET', '/auth/me', { token: alice.token })).json.user.email === alice.email, '/me returns the user');
  assert((await call('GET', '/auth/me')).status === 401, '/me without a token is 401');
  assert((await call('GET', '/auth/me', { token: 'garbage.token.here' })).status === 401, 'forged token is 401');

  console.log('\n3. Guest roadmap (nothing is stored on the server)');
  const before = await count('ROADMAP');
  const guest = await call('POST', '/roadmap/generate', { body: { answers: NEUTRAL } });
  assert(guest.status === 201 && guest.json.items.length >= 50, `guest gets a roadmap (${guest.json.items.length} items)`);
  assert(guest.json.roadmap_id === null && guest.json.is_guest === true, 'guest roadmap has no server id');
  assert((await count('ROADMAP')) === before, 'no ROADMAP row was written for the guest');
  assert(guest.json.personalized === true, 'ML engine ran (not the plain-order fallback)');
  assert(new Set(guest.json.items.map((i) => i.resource_id)).size === guest.json.items.length, 'no resource appears twice');
  const chapterOrder = (await db.query('SELECT chapter_id, sort_order FROM CHAPTER')).rows;
  const sortOf = Object.fromEntries(chapterOrder.map((c) => [c.chapter_id, Number(c.sort_order)]));
  const sorts = guest.json.items.map((i) => sortOf[i.chapter_id]);
  assert(sorts.every((v, n) => n === 0 || v >= sorts[n - 1]), 'items follow chapter order');
  assert(guest.json.items[0].chapter_id === 11 && guest.json.items.some((i) => i.chapter_id === 1), 'starts with the Start Here chapter, then chapter 1');

  console.log('\n4. Quiz input is validated');
  const bad = async (answers) => (await call('POST', '/roadmap/generate', { body: { answers } })).status;
  assert((await bad({ 1: 'abc' })) === 400, 'text score rejected');
  assert((await bad({ 1: 11 })) === 400, 'score 11 rejected');
  assert((await bad({ 1: 0 })) === 400, 'score 0 rejected');
  assert((await bad({ 99: 5 })) === 400, 'unknown question id rejected');
  assert((await bad([1, 2, 3])) === 400, 'array instead of object rejected');
  assert((await bad({ 1: 7 })) === 201, 'partial answers are fine (rest default to 5)');

  console.log('\n5. The model reacts to every question');
  const order = async (a) => (await call('POST', '/roadmap/generate', { body: { answers: a } })).json.items.map((i) => i.resource_id).join(',');
  const neutral = await order(NEUTRAL);
  for (const qid of [1, 2, 3, 4, 5, 6]) {
    const lo = await order({ ...NEUTRAL, [qid]: 1 });
    const hi = await order({ ...NEUTRAL, [qid]: 10 });
    assert(lo !== hi, `question ${qid} changes the roadmap`);
  }
  assert((await order(NEUTRAL)) === neutral, 'same answers give the same roadmap');
  const calcSkip = (await call('POST', '/roadmap/generate', { body: { answers: { ...NEUTRAL, 3: 1 } } })).json.items;
  assert(!calcSkip.some((i) => /calculus/i.test(i.subtopic_name)), 'calculus slider at 1 skips the calculus subtopic');
  const statsSkip = (await call('POST', '/roadmap/generate', { body: { answers: { ...NEUTRAL, 4: 1 } } })).json.items;
  assert(!statsSkip.some((i) => /statistics|machine learning/i.test(i.subtopic_name)), 'statistics slider at 1 skips statistics and machine learning subtopics');

  // Different people should get different kinds of material, not just a different order.
  const gen = async (a) => (await call('POST', '/roadmap/generate', { body: { answers: a } })).json.items;
  const share = (items, types) => items.filter((i) => types.includes(i.resource_type)).length / items.length;
  const visual = await gen({ 1: 1, 2: 3, 3: 5, 4: 5, 5: 10, 6: 5 });
  const formal = await gen({ 1: 10, 2: 10, 3: 5, 4: 5, 5: 1, 6: 5 });
  assert(share(visual, ['simulation', 'video', 'game']) > share(formal, ['simulation', 'video', 'game']), 'visual/interactive learner gets more simulations, videos and games than a formal learner');
  assert(share(formal, ['paper', 'book', 'lecture']) > share(visual, ['paper', 'book', 'lecture']), 'formal learner gets more papers, books and lectures');
  const avgDiff = (items) => items.reduce((n, i) => n + Number(i.difficulty), 0) / items.length;
  assert(avgDiff(formal) > avgDiff(visual), 'formal learner gets harder material on average');
  const coder = await gen({ 1: 5, 2: 1, 3: 5, 4: 10, 5: 5, 6: 5 });
  assert(coder.some((i) => /fast\.ai/i.test(i.resource_title)), 'hands-on coder gets the fast.ai course in Start Here');
  assert(formal.some((i) => /Done Right|Hefferon|18\.06SC/i.test(i.resource_title)), 'formal learner gets a proof-based book or the MIT course in Start Here');
  assert(coder.some((i) => /machine learning|recommender/i.test(i.subtopic_name)) && formal.length > 0, 'data-minded learner gets the machine learning applications');
  const startHere = (items) => items.filter((i) => i.chapter_id === 11).length;
  assert(startHere(visual) === 6, 'Start Here shows 3 courses and 3 textbooks');
  const srcCount = {};
  visual.forEach((i) => { srcCount[i.source_name] = (srcCount[i.source_name] || 0) + 1; });
  assert(Math.max(...Object.values(srcCount)) <= 12, 'no single source takes over the roadmap');

  console.log('\n6. Saved roadmaps and ownership');
  const mine = await call('POST', '/roadmap/generate', { token: alice.token, body: { answers: NEUTRAL } });
  assert(mine.json.roadmap_id > 0 && mine.json.is_guest === false, 'logged-in roadmap is saved');
  const rid = mine.json.roadmap_id;
  const second = await call('POST', '/roadmap/generate', { token: alice.token, body: { answers: { ...NEUTRAL, 5: 9 } } });
  const list = (await call('GET', '/roadmap/my/all', { token: alice.token })).json.roadmaps;
  assert(list.length === 2 && list.filter((r) => Number(r.is_active) === 1 || r.is_active === true).length === 1, 'only the newest roadmap is active');
  const full = (await call('GET', `/roadmap/${rid}`, { token: alice.token })).json.roadmap;
  assert(full.items.length === mine.json.items.length, 'GET returns every item exactly once (no join duplicates)');
  assert(full.answers.length === 6, 'quiz answers were stored');
  const bob = await newUser('bob');
  const someResource = mine.json.items[0].resource_id;
  assert((await call('GET', `/roadmap/${rid}`)).status === 401, 'anonymous cannot read a roadmap');
  assert((await call('GET', `/roadmap/${rid}`, { token: bob.token })).status === 404, "another user cannot read Alice's roadmap");
  assert((await call('PATCH', `/roadmap/${rid}/item/${someResource}`, { body: { status: 'completed' } })).status === 401, 'anonymous cannot change progress');
  assert((await call('PATCH', `/roadmap/${rid}/item/${someResource}`, { token: bob.token, body: { status: 'completed' } })).status === 404, "another user cannot change Alice's progress");
  assert((await call('PATCH', `/roadmap/${rid}/item/${someResource}`, { token: alice.token, body: { status: 'completed' } })).status === 200, 'owner can mark an item completed');
  assert((await call('PATCH', `/roadmap/${rid}/item/${someResource}`, { token: alice.token, body: { status: 'banana' } })).status === 400, 'invalid status is 400');
  const again = (await call('GET', `/roadmap/${rid}`, { token: alice.token })).json.roadmap.items.find((i) => i.resource_id === someResource);
  assert(again.status === 'completed', 'progress was saved');
  assert((await call('GET', '/roadmap/abc', { token: alice.token })).status === 404, 'non-numeric id is 404, not a 500');

  console.log('\n7. Guest roadmap moves into an account after signup');
  const heldByBrowser = guest.json.items.slice(0, 5).map((i, n) => ({ resource_id: i.resource_id, status: n === 0 ? 'completed' : 'todo' }));
  assert((await call('POST', '/roadmap/save', { body: { answers: NEUTRAL, items: heldByBrowser } })).status === 401, 'saving needs a login');
  const carol = await newUser('carol');
  const saved = await call('POST', '/roadmap/save', { token: carol.token, body: { answers: NEUTRAL, items: heldByBrowser } });
  assert(saved.status === 201 && saved.json.roadmap_id > 0, 'guest roadmap saved to the account');
  const savedFull = (await call('GET', `/roadmap/${saved.json.roadmap_id}`, { token: carol.token })).json.roadmap;
  assert(savedFull.items.length === 5 && savedFull.items[0].status === 'completed', 'items and progress survive the move');
  assert((await call('POST', '/roadmap/save', { token: carol.token, body: { answers: NEUTRAL, items: [{ resource_id: 999999 }] } })).status === 400, 'unknown resource ids are refused');
  assert((await call('POST', '/roadmap/save', { token: carol.token, body: { answers: NEUTRAL, items: [] } })).status === 400, 'empty item list is refused');

  console.log('\n8. Community submissions');
  const dave = await newUser('dave');
  const submit = (token, o) => call('POST', '/submissions', { token, body: { subtopic_id: 1, type: 'video', ...o } });
  const resourcesBefore = await count('RESOURCE');
  assert((await submit(undefined, { title: 'No login', url: 'https://youtube.com/x' })).status === 401, 'login required');
  assert((await submit(dave.token, { title: 'Bad type APPROVE-ME', url: 'https://youtube.com/a', type: 'movie' })).status === 400, 'unknown type refused');
  assert((await submit(dave.token, { title: 'XSS APPROVE-ME', url: 'javascript://youtube.com/%0aalert(1)' })).status === 400, 'javascript: URL refused');
  assert((await submit(dave.token, { title: 'FTP APPROVE-ME', url: 'ftp://youtube.com/x' })).status === 400, 'non-http URL refused');
  const noLlm = await submit(dave.token, { title: 'Trusted site but LLM unsure', url: 'https://www.youtube.com/watch?v=aaa' });
  assert(noLlm.json.status === 'pending', 'trusted domain alone is never auto-approved');
  const lookalike = await submit(dave.token, { title: 'APPROVE-ME lookalike', url: 'https://youtube.com.evil.example/x' });
  assert(lookalike.json.status === 'pending', 'lookalike domain cannot be approved even if the LLM says yes');
  const submitDotEdu = await submit(dave.token, { title: 'APPROVE-ME suffix trick', url: 'https://submit.edu/x' });
  assert(submitDotEdu.json.status === 'pending', 'submit.edu is not treated as mit.edu');
  const spam = await submit(dave.token, { title: 'REJECT-ME spam', url: 'https://www.youtube.com/watch?v=bbb' });
  assert(spam.json.status === 'rejected', 'LLM rejection is honoured');
  const garbage = await submit(dave.token, { title: 'GARBAGE-ME', url: 'https://www.youtube.com/watch?v=ccc' });
  assert(garbage.json.status === 'pending', 'nonsense LLM output falls back to review');
  const goodUrl = `https://www.youtube.com/watch?v=ddd${Date.now()}`; // unique per run so a reused Postgres database still works
  const good = await submit(dave.token, { title: 'APPROVE-ME great intro', url: goodUrl, difficulty: 99, minutes: -5, type: 'book' });
  assert(good.status === 201 && good.json.status === 'approved', 'trusted domain + LLM yes is approved (and type "book" is allowed)');
  assert((await count('RESOURCE')) === resourcesBefore + 1, 'approved submission became a resource (on Postgres this also proves the id sequence is healthy)');
  const created = (await db.query('SELECT difficulty, minutes, type FROM RESOURCE WHERE url = $1', [goodUrl])).rows[0];
  assert(Number(created.difficulty) === 5 && Number(created.minutes) === 1 && created.type === 'book', 'out-of-range difficulty/minutes are clamped');
  const existing = (await db.query('SELECT resource_id, title, url FROM RESOURCE ORDER BY resource_id LIMIT 1')).rows[0];
  await submit(dave.token, { title: 'APPROVE-ME HACKED TITLE', url: existing.url });
  const afterTitle = (await db.query('SELECT title FROM RESOURCE WHERE resource_id = $1', [existing.resource_id])).rows[0].title;
  assert(afterTitle === existing.title, 'resubmitting an existing URL cannot rename the existing resource');
  const beforeDup = await count('RESOURCE');
  const dup = await submit(dave.token, { title: 'APPROVE-ME same course, other spelling', url: 'https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011', type: 'lecture' });
  assert(dup.json.status === 'approved' && (await count('RESOURCE')) === beforeDup, 'a link that differs only by a trailing slash does not create a second resource');
  const mineSubs = (await call('GET', '/submissions/my', { token: dave.token })).json.submissions;
  assert(mineSubs.length >= 5 && mineSubs.every((s) => s.llm_reason !== undefined), 'authors can see verdicts and reasons');
  const pub = (await call('GET', '/submissions')).json.submissions;
  assert(!pub.some((s) => s.status === 'rejected'), 'public list hides rejected submissions');

  console.log('\n9. Submission rate limit');
  const erin = await newUser('erin');
  let last;
  for (let i = 0; i < 11; i++) last = await submit(erin.token, { title: `Limit test ${i}`, url: `https://example.org/limit-${Date.now()}-${i}`, type: 'article' });
  assert(last.status === 429, 'the 11th submission within an hour is refused');

  console.log('\n10. Catalog sync upgrades an older database');
  const noChange = await db.syncCatalog();
  assert(noChange.added === 0 && noChange.removed === 0 && noChange.merged === 0, 'syncing an up-to-date database changes nothing');
  // Rebuild what an old live database looked like: a repaired link under its old URL, a retired link
  // with a saved roadmap on it, a missing catalog resource, and a duplicate spelling of one link.
  const [oldUrl, newUrl] = Object.entries(seed.RENAMED_URLS)[0];
  await db.query('UPDATE RESOURCE SET url = $1 WHERE url = $2', [oldUrl, newUrl]);
  const retired = seed.RETIRED_URLS[0];
  const retiredRow = await db.query("INSERT INTO RESOURCE (title, url, type, description, source_name, minutes, difficulty) VALUES ('Old broken link', $1, 'article', '', 'x', 5, 1) RETURNING resource_id", [retired]);
  const retiredId = retiredRow.rows[0].resource_id;
  const frank = await newUser('frank');
  const frankRoadmap = (await call('POST', '/roadmap/generate', { token: frank.token, body: { answers: NEUTRAL } })).json.roadmap_id;
  await db.query("INSERT INTO ROADMAP_ITEM (roadmap_id, resource_id, sort_order, status) VALUES ($1, $2, 999, 'todo')", [frankRoadmap, retiredId]);
  const missing = seed.RESOURCES[seed.RESOURCES.length - 1];
  await db.query('DELETE FROM SUBTOPIC_RESOURCE WHERE resource_id = (SELECT resource_id FROM RESOURCE WHERE url = $1)', [missing.url]);
  await db.query('DELETE FROM ROADMAP_ITEM WHERE resource_id = (SELECT resource_id FROM RESOURCE WHERE url = $1)', [missing.url]);
  await db.query('DELETE FROM RESOURCE WHERE url = $1', [missing.url]);
  const mirror = seed.RESOURCES.find((r) => r.url.startsWith('https://') && !r.url.includes('?') && !r.url.includes('//www.'));
  await db.query("INSERT INTO RESOURCE (title, url, type, description, source_name, minutes, difficulty) VALUES ('Copy of one link', $1, 'video', '', 'x', 5, 1)", ['http://www.' + mirror.url.slice('https://'.length).replace(/\/$/, '') + '/']);
  const sync = await db.syncCatalog();
  assert(sync.added >= 1 && sync.removed >= 1 && sync.merged >= 1, `sync reports its work (${sync.added} added, ${sync.removed} removed, ${sync.merged} merged)`);
  const after = (await db.query('SELECT url FROM RESOURCE')).rows.map((r) => normalizeUrl(r.url));
  assert(after.includes(normalizeUrl(newUrl)) && !after.includes(normalizeUrl(oldUrl)), 'a repaired link was updated in place');
  assert(!after.includes(normalizeUrl(retired)), 'a retired link was deleted');
  assert((await db.query('SELECT 1 FROM ROADMAP_ITEM WHERE roadmap_id = $1 AND resource_id = $2', [frankRoadmap, retiredId])).rows.length === 0, 'a saved roadmap loses a retired item without breaking');
  assert((await call('GET', `/roadmap/${frankRoadmap}`, { token: frank.token })).status === 200, 'the saved roadmap still opens');
  assert(after.includes(normalizeUrl(missing.url)), 'a missing catalog resource was added back');
  assert(new Set(after).size === after.length, 'duplicates were merged into one row');
  assert((await db.syncCatalog()).added === 0, 'a second sync is a no-op');

  console.log('\n11. Frontend bundle');
  const dist = path.resolve(__dirname, '../frontend/dist/index.html');
  if (fs.existsSync(dist)) {
    const html = await fetch(`http://localhost:${TEST_PORT}/`).then((r) => r.text());
    assert(html.includes('<div id="root">'), 'backend serves the built React app');
  } else {
    console.log('  SKIP frontend not built yet (cd frontend && npm run build)');
  }

  console.log(`\n${passed}/${total} checks passed.\n`);
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => {
    server.close();
    fakeGemini.close();
    try { fs.unlinkSync(tmpDb); } catch (e) { /* none */ }
    setTimeout(() => process.exit(process.exitCode || 0), 100);
  });
