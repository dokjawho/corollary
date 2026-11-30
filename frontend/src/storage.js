/**
 * Guest roadmap, kept in this browser only (localStorage). Nothing about a guest is stored on the server.
 * Shape: { answers, items, saved_at }. It is removed once the roadmap is saved to an account.
 */
const KEY = 'corollary_guest_roadmap';

export function loadGuestRoadmap() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (!data || !Array.isArray(data.items) || data.items.length === 0) return null;
    return { roadmap_id: null, is_guest: true, personalized: true, answers: data.answers || {}, items: data.items };
  } catch (e) {
    return null;
  }
}

export function saveGuestRoadmap({ answers, items }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ answers, items, saved_at: Date.now() }));
  } catch (e) {
    /* storage full or blocked (private mode): the roadmap still works, it just will not persist */
  }
}

export function clearGuestRoadmap() {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {
    /* ignore */
  }
}
