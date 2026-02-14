import { el } from "../lib/dom.js";

const paths = {
  bookmark:
    "M7 3h10a2 2 0 0 1 2 2v16l-7-4-7 4V5a2 2 0 0 1 2-2z",
  bookmarkFill:
    "M7 3h10a2 2 0 0 1 2 2v16l-7-4-7 4V5a2 2 0 0 1 2-2z",
  search:
    "M21 21l-4.3-4.3m1.8-5.2a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
  arrow:
    "M13 5h6v6M19 5l-8 8-4-4-6 6",
  chevronLeft:
    "M15 18l-6-6 6-6",
  chevronRight:
    "M9 18l6-6-6-6",
  link:
    "M10 13a5 5 0 0 1 0-7l1-1a5 5 0 0 1 7 7l-1 1M14 11a5 5 0 0 1 0 7l-1 1a5 5 0 0 1-7-7l1-1",
  sun:
    "M12 3v2M12 19v2M4.22 5.22l1.42 1.42M18.36 18.36l1.42 1.42M3 12h2M19 12h2M4.22 18.78l1.42-1.42M18.36 5.64l1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  moon:
    "M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8z",
};

export function icon(name, { filled = false } = {}) {
  const svg = el("svg", {
    class: "icon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  });

  if (name === "bookmark" && filled) {
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("stroke", "none");
    svg.appendChild(el("path", { d: paths.bookmarkFill }));
    return svg;
  }

  const d = paths[name];
  if (!d) return svg;
  svg.appendChild(el("path", { d }));
  return svg;
}
