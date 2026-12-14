(() => {
"use strict";
const lang=document.documentElement.lang||"en";
const translations=window.NEXAUREN_CREATOR_TRANSLATIONS||{};
const t=translations[lang]||translations.en||{};
const byId=(id)=>document.getElementById(id);
const setStatus=(el,message)=>{if(el)el.textContent=message;};
async function copyText(value){
  try{await navigator.clipboard.writeText(value);return true;}
  catch{
    const input=document.createElement("textarea");input.value=value;input.style.position="fixed";input.style.opacity="0";document.body.append(input);input.select();
    const ok=document.execCommand("copy");input.remove();return ok;
  }
}
function localReadLegacy(key){
  try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[];}
  catch{return [];}
}
function clearLegacy(key){
  try{localStorage.removeItem(key);}catch{}
}
async function accountRequest(path,options={}){
  const auth=window.NEXAUREN_AUTH;
  if(!auth?.currentUser)throw new Error(auth?.configured===false?"firebase_not_configured":"sign_in_required");
  const token=await auth.getIdToken();
  const headers=new Headers(options.headers||{});
  headers.set("Authorization","Bearer "+token);
  let body=options.body;
  if(body&&typeof body==="object"&&!(body instanceof FormData)){
    body=JSON.stringify(body);
    headers.set("content-type","application/json");
  }else if(typeof body==="string"&&!headers.has("content-type")){
    headers.set("content-type","application/json");
  }
  const response=await fetch(path,{...options,headers,body});
  let data={};
  try{data=await response.json();}catch{}
  if(!response.ok)throw new Error(data.error||"request_failed");
  return data;
}
async function uploadImageFile(file,purpose){
  const form=new FormData();
  form.set("file",file,file.name||"image");
  form.set("fileName",file.name||"image");
  form.set("purpose",purpose);
  const result=await accountRequest("/api/media/upload",{method:"POST",body:form});
  if(!result.asset?.url)throw new Error("imagekit_upload_failed");
  return result.asset;
}
function accountErrorMessage(error,language=lang){
  const pt=language==="pt",code=error?.message||"";
  if(code==="sign_in_required")return pt?"Entra na tua conta para continuar.":"Sign in to continue.";
  if(code==="firebase_not_configured")return pt?"A autenticação Firebase será configurada antes da publicação.":"Firebase authentication must be configured before launch.";
  if(code==="imagekit_not_configured")return pt?"A chave privada do ImageKit ainda não foi adicionada.":"The ImageKit private key has not been added yet.";
  if(code==="image_size_limit")return pt?"A imagem deve ter até 10 MB.":"Choose an image up to 10 MB.";
  if(code==="unsupported_image_type")return pt?"Usa uma imagem JPG, PNG ou WebP.":"Use a JPG, PNG or WebP image.";
  if(code==="cover_url_must_use_imagekit")return pt?"As capas têm de ser carregadas para o ImageKit.":"Event covers must be uploaded to ImageKit.";
  if(code==="rate_limit")return pt?"Atingiste o limite de criação de eventos. Tenta mais tarde.":"You have reached the event creation limit. Try again later.";
  return error?.message||(pt?"Não foi possível concluir a operação.":"The operation could not be completed.");
}
function localDateInput(value){
  const date=new Date(value);if(Number.isNaN(date.getTime()))return "";
  const local=new Date(date.getTime()-date.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,16);
}
function slugDate(value){
  const date=new Date(value);return Number.isNaN(date.getTime())?value:date.toLocaleString(lang,{dateStyle:"medium",timeStyle:"short"});
}

/* Events: D1 is the source of truth. New event data and ownership are never stored in browser storage. */
const eventForm=byId("event-form");
if(eventForm){
  const feedback=byId("event-feedback"),result=byId("event-result"),shareInput=byId("event-share-url");
  const submit=byId("event-submit"),list=byId("managed-events-list");
  const importButton=byId("event-import-legacy"),coverFile=byId("event-cover"),coverPreview=byId("event-cover-preview");
  const LEGACY_STORE="nexauren-artist-managed-events-v1";
  let events=[],editingSlug=null,currentCoverUrl="",signedIn=false,previewUrl=null;
  const pt=lang==="pt";
  t.eventOwnerLost=pt?"Os eventos e as permissões de edição ficam na tua conta e no D1, não neste dispositivo.":"Events and edit permissions are stored in your account in D1, not on this device.";
  t.eventFormNote=pt?"Entra na tua conta para guardar e gerir os eventos. O conteúdo fica no D1, não no telefone.":"Sign in to save and manage events. Event data stays in D1, not on this device.";
  t.myEvents=pt?"Eventos da tua conta":"Events in your account";
  t.noMyEvents=pt?"Ainda não tens eventos nesta conta.":"There are no events in this account yet.";
  t.eventCreatedDesc=pt?"O evento fica ligado à tua conta e pode ser gerido noutros dispositivos.":"This event is linked to your account and can be managed on other devices.";
  t.eventSignIn=pt?"Entra na tua conta para criar e gerir eventos.":"Sign in to create and manage events.";
  t.eventImportConfirm=pt?"Importar {count} eventos antigos para a tua conta?":"Import {count} older events into your account?";
  t.eventImported=pt?"{count} eventos antigos associados à tua conta.":"Linked {count} older events to your account.";
  function formPayload(){
    const form=new FormData(eventForm);
    const start=new Date(String(form.get("startsAt")||""));
    const endValue=String(form.get("endsAt")||"");
    const end=endValue?new Date(endValue):null;
    if(Number.isNaN(start.getTime())||(end&&Number.isNaN(end.getTime())))throw new Error("invalid_date");
    if(end&&end<=start)throw new Error("invalid_date");
    return {
      creatorName:String(form.get("creatorName")||"").trim(),
      title:String(form.get("title")||"").trim(),
      description:String(form.get("description")||"").trim(),
      startsAt:start.toISOString(),endsAt:end?end.toISOString():null,
      venue:String(form.get("venue")||"").trim(),
      city:String(form.get("city")||"").trim(),
      country:String(form.get("country")||"").trim(),
      coverUrl:currentCoverUrl,
      ticketUrl:String(form.get("ticketUrl")||"").trim()
    };
  }
  function setCoverPreview(url){
    currentCoverUrl=url||"";
    if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
    if(coverPreview){
      if(currentCoverUrl){coverPreview.src=currentCoverUrl;coverPreview.hidden=false;}
      else{coverPreview.removeAttribute("src");coverPreview.hidden=true;}
    }
  }
  function resetEditor(){
    eventForm.reset();editingSlug=null;setCoverPreview("");
    submit.textContent=t.eventCreateButton||"Publish & get share link";
    setStatus(feedback,"");
  }
  function renderOwned(){
    if(!list)return;
    list.replaceChildren();
    if(!signedIn){
      const note=document.createElement("p");note.className="tool-feedback";note.textContent=t.eventSignIn;list.append(note);return;
    }
    if(!events.length){
      const note=document.createElement("p");note.className="tool-feedback";note.textContent=t.noMyEvents||"No events in this account yet.";list.append(note);return;
    }
    const wrap=document.createElement("div");wrap.className="managed-events";
    events.forEach((item)=>{
      const row=document.createElement("article");row.className="managed-event";
      const info=document.createElement("div");
      const title=document.createElement("strong");title.textContent=item.title||"Untitled event";
      const meta=document.createElement("small");meta.textContent=slugDate(item.startsAt||"");
      info.append(title,meta);
      const actions=document.createElement("div");actions.className="managed-actions";
      const copy=document.createElement("button");copy.type="button";copy.textContent=t.copyLink||"Copy link";
      copy.addEventListener("click",async()=>{const ok=await copyText(item.shareUrl);setStatus(feedback,ok?(t.copied||"Copied"):"Copy unavailable.");});
      const open=document.createElement("button");open.type="button";open.textContent="↗";open.setAttribute("aria-label",pt?"Abrir página do evento":"Open event page");
      open.addEventListener("click",()=>window.open(item.shareUrl,"_blank","noopener"));
      const edit=document.createElement("button");edit.type="button";edit.textContent=t.editEvent||"Edit";
      edit.addEventListener("click",()=>beginEdit(item));
      const cancel=document.createElement("button");cancel.type="button";cancel.textContent=t.cancelEvent||"Cancel event";
      cancel.addEventListener("click",()=>cancelEvent(item));
      actions.append(copy,open,edit,cancel);row.append(info,actions);wrap.append(row);
    });
    list.append(wrap);
  }
  function beginEdit(item){
    editingSlug=item.slug;
    const values={
      creatorName:item.creatorName,title:item.title,description:item.description,
      startsAt:localDateInput(item.startsAt),endsAt:item.endsAt?localDateInput(item.endsAt):"",
      venue:item.venue,city:item.city,country:item.country,ticketUrl:item.ticketUrl
    };
    Object.entries(values).forEach(([name,value])=>{const input=eventForm.elements.namedItem(name);if(input)input.value=value||"";});
    setCoverPreview(item.coverUrl||"");
    submit.textContent=t.eventUpdateButton||"Save changes";
    eventForm.scrollIntoView({behavior:"smooth",block:"start"});
    setStatus(feedback,(t.editEvent||"Editing")+": "+item.title);
  }
  const eventNote=eventForm.querySelector(".creator-note");
  if(eventNote)eventNote.textContent=t.eventOwnerLost;
  const eventCreatedNote=byId("event-result")?.querySelector("p");
  if(eventCreatedNote)eventCreatedNote.textContent=t.eventCreatedDesc;
  const eventFormNote=eventForm.closest(".workspace-card")?.querySelector(".workspace-card-head p");
  if(eventFormNote)eventFormNote.textContent=t.eventFormNote;
  async function loadOwned(){
    if(!signedIn){events=[];renderOwned();return;}
    try{
      const payload=await accountRequest("/api/events",{method:"GET"});
      events=(Array.isArray(payload.events)?payload.events:[]).map((item)=>({...item,shareUrl:location.origin+"/e/"+item.slug}));
      renderOwned();
      if(importButton)importButton.hidden=!signedIn||localReadLegacy(LEGACY_STORE).length===0;
    }catch(error){setStatus(feedback,accountErrorMessage(error));renderOwned();}
  }
  async function cancelEvent(item){
    if(!window.confirm(t.eventCancelConfirm||"Cancel this event?"))return;
    try{
      await accountRequest("/api/events/"+encodeURIComponent(item.slug),{method:"DELETE"});
      events=events.filter((x)=>x.slug!==item.slug);
      renderOwned();setStatus(feedback,t.eventCancelled||"Event cancelled.");
      if(editingSlug===item.slug)resetEditor();
    }catch(error){setStatus(feedback,accountErrorMessage(error));}
  }
  async function importLegacyEvents(){
    if(!signedIn)return;
    const old=localReadLegacy(LEGACY_STORE);
    if(!old.length){if(importButton)importButton.hidden=true;return;}
    if(!window.confirm((t.eventImportConfirm||"Move {count} older events into your account?").replace("{count}",String(old.length))))return;
    importButton.disabled=true;
    let imported=0,failed=false;
    for(const item of old){
      try{
        await accountRequest("/api/events/claim",{method:"POST",body:{slug:item.slug,ownerToken:item.ownerToken}});
        imported++;
      }catch(error){
        if(error.message==="legacy_event_claim_not_found")continue;
        failed=true;
      }
    }
    if(!failed)clearLegacy(LEGACY_STORE);
    await loadOwned();
    setStatus(feedback,(t.eventImported||"Imported {count} events into your account.").replace("{count}",String(imported)));
    importButton.hidden=!failed;importButton.disabled=false;
  }
  coverFile?.addEventListener("change",()=>{
    const file=coverFile.files?.[0];
    if(!file){setCoverPreview(currentCoverUrl);return;}
    if(previewUrl)URL.revokeObjectURL(previewUrl);
    previewUrl=URL.createObjectURL(file);
    if(coverPreview){coverPreview.src=previewUrl;coverPreview.hidden=false;}
  });
  eventForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    if(!signedIn){setStatus(feedback,t.eventSignIn);return;}
    let payload;
    try{payload=formPayload();}catch{setStatus(feedback,t.eventRequired||"Check the event date and required fields.");return;}
    if(!payload.creatorName||!payload.title){setStatus(feedback,t.eventRequired||"Complete the required fields.");return;}
    submit.disabled=true;submit.textContent=t.eventCreating||"Publishing…";
    try{
      const imageFile=coverFile?.files?.[0];
      if(imageFile){
        setStatus(feedback,pt?"A carregar a capa para o ImageKit…":"Uploading the cover to ImageKit…");
        const asset=await uploadImageFile(imageFile,"event-cover");
        payload.coverUrl=asset.url;setCoverPreview(asset.url);
      }
      if(editingSlug){
        const data=await accountRequest("/api/events/"+encodeURIComponent(editingSlug),{method:"PATCH",body:payload});
        shareInput.value=data.shareUrl||location.origin+"/e/"+editingSlug;result.hidden=false;
        setStatus(feedback,t.eventUpdated||"Event updated.");resetEditor();
      }else{
        const data=await accountRequest("/api/events",{method:"POST",body:payload});
        shareInput.value=data.shareUrl;result.hidden=false;
        eventForm.reset();editingSlug=null;setCoverPreview("");
        setStatus(feedback,t.eventCreated||"Your event is ready to share.");
      }
      await loadOwned();
    }catch(error){
      console.error("Event save failed",error);
      setStatus(feedback,accountErrorMessage(error));
      submit.textContent=editingSlug?(t.eventUpdateButton||"Save changes"):(t.eventCreateButton||"Publish");
    }finally{submit.disabled=!signedIn;}
  });
  byId("event-reset")?.addEventListener("click",resetEditor);
  importButton?.addEventListener("click",importLegacyEvents);
  byId("event-copy-share")?.addEventListener("click",async()=>{
    const ok=await copyText(shareInput.value);setStatus(feedback,ok?(t.copied||"Copied"):"Copy unavailable.");
  });
  window.addEventListener("nexauren:auth-state",(event)=>{
    signedIn=Boolean(event.detail?.user);
    submit.disabled=!signedIn;
    if(!signedIn){events=[];editingSlug=null;resetEditor();setStatus(feedback,t.eventSignIn);}
    loadOwned();
  });
  signedIn=Boolean(window.NEXAUREN_AUTH?.currentUser);
  submit.disabled=!signedIn;
  if(signedIn)loadOwned();else renderOwned();
  if(importButton)importButton.hidden=!signedIn||localReadLegacy(LEGACY_STORE).length===0;
}

