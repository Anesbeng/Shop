const memory = new Map();

export const readCache = (key, maxAgeMs = 24 * 60 * 60 * 1000) => {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    if (!raw || Date.now() - raw.t > maxAgeMs) return null;
    return raw.d;
  } catch {
    return null;
  }
};

export const writeCache = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: data }));
  } catch {
    /* storage full or blocked: ignore */
  }
};

// Products already loaded on the home page: the product page can open instantly
export const rememberProducts = (list) =>
  list.forEach((p) => memory.set(p.slug, p));

export const recallProduct = (slug) =>
  memory.get(slug) ||
  (readCache("products_v1") || []).find((p) => p.slug === slug) ||
  null;
