(() => {
  "use strict";
  const page = document.body.dataset.page || "home";
  const translations = window.NEXAUREN_TRANSLATIONS || {};
  const supported = Object.keys(translations);
  const queryLang = new URLSearchParams(location.search).get("lang");
  let lang = supported.includes(queryLang) ? queryLang : "";
  if (!lang) {
    try {
      const saved = localStorage.getItem("nexauren-artist-language");
      if (supported.includes(saved)) lang = saved;
    } catch {}
  }
  if (!lang) {
    const browser = (navigator.language || "en").slice(0,2).toLowerCase();
    lang = supported.includes(browser) ? browser : "en";
  }
  const t = { ...(translations.en || {}), ...(translations[lang] || {}) };
  const creatorTranslations = window.NEXAUREN_CREATOR_TRANSLATIONS || {};
  Object.assign(t, creatorTranslations.en || {}, creatorTranslations[lang] || {});
  t.planned = t.planned || t.building || "IN DEVELOPMENT";
  document.documentElement.lang = lang;
  document.documentElement.dir = t.dir || "ltr";
  const languageSelect = document.getElementById("language-switcher");
  if (languageSelect) {
    languageSelect.value = lang;
    languageSelect.addEventListener("change", () => {
      const next = languageSelect.value;
      try { localStorage.setItem("nexauren-artist-language", next); } catch {}
      const url = new URL(location.href);
      if (next === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", next);
      location.href = url.pathname + (url.search ? url.search : "") + url.hash;
    });
  }
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof t[key] === "string") el.textContent = t[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (typeof t[key] === "string") el.setAttribute("placeholder", t[key]);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.dataset.i18nTitle;
    if (typeof t[key] === "string") el.setAttribute("title", t[key]);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const key = el.dataset.i18nAriaLabel;
    if (typeof t[key] === "string") el.setAttribute("aria-label", t[key]);
  });
  const producerNavLabel = {
    en: "Producer tools", pt: "Ferramentas de produção", es: "Herramientas de producción",
    zh: "制作工具", hi: "प्रोडक्शन टूल्स", ar: "أدوات الإنتاج", fr: "Outils de production",
    bn: "প্রোডাকশন টুলস", id: "Alat produksi", ur: "پروڈکشن ٹولز"
  }[lang] || "Producer tools";
  document.querySelectorAll('a[href="/community/"]').forEach((link) => {
    link.href = "/tools/producer-toolkit/";
    link.textContent = producerNavLabel;
    link.removeAttribute("data-i18n");
  });
  const seo = t.seo && t.seo[page];
  const localizedTitles = {
    home: t.sectionTitle || "Music tools for independent artists",
    setlist: t.setlistTitle || "Setlist Builder",
    audio: t.audioTitle,
    lyrics: t.lyricsTitle,
    midi: t.midiTitle,
    cover: t.coverTitle,
    qr: t.qrTitle,
    producer: "Music Producer Toolkit — BPM, Keys, Chords and Audio Calculators",
    drums: t.drumsTitle || "Drum Pattern Studio",
    community: t.communityTitle,
    events: "Music Event Planner & Calendar Invite Generator"
  };
  const localizedDescriptions = {
    home: t.heroDesc,
    setlist: t.setlistDesc || t.heroDesc,
    audio: t.audioDesc,
    lyrics: t.lyricsDesc,
    midi: t.midiDesc,
    cover: t.coverDesc,
    qr: t.qrDesc,
    producer: "Free online music production tools for tempo, scales, chord progressions, pitch, gain, audio analysis and song structure.",
    drums: t.drumsDesc || "Create drum patterns with a 16-step sequencer, swing, velocity accents, browser playback and MIDI export.",
    community: t.communityDesc,
    events: "Plan a music event and create a calendar invitation in seconds. Add the date, venue, details and ticket link, then export an ICS file or copy the event summary."
  };
  const seoTitle = (((lang === "en" && seo && seo[0]) || localizedTitles[page]) || "Independent Music Tools") + " | Nexauren Artist";
  const seoDesc = ((lang === "en" && seo && seo[1]) || localizedDescriptions[page] || t.heroDesc);
  const canonicalUrl = "https://artist.nexaurenstory.com" + location.pathname + (lang === "en" ? "" : "?lang=" + encodeURIComponent(lang));
  const canonicalLink = document.querySelector('link[rel="canonical"]');
  if (canonicalLink) canonicalLink.href = canonicalUrl;
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = canonicalUrl;
  const structuredData = document.querySelector('script[type="application/ld+json"]');
  if (structuredData) {
    try {
      const schema = JSON.parse(structuredData.textContent);
      schema.name = seoTitle;
      schema.description = seoDesc;
      schema.url = canonicalUrl;
      schema.inLanguage = lang;
      structuredData.textContent = JSON.stringify(schema);
    } catch {}
  }
  const backLink = document.querySelector('a[data-i18n="back"]');
  if (backLink) backLink.href = "/#creative-tools";
  if (lang !== "en") {
    document.querySelectorAll('a[href^="/"]').forEach((link) => {
      const target = new URL(link.getAttribute("href"), location.origin);
      target.searchParams.set("lang", lang);
      link.href = target.pathname + target.search + target.hash;
    });
  }
  document.title = seoTitle;
  const description = document.querySelector('meta[name="description"]');
  if (description && seoDesc) description.content = seoDesc;
  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDesc = document.querySelector('meta[property="og:description"]');
  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  const twitterDesc = document.querySelector('meta[name="twitter:description"]');
  if (ogTitle) ogTitle.content = seoTitle;
  if (ogDesc && seoDesc) ogDesc.content = seoDesc;
  if (twitterTitle) twitterTitle.content = seoTitle;
  if (twitterDesc && seoDesc) twitterDesc.content = seoDesc;

  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((el) => observer.observe(el));
  } else revealItems.forEach((el) => el.classList.add("is-visible"));

  // Persistent writing, event and setlist features are initialised by their dedicated modules.

})();