/* Audio Converter: trim, fades, normalize, mono/stereo WAV output. */
const audioFile=byId("audio-file");
if(audioFile){
  const card=byId("audio-file-card"),name=byId("audio-file-name"),info=byId("audio-file-info");
  const previewWrap=byId("audio-preview-wrap"),preview=byId("audio-preview"),button=byId("convert-audio");
  const feedback=byId("audio-feedback"),download=byId("wav-download");
  let selected=null,previewUrl=null,outputUrl=null;
  preview.addEventListener("loadedmetadata",()=>{
    if(!selected)return;
    const duration=Number(preview.duration);
    if(!Number.isFinite(duration)||duration<=0){
      button.disabled=true;feedback.textContent=t.audioDurationUnknown||"Could not read the audio duration. Try an MP3 or WAV file.";return;
    }
    if(duration>300){
      button.disabled=true;feedback.textContent=t.audioTooLong||"This tool supports audio up to 5 minutes.";return;
    }
    button.disabled=false;
    feedback.textContent=t.audioReady||"Audio ready. Choose your settings, then convert.";
  });
  preview.addEventListener("error",()=>{
    if(!selected)return;
    button.disabled=true;feedback.textContent=t.audioFail||"This format could not be decoded by the browser. Try MP3 or WAV.";
  });
  const bytes=(n)=>n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
  const ascii=(view,pos,value)=>{for(let i=0;i<value.length;i++)view.setUint8(pos+i,value.charCodeAt(i));};
  function reset(){
    selected=null;audioFile.value="";card.hidden=true;previewWrap.hidden=true;preview.removeAttribute("src");preview.load();button.disabled=true;download.hidden=true;
    if(previewUrl)URL.revokeObjectURL(previewUrl);if(outputUrl)URL.revokeObjectURL(outputUrl);previewUrl=null;outputUrl=null;
    feedback.textContent=t.audioIdle||"Choose an audio file to begin.";
  }
  function wavFromBuffer(buffer,start,end,mono,normalize,fadeIn,fadeOut){
    const rate=buffer.sampleRate,from=Math.max(0,Math.floor(start*rate)),to=Math.min(buffer.length,Math.floor(end*rate));
    const frames=to-from;if(frames<1)throw new Error("invalid_trim_range");
    const channels=mono?1:Math.min(buffer.numberOfChannels,2),block=channels*2,size=frames*block;
    const raw=new ArrayBuffer(44+size),view=new DataView(raw);
    ascii(view,0,"RIFF");view.setUint32(4,36+size,true);ascii(view,8,"WAVE");ascii(view,12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,rate,true);view.setUint32(28,rate*block,true);view.setUint16(32,block,true);view.setUint16(34,16,true);ascii(view,36,"data");view.setUint32(40,size,true);
    const data=[];for(let c=0;c<buffer.numberOfChannels;c++)data.push(buffer.getChannelData(c));
    const sampleAt=(index,ch)=>mono&&buffer.numberOfChannels>1?data.reduce((sum,channel)=>sum+channel[index],0)/data.length:data[ch][index];
    let peak=0;if(normalize)for(let i=from;i<to;i++)for(let ch=0;ch<channels;ch++)peak=Math.max(peak,Math.abs(sampleAt(i,ch)));
    const gain=normalize&&peak>0?Math.min(1.8,.98/peak):1;
    const inFrames=Math.max(0,fadeIn*rate),outFrames=Math.max(0,fadeOut*rate);
    let offset=44;
    for(let i=0;i<frames;i++){
      let fade=1;if(inFrames&&i<inFrames)fade=Math.min(fade,i/inFrames);
      if(outFrames&&i>frames-outFrames)fade=Math.min(fade,Math.max(0,(frames-i)/outFrames));
      for(let ch=0;ch<channels;ch++){
        const sample=Math.max(-1,Math.min(1,sampleAt(from+i,ch)*gain*fade));
        view.setInt16(offset,sample<0?sample*32768:sample*32767,true);offset+=2;
      }
    }
    return new Blob([raw],{type:"audio/wav"});
  }
  audioFile.addEventListener("change",()=>{
    const file=audioFile.files&&audioFile.files[0];if(!file)return;
    if(!(file.type&&file.type.startsWith("audio/"))&&!/\.(mp3|wav|m4a|aac|ogg|oga|flac|webm)$/i.test(file.name||"")){reset();feedback.textContent=t.audioFail||"Choose a supported audio file.";return;}
    if(file.size>25*1024*1024){reset();feedback.textContent=t.audioTooLarge||"Choose an audio file smaller than 25 MB.";return;}
    selected=file;if(previewUrl)URL.revokeObjectURL(previewUrl);if(outputUrl)URL.revokeObjectURL(outputUrl);
    outputUrl=null;previewUrl=URL.createObjectURL(file);preview.src=previewUrl;
    name.textContent=file.name;info.textContent=bytes(file.size)+" · "+(file.type||"audio");
    card.hidden=false;previewWrap.hidden=false;button.disabled=true;download.hidden=true;
    feedback.textContent=t.audioCheckingDuration||"Checking audio duration…";
  });
  byId("remove-audio")?.addEventListener("click",reset);
  button.addEventListener("click",async()=>{
    if(!selected)return;
    const C=window.AudioContext||window.webkitAudioContext;if(!C){feedback.textContent=t.audioFail||"Audio processing is not supported.";return;}
    button.disabled=true;const label=button.querySelector("span");if(label)label.textContent=t.converting||"Processing…";
    feedback.textContent=t.converting||"Processing audio locally…";download.hidden=true;let context=null;
    try{
      context=new C();const decoded=await context.decodeAudioData(await selected.arrayBuffer());
      if(decoded.duration>300)throw new Error("audio_too_long");
      const start=Math.max(0,Number(byId("trim-start")?.value)||0);
      const endRaw=Number(byId("trim-end")?.value),end=Number.isFinite(endRaw)&&endRaw>0?Math.min(decoded.duration,endRaw):decoded.duration;
      if(end<=start)throw new Error("invalid_trim_range");
      const wav=wavFromBuffer(decoded,start,end,byId("audio-channels")?.value==="mono",!!byId("audio-normalize")?.checked,Math.max(0,Number(byId("fade-in")?.value)||0),Math.max(0,Number(byId("fade-out")?.value)||0));
      if(outputUrl)URL.revokeObjectURL(outputUrl);outputUrl=URL.createObjectURL(wav);
      download.href=outputUrl;download.download=(selected.name.replace(/\.[^.]+$/,"")||"audio")+"-nexauren.wav";download.textContent=t.downloadWav||"Download WAV";download.hidden=false;
      feedback.textContent=(t.audioDone||"Conversion complete.")+" "+(end-start).toFixed(1)+" s · "+decoded.sampleRate+" Hz · "+(byId("audio-channels")?.value==="mono"?1:Math.min(2,decoded.numberOfChannels))+" ch · 16-bit PCM.";
    }catch(error){feedback.textContent=error.message==="invalid_trim_range"?(t.audioTrimInvalid||"End time must be after start time."):error.message==="audio_too_long"?(t.audioTooLong||"This tool supports audio up to 5 minutes."):(t.audioFail||"This audio format could not be decoded. Try MP3 or WAV.");}
    finally{if(context&&context.state!=="closed"){try{await context.close();}catch{}}button.disabled=!selected;if(label)label.textContent=t.convert||"Convert to WAV";}
  });
  window.addEventListener("beforeunload",()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);if(outputUrl)URL.revokeObjectURL(outputUrl);});
}

