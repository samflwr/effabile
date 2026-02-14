import { qs, el } from "../lib/dom.js";
import { getArticles, getTopics } from "../lib/api.js";
import { articleCard } from "../components/articleCard.js";
import { formatDate } from "../lib/format.js";
import { initReveal } from "../components/reveal.js";

export async function initHome() {
  const today = qs("#today-label");
  if (today) today.textContent = formatDate(new Date().toISOString());

  let articles = [];
  try {
    articles = await getArticles();
  } catch {
    articles = [];
  }

  const sorted = [...articles].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  renderEdition(sorted.slice(0, 3));
  renderLatest(sorted.slice(0, 6));
  renderTopics(getTopics(sorted));
  initReveal();
}

function renderEdition(items) {
  const host = qs("#edition-grid");
  if (!host) return;
  host.replaceChildren(...items.map((a) => articleCard(a, { variant: "grid" })));
}

function renderLatest(items) {
  const host = qs("#latest-list");
  if (!host) return;
  host.replaceChildren(
    ...items.map((a) =>
      articleCard(
        a,
        {
          variant: "list",
        },
      ),
    ),
  );
}

function renderTopics(topics) {
  const host = qs("#topics-row");
  if (!host) return;

  const chips = topics.slice(0, 10).map((t) =>
    el("a", { class: "chip", href: `news.html?topic=${encodeURIComponent(t)}` }, [
      el("span", { class: "badge badge--ink", text: t }),
      el("span", { class: "muted", text: "Filtra" }),
    ]),
  );
  host.replaceChildren(...chips);
}
