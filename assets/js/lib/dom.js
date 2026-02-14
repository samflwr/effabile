export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);

  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") {
      node.className = v;
      continue;
    }
    if (k === "dataset") {
      for (const [dk, dv] of Object.entries(v || {})) node.dataset[dk] = String(dv);
      continue;
    }
    if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2), v);
      continue;
    }
    if (k === "text") {
      node.textContent = String(v);
      continue;
    }
    node.setAttribute(k, String(v));
  }

  for (const child of Array.isArray(children) ? children : [children]) {
    if (child == null) continue;
    if (Array.isArray(child)) {
      for (const c of child) append(node, c);
      continue;
    }
    append(node, child);
  }

  return node;
}

function append(parent, child) {
  if (child == null) return;
  if (child instanceof Node) parent.appendChild(child);
  else parent.appendChild(document.createTextNode(String(child)));
}

export function qs(sel, root = document) {
  return root.querySelector(sel);
}

export function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

