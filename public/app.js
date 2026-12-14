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
  const seo = t.seo && t.seo[page];
  const localizedTitles = {
    home: t.sectionTitle || "Music tools for independent artists",
    setlist: t.setlistTitle || "Setlist Builder",
    audio: t.audioTitle,
    lyrics: t.lyricsTitle,
    midi: t.midiTitle,
    cover: t.coverTitle,
    qr: t.qrTitle,
    community: t.communityTitle,
    events: t.eventsPageTitle
  };
  const localizedDescriptions = {
    home: t.heroDesc,
    setlist: t.setlistDesc || t.heroDesc,
    audio: t.audioDesc,
    lyrics: t.lyricsDesc,
    midi: t.midiDesc,
    cover: t.coverDesc,
    qr: t.qrDesc,
    community: t.communityDesc,
    events: t.eventsPageDesc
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

  // Lyrics drafts are stored locally in this browser only.
  const STORE = "nexauren-artist-lyrics-v1";
  const titleInput = document.getElementById("lyrics-title");
  const contentInput = document.getElementById("lyrics-content");
  const languageInput = document.getElementById("lyrics-language");
  const picker = document.getElementById("draft-picker");
  const feedback = document.getElementById("lyrics-feedback");
  const wordCount = document.getElementById("word-count");
  let currentId = null;
  function getDrafts() {
    try { const value = JSON.parse(localStorage.getItem(STORE) || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function writeDrafts(value) {
    try { localStorage.setItem(STORE, JSON.stringify(value)); return true; }
    catch { if (feedback) feedback.textContent = "Browser storage is full or unavailable."; return false; }
  }
  function countWords() {
    if (!contentInput || !wordCount) return;
    const text = contentInput.value.trim();
    wordCount.textContent = (text ? text.split(/\s+/).length : 0) + " " + (t.words || "words");
  }
  function refreshPicker(selected) {
    if (!picker) return;
    picker.replaceChildren();
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = t.newDraft || "New draft";
    picker.append(empty);
    getDrafts().sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).forEach((draft) => {
      const option = document.createElement("option");
      option.value = draft.id;
      option.textContent = draft.title || "Untitled draft";
      picker.append(option);
    });
    picker.value = selected || "";
  }
  function newDraft() {
    currentId = null;
    if (!titleInput || !contentInput || !languageInput) return;
    titleInput.value = ""; contentInput.value = ""; languageInput.value = lang;
    refreshPicker(""); countWords();
    if (feedback) feedback.textContent = t.newDraft || "New draft";
  }
  function openDraft(id) {
    if (!id) return newDraft();
    const draft = getDrafts().find((item)=>item.id===id);
    if (!draft) return;
    currentId = id; titleInput.value = draft.title || ""; contentInput.value = draft.content || ""; languageInput.value = draft.language || lang; countWords();
  }
  function saveDraft() {
    const all = getDrafts();
    const id = currentId || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    const entry = {id,title:titleInput.value.trim()||"Untitled draft",content:contentInput.value,language:languageInput.value,updatedAt:new Date().toISOString()};
    const at = all.findIndex((item)=>item.id===id);
    if (at >= 0) all[at] = entry; else all.push(entry);
    if (!writeDrafts(all)) return;
    currentId = id; refreshPicker(id);
    if (feedback) feedback.textContent = t.lyricsSaved || "Draft saved on this device.";
  }
  function downloadText(filename, value) {
    const blob = new Blob([value], {type:"text/plain;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function safeName(value) { return value.toLowerCase().replace(/[^a-z0-9-_]+/g,"-").replace(/^-+|-+$/g,"") || "nexauren-lyrics"; }
  if (titleInput && contentInput && languageInput && picker) {
    refreshPicker("");
    picker.addEventListener("change",()=>openDraft(picker.value));
    document.getElementById("new-draft").addEventListener("click",newDraft);
    document.getElementById("save-lyrics").addEventListener("click",saveDraft);
    contentInput.addEventListener("input",countWords);
    document.getElementById("copy-lyrics").addEventListener("click",async()=>{
      if (!contentInput.value) { if (feedback) feedback.textContent=t.lyricsEmpty||"Write some lyrics first."; return; }
      try { await navigator.clipboard.writeText(contentInput.value); if(feedback) feedback.textContent=t.lyricsCopied||"Lyrics copied."; }
      catch { if(feedback) feedback.textContent="Clipboard unavailable in this browser."; }
    });
    document.getElementById("export-lyrics").addEventListener("click",()=>{
      const songTitle=titleInput.value.trim()||"Nexauren lyrics";
      downloadText(safeName(songTitle)+".txt",songTitle+"\n\n"+contentInput.value);
      if(feedback) feedback.textContent=t.lyricsExported||"Text file exported.";
    });
    countWords();
  }

  // Audio tools are initialised by creator-tools.js.
  async function loadEvents() {
    const list=document.getElementById("events-list"); if(!list) return;
    try {
      const response=await fetch("/api/events?limit=6",{headers:{accept:"application/json"}});
      if(!response.ok) throw new Error("Events endpoint unavailable");
      const payload=await response.json(); const events=Array.isArray(payload.events)?payload.events:[];
      list.replaceChildren();
      if(!events.length) { const empty=document.createElement("div"); empty.className="event-empty"; empty.textContent=t.eventEmpty||"No public events yet."; list.append(empty); return; }
      events.forEach((item)=>{
        const card=document.createElement("article");card.className="event-card";
        if(item.cover_url){const img=document.createElement("img");img.src=item.cover_url;img.alt="";img.loading="lazy";card.append(img);}
        const body=document.createElement("div");body.className="event-card-body";
        const date=document.createElement("time");const parsed=new Date(item.starts_at);date.textContent=Number.isNaN(parsed.getTime())?item.starts_at:parsed.toLocaleDateString(lang,{year:"numeric",month:"short",day:"numeric"});
        const title=document.createElement("h3");title.textContent=item.title;
        const meta=document.createElement("p");meta.textContent=[item.artist_name,[item.venue,item.city,item.country].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
        body.append(date,title,meta);card.append(body);list.append(card);
      });
    } catch(error) { const empty=document.createElement("div");empty.className="event-empty";empty.textContent=t.unavailableEvents||"Events are not available.";list.replaceChildren(empty); }
  }
  loadEvents();
})();