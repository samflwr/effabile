import { el, qs, qsa } from "../lib/dom.js";
import { getArticles, findArticle } from "../lib/api.js";
import { formatDate, formatTime, readingTimeLabel } from "../lib/format.js";
import { formatBadgeClass } from "../lib/formats.js";
import { renderBlocks } from "../content/blocks.js";
import { articleCard } from "../components/articleCard.js";
import { isSaved, toggleSaved } from "../components/readingList.js";
import { icon } from "../components/icons.js";
import { toast } from "../components/toast.js";
import { initReveal } from "../components/reveal.js";
import { store } from "../lib/storage.js";

export async function initStory() {
  const id = new URLSearchParams(location.search).get("id") || "";
  const host = qs("#story");
  if (!host) return;

  let articles = [];
  try {
    articles = await getArticles();
  } catch {
    articles = [];
  }

  const article = findArticle(articles, id);
  if (!article) {
    host.replaceChildren(
      el("div", { class: "wrap" }, [
        el("p", { class: "kicker", text: "Articolo" }),
        el("h1", { class: "pageTitle", text: "Articolo non trovato." }),
        el("p", { class: "pageLead", text: "Prova ad aprire la pagina Notizie e cercare per titolo." }),
        el("div", { style: "display:flex; gap:12px; flex-wrap:wrap; margin-top:18px" }, [
          el("a", { class: "btn btn--primary", href: "news.html", text: "Apri Notizie" }),
          el("button", { class: "btn btn--ghost", type: "button", "data-action": "open-palette" }, [
            "Cerca",
            el("span", { class: "kbd", text: "⌘K" }),
          ]),
        ]),
      ]),
    );
    return;
  }

  document.title = `${article.title} | Effabile`;

  const saved = isSaved(article.id);
  const saveBtn = el(
    "button",
    { class: "btn btn--chip", type: "button", "aria-pressed": saved ? "true" : "false" },
    [icon("bookmark", { filled: saved }), saved ? "Salvato" : "Salva"],
  );

  saveBtn.addEventListener("click", () => {
    const nowSaved = toggleSaved(article.id);
    saveBtn.replaceChildren(icon("bookmark", { filled: nowSaved }), nowSaved ? "Salvato" : "Salva");
    saveBtn.setAttribute("aria-pressed", nowSaved ? "true" : "false");
    toast(nowSaved ? "Aggiunto alla lista lettura." : "Rimosso dalla lista lettura.");
  });

  const shareBtn = el("button", { class: "btn btn--ghost", type: "button" }, ["Copia link"]);
  shareBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Link copiato.");
    } catch {
      toast("Impossibile copiare il link.");
    }
  });

  const cover = article.cover?.src
    ? el("img", { src: article.cover.src, alt: article.cover.alt || "" })
    : null;

  const hero = el("section", { class: "storyHero" }, [
    el("div", { class: "storyHero__media" }, [cover]),
    el("div", { class: "storyHero__content" }, [
      el("div", { class: "storyKicker" }, [
        el("span", { class: formatBadgeClass(article.format), text: article.format }),
        el("span", { class: "muted", text: (article.topics || [])[0] || "Effabile" }),
      ]),
      el("h1", { class: "storyTitle", text: article.title }),
      el("p", { class: "storyDek", text: article.dek }),
      el("div", { class: "storyMeta" }, [
        el("span", { text: `${formatDate(article.publishedAt)} • ${formatTime(article.publishedAt)}` }),
        el("span", { text: "•" }),
        el("span", { text: readingTimeLabel(article.readingTimeMinutes) }),
        el("span", { text: "•" }),
        el("span", { text: article.author?.name || "Staff" }),
      ]),
      el("div", { class: "storyActions" }, [
        saveBtn,
        shareBtn,
        el("button", { class: "btn btn--ghost", type: "button", "data-action": "open-palette" }, [
          "Cerca",
          el("span", { class: "kbd", text: "⌘K" }),
        ]),
      ]),
    ]),
  ]);

  const toc = el("aside", { class: "toc" }, [
    el("h2", { class: "toc__title", text: "In questa pagina" }),
    el("p", { class: "toc__sub", text: "Salta tra le sezioni. Lo scorrimento resta sincronizzato." }),
    el("ul", { class: "toc__list", id: "toc-list" }),
    el("div", { class: "readPanel" }, [
      el("div", { class: "readPanel__row" }, [
        el("button", { class: "btn btn--chip", type: "button", id: "serif" }, ["Con grazie (S)"]),
        el("button", { class: "btn btn--chip", type: "button", id: "fontDown" }, ["A-"]),
        el("button", { class: "btn btn--chip", type: "button", id: "fontUp" }, ["A+"]),
      ]),
      el("div", { class: "readPanel__row" }, [
        el("button", { class: "btn btn--chip", type: "button", id: "night" }, ["Notte"]),
      ]),
    ]),
  ]);

  const prose = el("div", { class: "prose", id: "prose" }, []);
  prose.appendChild(renderBlocks(article.blocks || [], { dropcap: true }));

  const grid = el("div", { class: "storyGrid" }, [toc, prose]);

  const more = renderMore(articles, article);

  host.replaceChildren(el("div", { class: "wrap" }, [hero, grid, more].filter(Boolean)));
  initReveal();

  buildToc();
  initProgress();
  initReadingControls();
  initStoryShortcuts({ articleId: article.id });
}

