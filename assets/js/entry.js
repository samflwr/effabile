import { initSite } from "./site.js";

const page = document.documentElement.dataset.page || "";

(async () => {
  const boot = globalThis.__effabile || (globalThis.__effabile = {});
  boot.entryLoaded = true;

  await initSite({ page });
  boot.siteReady = true;

  switch (page) {
    case "home": {
      const mod = await import("./pages/home.js");
      await mod.initHome();
      break;
    }
    case "news": {
      const mod = await import("./pages/news.js");
      await mod.initNews();
      break;
    }
    case "story": {
      const mod = await import("./pages/story.js");
      await mod.initStory();
      break;
    }
    default:
      break;
  }

  boot.pageReady = true;
})();
