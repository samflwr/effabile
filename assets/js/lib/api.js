let _articles = null;

export async function getArticles() {
  if (_articles) return _articles;
  const res = await fetch("./data/articles.json", { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load articles.json (${res.status})`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Invalid articles.json (expected array)");
  _articles = data;
  return _articles;
}

export function getTopics(articles) {
  const set = new Set();
  for (const a of articles) {
    for (const t of a.topics || []) set.add(t);
  }
  return Array.from(set).sort((x, y) => x.localeCompare(y));
}

export function findArticle(articles, id) {
  return (articles || []).find((a) => a.id === id) || null;
}

