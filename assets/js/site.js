import { mountHeader } from "./components/header.js";
import { mountFooter } from "./components/footer.js";
import { initPalette } from "./components/palette.js";
import { initReveal } from "./components/reveal.js";
import { toast } from "./components/toast.js";
import { getReadingListCount, onReadingListChange } from "./components/readingList.js";
import { store } from "./lib/storage.js";
import { icon } from "./components/icons.js";

const THEME_KEY = "effabile.theme.v1";

export async function initSite({ page } = {}) {
  applyTheme(store.get(THEME_KEY, ""));

  mountHeader({ page });
  mountFooter();

  initReveal();

  const palette = initPalette();

  // Keep reading-list count in sync.
  const syncCount = () => {
    const n = getReadingListCount();
    for (const el of document.querySelectorAll("#reading-count")) el.textContent = String(n);
  };
  syncCount();
  onReadingListChange(syncCount);

  // Global actions (via data-action on buttons/links).
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    if (!action) return;

    if (action === "open-palette") {
      e.preventDefault();
      palette.open();
      return;
    }

    if (action === "toggle-reading-list") {
      e.preventDefault();
      palette.open({ mode: "saved" });
      return;
    }

    if (action === "toggle-theme") {
      e.preventDefault();
      const next = document.documentElement.dataset.theme === "night" ? "" : "night";
      applyTheme(next);
      store.set(THEME_KEY, next);
      for (const b of document.querySelectorAll('[data-action="toggle-theme"]')) {
        b.replaceChildren(next === "night" ? icon("sun") : icon("moon"));
      }
      toast(next === "night" ? "Modalità notte attiva." : "Modalità notte disattivata.");
      return;
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const isK = e.key.toLowerCase() === "k";
    const mod = e.metaKey || e.ctrlKey;
    if (mod && isK) {
      e.preventDefault();
      palette.open();
      return;
    }
  });

  // Optional SW: safe default for GH Pages.
  if ("serviceWorker" in navigator) {
    const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    const isSecure = location.protocol === "https:" || isLocal;
    if (isSecure) {
      try {
        const reg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
        reg.addEventListener("updatefound", () => {
          const sw = reg.installing;
          if (!sw) return;
          sw.addEventListener("statechange", () => {
            if (sw.state === "installed" && navigator.serviceWorker.controller) {
              toast("Nuova edizione disponibile.", {
                actionLabel: "Aggiorna",
                onAction: () => location.reload(),
              });
            }
          });
        });
      } catch {
        // No-op: SW should never break the site.
      }
    }
  }
}

function applyTheme(theme) {
  if (theme === "night") document.documentElement.dataset.theme = "night";
  else delete document.documentElement.dataset.theme;
}
