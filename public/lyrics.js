(() => {
  "use strict";
  const lang=document.documentElement.lang||"en";
  const base=window.NEXAUREN_TRANSLATIONS||{};
  const extra=window.NEXAUREN_CREATOR_TRANSLATIONS||{};
  const t={...(base.en||{}),...(base[lang]||{}),...(extra.en||{}),...(extra[lang]||{})};
  const pt=lang==="pt";
  t.lyricsPrivacy=pt?"Os teus rascunhos ficam guardados apenas neste dispositivo.":"Your drafts are saved only on this device.";
  t.lyricsSignIn=pt?"Escreve, guarda e exporta as tuas letras neste dispositivo.":"Write, save and export your lyrics on this device.";
  t.firebaseSetup=t.lyricsSignIn;
  t.lyricsSaveError=pt?"Não foi possível guardar este rascunho neste dispositivo.":"Could not save this draft on this device.";
  t.lyricsDeleteConfirm=pt?"Eliminar este rascunho?":"Delete this draft?";
  t.lyricsDeleted=pt?"Rascunho eliminado.":"Draft deleted.";
  t.lyricsSaved=pt?"Rascunho guardado neste dispositivo.":"Draft saved on this device.";
  t.clipboardUnavailable=pt?"A área de transferência não está disponível neste navegador.":"Clipboard unavailable in this browser.";
  const titleInput=document.getElementById("lyrics-title");
  const contentInput=document.getElementById("lyrics-content");
  const languageInput=document.getElementById("lyrics-language");
  const picker=document.getElementById("draft-picker");
  const feedback=document.getElementById("lyrics-feedback");
  const wordCount=document.getElementById("word-count");
  const saveButton=document.getElementById("save-lyrics");
  const deleteButton=document.getElementById("delete-lyrics");
  if(!titleInput||!contentInput||!languageInput||!picker||!saveButton)return;
  const privacyNote=document.querySelector('[data-i18n="lyricsPrivacy"]');
  if(privacyNote)privacyNote.textContent=t.lyricsPrivacy;
  const STORE="nexauren-artist-lyrics-v1";
  let drafts=[],currentId=null,saveTimer=null,saving=false;
  const status=message=>{if(feedback)feedback.textContent=message||"";};
  const makeId=()=>window.crypto?.randomUUID?crypto.randomUUID():"draft-"+Date.now()+"-"+Math.random().toString(36).slice(2,10);
  function readDrafts(){
    try{const parsed=JSON.parse(localStorage.getItem(STORE)||"[]");return Array.isArray(parsed)?parsed.filter(x=>x&&typeof x==="object"):[];}
    catch{return [];}
  }
  function persist(){
    try{localStorage.setItem(STORE,JSON.stringify(drafts));return true;}
    catch{status(pt?"O armazenamento deste dispositivo está cheio. Exporta os teus rascunhos para não os perderes.":"This device is low on storage. Export your drafts to keep a copy.");return false;}
  }
  function countWords(){
    const value=contentInput.value.trim();
    if(wordCount)wordCount.textContent=(value?value.split(/\s+/).length:0)+" "+(t.words||"words");
  }
  function refreshPicker(selected){
    picker.replaceChildren();
    const empty=document.createElement("option");empty.value="";empty.textContent=t.newDraft||"New draft";picker.append(empty);
    [...drafts].sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||""))).forEach(draft=>{
      const option=document.createElement("option");option.value=draft.id;option.textContent=draft.title||"Untitled draft";picker.append(option);
    });
    picker.value=selected||"";
  }
  function setBusy(value){saving=value;saveButton.disabled=value;if(deleteButton)deleteButton.disabled=value||!currentId;}
  function newDraft(){
    clearTimeout(saveTimer);currentId=null;titleInput.value="";contentInput.value="";languageInput.value=lang;
    refreshPicker("");countWords();if(deleteButton)deleteButton.disabled=true;status(t.newDraft||"New draft");
  }
  function openDraft(id){
    clearTimeout(saveTimer);if(!id)return newDraft();
    const draft=drafts.find(item=>item.id===id);if(!draft)return;
    currentId=draft.id;titleInput.value=draft.title||"";contentInput.value=draft.content||"";languageInput.value=draft.language||lang;
    countWords();if(deleteButton)deleteButton.disabled=false;status("");
  }
  function saveDraft(){
    if(saving)return;
    if(!contentInput.value.trim()&&!titleInput.value.trim()){status(t.lyricsEmpty||"Write some lyrics first.");return;}
    setBusy(true);
    const now=new Date().toISOString();
    const row={id:currentId||makeId(),title:titleInput.value.trim()||"Untitled draft",content:contentInput.value,language:languageInput.value||lang,updated_at:now};
    const index=drafts.findIndex(item=>item.id===row.id);
    if(index>=0)drafts[index]=row;else drafts.unshift(row);
    if(persist()){
      currentId=row.id;refreshPicker(currentId);if(deleteButton)deleteButton.disabled=false;status(t.lyricsSaved);
    }else if(index>=0)drafts.splice(index,1);else drafts=drafts.filter(item=>item.id!==row.id);
    setBusy(false);
  }
  function deleteDraft(){
    if(!currentId||saving)return;
    if(!window.confirm(t.lyricsDeleteConfirm))return;
    drafts=drafts.filter(item=>item.id!==currentId);persist();currentId=null;
    if(drafts.length)openDraft(drafts[0].id);else newDraft();
    refreshPicker(currentId);status(t.lyricsDeleted);
  }
  function scheduleAutosave(){
    countWords();clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>saveDraft(),1400);
  }
  function downloadText(filename,value){
    const blob=new Blob([value],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function safeName(value){return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9-_]+/g,"-").replace(/^-+|-+$/g,"")||"nexauren-lyrics";}
  picker.addEventListener("change",()=>openDraft(picker.value));
  document.getElementById("new-draft")?.addEventListener("click",newDraft);
  saveButton.addEventListener("click",saveDraft);
  deleteButton?.addEventListener("click",deleteDraft);
  titleInput.addEventListener("input",scheduleAutosave);
  contentInput.addEventListener("input",scheduleAutosave);
  languageInput.addEventListener("change",scheduleAutosave);
  document.getElementById("copy-lyrics")?.addEventListener("click",async()=>{
    if(!contentInput.value){status(t.lyricsEmpty||"Write some lyrics first.");return;}
    try{await navigator.clipboard.writeText(contentInput.value);status(t.lyricsCopied||"Lyrics copied.");}
    catch{status(t.clipboardUnavailable);}
  });
  document.getElementById("export-lyrics")?.addEventListener("click",()=>{
    const title=titleInput.value.trim()||"Nexauren lyrics";downloadText(safeName(title)+".txt",title+"\n\n"+contentInput.value);status(t.lyricsExported||"Text file exported.");
  });
  drafts=readDrafts();refreshPicker("");
  if(drafts.length)openDraft([...drafts].sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||"")))[0].id);
  else newDraft();
  countWords();setBusy(false);
})();