import { el } from "../lib/dom.js";
import { formatDate, readingTimeLabel } from "../lib/format.js";
import { formatBadgeClass } from "../lib/formats.js";
import { icon } from "./icons.js";
import { isSaved, toggleSaved } from "./readingList.js";
import { toast } from "./toast.js";

export function articleCard(article, { variant = "grid" } = {}) {
  const href = `story.html?id=${encodeURIComponent(article.id)}`;
  const saved = isSaved(article.id);

  const saveBtn = el(
    "button",
    {
      class: variant === "list" ? "iconBtn listItem__save" : "iconBtn card__save",
      type: "button",
      title: saved ? "Rimuovi dai salvati" : "Salva",
      "aria-pressed": saved ? "true" : "false",
    },
    [icon("bookmark", { filled: saved })],
  );

  saveBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleSaved(article.id);
    saveBtn.replaceChildren(icon("bookmark", { filled: nowSaved }));
    saveBtn.setAttribute("aria-pressed", nowSaved ? "true" : "false");
    saveBtn.setAttribute("title", nowSaved ? "Rimuovi dai salvati" : "Salva");
    toast(nowSaved ? "Aggiunto alla lista lettura." : "Rimosso dalla lista lettura.");
  });

  const meta = `${formatDate(article.publishedAt)} • ${readingTimeLabel(article.readingTimeMinutes)} • ${article.author?.name || "Redazione"}`;

  if (variant === "list") {
    const link = el("a", { class: "listItem__link", href }, [
      el("div", { class: "listItem__top" }, [el("span", { class: formatBadgeClass(article.format), text: article.format })]),
      el("h3", { class: "listItem__title", text: article.title }),
      el("p", { class: "listItem__dek", text: article.dek }),
      el("div", { class: "listItem__meta", text: meta }),
    ]);
    return el("div", { class: "listItem" }, [link, saveBtn]);
  }

  const cover = article.cover?.src ? el("img", { src: article.cover.src, alt: article.cover.alt || "" }) : null;

  const link = el("a", { class: "card__link", href }, [
    el("div", { class: "card__media" }, [cover]),
    el("div", { class: "card__body" }, [
      el("div", { class: "card__top" }, [
        el("span", { class: formatBadgeClass(article.format), text: article.format }),
      ]),
      el("h3", { class: "card__title", text: article.title }),
      el("p", { class: "card__dek", text: article.dek }),
      el("div", { class: "card__meta", text: meta }),
    ]),
  ]);

  return el("article", { class: "card reveal" }, [link, saveBtn]);
}
