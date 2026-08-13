// Wardrobe persistence. In the Claude preview environment this used
// `window.storage`, which only exists inside that sandbox. A standalone
// deployment has no such API, so we use the browser's own localStorage —
// it's synchronous, always available, and persists across visits/installs
// on the same device.

const STORAGE_KEY = "hanger-wardrobe-items";

export function loadWardrobe() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveWardrobe(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    // Most likely localStorage is full or blocked (private browsing).
    console.warn("לא הצלחתי לשמור את הארון:", err);
  }
}
