import { el } from "../lib/dom.js";

let host = null;

export function toast(message, { actionLabel, onAction, ttl = 3800 } = {}) {
  if (!host) {
    host = el("div", { class: "toastHost" });
    document.body.appendChild(host);
  }

  const msg = el("p", { class: "toast__msg", text: message });
  const row = el("div", { style: "display:flex; gap:10px; align-items:center" }, [msg]);

  if (actionLabel && typeof onAction === "function") {
    const btn = el("button", { class: "btn btn--chip", type: "button", text: actionLabel });
    btn.addEventListener("click", () => {
      try {
        onAction();
      } finally {
        wrap.remove();
      }
    });
    row.appendChild(btn);
  }

  const wrap = el("div", { class: "toast" }, [row]);
  host.appendChild(wrap);

  let timer = window.setTimeout(() => wrap.remove(), ttl);
  wrap.addEventListener("mouseenter", () => {
    window.clearTimeout(timer);
  });
  wrap.addEventListener("mouseleave", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => wrap.remove(), 1200);
  });
}
