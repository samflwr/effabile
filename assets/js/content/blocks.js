import { el } from "../lib/dom.js";
import { slugify, formatDate, clamp } from "../lib/format.js";
import { richText } from "../lib/richText.js";

export function renderBlocks(blocks, { dropcap = true } = {}) {
  const out = document.createDocumentFragment();
  const arr = Array.isArray(blocks) ? blocks : [];

  for (let i = 0; i < arr.length; i++) {
    const b = arr[i];
    const node = renderBlock(b, { index: i, dropcap });
    if (node) out.appendChild(node);
  }
  return out;
}

function renderBlock(b, { index, dropcap }) {
  if (!b || typeof b !== "object") return null;
  switch (b.type) {
    case "h2":
    case "h3": {
      const level = b.type === "h2" ? 2 : 3;
      const text = String(b.text || "");
      const id = b.id || slugify(text) || `s-${index}`;
      return el(`h${level}`, { id, dataset: { toc: "true", tocText: text }, text });
    }
    case "p": {
      const text = String(b.text || "");
      const cls = ["dropcap", "lede"].includes(b.style) ? b.style : "";
      const extra = dropcap && index === 0 ? "dropcap" : "";
      return el("p", { class: [cls, extra].filter(Boolean).join(" ") }, [richText(text)]);
    }
    case "hr":
      return el("hr");
    case "pullquote": {
      return el("blockquote", { class: "pullquote" }, [
        el("p", { class: "pullquote__text" }, [richText(String(b.quote || ""))]),
        b.by ? el("p", { class: "pullquote__by", text: `— ${b.by}` }) : null,
      ]);
    }
    case "image": {
      const img = el("img", { src: b.src, alt: b.alt || "" });
      const capBits = [];
      if (b.caption) capBits.push(String(b.caption));
      if (b.credit) capBits.push(`(${b.credit})`);
      return el("figure", {}, [
        img,
        capBits.length ? el("figcaption", {}, [richText(capBits.join(" "))]) : null,
      ]);
    }
    case "factbox": {
      const items = Array.isArray(b.items) ? b.items : [];
      return el("aside", { class: "factbox" }, [
        el("h3", { class: "factbox__title", text: String(b.title || "Punti chiave") }),
        el(
          "ul",
          { class: "factbox__list" },
          items.map((it) => {
            if (typeof it === "string") {
              return el("li", { class: "factbox__item" }, [
                el("span", {}, [richText(it)]),
                el("span", { class: "muted", text: "" }),
              ]);
            }
            const label = it?.label ? String(it.label) : "";
            const value = it?.value ? String(it.value) : "";
            return el("li", { class: "factbox__item" }, [
              el("span", {}, [richText(label)]),
              el("span", { class: "muted" }, [richText(value)]),
            ]);
          }),
        ),
      ]);
    }
    case "timeline": {
      const events = Array.isArray(b.events) ? b.events : [];
      return el("section", { class: "timeline" }, [
        el("h3", { class: "timeline__title", text: String(b.title || "Cronologia") }),
        el(
          "ol",
          { class: "timeline__list" },
          events.map((ev) =>
            el("li", { class: "event" }, [
              el("div", { class: "event__top" }, [
                el("span", { text: ev.date ? formatDate(ev.date) : "" }),
                el("span", { text: ev.kind ? String(ev.kind) : "" }),
              ]),
              el("p", { class: "event__title", text: String(ev.title || "") }),
              ev.text ? el("p", { class: "event__text" }, [richText(String(ev.text))]) : null,
            ]),
          ),
        ),
      ]);
    }
    case "gallery": {
      const images = Array.isArray(b.images) ? b.images : [];
      const title = String(b.title || "Galleria");
      return el("section", { class: "gallery", dataset: { gallery: "true" } }, [
        el("div", { class: "gallery__head" }, [
          el("h3", { class: "gallery__title", text: title }),
          el("div", { class: "muted", text: `${images.length} scatti` }),
        ]),
        el(
          "div",
          { class: "gallery__track" },
          images.map((img) =>
            el("figure", { class: "galleryItem" }, [
              el("img", { src: img.src, alt: img.alt || "" }),
              img.caption ? el("figcaption", { class: "galleryItem__cap" }, [richText(String(img.caption))]) : null,
            ]),
          ),
        ),
      ]);
    }
    case "chart": {
      const series = Array.isArray(b.series) ? b.series : [];
      const max = series.reduce((m, s) => Math.max(m, Number(s.value) || 0), 0) || 1;
      return el("section", { class: "chart" }, [
        el("h3", { class: "chart__title", text: String(b.title || "Grafico") }),
        b.note ? el("p", { class: "chart__note" }, [richText(String(b.note))]) : null,
        el(
          "div",
          { class: "bars" },
          series.map((s) => {
            const pct = clamp(((Number(s.value) || 0) / max) * 100, 0, 100);
            const fill = el("div", { class: "bar__fill" });
            fill.style.width = `${pct}%`;
            return el("div", { class: "bar" }, [
              el("div", { class: "bar__label", text: String(s.label || "") }),
              el("div", { class: "bar__track" }, [fill]),
              el("div", { class: "muted", text: String(s.value ?? "") }),
            ]);
          }),
        ),
      ]);
    }
    case "list": {
      const ordered = Boolean(b.ordered);
      const items = Array.isArray(b.items) ? b.items : [];
      const Tag = ordered ? "ol" : "ul";
      return el(
        Tag,
        { class: "listBlock" },
        items.map((it) => el("li", {}, [richText(typeof it === "string" ? it : String(it?.text || ""))])),
      );
    }
    case "callout": {
      const tone = ["info", "warn", "ok"].includes(b.tone) ? b.tone : "info";
      const title = b.title ? String(b.title) : "";
      const text = b.text ? String(b.text) : "";
      const items = Array.isArray(b.items) ? b.items : [];
      return el("aside", { class: "callout", dataset: { tone } }, [
        title ? el("h3", { class: "callout__title", text: title }) : null,
        text ? el("p", { class: "callout__text" }, [richText(text)]) : null,
        items.length
          ? el(
              "ul",
              { class: "callout__list" },
              items.map((it) =>
                el("li", { class: "callout__item" }, [richText(typeof it === "string" ? it : String(it?.text || ""))]),
              ),
            )
          : null,
      ]);
    }
    default:
      return null;
  }
}
