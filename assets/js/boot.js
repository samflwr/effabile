(function () {
  var shown = false;

  function showFail(opts) {
    if (shown) return;
    shown = true;

    try {
      var wrap = document.createElement("section");
      wrap.className = "bootFail";

      var inner = document.createElement("div");
      inner.className = "bootFail__inner";

      var title = document.createElement("div");
      title.className = "bootFail__title";
      title.textContent = (opts && opts.title) || "Effabile non si e' avviato";

      var text = document.createElement("p");
      text.className = "bootFail__text";
      text.textContent =
        (opts && opts.text) ||
        "Il JavaScript non si e' caricato oppure e' andato in errore. Questo di solito succede se stai aprendo i file senza GitHub Pages (o se Pages e' configurato sul branch/cartella sbagliata).";

      inner.appendChild(title);
      inner.appendChild(text);

      if (opts && opts.details) {
        var pre = document.createElement("pre");
        pre.className = "bootFail__pre";
        pre.textContent = String(opts.details);
        inner.appendChild(pre);
      }

      if (document.body) {
        document.body.insertBefore(wrap, document.body.firstChild);
        wrap.appendChild(inner);
      }
    } catch (_) {
      // No-op.
    }
  }

  // Polyfill: Safari 14.0 supports ES modules but not Element.prototype.replaceChildren.
  try {
    if (typeof Element !== "undefined" && !Element.prototype.replaceChildren) {
      // eslint-disable-next-line no-extend-native
      Element.prototype.replaceChildren = function () {
        while (this.firstChild) this.removeChild(this.firstChild);
        for (var i = 0; i < arguments.length; i++) {
          var n = arguments[i];
          if (n == null) continue;
          if (typeof Node !== "undefined" && n instanceof Node) this.appendChild(n);
          else this.appendChild(document.createTextNode(String(n)));
        }
      };
    }
  } catch (_) {
    // No-op: never break the page because of a polyfill.
  }

  // File:// preview help. Modules + fetch won't work reliably without HTTP.
  try {
    if (location && location.protocol === "file:") {
      var bar = document.createElement("div");
      bar.className = "bootWarn";

      var inner = document.createElement("div");
      inner.className = "bootWarn__inner";

      var strong = document.createElement("strong");
      strong.textContent = "Anteprima locale";

      var msg = document.createElement("span");
      msg.textContent =
        "Questa versione usa moduli e fetch: apri il sito con un server HTTP (es. ";

      var code = document.createElement("code");
      code.textContent = "python3 -m http.server 5173";

      var tail = document.createElement("span");
      tail.textContent = ") oppure tramite GitHub Pages.";

      inner.appendChild(strong);
      inner.appendChild(msg);
      inner.appendChild(code);
      inner.appendChild(tail);
      bar.appendChild(inner);

      if (document.body) document.body.insertBefore(bar, document.body.firstChild);
    }
  } catch (_) {
    // No-op.
  }

  function runChecks() {
    if (!("fetch" in window)) return Promise.resolve([]);

    function one(path) {
      return fetch(path, { cache: "no-store" })
        .then(function (res) {
          var ct = res.headers && res.headers.get ? res.headers.get("content-type") : "";
          return { path: path, ok: res.ok, status: res.status, contentType: ct || "" };
        })
        .catch(function (err) {
          return { path: path, ok: false, status: 0, contentType: "", error: String(err && err.message ? err.message : err) };
        });
    }

    return Promise.all([one("./assets/js/entry.js"), one("./data/articles.json"), one("./assets/css/effabile.css")]);
  }

  function formatChecks(checks) {
    var lines = [];
    lines.push("URL: " + (location && location.href ? location.href : ""));
    lines.push("Host: " + (location && location.hostname ? location.hostname : ""));
    lines.push("");

    if (!checks || !checks.length) return lines.join("\n");
    for (var i = 0; i < checks.length; i++) {
      var c = checks[i] || {};
      var base = c.path + ": " + (c.status || 0);
      if (c.contentType) base += " (" + c.contentType + ")";
      if (c.error) base += " - " + c.error;
      lines.push(base);
    }
    lines.push("");
    lines.push("Suggerimenti:");
    lines.push("- Apri il sito da GitHub Pages: https://<utente>.github.io/<repo>/ (non github.com / raw).");
    lines.push("- GitHub: Settings -> Pages -> Deploy from a branch -> main + / (root).");
    lines.push("- Se hai un Service Worker attivo: fai hard refresh o 'Clear site data'.");
    return lines.join("\n");
  }

  // Show a helpful panel if the modules never boot, or if a JS error occurs.
  try {
    window.addEventListener(
      "error",
      function (e) {
        var msg = e && e.message ? e.message : "Errore JavaScript.";
        showFail({ title: "Errore JavaScript", text: "Si e' verificato un errore durante l'avvio.", details: msg });
      },
      true
    );

    window.addEventListener("unhandledrejection", function (e) {
      var reason = e && e.reason ? e.reason : null;
      var msg = reason && reason.message ? reason.message : String(reason || "Promise rejection.");
      showFail({ title: "Errore JavaScript", text: "Promise non gestita durante l'avvio.", details: msg });
    });

    window.setTimeout(function () {
      if (!location || location.protocol === "file:") return;

      var boot = window.__effabile || {};
      if (boot && boot.pageReady) return;

      runChecks().then(function (checks) {
        // If the app started while we were checking, do nothing.
        var b2 = window.__effabile || {};
        if (b2 && b2.pageReady) return;

        showFail({
          title: "Effabile non si e' avviato",
          text:
            "La pagina e' rimasta in stato di caricamento. Controlla che stai usando GitHub Pages e che i file siano serviti correttamente.",
          details: formatChecks(checks),
        });
      });
    }, 2400);
  } catch (_) {
    // No-op.
  }
})();