function renderMore(articles, current) {
  const related = pickRelated(articles, current, 3);
  if (!related.length) return null;

  const sorted = [...(articles || [])].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const idx = sorted.findIndex((a) => a.id === current.id);
  const newer = idx > 0 ? sorted[idx - 1] : null;
  const older = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null;

  const navLinks = [];
  if (newer) {
    navLinks.push(
      el("a", { class: "btn btn--ghost", href: `story.html?id=${encodeURIComponent(newer.id)}` }, [
        icon("chevronLeft"),
        "Più recente",
      ]),
    );
  }
  if (older) {
    navLinks.push(
      el("a", { class: "btn btn--ghost", href: `story.html?id=${encodeURIComponent(older.id)}` }, [
        icon("chevronRight"),
        "Più vecchio",
      ]),
    );
  }

  return el("section", { class: "storyMore" }, [
    el("div", { class: "lane__head" }, [
      el("h2", { class: "lane__title", text: "Da leggere dopo" }),
      el("div", { class: "lane__meta" }, [el("a", { class: "link", href: "news.html", text: "Vedi tutto" })]),
    ]),
    el("div", { class: "lane__grid" }, related.map((a) => articleCard(a, { variant: "grid" }))),
    navLinks.length ? el("div", { class: "storyNav" }, navLinks) : null,
  ]);
}

function pickRelated(articles, current, limit = 3) {
  const list = Array.isArray(articles) ? articles : [];
  const curTopics = new Set(current?.topics || []);
  const curTags = new Set(current?.tags || []);

  const scored = [];
  for (const a of list) {
    if (!a || a.id === current?.id) continue;
    let score = 0;
    for (const t of a.topics || []) if (curTopics.has(t)) score += 3;
    for (const t of a.tags || []) if (curTags.has(t)) score += 1;
    if (score <= 0) continue;
    scored.push({ a, score });
  }

  scored.sort((x, y) => y.score - x.score || new Date(y.a.publishedAt) - new Date(x.a.publishedAt));
  const out = scored.slice(0, limit).map((x) => x.a);

  if (out.length >= limit) return out;

  const taken = new Set(out.map((a) => a.id));
  const byDate = [...list].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  for (const a of byDate) {
    if (!a || a.id === current?.id) continue;
    if (taken.has(a.id)) continue;
    out.push(a);
    taken.add(a.id);
    if (out.length >= limit) break;
  }
  return out;
}

