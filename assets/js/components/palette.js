import { el, qs } from "../lib/dom.js";
import { getArticles } from "../lib/api.js";
import { formatDate, readingTimeLabel } from "../lib/format.js";
import { store } from "../lib/storage.js";
import { isSaved, toggleSaved } from "./readingList.js";
import { icon } from "./icons.js";
import { toast } from "./toast.js";

let paletteEl = null;
let inputEl = null;
let resultsEl = null;

let mode = "all"; // all | saved
let activeIndex = 0;
let lastItems = [];

export function initPalette() {
  if (paletteEl) return api;
  paletteEl = renderPalette();
  document.body.appendChild(paletteEl);

  // Close on backdrop
  paletteEl.addEventListener("click", (e) => {
    if (e.target?.matches?.(".palette__backdrop")) api.close();
  });

  // Key handling when open
  document.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      e.preventDefault();
      api.close();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(activeIndex + 1);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(activeIndex - 1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const item = lastItems[activeIndex];
      if (item) item.onPick();
    }
  });

  inputEl.addEventListener("input", () => {
    void refresh();
  });

  return api;
}

const api = {
  open({ q = "", mode: nextMode } = {}) {
    if (nextMode) mode = nextMode;
    paletteEl.dataset.open = "true";
    paletteEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    inputEl.value = q;
    activeIndex = 0;
    void refresh().then(() => {
      inputEl.focus();
      inputEl.select();
    });
  },
  close() {
    paletteEl.dataset.open = "false";
    paletteEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  },
};

function isOpen() {
  return paletteEl?.dataset.open === "true";
}

async function refresh() {
  const q = inputEl.value.trim().toLowerCase();
  const articles = await getArticles().catch(() => []);

  const base = [
    {
      title: "Home",
      sub: "Vai alla prima pagina",
      badge: "Vai",
      onPick: () => (location.href = "index.html"),
    },
    {
      title: "Notizie",
      sub: "Apri la pagina Notizie",
      badge: "Vai",
      onPick: () => (location.href = "news.html"),
    },
    {
      title: "Chi siamo",
      sub: "Apri manifesto e note sul progetto",
      badge: "Vai",
      onPick: () => (location.href = "about.html"),
    },
    {
      title: mode === "saved" ? "Mostra tutti gli articoli" : "Mostra lista lettura",
      sub: "Attiva/disattiva la ricerca solo tra i salvati",
      badge: "Modo",
      onPick: () => {
        mode = mode === "saved" ? "all" : "saved";
        toast(mode === "saved" ? "Mostro la lista lettura." : "Mostro tutti gli articoli.");
        void refresh();
      },
    },
    {
      title: document.documentElement.dataset.theme === "night" ? "Disattiva modalità notte" : "Attiva modalità notte",
      sub: "Cambia tema",
      badge: "Tema",
      onPick: () => {
        const next = document.documentElement.dataset.theme === "night" ? "" : "night";
        if (next) document.documentElement.dataset.theme = "night";
        else delete document.documentElement.dataset.theme;
        store.set("effabile.theme.v1", next);
        for (const b of document.querySelectorAll('[data-action="toggle-theme"]')) {
          b.replaceChildren(next === "night" ? icon("sun") : icon("moon"));
        }
        toast(next ? "Modalità notte attiva." : "Modalità notte disattivata.");
        void refresh();
      },
    },
  ];

  const filtered = articles
    .filter((a) => (mode === "saved" ? isSaved(a.id) : true))
    .map((a) => {
      const hay = `${a.title} ${a.dek} ${(a.tags || []).join(" ")} ${(a.topics || []).join(" ")} ${a.author?.name || ""}`.toLowerCase();
      const score = q ? scoreMatch(hay, q) : 1;
      return { a, score };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score || new Date(y.a.publishedAt) - new Date(x.a.publishedAt))
    .slice(0, 12)
    .map(({ a }) => {
      const saved = isSaved(a.id);
      return ({
        title: a.title,
        sub: `${a.format} • ${formatDate(a.publishedAt)} • ${readingTimeLabel(a.readingTimeMinutes)}`,
        badge: a.format,
        saved,
        altLabel: saved ? "Rimuovi" : "Salva",
        onPick: () => (location.href = `story.html?id=${encodeURIComponent(a.id)}`),
        onAlt: () => {
          const nowSaved = toggleSaved(a.id);
          toast(nowSaved ? "Aggiunto alla lista lettura." : "Rimosso dalla lista lettura.");
          void refresh();
        },
      });
    });

  const items = q ? [...filtered] : [...base, ...filtered];
  lastItems = items;
  resultsEl.replaceChildren(...items.map((it, i) => paletteItem(it, i)));
  setActive(0);
}

function paletteItem(item, i) {
  const wrap = el("div", { class: "paletteItem", role: "button", tabindex: "0" }, [
    el("div", { class: "paletteItem__top" }, [
      el("p", { class: "paletteItem__title", text: item.title }),
      el("span", { class: "badge badge--ink", text: item.badge || "" }),
    ]),
    el("p", { class: "paletteItem__sub", text: item.sub || "" }),
  ]);

  wrap.addEventListener("click", () => item.onPick());
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "Enter") item.onPick();
  });

  if (item.onAlt) {
    const alt = el("button", { class: "iconBtn", type: "button", title: item.altLabel || "Azione" }, [
      icon("bookmark", { filled: Boolean(item.saved) }),
    ]);
    alt.addEventListener("click", (e) => {
      e.stopPropagation();
      item.onAlt();
    });
    wrap.appendChild(el("div", { style: "position:absolute; right:12px; top:12px" }, [alt]));
    wrap.style.position = "relative";
  }

  wrap.dataset.index = String(i);
  return wrap;
}

function setActive(idx) {
  if (!lastItems.length) return;
  activeIndex = ((idx % lastItems.length) + lastItems.length) % lastItems.length;

  for (const node of resultsEl.querySelectorAll(".paletteItem")) {
    node.style.borderColor = "var(--hairline)";
    node.style.boxShadow = "none";
  }
  const active = resultsEl.querySelector(`.paletteItem[data-index="${activeIndex}"]`);
  if (active) {
    active.style.borderColor = "rgba(10, 132, 255, 0.35)";
    active.style.boxShadow = "0 18px 44px rgba(10, 132, 255, 0.12)";
    active.scrollIntoView({ block: "nearest" });
  }
}

function scoreMatch(hay, q) {
  if (!q) return 1;
  if (hay.includes(q)) return 10;
  // Loose scoring for multi-term queries.
  const terms = q.split(/\s+/).filter(Boolean);
  let score = 0;
  for (const t of terms) {
    if (hay.includes(t)) score += 3;
  }
  return score;
}

function renderPalette() {
  const backdrop = el("div", { class: "palette__backdrop" });
  inputEl = el("input", {
    class: "palette__input",
    type: "search",
    placeholder: "Cerca articoli, vai alle pagine…",
    autocomplete: "off",
    spellcheck: "false",
  });

  resultsEl = el("div", { class: "palette__results" });
  const hint = el("div", { class: "palette__hint" }, [
    el("span", { text: "Invio: apri • ↑↓: naviga • Esc: chiudi" }),
    el("span", { text: "Suggerimento: premi B in un articolo per salvarlo" }),
  ]);

  const panel = el("div", { class: "palette__panel" }, [
    el("div", { class: "palette__top" }, [inputEl, hint]),
    resultsEl,
  ]);

  return el("div", { class: "palette", dataset: { open: "false" }, "aria-hidden": "true" }, [backdrop, panel]);
}