/* Lyrics Studio additions: sections, auto-save, counters and print-to-PDF. */
const lyricsEditor=byId("lyrics-content"),lyricsTitle=byId("lyrics-title");
if(lyricsEditor&&lyricsTitle){
  document.querySelectorAll("[data-lyrics-tag]").forEach((button)=>{
    button.addEventListener("click",()=>{
      const key=button.dataset.lyricsTag;
      const tags={verse:"[Verse]",preChorus:"[Pre-Chorus]",chorus:"[Chorus]",bridge:"[Bridge]",outro:"[Outro]"};
      const tag=tags[key]||"";
      const start=lyricsEditor.selectionStart,end=lyricsEditor.selectionEnd;
      const before=lyricsEditor.value.slice(0,start),after=lyricsEditor.value.slice(end);
      lyricsEditor.value=before+(before&&!before.endsWith("\n")?"\n\n":"")+tag+"\n"+after;
      lyricsEditor.focus();lyricsEditor.selectionStart=lyricsEditor.selectionEnd=(before+(before&&!before.endsWith("\n")?"\n\n":"")+tag+"\n").length;
      lyricsEditor.dispatchEvent(new Event("input",{bubbles:true}));
    });
  });
  const metrics=document.createElement("div");metrics.className="setlist-summary";metrics.id="lyrics-metrics";
  const workspace=lyricsEditor.parentElement;
  workspace.insertBefore(metrics,lyricsEditor);
  const updateMetrics=()=>{
    const txt=lyricsEditor.value;
    const chars=txt.length,lines=txt?txt.split(/\r\n|\r|\n/).length:0;
    metrics.textContent=chars+" "+(t.charCount||"characters")+" · "+lines+" "+(t.lineCount||"lines");
  };
  lyricsEditor.addEventListener("input",updateMetrics);
  byId("print-lyrics")?.addEventListener("click",()=>window.print());
  updateMetrics();
}