function buildToc() {
  const list = qs("#toc-list");
  const prose = qs("#prose");
  if (!list || !prose) return;

  const heads = qsa("[data-toc='true']", prose);
  list.replaceChildren(
    ...heads.map((h) =>
      el("li", {}, [
        el("a", { class: "toc__link", href: `#${encodeURIComponent(h.id)}`, dataset: { id: h.id }, text: h.dataset.tocText || h.textContent || "" }),
      ]),
    ),
  );

  if (!("IntersectionObserver" in window)) return;
  const links = new Map();
  for (const a of list.querySelectorAll(".toc__link")) links.set(a.dataset.id, a);

  const io = new IntersectionObserver(
    (entries) => {
      let best = null;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        best = e.target.id;
      }
      if (!best) return;
      for (const a of links.values()) a.dataset.active = "false";
      const active = links.get(best);
      if (active) active.dataset.active = "true";
    },
    { rootMargin: "-18% 0px -72% 0px", threshold: 0.01 },
  );

  for (const h of heads) io.observe(h);
}

function initProgress() {
  const bar = qs("#progress-bar");
  const prose = qs("#prose");
  if (!bar || !prose) return;

  const onScroll = () => {
    const rect = prose.getBoundingClientRect();
    const viewH = window.innerHeight || 1;
    const total = prose.scrollHeight - viewH;
    const passed = Math.min(total, Math.max(0, -rect.top));
    const pct = total > 0 ? (passed / total) * 100 : 0;
    bar.style.width = `${pct.toFixed(1)}%`;
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initReadingControls() {
  const serif = qs("#serif");
  const fontDown = qs("#fontDown");
  const fontUp = qs("#fontUp");
  const night = qs("#night");

  const updateSerifLabel = () => {
    const on = document.documentElement.dataset.reading === "serif";
    if (serif) serif.textContent = on ? "Senza grazie (S)" : "Con grazie (S)";
  };

  const updateNightLabel = () => {
    const on = document.documentElement.dataset.theme === "night";
    if (night) night.textContent = on ? "Giorno" : "Notte";
  };

  const cycleFont = (dir) => {
    const order = ["", "lg", "xl"];
    const cur = document.documentElement.dataset.font || "";
    const idx = Math.max(0, order.indexOf(cur));
    const next = order[Math.max(0, Math.min(order.length - 1, idx + dir))];
    if (next) document.documentElement.dataset.font = next;
    else delete document.documentElement.dataset.font;
  };

  serif?.addEventListener("click", () => {
    const next = document.documentElement.dataset.reading === "serif" ? "" : "serif";
    if (next) document.documentElement.dataset.reading = "serif";
    else delete document.documentElement.dataset.reading;
    updateSerifLabel();
  });

  fontDown?.addEventListener("click", () => cycleFont(-1));
  fontUp?.addEventListener("click", () => cycleFont(1));

  night?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "night" ? "" : "night";
    if (next) document.documentElement.dataset.theme = "night";
    else delete document.documentElement.dataset.theme;
    store.set("effabile.theme.v1", next);
    for (const b of document.querySelectorAll('[data-action="toggle-theme"]')) {
      b.replaceChildren(next === "night" ? icon("sun") : icon("moon"));
    }
    updateNightLabel();
  });

  updateSerifLabel();
  updateNightLabel();
}

function initStoryShortcuts({ articleId }) {
  document.addEventListener("keydown", (e) => {
    // Ignore if typing.
    const t = e.target;
    const typing =
      t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    if (typing) return;

    if (e.key.toLowerCase() === "b") {
      const nowSaved = toggleSaved(articleId);
      toast(nowSaved ? "Aggiunto alla lista lettura." : "Rimosso dalla lista lettura.");
      return;
    }

    if (e.key.toLowerCase() === "s") {
      const next = document.documentElement.dataset.reading === "serif" ? "" : "serif";
      if (next) document.documentElement.dataset.reading = "serif";
      else delete document.documentElement.dataset.reading;
      toast(next ? "Modalità lettura con grazie." : "Modalità lettura senza grazie.");
      return;
    }
  });
}
