import { qs, el } from "../lib/dom.js";
import { getArticles, getTopics } from "../lib/api.js";
import { articleCard } from "../components/articleCard.js";
import { initReveal } from "../components/reveal.js";
import { formatSignalWeight } from "../lib/formats.js";

const PAGE_SIZE = 10;

export async function initNews() {
  const q = qs("#q");
  const topic = qs("#topic");
  const format = qs("#format");
  const sort = qs("#sort");
  const apply = qs("#apply");
  const reset = qs("#reset");
  const more = qs("#more");

  const params = new URLSearchParams(location.search);
  q.value = params.get("q") || "";
  format.value = params.get("format") || "";
  sort.value = params.get("sort") || "newest";

  let articles = [];
  try {
    articles = await getArticles();
  } catch {
    articles = [];
  }

  const topics = getTopics(articles);
  topic.replaceChildren(
    el("option", { value: "", text: "Tutti" }),
    ...topics.map((t) => el("option", { value: t, text: t })),
  );
  topic.value = params.get("topic") || "";

  let offset = 0;

  const render = () => {
    const state = {
      q: q.value.trim(),
      topic: topic.value,
      format: format.value,
      sort: sort.value,
    };

    const out = filterSort(articles, state);
    const total = out.length;
    const slice = out.slice(0, offset + PAGE_SIZE);
    offset = slice.length;

    const host = qs("#results");
    host.replaceChildren(...slice.map((a) => articleCard(a)));
    initReveal();

    const meta = qs("#results-meta");
    meta.textContent = `${offset} di ${total} articoli`;

    more.disabled = offset >= total;
    more.style.opacity = more.disabled ? "0.5" : "1";

    renderSignals(out.slice(0, 6));
  };

  const syncUrl = () => {
    const p = new URLSearchParams();
    if (q.value.trim()) p.set("q", q.value.trim());
    if (topic.value) p.set("topic", topic.value);
    if (format.value) p.set("format", format.value);
    if (sort.value && sort.value !== "newest") p.set("sort", sort.value);
    const next = `${location.pathname}${p.toString() ? `?${p.toString()}` : ""}`;
    history.replaceState({}, "", next);
  };

  apply.addEventListener("click", () => {
    offset = 0;
    syncUrl();
    render();
  });

  reset.addEventListener("click", () => {
    q.value = "";
    topic.value = "";
    format.value = "";
    sort.value = "newest";
    offset = 0;
    syncUrl();
    render();
  });

  more.addEventListener("click", () => {
    render();
  });

  // Fast path: Enter applies.
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      offset = 0;
      syncUrl();
      render();
    }
  });

  render();
}

function filterSort(articles, { q, topic, format, sort }) {
  const needle = q.toLowerCase();
  const out = (articles || []).filter((a) => {
    if (topic && !(a.topics || []).includes(topic)) return false;
    if (format && a.format !== format) return false;
    if (!needle) return true;
    const hay = `${a.title} ${a.dek} ${(a.tags || []).join(" ")} ${(a.topics || []).join(" ")} ${a.author?.name || ""}`.toLowerCase();
    return hay.includes(needle);
  });

  if (sort === "oldest") {
    out.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
    return out;
  }

  if (sort === "signal") {
    // "Signal" is a heuristic: more curated formats float.
    const weight = (a) => {
      const w = formatSignalWeight(a.format);
      return w * 1_000_000_000_000 + new Date(a.publishedAt).getTime();
    };
    out.sort((a, b) => weight(b) - weight(a));
    return out;
  }

  out.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  return out;
}

function renderSignals(items) {
  const host = qs("#signals");
  if (!host) return;
  host.replaceChildren(
    ...items.map((a) =>
      el("a", { class: "signal", href: `story.html?id=${encodeURIComponent(a.id)}` }, [
        el("p", { class: "signal__title", text: a.title }),
        el("p", { class: "signal__meta", text: `${a.format} • ${(a.topics || [])[0] || "Effabile"}` }),
      ]),
    ),
  );
}
