const path = require('path');
const { spawn } = require('child_process');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001';
const PYTHON_BIN = process.env.PYTHON_BIN || 'python3';
const PYTHON_SCRIPT_PATH = path.resolve(__dirname, '../../../ml/app.py');

// POST JSON to the ML daemon. Returns parsed JSON or null if it is not reachable / not OK.
async function callDaemon(route, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${ML_SERVICE_URL}${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data && data.success ? data : null;
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// One-shot fallback: run the same Python file, JSON in through stdin (no argv size limit).
function callCli(flag, payload) {
  return new Promise((resolve) => {
    let proc;
    try {
      proc = spawn(PYTHON_BIN, [PYTHON_SCRIPT_PATH, flag, '-'], { stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (err) {
      console.warn(`ML: could not start ${PYTHON_BIN}: ${err.message}`);
      return resolve(null);
    }
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => proc.kill(), 20000);
    proc.stdout.on('data', (d) => { stdout += d; });
    proc.stderr.on('data', (d) => { stderr += d; });
    proc.on('error', (err) => {
      clearTimeout(timer);
      console.warn(`ML: could not run ${PYTHON_BIN}: ${err.message}`);
      resolve(null);
    });
    proc.on('close', (code) => {
      clearTimeout(timer);
      if (stderr.trim()) console.warn('ML stderr:', stderr.trim().slice(0, 500));
      if (code !== 0) return resolve(null);
      try {
        const data = JSON.parse(stdout);
        resolve(data && data.success ? data : null);
      } catch (e) {
        resolve(null);
      }
    });
    proc.stdin.on('error', () => {});
    proc.stdin.end(JSON.stringify(payload));
  });
}

/**
 * Returns { items, personalized }. personalized=false means the ML engine could not run and the
 * plain curriculum order was used instead. That is logged, never silent.
 */
async function generateRoadmap(payload) {
  const data = (await callDaemon('/generate-roadmap', payload)) || (await callCli('--generate', payload));
  if (data && Array.isArray(data.roadmap_items)) {
    return { items: data.roadmap_items, personalized: true };
  }
  console.warn('ML engine unavailable: serving the unpersonalized curriculum order.');
  return { items: fallbackOrderedItems(payload), personalized: false };
}

// Returns { verdict, reason }. Never approves on its own.
async function validateSubmission(submission) {
  const data = (await callDaemon('/validate-submission', { submission })) || (await callCli('--validate', submission));
  if (data && ['approved', 'rejected', 'under_review'].includes(data.verdict)) {
    return { verdict: data.verdict, reason: String(data.reason || '').slice(0, 300) };
  }
  return { verdict: 'under_review', reason: 'Automatic check unavailable. A moderator will review it.' };
}

function fallbackOrderedItems({ chapters, subtopics, chapter_subtopics, resources, subtopic_resources }) {
  const items = [];
  const seen = new Set();
  let order = 1;
  for (const ch of [...chapters].sort((a, b) => a.sort_order - b.sort_order)) {
    const links = chapter_subtopics.filter((cs) => cs.chapter_id === ch.chapter_id).sort((a, b) => a.sort_order - b.sort_order);
    for (const cs of links) {
      const sub = subtopics.find((s) => s.subtopic_id === cs.subtopic_id);
      if (!sub) continue;
      const ids = subtopic_resources.filter((sr) => sr.subtopic_id === sub.subtopic_id).map((sr) => sr.resource_id);
      for (const res of resources.filter((r) => ids.includes(r.resource_id)).slice(0, 2)) {
        if (seen.has(res.resource_id)) continue;
        seen.add(res.resource_id);
        items.push({
          resource_id: res.resource_id, sort_order: order++, status: 'todo',
          chapter_id: ch.chapter_id, chapter_name: ch.name,
          subtopic_id: sub.subtopic_id, subtopic_name: sub.name,
          resource_title: res.title, resource_type: res.type, resource_url: res.url,
          minutes: res.minutes, difficulty: res.difficulty,
          description: res.description || '', source_name: res.source_name || '',
        });
      }
    }
  }
  return items;
}

module.exports = { generateRoadmap, validateSubmission };
