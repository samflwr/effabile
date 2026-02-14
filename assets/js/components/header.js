import { el, qs } from "../lib/dom.js";
import { icon } from "./icons.js";
import { getReadingListCount, onReadingListChange } from "./readingList.js";

export function mountHeader({ page } = {}) {
  const host = qs("#site-header");
  if (!host) return;
  host.replaceChildren(renderHeader({ page }));
}

function renderHeader({ page } = {}) {
  const links = [
    { href: "index.html", label: "Home", key: "home" },
    { href: "news.html", label: "Notizie", key: "news" },
    { href: "news.html?format=Approfondimento", label: "Approfondimenti", key: "longform" },
    { href: "about.html", label: "Chi siamo", key: "about" },
  ];

  const left = el("div", { class: "nav__left" }, [
    el("a", { class: "brand", href: "index.html" }, [
      el("span", { class: "brand__mark", "aria-hidden": "true" }, [
        el("img", { src: "assets/img/mark.svg", alt: "", width: "18", height: "18" }),
      ]),
      el("span", {}, [
        el("div", { class: "brand__name", text: "effabile" }),
        el("div", { class: "brand__tag", text: "dicibile, comunicabile" }),
      ]),
    ]),
    el(
      "nav",
      { class: "nav__links", "aria-label": "Principale" },
      links.map((l) =>
        el("a", {
          class: "nav__link",
          href: l.href,
          "data-active": isActive(page, l.key) ? "true" : "false",
          text: l.label,
        }),
      ),
    ),
  ]);

  const savedBtn = el("button", { class: "btn btn--chip", type: "button", "data-action": "toggle-reading-list" }, [
    "Salvati",
    el("span", { class: "pillCount", id: "reading-count", text: String(getReadingListCount()) }),
  ]);

  onReadingListChange(() => {
    const n = getReadingListCount();
    for (const elx of document.querySelectorAll("#reading-count")) elx.textContent = String(n);
  });

  const right = el("div", { class: "nav__right" }, [
    el("button", { class: "iconBtn", type: "button", title: "Cerca (⌘K)", "data-action": "open-palette" }, [
      icon("search"),
    ]),
    savedBtn,
    el("button", { class: "iconBtn", type: "button", title: "Attiva/disattiva modalità notte", "data-action": "toggle-theme" }, [
      document.documentElement.dataset.theme === "night" ? icon("sun") : icon("moon"),
    ]),
  ]);

  const nav = el("div", { class: "nav" }, [left, right]);
  return el("div", { class: "siteHeader" }, [nav]);
}

function isActive(page, key) {
  if (key === "home") return page === "home";
  if (key === "news") return page === "news" || page === "story" || page === "404";
  if (key === "longform") return page === "story" || page === "news";
  if (key === "about") return page === "about";
  return false;
}
