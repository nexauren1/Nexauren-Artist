import "./auth.js";

(() => {
  "use strict";
  const lang=document.documentElement.lang||"en";
  const base=window.NEXAUREN_TRANSLATIONS||{};
  const extra=window.NEXAUREN_CREATOR_TRANSLATIONS||{};
  const t={...(base.en||{}),...(base[lang]||{}),...(extra.en||{}),...(extra[lang]||{})};
  t.lyricsPrivacy=lang==="pt"?"As letras são guardadas de forma privada na tua conta Nexauren, no D1. Não ficam guardadas neste dispositivo.":"Lyrics are stored privately in your Nexauren account in D1, not on this device.";
  t.lyricsSignIn=lang==="pt"?"Entra na tua conta para guardar e sincronizar as letras.":"Sign in to save and sync your lyrics.";
  t.firebaseSetup=lang==="pt"?"A autenticação ainda não foi configurada. As credenciais Firebase serão adicionadas antes da publicação.":"Account sign-in is not configured yet. Firebase settings must be added before launch.";
  t.lyricsSaveError=lang==="pt"?"Não foi possível sincronizar as letras com o D1. Tenta novamente.":"Could not sync lyrics with D1. Please try again.";
  t.lyricsDeleteConfirm=lang==="pt"?"Eliminar este rascunho da tua conta?":"Delete this draft from your account?";
  t.lyricsDeleted=lang==="pt"?"Rascunho eliminado da tua conta.":"Draft deleted from your account.";
  t.lyricsImportConfirm=lang==="pt"?"Importar {count} rascunhos antigos deste dispositivo para a tua conta?":"Import {count} old drafts from this device into your account?";
  t.lyricsImported=lang==="pt"?"{count} rascunhos importados para a tua conta.":"Imported {count} drafts into your account.";
  t.lyricsImportError=lang==="pt"?"Alguns rascunhos não puderam ser importados. Continuam neste dispositivo.":"Some drafts could not be imported. They remain on this device.";
  t.lyricsImportAvailable=lang==="pt"?"Existem rascunhos antigos neste dispositivo que podes importar.":"Older drafts are available to import from this device.";
  t.clipboardUnavailable=lang==="pt"?"A área de transferência não está disponível neste navegador.":"Clipboard unavailable in this browser.";

  const titleInput=document.getElementById("lyrics-title");
  const contentInput=document.getElementById("lyrics-content");
  const languageInput=document.getElementById("lyrics-language");
  const picker=document.getElementById("draft-picker");
  const feedback=document.getElementById("lyrics-feedback");
  const wordCount=document.getElementById("word-count");
  const saveButton=document.getElementById("save-lyrics");
  const deleteButton=document.getElementById("delete-lyrics");
  const importButton=document.getElementById("lyrics-import-legacy");
  if(!titleInput||!contentInput||!languageInput||!picker||!saveButton)return;

  const privacyNote=document.querySelector('[data-i18n="lyricsPrivacy"]');
  if(privacyNote)privacyNote.textContent=t.lyricsPrivacy;
  const LEGACY_STORE="nexauren-artist-lyrics-v1";
  let drafts=[];
  let currentId=null;
  let signedIn=false;
  let saving=false;
  let saveTimer=null;

  const setStatus=(message)=>{if(feedback)feedback.textContent=message||"";};
  const readLegacy=()=>{
    try{
      const raw=localStorage.getItem(LEGACY_STORE);
      const rows=JSON.parse(raw||"[]");
      return Array.isArray(rows)?rows.filter((item)=>item&&typeof item==="object"):[];
    }catch{return [];}
  };
  const clearLegacy=()=>{try{localStorage.removeItem(LEGACY_STORE);}catch{}};
  const countWords=()=>{
    if(!wordCount)return;
    const value=contentInput.value.trim();
    wordCount.textContent=(value?value.split(/\s+/).length:0)+" "+(t.words||"words");
  };
  const refreshPicker=(selected)=>{
    picker.replaceChildren();
    const empty=document.createElement("option");
    empty.value="";
    empty.textContent=t.newDraft||"New draft";
    picker.append(empty);
    [...drafts].sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||""))).forEach((draft)=>{
      const option=document.createElement("option");
      option.value=draft.id;
      option.textContent=draft.title||"Untitled draft";
      picker.append(option);
    });
    picker.value=selected||"";
  };
  const setBusy=(value)=>{
    saving=value;
    saveButton.disabled=value||!signedIn;
    if(deleteButton)deleteButton.disabled=value||!signedIn||!currentId;
  };
  const getToken=async()=>{
    if(!window.NEXAUREN_AUTH?.currentUser)throw new Error("sign_in_required");
    return window.NEXAUREN_AUTH.getIdToken();
  };
  async function request(path,options={}){
    const token=await getToken();
    const headers=new Headers(options.headers||{});
    headers.set("Authorization","Bearer "+token);
    if(options.body&&!headers.has("content-type"))headers.set("content-type","application/json");
    const response=await fetch(path,{...options,headers});
    let data={};
    try{data=await response.json();}catch{}
    if(!response.ok)throw new Error(data.error||"request_failed");
    return data;
  }
  function newDraft(){
    clearTimeout(saveTimer);
    currentId=null;
    titleInput.value="";
    contentInput.value="";
    languageInput.value=lang;
    refreshPicker("");
    countWords();
    if(deleteButton)deleteButton.disabled=true;
    setStatus(t.newDraft||"New draft");
  }
  function openDraft(id){
    clearTimeout(saveTimer);
    if(!id)return newDraft();
    const draft=drafts.find((item)=>item.id===id);
    if(!draft)return;
    currentId=draft.id;
    titleInput.value=draft.title||"";
    contentInput.value=draft.content||"";
    languageInput.value=draft.language||lang;
    countWords();
    if(deleteButton)deleteButton.disabled=!signedIn;
    setStatus("");
  }
  async function loadDrafts(){
    const payload=await request("/api/lyrics",{method:"GET"});
    drafts=Array.isArray(payload.lyrics)?payload.lyrics:[];
    refreshPicker(currentId);
    if(currentId&&!drafts.some((item)=>item.id===currentId))newDraft();
    if(!currentId&&drafts.length)openDraft(drafts[0].id);
    else if(!currentId)newDraft();
    if(importButton)importButton.hidden=readLegacy().length===0;
    setBusy(false);
  }
  async function saveDraft(){
    if(saving)return;
    if(!signedIn){setStatus(t.lyricsSignIn||"Sign in to save lyrics to your account.");return;}
    if(!contentInput.value.trim()&&!titleInput.value.trim()){setStatus(t.lyricsEmpty||"Write some lyrics first.");return;}
    setBusy(true);
    const body={
      title:titleInput.value.trim()||"Untitled draft",
      content:contentInput.value,
      language:languageInput.value||lang
    };
    try{
      const payload=currentId
        ? await request("/api/lyrics/"+encodeURIComponent(currentId),{method:"PUT",body:JSON.stringify(body)})
        : await request("/api/lyrics",{method:"POST",body:JSON.stringify(body)});
      const saved=payload.lyric;
      if(saved){
        currentId=saved.id;
        const index=drafts.findIndex((item)=>item.id===saved.id);
        if(index>=0)drafts[index]=saved;else drafts.unshift(saved);
        refreshPicker(currentId);
      }
      setStatus(t.lyricsSaved||"Lyrics saved to your account.");
    }catch(error){
      const message=error.message==="sign_in_required"?(t.lyricsSignIn||"Sign in to save lyrics to your account.")
        :error.message==="firebase_not_configured"?(t.firebaseSetup||"Account sign-in has not been configured yet.")
        :(t.lyricsSaveError||"Could not save lyrics to your account.");
      setStatus(message);
    }finally{setBusy(false);}
  }
  async function deleteDraft(){
    if(!currentId||saving)return;
    if(!window.confirm(t.lyricsDeleteConfirm||"Delete this lyric draft?"))return;
    setBusy(true);
    try{
      await request("/api/lyrics/"+encodeURIComponent(currentId),{method:"DELETE"});
      drafts=drafts.filter((item)=>item.id!==currentId);
      currentId=null;
      if(drafts.length)openDraft(drafts[0].id);else newDraft();
      refreshPicker(currentId);
      setStatus(t.lyricsDeleted||"Draft deleted from your account.");
    }catch(error){setStatus(t.lyricsSaveError||"Could not delete this draft.");}
    finally{setBusy(false);}
  }
  async function importLegacyDrafts(){
    if(!signedIn)return;
    const legacy=readLegacy();
    if(!legacy.length){if(importButton)importButton.hidden=true;return;}
    if(!window.confirm((t.lyricsImportConfirm||"Import {count} old drafts from this device into your account?").replace("{count}",String(legacy.length))))return;
    importButton.disabled=true;
    let imported=0;
    try{
      for(const item of legacy){
        const duplicate=drafts.some((draft)=>draft.title===(item.title||"Untitled draft")&&draft.content===(item.content||"")&&draft.language===(item.language||lang));
        if(duplicate){imported++;continue;}
        await request("/api/lyrics",{method:"POST",body:JSON.stringify({
          title:item.title||"Untitled draft",
          content:String(item.content||""),
          language:item.language||lang
        })});
        imported++;
      }
      clearLegacy();
      await loadDrafts();
      setStatus((t.lyricsImported||"Imported {count} drafts into your account.").replace("{count}",String(imported)));
      importButton.hidden=true;
    }catch(error){
      setStatus(t.lyricsImportError||"Some old drafts could not be imported. They remain on this device.");
    }finally{importButton.disabled=false;}
  }
  function scheduleAutosave(){
    countWords();
    clearTimeout(saveTimer);
    if(!signedIn)return;
    saveTimer=setTimeout(()=>saveDraft(),1400);
  }
  function downloadText(filename,value){
    const blob=new Blob([value],{type:"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function safeName(value){
    return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9-_]+/g,"-").replace(/^-+|-+$/g,"")||"nexauren-lyrics";
  }

  picker.addEventListener("change",()=>openDraft(picker.value));
  document.getElementById("new-draft")?.addEventListener("click",newDraft);
  saveButton.addEventListener("click",saveDraft);
  deleteButton?.addEventListener("click",deleteDraft);
  importButton?.addEventListener("click",importLegacyDrafts);
  titleInput.addEventListener("input",scheduleAutosave);
  contentInput.addEventListener("input",scheduleAutosave);
  languageInput.addEventListener("change",scheduleAutosave);
  document.getElementById("copy-lyrics")?.addEventListener("click",async()=>{
    if(!contentInput.value){setStatus(t.lyricsEmpty||"Write some lyrics first.");return;}
    try{await navigator.clipboard.writeText(contentInput.value);setStatus(t.lyricsCopied||"Lyrics copied.");}
    catch{setStatus(t.clipboardUnavailable||"Clipboard unavailable in this browser.");}
  });
  document.getElementById("export-lyrics")?.addEventListener("click",()=>{
    const songTitle=titleInput.value.trim()||"Nexauren lyrics";
    downloadText(safeName(songTitle)+".txt",songTitle+"\n\n"+contentInput.value);
    setStatus(t.lyricsExported||"Text file exported.");
  });

  window.addEventListener("nexauren:auth-state",async(event)=>{
    const user=event.detail?.user||null;
    signedIn=Boolean(user);
    setBusy(false);
    if(!signedIn){
      clearTimeout(saveTimer);
      drafts=[];currentId=null;titleInput.value="";contentInput.value="";languageInput.value=lang;refreshPicker("");countWords();
      if(deleteButton)deleteButton.disabled=true;
      setStatus(event.detail?.configured===false?(t.firebaseSetup||"Account sign-in has not been configured yet."):(t.lyricsSignIn||"Sign in to save lyrics to your account."));
      return;
    }
    try{
      await loadDrafts();
      if(importButton&&!importButton.hidden)setStatus(t.lyricsImportAvailable||"Older drafts are available to import from this device.");
    }catch(error){
      setStatus(t.lyricsSaveError||"Could not load your saved lyrics.");
    }
  });

  if(window.NEXAUREN_AUTH?.currentUser){
    signedIn=true;
    loadDrafts().catch(()=>setStatus(t.lyricsSaveError||"Could not load your saved lyrics."));
  }else{
    setBusy(false);
    if(deleteButton)deleteButton.disabled=true;
    setStatus(t.lyricsSignIn||"Sign in to save lyrics to your account.");
    if(importButton)importButton.hidden=readLegacy().length===0;
  }
  countWords();
})();
