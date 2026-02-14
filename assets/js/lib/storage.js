function safeLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const store = {
  get(key, fallback = null) {
    const ls = safeLocalStorage();
    if (!ls) return fallback;
    const raw = ls.getItem(key);
    if (raw == null) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    const ls = safeLocalStorage();
    if (!ls) return;
    ls.setItem(key, JSON.stringify(value));
  },
  del(key) {
    const ls = safeLocalStorage();
    if (!ls) return;
    ls.removeItem(key);
  },
};

