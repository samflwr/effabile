import { el, qs } from "../lib/dom.js";

export function mountFooter() {
  const host = qs("#site-footer");
  if (!host) return;
  host.replaceChildren(renderFooter());
}

function renderFooter() {
  const year = String(new Date().getFullYear());

  const left = el("div", {}, [
    el("h2", { class: "footTitle", text: "Effabile è un editoriale su ciò che si può dire." }),
    el("p", {
      class: "footLead",
      text:
        "Un sito di notizie modulare e static-first, pensato per GitHub Pages: articoli in JSON, UI a componenti, un'esperienza di lettura tarata sull'attenzione.",
    }),
    el("div", { class: "footMeta" }, [
      el("span", { text: `© ${year} effabile` }),
      el("span", { text: "•" }),
      el("a", { class: "link", href: "news.html", text: "Notizie" }),
      el("span", { text: "•" }),
      el("a", { class: "link", href: "index.html", text: "Home" }),
      el("span", { text: "•" }),
      el("a", { class: "link", href: "about.html", text: "Chi siamo" }),
    ]),
  ]);

  const right = el("div", {}, [
    el("div", { class: "panel panel--tight" }, [
      el("p", { class: "kicker", text: "Senza server" }),
      el("p", {
        class: "muted",
        text: "Distribuisci con GitHub Pages. Pubblica aggiungendo articoli in data/articles.json.",
      }),
    ]),
  ]);

  return el("div", { class: "siteFooter" }, [
    el("div", { class: "wrap" }, [el("div", { class: "footGrid" }, [left, right])]),
  ]);
}
