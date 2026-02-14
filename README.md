# Effabile (Notizie Statiche su GitHub Pages)

Effabile è un sito di notizie editoriale, **modulare** e **static-first** (HTML/CSS/JS) progettato per funzionare su **GitHub Pages** senza server.

## Pagine

- `index.html`: home / edizione di oggi
- `news.html`: pagina Notizie filtrabile (ricerca, tema, formato, ordine)
- `story.html?id=...`: pagina articolo (renderer a blocchi + indice + controlli lettura)
- `about.html`: significato + manifesto + come funziona
- `404.html`: fallback per link non trovati

## Contenuti (Modello Dati)

Gli articoli vivono in `data/articles.json` come array di oggetti.

Il corpo è **a blocchi**: puoi mescolare formati (citazioni, grafici, timeline, gallery) senza scrivere HTML custom per ogni pezzo.

Blocchi supportati (vedi `assets/js/content/blocks.js`):

- `p` (paragrafo, anche `style: "lede"`)
- `h2`, `h3` (titoli; popolano anche l'indice)
- `pullquote`
- `image`
- `factbox`
- `timeline`
- `gallery`
- `chart`
- `list` (elenco puntato o numerato)
- `callout` (box editoriale)
- `hr`

Rich text minimale (sicuro) nei campi `text`:

- link: `[testo](https://...)`
- corsivo: `*testo*`
- grassetto: `**testo**`
- inline code: `` `codice` ``

## Anteprima Locale

ES modules + `fetch()` richiedono un server HTTP (aprire i file direttamente non carica `data/articles.json`).

Dalla root del repo:

```bash
python3 -m http.server 5173
```

Poi apri:

- `http://localhost:5173/index.html`

## Deploy (GitHub Pages)

1. Push su `main` (o il branch scelto).
2. GitHub: Settings → Pages → “Deploy from a branch”.
3. Seleziona branch e cartella `/ (root)`.

## Funzionalità UX

- Palette comandi (⌘K / Ctrl+K)
- Lista lettura (salvataggi in locale)
- Indice articolo con scroll-sync
- Controlli lettura (Serif/Sans, dimensione font, modalità notte)
- Service worker opzionale per caching/offline (`sw.js`)

