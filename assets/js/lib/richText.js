function isSafeHref(href) {
  const h = String(href || "").trim();
  if (!h) return false;
  const lower = h.toLowerCase();
  if (lower.startsWith("javascript:")) return false;
  return true;
}

function isExternalHref(href) {
  const h = String(href || "").trim().toLowerCase();
  return h.startsWith("http://") || h.startsWith("https://");
}

function inlineRichText(text) {
  const out = document.createDocumentFragment();
  const s = String(text || "");

  // Order matters: links, code, bold, italic.
  const re = /(\[([^\]]+)\]\(([^)]+)\))|(`([^`]+)`)|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)/g;

  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.appendChild(document.createTextNode(s.slice(last, m.index)));

    // Link: [label](href)
    if (m[2] && m[3]) {
      const label = m[2];
      const href = m[3];
      if (!isSafeHref(href)) {
        out.appendChild(document.createTextNode(label));
      } else {
        const a = document.createElement("a");
        a.href = href.trim();
        a.textContent = label;
        if (isExternalHref(href)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        out.appendChild(a);
      }
      last = re.lastIndex;
      continue;
    }

    // Inline code: `code`
    if (m[5]) {
      const code = document.createElement("code");
      code.textContent = m[5];
      out.appendChild(code);
      last = re.lastIndex;
      continue;
    }

    // Bold: **text**
    if (m[7]) {
      const strong = document.createElement("strong");
      strong.textContent = m[7];
      out.appendChild(strong);
      last = re.lastIndex;
      continue;
    }

    // Italic: *text*
    if (m[9]) {
      const em = document.createElement("em");
      em.textContent = m[9];
      out.appendChild(em);
      last = re.lastIndex;
      continue;
    }

    // Fallback: should not happen, but keep the raw match as text.
    out.appendChild(document.createTextNode(m[0]));
    last = re.lastIndex;
  }

  if (last < s.length) out.appendChild(document.createTextNode(s.slice(last)));
  return out;
}

// Minimal, safe "rich text" for JSON content:
// - links: [testo](https://...)
// - inline code: `codice`
// - bold: **testo**
// - italic: *testo*
export function richText(text, { newlines = true } = {}) {
  const out = document.createDocumentFragment();
  const s = String(text || "");
  if (!newlines || !s.includes("\n")) return inlineRichText(s);

  const lines = s.split("\n");
  for (let i = 0; i < lines.length; i++) {
    out.appendChild(inlineRichText(lines[i]));
    if (i !== lines.length - 1) out.appendChild(document.createElement("br"));
  }
  return out;
}

