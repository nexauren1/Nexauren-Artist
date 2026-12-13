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
  const t = translations[lang] || translations.en || {};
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
  const seo = t.seo && t.seo[page];
  const localizedTitles = {
    home: t.sectionTitle || "Music tools for independent artists",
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

  // Audio to WAV is processed locally. The input file is never uploaded.
  const fileInput = document.getElementById("audio-file");
  const fileCard = document.getElementById("audio-file-card");
  const fileName = document.getElementById("audio-file-name");
  const fileInfo = document.getElementById("audio-file-info");
  const previewWrap = document.getElementById("audio-preview-wrap");
  const preview = document.getElementById("audio-preview");
  const convert = document.getElementById("convert-audio");
  const audioStatus = document.getElementById("audio-feedback");
  const download = document.getElementById("wav-download");
  let selectedFile = null, previewUrl = null, resultUrl = null;
  function bytes(value) { return value < 1048576 ? Math.round(value/1024)+" KB" : (value/1048576).toFixed(1)+" MB"; }
  function resetAudio() {
    selectedFile = null; fileInput.value = ""; fileCard.hidden = true; previewWrap.hidden = true; preview.removeAttribute("src"); convert.disabled = true; download.hidden = true;
    if (previewUrl) URL.revokeObjectURL(previewUrl); if (resultUrl) URL.revokeObjectURL(resultUrl);
    previewUrl = null; resultUrl = null; audioStatus.textContent = t.audioIdle || "Choose an audio file to begin.";
  }
  function putAscii(view, pos, value) { for (let i=0;i<value.length;i++) view.setUint8(pos+i,value.charCodeAt(i)); }
  function toWav(buffer) {
    const channels=Math.min(buffer.numberOfChannels,2), frames=buffer.length, block=channels*2, size=frames*block;
    const raw=new ArrayBuffer(44+size), view=new DataView(raw);
    putAscii(view,0,"RIFF"); view.setUint32(4,36+size,true); putAscii(view,8,"WAVE"); putAscii(view,12,"fmt "); view.setUint32(16,16,true); view.setUint16(20,1,true); view.setUint16(22,channels,true); view.setUint32(24,buffer.sampleRate,true); view.setUint32(28,buffer.sampleRate*block,true); view.setUint16(32,block,true); view.setUint16(34,16,true); putAscii(view,36,"data"); view.setUint32(40,size,true);
    const channelData=[]; for(let c=0;c<channels;c++) channelData.push(buffer.getChannelData(c));
    let offset=44; for(let i=0;i<frames;i++) for(let c=0;c<channels;c++) { const sample=Math.max(-1,Math.min(1,channelData[c][i])); view.setInt16(offset,sample<0?sample*32768:sample*32767,true); offset+=2; }
    return new Blob([raw],{type:"audio/wav"});
  }
  if (fileInput) {
    fileInput.addEventListener("change",()=>{
      const file=fileInput.files && fileInput.files[0]; if(!file) return;
      if(!file.type.startsWith("audio/")) { audioStatus.textContent=t.audioFail||"Choose a supported audio file."; fileInput.value=""; return; }
      if(file.size>50*1024*1024) { audioStatus.textContent="Maximum file size: 50 MB."; fileInput.value=""; return; }
      selectedFile=file;
      if(previewUrl) URL.revokeObjectURL(previewUrl); if(resultUrl) URL.revokeObjectURL(resultUrl);
      resultUrl=null; previewUrl=URL.createObjectURL(file); preview.src=previewUrl;
      fileName.textContent=file.name; fileInfo.textContent=bytes(file.size)+" · "+(file.type||"audio");
      fileCard.hidden=false; previewWrap.hidden=false; convert.disabled=false; download.hidden=true; audioStatus.textContent=t.audioIdle||"Ready to convert.";
    });
    document.getElementById("remove-audio").addEventListener("click",resetAudio);
    convert.addEventListener("click",async()=>{
      if(!selectedFile) return;
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context) { audioStatus.textContent=t.audioFail||"Audio conversion is unavailable."; return; }
      convert.disabled=true; convert.querySelector("span").textContent=t.converting||"Converting…"; audioStatus.textContent=t.converting||"Converting audio…"; download.hidden=true;
      let context=null;
      try {
        context=new Context(); const decoded=await context.decodeAudioData(await selectedFile.arrayBuffer()); const wav=toWav(decoded);
        if(resultUrl) URL.revokeObjectURL(resultUrl); resultUrl=URL.createObjectURL(wav);
        download.href=resultUrl; download.download=(selectedFile.name.replace(/\.[^.]+$/,"")||"audio")+"-converted.wav"; download.textContent=t.downloadWav||"Download WAV file"; download.hidden=false;
        audioStatus.textContent=(t.audioDone||"Conversion complete.")+" "+decoded.sampleRate+" Hz · "+Math.min(decoded.numberOfChannels,2)+" ch · 16-bit PCM.";
      } catch(error) { console.error("Audio conversion failed",error); audioStatus.textContent=t.audioFail||"This audio format could not be decoded. Try MP3 or WAV."; }
      finally { if(context&&context.state!=="closed") { try{await context.close();}catch{} } convert.disabled=!selectedFile; convert.querySelector("span").textContent=t.convert||"Convert to WAV"; }
    });
  }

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