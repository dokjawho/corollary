/**
 * Corollary API client.
 * Every call resolves to the server's JSON. On an HTTP error the JSON carries { error: "..." },
 * so callers check `res.error` (or the fields they expect) instead of catching exceptions.
 * Only a real network failure throws.
 */

const API_BASE = '/api';

function getAuthHeader() {
  const token = localStorage.getItem('corollary_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(method, path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...getAuthHeader() },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    /* body was not JSON */
  }
  if (!res.ok && !(data && data.error)) data = { error: `Server error (${res.status}). Please try again.` };
  return data || {};
}

export const api = {
  // Auth
  register: (name, email, password) => request('POST', '/auth/register', { name, email, password }),
  login: (email, password) => request('POST', '/auth/login', { email, password }),
  getMe: () => request('GET', '/auth/me'),

  // Curriculum & quiz
  getSubjects: () => request('GET', '/subjects'),
  getCurriculum: (subjectId = 1) => request('GET', `/curriculum/${subjectId}`),
  getQuizQuestions: () => request('GET', '/quiz/questions'),

  // Roadmaps. Guests get a roadmap back and keep it in the browser; logged-in users get it saved.
  generateRoadmap: (answers) => request('POST', '/roadmap/generate', { answers }),
  saveRoadmap: (answers, items) => request('POST', '/roadmap/save', { answers, items }),
  getRoadmap: (roadmapId) => request('GET', `/roadmap/${roadmapId}`),
  updateItemStatus: (roadmapId, resourceId, status) => request('PATCH', `/roadmap/${roadmapId}/item/${resourceId}`, { status }),
  getMyRoadmaps: () => request('GET', '/roadmap/my/all'),

  // Community submissions
  submitResource: (payload) => request('POST', '/submissions', payload),
  getSubmissions: () => request('GET', '/submissions'),
  getMySubmissions: () => request('GET', '/submissions/my'),
};