/* QR code generator: local QR matrix, PNG and SVG exports. */
const qrCanvas=byId("qr-canvas");
if(qrCanvas){
  const ctx=qrCanvas.getContext("2d");
  const feedback=byId("qr-feedback");
  let matrix=null,svgString="";
  function createMatrix(){
    const content=(byId("qr-content").value||"").trim();
    if(!content){setStatus(feedback,"Enter a link or text first.");return false;}
    if(typeof window.qrcode!=="function"){setStatus(feedback,"QR engine could not load. Check your connection and reload this page.");return false;}
    try{
      const qr=window.qrcode(0,"H");qr.addData(content);qr.make();
      const count=qr.getModuleCount(),size=Number(byId("qr-size").value)||512,quiet=4;
      const module=Math.floor(size/(count+quiet*2)),actual=module*(count+quiet*2),offset=Math.floor((size-actual)/2);
      const fg=byId("qr-foreground").value,bg=byId("qr-background").value;
      qrCanvas.width=size;qrCanvas.height=size;ctx.fillStyle=bg;ctx.fillRect(0,0,size,size);ctx.fillStyle=fg;
      const paths=[];
      for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(qr.isDark(row,col)){
        const x=offset+(col+quiet)*module,y=offset+(row+quiet)*module;
        ctx.fillRect(x,y,module,module);paths.push("M"+x+" "+y+"h"+module+"v"+module+"h-"+module+"z");
      }
      svgString='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><rect width="100%" height="100%" fill="'+bg+'"/><path d="'+paths.join("")+'" fill="'+fg+'"/></svg>';
      matrix=true;["qr-download-png","qr-download-svg","qr-copy"].forEach(id=>{const button=byId(id);if(button)button.disabled=false;});
      setStatus(feedback,"QR ready · "+count+" × "+count+" modules.");
      return true;
    }catch(error){console.error(error);setStatus(feedback,"This content is too long for a QR code. Shorten the link or text.");return false;}
  }
  byId("qr-generate")?.addEventListener("click",createMatrix);
  ["qr-foreground","qr-background","qr-size"].forEach(id=>byId(id)?.addEventListener("change",()=>{if(matrix)createMatrix();}));
  byId("qr-download-png")?.addEventListener("click",()=>{
    if(!matrix)return;qrCanvas.toBlob((blob)=>{if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="nexauren-qr.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);});
  });
  byId("qr-download-svg")?.addEventListener("click",()=>{
    if(!matrix)return;const url=URL.createObjectURL(new Blob([svgString],{type:"image/svg+xml"}));const a=document.createElement("a");a.href=url;a.download="nexauren-qr.svg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
  byId("qr-copy")?.addEventListener("click",async()=>{
    if(!matrix)return;
    try{const blob=await new Promise(resolve=>qrCanvas.toBlob(resolve));await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);setStatus(feedback,t.copied||"Copied");}
    catch{setStatus(feedback,"Image copy is not supported in this browser. Download the PNG instead.");}
  });
}

/* Cover maker: canvas artwork with microphone, speakers, vinyl and waveform motifs. */
const coverCanvas=byId("cover-canvas");
if(coverCanvas){
  const c=coverCanvas.getContext("2d");
  const palettes={
    coral:["#211522","#a34f65","#ff9e7f","#c8a6ff"],
    violet:["#15132b","#514080","#aa97ff","#f2b2c9"],
    mint:["#102c31","#28776e","#92e5c7","#e5d4ba"],
    amber:["#271a16","#87542e","#f0bb76","#e47c64"],
    blue:["#0e1e34","#2c6589","#7bc7e7","#b8a5ed"]
  };
  let palette="coral",backgroundImage=null;
  const title=byId("cover-title"),artist=byId("cover-artist"),subtitle=byId("cover-subtitle"),style=byId("cover-style"),imageInput=byId("cover-image"),feedback=byId("cover-feedback");
  function roundRect(x,y,w,h,r,fill,stroke){
    c.beginPath();
    if(typeof c.roundRect==="function")c.roundRect(x,y,w,h,r);
    else{
      const radius=Math.max(0,Math.min(r,w/2,h/2));
      c.moveTo(x+radius,y);c.arcTo(x+w,y,x+w,y+h,radius);c.arcTo(x+w,y+h,x,y+h,radius);
      c.arcTo(x,y+h,x,y,radius);c.arcTo(x,y,x+w,y,radius);c.closePath();
    }
    if(fill)c.fill();if(stroke)c.stroke();
  }
  function fitLine(text,maxWidth,startSize,weight="800"){
    let size=startSize;c.font=weight+" "+size+"px Arial";
    while(c.measureText(text).width>maxWidth&&size>22){size-=2;c.font=weight+" "+size+"px Arial";}
    return size;
  }
  function mic(){
    c.save();c.translate(540,385);c.rotate(-.15);
    c.shadowColor=palettes[palette][2];c.shadowBlur=36;
    c.fillStyle=palettes[palette][2];roundRect(-70,-170,140,290,70,true,false);c.shadowBlur=0;
    c.strokeStyle="#211522";c.lineWidth=8;
    for(let y=-105;y<65;y+=28){c.beginPath();c.moveTo(-43,y);c.lineTo(43,y);c.stroke();}
    c.lineWidth=20;c.lineCap="round";c.strokeStyle=palettes[palette][3];c.beginPath();c.arc(0,30,185,Math.PI*.08,Math.PI*.92);c.stroke();
    c.lineWidth=14;c.beginPath();c.moveTo(0,150);c.lineTo(0,265);c.stroke();c.beginPath();c.moveTo(-110,265);c.lineTo(110,265);c.stroke();c.restore();
  }
  function speakers(){
    c.save();c.translate(290,245);
    [-1,1].forEach((side)=>{
      const x=side===-1?0:420;
      c.fillStyle="#171321";c.strokeStyle=palettes[palette][2];c.lineWidth=5;roundRect(x,0,260,455,28,true,true);
      c.fillStyle="#080911";c.beginPath();c.arc(x+130,135,81,0,Math.PI*2);c.fill();c.strokeStyle=palettes[palette][3];c.lineWidth=10;c.stroke();
      c.fillStyle=palettes[palette][2];c.beginPath();c.arc(x+130,135,27,0,Math.PI*2);c.fill();
      c.fillStyle="#080911";c.beginPath();c.arc(x+130,333,93,0,Math.PI*2);c.fill();c.strokeStyle=palettes[palette][2];c.lineWidth=12;c.stroke();
      c.fillStyle=palettes[palette][3];c.beginPath();c.arc(x+130,333,41,0,Math.PI*2);c.fill();
    });c.restore();
  }
  function vinyl(){
    c.save();c.translate(540,350);c.fillStyle="#14121d";c.strokeStyle=palettes[palette][2];c.lineWidth=6;c.beginPath();c.arc(0,0,245,0,Math.PI*2);c.fill();c.stroke();
    for(let r=195;r>75;r-=24){c.strokeStyle="rgba(255,255,255,.14)";c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
    c.fillStyle=palettes[palette][3];c.beginPath();c.arc(0,0,70,0,Math.PI*2);c.fill();c.fillStyle="#171321";c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();c.restore();
  }
  function wave(){
    c.save();c.strokeStyle=palettes[palette][2];c.lineWidth=12;c.lineCap="round";
    const heights=[25,55,92,45,132,70,180,88,125,55,165,75,112,40,148,68,92,35,118];
    heights.forEach((h,i)=>{const x=85+i*49;c.globalAlpha=.5+(i%4)*.12;c.beginPath();c.moveTo(x,300-h/2);c.lineTo(x,300+h/2);c.stroke();});c.globalAlpha=1;c.restore();
  }
  function draw(){
    const colors=palettes[palette],g=c.createLinearGradient(0,0,1080,1080);g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[1]);g.addColorStop(1,"#11101a");
    c.fillStyle=g;c.fillRect(0,0,1080,1080);
    const glow=c.createRadialGradient(540,390,25,540,390,560);glow.addColorStop(0,colors[2]+"55");glow.addColorStop(1,colors[0]+"00");c.fillStyle=glow;c.fillRect(0,0,1080,1080);
    if(backgroundImage){c.save();c.globalAlpha=.3;const ratio=Math.max(1080/backgroundImage.width,1080/backgroundImage.height);const w=backgroundImage.width*ratio,h=backgroundImage.height*ratio;c.drawImage(backgroundImage,(1080-w)/2,(1080-h)/2,w,h);c.restore();c.fillStyle="rgba(9,8,16,.38)";c.fillRect(0,0,1080,1080);}
    c.strokeStyle="rgba(255,255,255,.1)";c.lineWidth=2;
    for(let i=0;i<5;i++){c.beginPath();c.arc(540,365,230+i*52,0,Math.PI*2);c.stroke();}
    if(style.value==="mic")mic();else if(style.value==="speakers")speakers();else if(style.value==="vinyl")vinyl();else wave();
    c.fillStyle="rgba(255,255,255,.77)";c.font="700 22px Arial";c.letterSpacing="8px";c.fillText("NEXAUREN   /   ARTIST EDITION",72,83);
    c.fillStyle="#fff4ef";const track=(title.value||"YOUR RELEASE").toUpperCase();const fontSize=fitLine(track,900,86);c.font="800 "+fontSize+"px Arial";c.letterSpacing="-2px";
    const words=track.split(/\s+/);let lines=[],line="";
    for(const word of words){const test=line?line+" "+word:word;if(c.measureText(test).width>900&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);
    let y=790;lines.slice(0,2).forEach((text)=>{c.fillText(text,72,y);y+=fontSize+8;});
    c.fillStyle=colors[2];c.font="700 31px Arial";c.letterSpacing="3px";c.fillText((artist.value||"YOUR ARTIST NAME").toUpperCase(),76,936);
    c.fillStyle="rgba(255,255,255,.68)";c.font="18px Arial";c.letterSpacing="2px";c.fillText((subtitle.value||"INDEPENDENT SOUND / 2026").toUpperCase(),76,988);
    c.strokeStyle="rgba(255,255,255,.3)";c.lineWidth=2;c.beginPath();c.moveTo(72,1015);c.lineTo(1008,1015);c.stroke();
    c.fillStyle="rgba(255,255,255,.65)";c.font="700 13px Arial";c.letterSpacing="4px";c.fillText("CREATE   /   PRODUCE   /   SHARE",76,1050);
  }
  [title,artist,subtitle,style].forEach(input=>input.addEventListener("input",draw));
  document.querySelectorAll("[data-palette]").forEach(button=>button.addEventListener("click",()=>{
    palette=button.dataset.palette;document.querySelectorAll("[data-palette]").forEach(x=>x.setAttribute("aria-pressed",String(x===button)));draw();
  }));
  imageInput?.addEventListener("change",async()=>{
    const file=imageInput.files&&imageInput.files[0];if(!file)return;
    const imageExtension=/\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name||"");
    if(!(file.type&&file.type.startsWith("image/"))&&!imageExtension){setStatus(feedback,"Choose an image file.");return;}
    if(file.size>12*1024*1024){setStatus(feedback,"Choose an image smaller than 12 MB.");imageInput.value="";return;}
    try{
      if(backgroundImage&&typeof backgroundImage.close==="function")backgroundImage.close();
      backgroundImage=null;
      if(typeof createImageBitmap==="function"){
        try{backgroundImage=await createImageBitmap(file);}catch{}
      }
      if(!backgroundImage){
        const url=URL.createObjectURL(file),image=new Image();
        try{await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});backgroundImage=image;}
        finally{URL.revokeObjectURL(url);}
      }
      draw();setStatus(feedback,"Background image ready. It stays on your device.");
    }catch{setStatus(feedback,"This image could not be opened.");}
  });

  const savedCoverWrap=byId("cover-saved-assets"),savedCoverList=byId("cover-saved-list");
  async function loadSavedCovers(){
    if(!savedCoverWrap||!savedCoverList)return;
    if(!window.NEXAUREN_AUTH?.currentUser){savedCoverWrap.hidden=true;savedCoverList.replaceChildren();return;}
    try{
      const data=await accountRequest("/api/media?purpose=release-cover",{method:"GET"});
      const assets=Array.isArray(data.assets)?data.assets:[];
      savedCoverList.replaceChildren();
      if(!assets.length){
        const empty=document.createElement("p");empty.className="tool-feedback";empty.textContent=t.coverSavedEmpty||"No saved covers yet.";savedCoverList.append(empty);
      }else{
        assets.forEach((asset)=>{
          const card=document.createElement("article");card.className="saved-cover-card";
          const image=document.createElement("img");image.src=asset.url;image.alt=asset.file_name||"Saved artwork";image.loading="lazy";
          const info=document.createElement("div");info.className="saved-cover-info";
          const name=document.createElement("strong");name.textContent=asset.file_name||"Release artwork";
          const meta=document.createElement("small");meta.textContent=[asset.width&&asset.height?(asset.width+" × "+asset.height):"",asset.size_bytes?Math.round(asset.size_bytes/1024)+" KB":""].filter(Boolean).join(" · ");
          const open=document.createElement("a");open.href=asset.url;open.target="_blank";open.rel="noopener noreferrer";open.textContent=t.coverOpenSaved||"Open image";
          info.append(name,meta,open);card.append(image,info);savedCoverList.append(card);
        });
      }
      savedCoverWrap.hidden=false;
    }catch(error){
      if(error.message==="sign_in_required"||error.message==="firebase_not_configured"){savedCoverWrap.hidden=true;return;}
      setStatus(feedback,accountErrorMessage(error));
    }
  }
  window.addEventListener("nexauren:auth-state",(event)=>{
    if(event.detail?.user)loadSavedCovers();
    else{if(savedCoverWrap)savedCoverWrap.hidden=true;if(savedCoverList)savedCoverList.replaceChildren();}
  });
  if(window.NEXAUREN_AUTH?.currentUser)loadSavedCovers();
  byId("cover-upload")?.addEventListener("click",async()=>{
    const button=byId("cover-upload"),link=byId("cover-upload-link");
    if(!button)return;
    button.disabled=true;setStatus(feedback,t.coverUploading||"Uploading artwork to ImageKit…");
    try{
      const blob=await new Promise((resolve)=>coverCanvas.toBlob(resolve,"image/png"));
      if(!blob)throw new Error("cover_export_failed");
      const baseName=(title.value||"nexauren-release").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"nexauren-release";
      const file=new File([blob],baseName+".png",{type:"image/png"});
      const asset=await uploadImageFile(file,"release-cover");
      if(link){link.href=asset.url;link.hidden=false;link.textContent=t.coverImageUploaded||"Open saved cover";link.dataset.imageUrl=asset.url;}
      setStatus(feedback,(t.coverImageSaved||"Cover uploaded to ImageKit.")+" · 1080 × 1080");
      await loadSavedCovers();
    }catch(error){setStatus(feedback,accountErrorMessage(error));}
    finally{button.disabled=false;}
  });
  byId("cover-copy-image-link")?.addEventListener("click",async()=>{
    const link=byId("cover-upload-link");
    if(!link?.dataset.imageUrl){setStatus(feedback,t.coverUploadFirst||"Upload the cover first.");return;}
    const ok=await copyText(link.dataset.imageUrl);
    setStatus(feedback,ok?(t.copied||"Copied"):"Copy unavailable.");
  });
  window.addEventListener("beforeunload",()=>{if(backgroundImage&&typeof backgroundImage.close==="function")backgroundImage.close();});
  byId("cover-export")?.addEventListener("click",()=>{
    draw();coverCanvas.toBlob((blob)=>{
      if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download=(title.value||"nexauren-cover").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
      setStatus(feedback,"PNG exported · 1080 × 1080. Artwork stayed on your device.");
    },"image/png");
  });
  draw();
}

/* Setlist Builder: account-owned D1 running order. Audio and MIDI files are never uploaded. */
const setlistRows=byId("setlist-rows");
if(setlistRows){
  const STORE="nexauren-artist-setlist-v1",artistInput=byId("setlist-artist"),total=byId("setlist-total"),feedback=byId("setlist-feedback");
  const importButton=byId("setlist-import-legacy");
  let songs=[],signedIn=false,saving=false,savePending=false,saveTimer=null,hasAccountSetlist=false;
  const pt=lang==="pt";
  t.setlistSave=pt?"Guardar na tua conta":"Save to your account";
  t.setlistStorageNote=pt?"O alinhamento fica guardado no D1 e associado à tua conta.":"Your running order is saved to D1 and linked to your account.";
  function durationSeconds(value){
    const text=String(value??"").trim();
    if(!text)return 0;
    const match=text.match(/^(\d{1,3}):([0-5]\d)$/);
    if(!match)return NaN;
    return Number(match[1])*60+Number(match[2]);
  }
  function timeLabel(totalSeconds){const n=Math.max(0,Math.round(totalSeconds));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0");}
  function updateTotal(){
    const count=byId("setlist-count");
    if(count)count.textContent=songs.length+" "+(pt?"MÚSICAS": "TRACKS");
    const values=songs.map((song)=>durationSeconds(song.duration));
    const invalid=values.some((value)=>!Number.isFinite(value));
    total.textContent=invalid?"—":timeLabel(values.reduce((sum,value)=>sum+value,0));
    if(invalid)setStatus(feedback,t.setlistDurationInvalid||"Use minutes:seconds, for example 3:45.");
  }
  function render(){
    setlistRows.replaceChildren();
    if(!signedIn){
      const empty=document.createElement("div");empty.className="setlist-empty";
      const icon=document.createElement("span");icon.className="setlist-empty-icon";icon.textContent="♫";
      const title=document.createElement("strong");title.textContent=pt?"Entra na tua conta para começar":"Sign in to start your setlist";
      const note=document.createElement("p");note.textContent=pt?"O teu alinhamento fica guardado na tua conta e sincronizado entre dispositivos.":"Your running order is saved to your account and synced across devices.";
      empty.append(icon,title,note);setlistRows.append(empty);updateTotal();return;
    }
    if(!songs.length){
      const empty=document.createElement("div");empty.className="setlist-empty";
      const icon=document.createElement("span");icon.className="setlist-empty-icon";icon.textContent="＋";
      const title=document.createElement("strong");title.textContent=t.setlistEmpty||"Your set starts here";
      const note=document.createElement("p");note.textContent=pt?"Adiciona a primeira música para construir a ordem do espetáculo.":"Add your first song to build the running order.";
      empty.append(icon,title,note);setlistRows.append(empty);
    }
    songs.forEach((song,index)=>{
      const row=document.createElement("div");row.className="setlist-row";
      const number=document.createElement("span");number.className="setlist-row-number";number.textContent=String(index+1).padStart(2,"0");
      const titleWrap=document.createElement("label");titleWrap.className="setlist-track-title";
      const titleLabel=document.createElement("span");titleLabel.textContent=t.setlistSong||"Song title";
      const title=document.createElement("input");title.type="text";title.maxLength=100;title.value=song.title||"";title.placeholder=pt?"Nome da música":"Song title";title.setAttribute("aria-label",(t.setlistSong||"Song title")+" "+(index+1));
      title.addEventListener("input",()=>{song.title=title.value;queueSave(false);});
      titleWrap.append(titleLabel,title);
      const durationWrap=document.createElement("label");durationWrap.className="setlist-track-duration";
      const durationLabel=document.createElement("span");durationLabel.textContent=t.setlistDuration||"Duration";
      const duration=document.createElement("input");duration.type="text";duration.inputMode="numeric";duration.maxLength=6;duration.pattern="[0-9]{1,3}:[0-5][0-9]";duration.value=song.duration||"0:00";duration.placeholder="3:45";duration.setAttribute("aria-label",(t.setlistDuration||"Duration")+" "+(index+1));
      duration.addEventListener("input",()=>{song.duration=duration.value;const valid=/^\d{1,3}:[0-5]\d$/.test(duration.value);duration.setAttribute("aria-invalid",String(!valid));updateTotal();if(valid)queueSave(false);});
      durationWrap.append(durationLabel,duration);
      const actions=document.createElement("div");actions.className="setlist-row-actions";
      const up=document.createElement("button");up.type="button";up.textContent="↑";up.setAttribute("aria-label",(pt?"Mover ":"Move ")+(song.title||"track")+" "+(pt?"para cima":"up"));up.title=pt?"Mover para cima":"Move up";up.disabled=index===0;up.addEventListener("click",()=>{[songs[index-1],songs[index]]=[songs[index],songs[index-1]];render();queueSave(false);});
      const down=document.createElement("button");down.type="button";down.textContent="↓";down.setAttribute("aria-label",(pt?"Mover ":"Move ")+(song.title||"track")+" "+(pt?"para baixo":"down"));down.title=pt?"Mover para baixo":"Move down";down.disabled=index===songs.length-1;down.addEventListener("click",()=>{[songs[index+1],songs[index]]=[songs[index],songs[index+1]];render();queueSave(false);});
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.className="setlist-remove";remove.setAttribute("aria-label",(pt?"Remover ":"Remove ")+(song.title||"track"));remove.title=pt?"Remover música":"Remove song";remove.addEventListener("click",()=>{songs.splice(index,1);render();queueSave(false);});
      actions.append(up,down,remove);row.append(number,titleWrap,durationWrap,actions);setlistRows.append(row);
    });
    updateTotal();
  }
  async function persist(showMessage=true){
    if(!signedIn){setStatus(feedback,pt?"Entra na tua conta para guardar o alinhamento.":"Sign in to save your setlist.");return;}
    if(songs.some((song)=>!Number.isFinite(durationSeconds(song.duration)))){setStatus(feedback,t.setlistDurationInvalid||"Use minutes:seconds, for example 3:45.");return;}
    if(saving){savePending=true;return;}
    saving=true;
    try{
      await accountRequest("/api/setlist",{method:"PUT",body:{title:artistInput.value.trim(),songs}});
      hasAccountSetlist=true;
      if(showMessage)setStatus(feedback,t.setlistSavedCloud||"Setlist saved to your account.");
    }catch(error){setStatus(feedback,accountErrorMessage(error));}
    finally{
      saving=false;
      if(savePending){savePending=false;persist(false);}
    }
  }
  function queueSave(showMessage=false){
    if(!signedIn)return;
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>persist(showMessage),850);
  }
  async function loadSetlist(){
    if(!signedIn){songs=[];artistInput.value="";render();return;}
    try{
      const data=await accountRequest("/api/setlist",{method:"GET"});
      hasAccountSetlist=Boolean(data.setlist);
      songs=Array.isArray(data.setlist?.songs)?data.setlist.songs:[];
      artistInput.value=data.setlist?.title||"";
      if(importButton)importButton.hidden=hasAccountSetlist||localReadLegacy(STORE).length===0;
      render();
      if(!hasAccountSetlist&&localReadLegacy(STORE).length)setStatus(feedback,t.setlistImportAvailable||"Older setlist data is available to import.");
      else setStatus(feedback,"");
    }catch(error){setStatus(feedback,accountErrorMessage(error));}
  }
  async function importLegacySetlist(){
    if(!signedIn||hasAccountSetlist)return;
    const old=localReadLegacy(STORE).filter((item)=>item&&typeof item.title==="string");
    if(!old.length){if(importButton)importButton.hidden=true;return;}
    if(!window.confirm(pt?"Importar o alinhamento antigo deste dispositivo para a tua conta?":"Import the older setlist from this device into your account?"))return;
    const first=old[0];
    artistInput.value=first.artist||"";
    songs=old.map((item)=>({title:String(item.title||"").slice(0,100),duration:/^\d{1,3}:[0-5]\d$/.test(item.duration)?item.duration:"0:00"}));
    await persist(true);
    if(hasAccountSetlist){clearLegacy(STORE);if(importButton)importButton.hidden=true;render();}
  }
  byId("setlist-add")?.addEventListener("click",()=>{if(!signedIn){setStatus(feedback,pt?"Entra na tua conta para guardar o alinhamento.":"Sign in to save your setlist.");return;}songs.push({title:"",duration:"0:00"});render();queueSave(false);});
  byId("setlist-save")?.addEventListener("click",()=>persist(true));
  importButton?.addEventListener("click",importLegacySetlist);
  artistInput?.addEventListener("input",()=>queueSave(false));
  byId("setlist-export")?.addEventListener("click",()=>{
    if(songs.some((song)=>!Number.isFinite(durationSeconds(song.duration)))){setStatus(feedback,t.setlistDurationInvalid||"Use minutes:seconds, for example 3:45.");return;}
    const lines=[artistInput.value||"Setlist","",...songs.map((song,i)=>(i+1)+". "+(song.title||"Untitled")+" ("+(song.duration||"0:00")+")"),"", (t.setlistTotal||"Estimated set time")+": "+timeLabel(songs.reduce((sum,x)=>sum+durationSeconds(x.duration),0))];
    const blob=new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="nexauren-setlist.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
  window.addEventListener("nexauren:auth-state",(event)=>{
    signedIn=Boolean(event.detail?.user);
    byId("setlist-add").disabled=!signedIn;
    byId("setlist-save").disabled=!signedIn;
    if(importButton)importButton.hidden=!signedIn||hasAccountSetlist||localReadLegacy(STORE).length===0;
    if(!signedIn){songs=[];artistInput.value="";hasAccountSetlist=false;clearTimeout(saveTimer);render();}
    else loadSetlist();
  });
  signedIn=Boolean(window.NEXAUREN_AUTH?.currentUser);
  byId("setlist-add").disabled=!signedIn;
  byId("setlist-save").disabled=!signedIn;
  render();
  if(signedIn)loadSetlist();
  if(importButton)importButton.hidden=!signedIn||localReadLegacy(STORE).length===0;
}

})();