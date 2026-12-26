(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const copy = {
    en: {
      eyebrow:"RHYTHM / SEQUENCE / EXPORT",workspace:"Build your groove",workspaceHint:"Tap a step to cycle through off, soft and accented hits.",
      play:"Play",stop:"Stop",preset:"Preset",tempo:"Tempo",swing:"Swing",patternName:"Pattern name",
      stepGrid:"Step grid",soft:"Soft hit",accent:"Accent",stepHint:"Tap once for a soft hit, twice for an accent, and again to clear.",
      clear:"Clear",randomize:"Randomize",savePattern:"Save pattern",loadPattern:"Load pattern",exportMidi:"Export MIDI",
      ready:"Ready. Choose a preset or build your own beat.",playing:"Playing your pattern…",stopped:"Playback stopped.",
      cleared:"Pattern cleared.",randomized:"A new pattern has been generated.",saved:"Pattern file exported.",loaded:"Pattern loaded from this device.",
      badPattern:"This pattern file is not valid. Choose a Nexauren Drum Pattern JSON file.",
      exportDone:"MIDI drum pattern exported. Import it into your DAW or sampler.",
      invalidTempo:"Tempo must be between 60 and 200 BPM.",unsupported:"Web Audio is not supported in this browser.",
      hitCount:"HITS",kick:"Kick",snare:"Snare",closedHat:"Closed Hat",openHat:"Open Hat",clap:"Clap",lowTom:"Low Tom",highTom:"High Tom",rim:"Rim",
      audioToMidi:"Audio to MIDI",velocityTitle:"Humanize the groove",velocityDesc:"Each step has three states: off, soft and accent. Velocity differences are exported into the MIDI file.",
      exportTitle:"Ready for your DAW",exportDesc:"Export a standard MIDI Type 0 drum pattern on General MIDI percussion notes. Import it into your DAW or sampler.",
      privacyTitle:"Everything stays local",privacyDesc:"Playback is synthesized in your browser. Patterns are stored on this device only; no audio is uploaded.",
      off:"off",ariaStep:"{track}, step {step}, {state}"
    },
    pt: {
      eyebrow:"RITMO / SEQUÊNCIA / EXPORTAÇÃO",workspace:"Constrói o teu groove",workspaceHint:"Toca num passo para alternar entre desligado, suave e acentuado.",
      play:"Reproduzir",stop:"Parar",preset:"Predefinição",tempo:"Tempo",swing:"Swing",patternName:"Nome do padrão",
      stepGrid:"Grelha de passos",soft:"Batida suave",accent:"Acento",stepHint:"Um toque cria uma batida suave, dois criam um acento e o próximo limpa.",
      clear:"Limpar",randomize:"Aleatorizar",savePattern:"Guardar padrão",loadPattern:"Carregar padrão",exportMidi:"Exportar MIDI",
      ready:"Pronto. Escolhe uma predefinição ou constrói o teu próprio ritmo.",playing:"A reproduzir o padrão…",stopped:"Reprodução parada.",
      cleared:"Padrão limpo.",randomized:"Foi criado um novo padrão.",saved:"Ficheiro do padrão exportado.",loaded:"Padrão carregado neste dispositivo.",
      badPattern:"Este ficheiro não é válido. Escolhe um ficheiro JSON Drum Pattern do Nexauren.",
      exportDone:"Padrão de bateria exportado em MIDI. Importa-o no teu DAW ou sampler.",
      invalidTempo:"O tempo deve estar entre 60 e 200 BPM.",unsupported:"Este navegador não suporta Web Audio.",
      hitCount:"BATIDAS",kick:"Bombo",snare:"Tarola",closedHat:"Prato fechado",openHat:"Prato aberto",clap:"Palmas",lowTom:"Tom grave",highTom:"Tom agudo",rim:"Rim",
      audioToMidi:"Áudio para MIDI",velocityTitle:"Dá vida ao groove",velocityDesc:"Cada passo tem três estados: desligado, suave e acentuado. As diferenças de velocidade são exportadas para o MIDI.",
      exportTitle:"Pronto para o teu DAW",exportDesc:"Exporta um padrão de bateria MIDI Tipo 0 com notas de percussão General MIDI. Importa-o no teu DAW ou sampler.",
      privacyTitle:"Tudo permanece local",privacyDesc:"A reprodução é sintetizada no navegador. Os padrões ficam apenas neste dispositivo; nenhum áudio é enviado.",
      off:"desligado",ariaStep:"{track}, passo {step}, {state}"
    },
    es: {
      eyebrow:"RITMO / SECUENCIA / EXPORTACIÓN",workspace:"Construye tu groove",workspaceHint:"Toca un paso para alternar entre apagado, suave y acentuado.",
      play:"Reproducir",stop:"Parar",preset:"Preajuste",tempo:"Tempo",swing:"Swing",patternName:"Nombre del patrón",
      stepGrid:"Secuenciador",soft:"Golpe suave",accent:"Acento",stepHint:"Un toque activa un golpe suave, dos lo acentúan y otro lo elimina.",
      clear:"Limpiar",randomize:"Aleatorizar",savePattern:"Guardar patrón",loadPattern:"Cargar patrón",exportMidi:"Exportar MIDI",
      ready:"Listo. Elige un preajuste o crea tu propio ritmo.",playing:"Reproduciendo patrón…",stopped:"Reproducción detenida.",
      cleared:"Patrón borrado.",randomized:"Se ha creado un nuevo patrón.",saved:"Patrón exportado.",loaded:"Patrón cargado en este dispositivo.",
      badPattern:"El archivo no es válido. Elige un patrón JSON de Nexauren.",exportDone:"Patrón MIDI exportado. Impórtalo en tu DAW o sampler.",
      invalidTempo:"El tempo debe estar entre 60 y 200 BPM.",unsupported:"Este navegador no admite Web Audio.",
      hitCount:"GOLPES",kick:"Bombo",snare:"Caja",closedHat:"Hi-hat cerrado",openHat:"Hi-hat abierto",clap:"Palmas",lowTom:"Tom grave",highTom:"Tom agudo",rim:"Rim",
      audioToMidi:"Audio a MIDI",velocityTitle:"Humaniza el ritmo",velocityDesc:"Cada paso puede estar apagado, suave o acentuado. La velocidad se conserva al exportar el MIDI.",
      exportTitle:"Listo para tu DAW",exportDesc:"Exporta un patrón MIDI Tipo 0 con notas de percusión General MIDI.",privacyTitle:"Todo permanece local",privacyDesc:"El sonido se sintetiza en el navegador. Los patrones se guardan solo en este dispositivo.",
      off:"apagado",ariaStep:"{track}, paso {step}, {state}"
    },
    fr: {
      eyebrow:"RYTHME / SÉQUENCE / EXPORT",workspace:"Construis ton groove",workspaceHint:"Touche une étape pour alterner entre arrêt, frappe douce et accent.",
      play:"Lire",stop:"Arrêter",preset:"Préréglage",tempo:"Tempo",swing:"Swing",patternName:"Nom du motif",
      stepGrid:"Séquenceur",soft:"Frappe douce",accent:"Accent",stepHint:"Un toucher active une frappe douce, deux ajoutent un accent, le suivant efface.",
      clear:"Effacer",randomize:"Aléatoire",savePattern:"Enregistrer",loadPattern:"Charger",exportMidi:"Exporter MIDI",
      ready:"Prêt. Choisis un préréglage ou crée ton propre rythme.",playing:"Lecture du motif…",stopped:"Lecture arrêtée.",
      cleared:"Motif effacé.",randomized:"Un nouveau motif a été créé.",saved:"Motif exporté.",loaded:"Motif chargé sur cet appareil.",
      badPattern:"Fichier invalide. Choisis un fichier JSON Drum Pattern Nexauren.",exportDone:"Motif MIDI exporté. Importe-le dans ton DAW ou sampler.",
      invalidTempo:"Le tempo doit être entre 60 et 200 BPM.",unsupported:"Ce navigateur ne prend pas en charge Web Audio.",
      hitCount:"FRAPPES",kick:"Grosse caisse",snare:"Caisse claire",closedHat:"Charleston fermé",openHat:"Charleston ouvert",clap:"Clap",lowTom:"Tom grave",highTom:"Tom aigu",rim:"Rim",
      audioToMidi:"Audio vers MIDI",velocityTitle:"Humanise le groove",velocityDesc:"Chaque étape peut être inactive, douce ou accentuée. Les vélocités sont conservées dans le MIDI.",
      exportTitle:"Prêt pour ton DAW",exportDesc:"Exporte un motif de batterie MIDI Type 0 avec les notes de percussion General MIDI.",privacyTitle:"Tout reste local",privacyDesc:"Le son est synthétisé dans le navigateur. Les motifs restent sur cet appareil.",
      off:"désactivé",ariaStep:"{track}, étape {step}, {state}"
    },
    id: {
      eyebrow:"RITME / URUTAN / EKSPOR",workspace:"Buat groove kamu",workspaceHint:"Ketuk langkah untuk mengganti mati, lembut, dan aksen.",
      play:"Putar",stop:"Berhenti",preset:"Preset",tempo:"Tempo",swing:"Swing",patternName:"Nama pola",
      stepGrid:"Sequencer langkah",soft:"Pukulan lembut",accent:"Aksen",stepHint:"Ketuk sekali untuk pukulan lembut, dua kali untuk aksen, ketuk lagi untuk hapus.",
      clear:"Hapus",randomize:"Acak",savePattern:"Simpan pola",loadPattern:"Muat pola",exportMidi:"Ekspor MIDI",
      ready:"Siap. Pilih preset atau buat ritme sendiri.",playing:"Memutar pola…",stopped:"Pemutaran berhenti.",
      cleared:"Pola dihapus.",randomized:"Pola baru telah dibuat.",saved:"File pola diekspor.",loaded:"Pola dimuat di perangkat ini.",
      badPattern:"File pola tidak valid. Pilih JSON Drum Pattern Nexauren.",exportDone:"Pola drum MIDI diekspor. Impor ke DAW atau sampler.",
      invalidTempo:"Tempo harus antara 60 dan 200 BPM.",unsupported:"Browser ini tidak mendukung Web Audio.",
      hitCount:"PUKULAN",kick:"Kick",snare:"Snare",closedHat:"Hi-hat tertutup",openHat:"Hi-hat terbuka",clap:"Clap",lowTom:"Tom rendah",highTom:"Tom tinggi",rim:"Rim",
      audioToMidi:"Audio ke MIDI",velocityTitle:"Buat groove lebih hidup",velocityDesc:"Setiap langkah bisa mati, lembut, atau beraksen. Perbedaan velocity ikut diekspor ke MIDI.",
      exportTitle:"Siap untuk DAW",exportDesc:"Ekspor pola drum MIDI Type 0 dengan not perkusi General MIDI.",privacyTitle:"Semua tetap lokal",privacyDesc:"Audio disintesis di browser. Pola disimpan hanya pada perangkat ini.",
      off:"mati",ariaStep:"{track}, langkah {step}, {state}"
    }
  };
  const language = document.documentElement.lang || "en";
  const t = { ...(copy.en || {}), ...(copy[language] || {}) };
  document.querySelectorAll("[data-drum-copy]").forEach((element) => {
    const value = t[element.dataset.drumCopy];
    if (value) element.textContent = value;
  });

  const instruments = [
    { id:"kick", key:"kick", note:36, type:"kick", color:"#ff8b79" },
    { id:"snare", key:"snare", note:38, type:"snare", color:"#b89cff" },
    { id:"closedHat", key:"closedHat", note:42, type:"closedHat", color:"#94e4c8" },
    { id:"openHat", key:"openHat", note:46, type:"openHat", color:"#e9be83" },
    { id:"clap", key:"clap", note:39, type:"clap", color:"#e89ec2" },
    { id:"lowTom", key:"lowTom", note:43, type:"lowTom", color:"#91a9ef" },
    { id:"highTom", key:"highTom", note:50, type:"highTom", color:"#d0a1fa" },
    { id:"rim", key:"rim", note:37, type:"rim", color:"#d7c2a1" }
  ];
  const presets = {
    blank: [],
    rock: [
      [[0,8],[0,8]], [[4,12],[4,12]], [[0,2,4,6,8,10,12,14],[0,2,4,6,8,10,12,14]],
      [[14],[14]], [[4,12],[12]], [[7,15],[15]], [[3,11],[11]], [[2,10],[10]]
    ],
    house: [
      [[0,4,8,12],[0,4,8,12]], [[4,12],[4,12]], [[0,2,4,6,8,10,12,14],[0,2,4,6,8,10,12,14]],
      [[2,6,10,14],[2,6,10,14]], [[4,12],[12]], [[6,14],[14]], [[2,10],[10]], [[3,11],[11]]
    ],
    trap: [
      [[0,7,10,14],[0,10]], [[8],[8]], [[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],[0,2,4,6,8,10,12,14]],
      [[6,14],[14]], [[8],[8]], [[11],[11]], [[3,15],[15]], [[7,15],[15]]
    ],
    funk: [
      [[0,3,7,10,14],[0,7,10]], [[4,12],[4,12]], [[0,2,4,6,8,10,12,14],[0,4,8,12]],
      [[6,14],[14]], [[4,12],[4]], [[2,10],[10]], [[6,14],[14]], [[3,11],[3,11]]
    ]
  };
  const pattern = instruments.map(() => Array(16).fill(0));
  let audioContext = null;
  let noiseBuffer = null;
  let schedulerId = null;
  let nextStepTime = 0;
  let sequenceStep = 0;
  let uiTimers = [];
  let isPlaying = false;

  function message(key) { return t[key] || copy.en[key] || key; }
  function status(value) { $("drum-status").textContent = value; }
  function getTempo() {
    const value = Number($("drum-bpm").value);
    if (!Number.isFinite(value) || value < 60 || value > 200) return null;
    return Math.round(value);
  }
  function hitTotal() { return pattern.reduce((sum,row)=>sum+row.filter(Boolean).length,0); }
  function updateHitCount() { $("drum-hit-count").textContent = hitTotal() + " " + message("hitCount"); }
  function stateName(value) { return value === 2 ? message("accent") : value === 1 ? message("soft") : message("off"); }
  function renderGrid() {
    const grid = $("drum-grid");
    grid.replaceChildren();
    const corner = document.createElement("div");
    corner.className = "drum-grid-corner";
    corner.textContent = "TRACK / STEP";
    grid.appendChild(corner);
    for (let step=0;step<16;step++) {
      const number = document.createElement("div");
      number.className = "drum-step-number" + (step%4===0?" is-beat":"");
      number.textContent = String(step+1).padStart(2,"0");
      grid.appendChild(number);
    }
    instruments.forEach((instrument,rowIndex)=>{
      const label = document.createElement("div");
      label.className = "drum-track-label";
      label.style.setProperty("--track-color",instrument.color);
      const dot = document.createElement("i");
      const name = document.createElement("span");
      dot.setAttribute("aria-hidden","true");
      name.textContent = message(instrument.key);
      label.append(dot,name);
      grid.appendChild(label);
      for(let step=0;step<16;step++){
        const value = pattern[rowIndex][step];
        const button = document.createElement("button");
        button.type = "button";
        button.className = "drum-step" + (step%4===0?" is-beat":"") + (value?" is-on":"") + (value===2?" is-accent":"");
        button.style.setProperty("--track-color",instrument.color);
        button.dataset.track = String(rowIndex);
        button.dataset.step = String(step);
        button.setAttribute("role","gridcell");
        button.setAttribute("aria-pressed",value?"true":"false");
        button.setAttribute("aria-label",message("ariaStep").replace("{track}",message(instrument.key)).replace("{step}",String(step+1)).replace("{state}",stateName(value)));
        button.title = message(instrument.key) + " · " + (step+1) + " · " + stateName(value);
        button.addEventListener("click",()=>{
          pattern[rowIndex][step]=(pattern[rowIndex][step]+1)%3;
          const next=pattern[rowIndex][step];
          button.classList.toggle("is-on",next>0);
          button.classList.toggle("is-accent",next===2);
          button.setAttribute("aria-pressed",next?"true":"false");
          button.setAttribute("aria-label",message("ariaStep").replace("{track}",message(instrument.key)).replace("{step}",String(step+1)).replace("{state}",stateName(next)));
          button.title = message(instrument.key) + " · " + (step+1) + " · " + stateName(next);
          updateHitCount();
          saveLocal();
        });
        grid.appendChild(button);
      }
    });
    updateHitCount();
  }
  function setPreset(name) {
    pattern.forEach(row=>row.fill(0));
    const preset=presets[name]||[];
    preset.forEach((entry,row)=>{
      const [steps,accents]=entry;
      (steps||[]).forEach(step=>{pattern[row][step]=2;});
      (steps||[]).forEach(step=>{if(!(accents||[]).includes(step))pattern[row][step]=1;});
    });
    $("drum-preset").value=name;
    renderGrid();
    saveLocal();
  }
  function payload() {
    return {
      product:"Nexauren Drum Pattern",version:1,
      name:$("drum-name").value.trim().slice(0,48)||"Nexauren Groove",
      tempo:getTempo()||120,swing:Number($("drum-swing").value)||0,
      tracks:instruments.map((item,index)=>({id:item.id,note:item.note,steps:pattern[index].slice()}))
    };
  }
  function saveLocal() {
    try { localStorage.setItem("nexauren-drum-pattern-v1",JSON.stringify(payload())); } catch {}
  }
  function loadLocal() {
    try {
      const raw=localStorage.getItem("nexauren-drum-pattern-v1");
      if(!raw)return false;
      const data=JSON.parse(raw);
      if(data.product!=="Nexauren Drum Pattern"||data.version!==1||!Array.isArray(data.tracks)||data.tracks.length!==8)return false;
      if(!data.tracks.every(track=>Array.isArray(track.steps)&&track.steps.length===16&&track.steps.every(value=>Number.isInteger(value)&&value>=0&&value<=2)))return false;
      data.tracks.forEach((track,index)=>pattern[index]=track.steps.slice());
      $("drum-name").value=String(data.name||"Nexauren Groove").slice(0,48);
      $("drum-bpm").value=String(Math.max(60,Math.min(200,Number(data.tempo)||120)));
      $("drum-swing").value=String(Math.max(0,Math.min(50,Number(data.swing)||0)));
      $("drum-swing-value").textContent=$("drum-swing").value+"%";
      $("drum-preset").value="blank";
      renderGrid();
      return true;
    } catch { return false; }
  }
  function ensureAudio() {
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)throw new Error("web_audio_unsupported");
    if(!audioContext||audioContext.state==="closed"){
      audioContext=new AudioCtx();
      noiseBuffer=audioContext.createBuffer(1,audioContext.sampleRate,audioContext.sampleRate);
      const data=noiseBuffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    return audioContext;
  }
  function noiseHit(time,duration,frequency,velocity) {
    const source=audioContext.createBufferSource();
    source.buffer=noiseBuffer;
    const filter=audioContext.createBiquadFilter();
    filter.type="highpass";
    filter.frequency.setValueAtTime(frequency,time);
    const gain=audioContext.createGain();
    gain.gain.setValueAtTime(0.0001,time);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001,velocity),time+0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001,time+duration);
    source.connect(filter);filter.connect(gain);gain.connect(audioContext.destination);
    source.start(time);source.stop(time+duration+0.01);
  }
  function toneHit(time,frequency,endFrequency,duration,velocity,wave) {
    const oscillator=audioContext.createOscillator();
    const gain=audioContext.createGain();
    oscillator.type=wave||"sine";
    oscillator.frequency.setValueAtTime(frequency,time);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1,endFrequency),time+duration);
    gain.gain.setValueAtTime(Math.max(0.001,velocity),time);
    gain.gain.exponentialRampToValueAtTime(0.0001,time+duration);
    oscillator.connect(gain);gain.connect(audioContext.destination);
    oscillator.start(time);oscillator.stop(time+duration+0.02);
  }
  function playVoice(type,time,velocity) {
    switch(type){
      case "kick": toneHit(time,155,42,0.17,velocity*0.95,"sine"); break;
      case "snare": noiseHit(time,0.16,1200,velocity*0.55);toneHit(time,185,110,0.09,velocity*0.24,"triangle");break;
      case "closedHat": noiseHit(time,0.055,7200,velocity*0.22);break;
      case "openHat": noiseHit(time,0.34,6200,velocity*0.25);break;
      case "clap": noiseHit(time,0.11,1800,velocity*0.42);break;
      case "lowTom": toneHit(time,125,68,0.2,velocity*0.6,"sine");break;
      case "highTom": toneHit(time,215,125,0.14,velocity*0.5,"sine");break;
      case "rim": toneHit(time,740,480,0.035,velocity*0.33,"square");break;
    }
  }
  function flashStep(step,time) {
    const delay=Math.max(0,(time-audioContext.currentTime)*1000);
    const timer=window.setTimeout(()=>{
      uiTimers=uiTimers.filter(id=>id!==timer);
      document.querySelectorAll(".drum-step.is-current").forEach(el=>el.classList.remove("is-current"));
      document.querySelectorAll('.drum-step[data-step="'+step+'"]').forEach(el=>el.classList.add("is-current"));
    },delay);
    uiTimers.push(timer);
  }
  function scheduleStep(step,time) {
    pattern.forEach((row,index)=>{
      const strength=row[step];
      if(strength)playVoice(instruments[index].type,time,strength===2?0.95:0.55);
    });
    flashStep(step,time);
  }
  function scheduler() {
    const tempo=getTempo()||120;
    const base=60/tempo/4;
    const swing=Number($("drum-swing").value)||0;
    while(nextStepTime<audioContext.currentTime+0.12){
      scheduleStep(sequenceStep,nextStepTime);
      const factor=sequenceStep%2===0?1+swing/100:1-swing/100;
      nextStepTime+=base*factor;
      sequenceStep=(sequenceStep+1)%16;
    }
  }
  async function startPlayback() {
    const tempo=getTempo();
    if(!tempo){status(message("invalidTempo"));return;}
    try {
      ensureAudio();
      await audioContext.resume();
      stopPlayback(false);
      isPlaying=true;sequenceStep=0;nextStepTime=audioContext.currentTime+0.06;
      $("drum-play").disabled=true;$("drum-stop").disabled=false;
      status(message("playing"));
      schedulerId=window.setInterval(scheduler,25);
    } catch(error) {
      status(error.message==="web_audio_unsupported"?message("unsupported"):message("unsupported"));
    }
  }
  function stopPlayback(updateStatus=true) {
    if(schedulerId!==null){window.clearInterval(schedulerId);schedulerId=null;}
    uiTimers.forEach(timer=>window.clearTimeout(timer));uiTimers=[];
    document.querySelectorAll(".drum-step.is-current").forEach(el=>el.classList.remove("is-current"));
    isPlaying=false;
    $("drum-play").disabled=false;$("drum-stop").disabled=true;
    if(updateStatus)status(message("stopped"));
  }
  function encodeVariableLength(value) {
    let buffer=value&0x7f;const bytes=[];
    while((value>>=7)>0){buffer<<=8;buffer|=(value&0x7f)|0x80;}
    while(true){bytes.push(buffer&0xff);if(buffer&0x80)buffer>>=8;else break;}
    return bytes;
  }
  function makeMidi(data) {
    const ppq=480,stepTicks=ppq/4,tempo=Math.round(60000000/data.tempo);
    const track=[],name=Array.from(data.name).slice(0,48).map(char=>char.charCodeAt(0));
    track.push(0,0xff,0x03,...encodeVariableLength(name.length),...name);
    track.push(0,0xff,0x51,0x03,(tempo>>16)&255,(tempo>>8)&255,tempo&255);
    track.push(0,0xff,0x58,0x04,0x04,0x02,0x18,0x08);
    const swingOffset=Math.round((data.swing/50)*(stepTicks/2));
    const events=[];
    data.tracks.forEach((item)=>{
      item.steps.forEach((strength,step)=>{
        if(!strength)return;
        const tick=step*stepTicks+(step%2?swingOffset:0);
        const velocity=strength===2?120:78;
        events.push({tick,order:1,data:[0x99,item.note,velocity]});
        events.push({tick:tick+Math.max(24,Math.round(stepTicks*0.35)),order:0,data:[0x89,item.note,0]});
      });
    });
    events.sort((a,b)=>a.tick-b.tick||a.order-b.order);
    let previous=0;
    events.forEach(event=>{track.push(...encodeVariableLength(Math.max(0,event.tick-previous)),...event.data);previous=event.tick;});
    track.push(0,0xff,0x2f,0);
    const length=track.length;
    const bytes=new Uint8Array([
      0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,1,0xe0,
      0x4d,0x54,0x72,0x6b,(length>>>24)&255,(length>>>16)&255,(length>>>8)&255,length&255,
      ...track
    ]);
    return new Blob([bytes],{type:"audio/midi"});
  }
  function download(blob,filename) {
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;link.download=filename;link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1200);
  }

  $("drum-play").addEventListener("click",startPlayback);
  $("drum-stop").addEventListener("click",()=>stopPlayback(true));
  $("drum-clear").addEventListener("click",()=>{stopPlayback(false);pattern.forEach(row=>row.fill(0));renderGrid();saveLocal();status(message("cleared"));});
  $("drum-randomize").addEventListener("click",()=>{
    stopPlayback(false);
    pattern.forEach((row,index)=>row.forEach((value,step)=>{
      const chance=index===2?0.62:index===0?0.28:index===1?0.2:0.12;
      row[step]=Math.random()<chance?(Math.random()<0.22?2:1):0;
    }));
    renderGrid();saveLocal();status(message("randomized"));
  });
  $("drum-preset").addEventListener("change",event=>{stopPlayback(false);setPreset(event.target.value);status(message("ready"));});
  $("drum-bpm").addEventListener("change",()=>{
    const tempo=getTempo();
    if(!tempo){$("drum-bpm").value="120";status(message("invalidTempo"));return;}
    $("drum-bpm").value=String(tempo);saveLocal();
  });
  $("drum-swing").addEventListener("input",event=>{$("drum-swing-value").textContent=event.target.value+"%";saveLocal();});
  $("drum-name").addEventListener("input",saveLocal);
  $("drum-save-json").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify(payload(),null,2)],{type:"application/json"});
    download(blob,"nexauren-drum-pattern.json");status(message("saved"));
  });
  $("drum-load-json").addEventListener("click",()=>{$("drum-json-file").click();});
  $("drum-json-file").addEventListener("change",async event=>{
    const file=event.target.files&&event.target.files[0];if(!file)return;
    try{
      if(file.size>100000)throw new Error("bad");
      const data=JSON.parse(await file.text());
      if(data.product!=="Nexauren Drum Pattern"||data.version!==1||!Array.isArray(data.tracks)||data.tracks.length!==8||!data.tracks.every(track=>Array.isArray(track.steps)&&track.steps.length===16&&track.steps.every(value=>Number.isInteger(value)&&value>=0&&value<=2)))throw new Error("bad");
      stopPlayback(false);data.tracks.forEach((track,index)=>pattern[index]=track.steps.slice());
      $("drum-name").value=String(data.name||"Nexauren Groove").slice(0,48);
      $("drum-bpm").value=String(Math.max(60,Math.min(200,Number(data.tempo)||120)));
      $("drum-swing").value=String(Math.max(0,Math.min(50,Number(data.swing)||0)));
      $("drum-swing-value").textContent=$("drum-swing").value+"%";
      $("drum-preset").value="blank";renderGrid();saveLocal();status(message("loaded"));
    }catch{status(message("badPattern"));}
    event.target.value="";
  });
  $("drum-export-midi").addEventListener("click",()=>{
    const tempo=getTempo();if(!tempo){status(message("invalidTempo"));return;}
    const data=payload();download(makeMidi(data),(data.name||"nexauren-groove").replace(/[^a-z0-9-_]+/gi,"-")+"-drums.mid");
    status(message("exportDone"));
    window.NEXAUREN_ANALYTICS?.track?.("drum_pattern_export",{hit_count:hitTotal(),tempo:data.tempo});
  });

  if(!loadLocal())setPreset("rock");
  $("drum-swing-value").textContent=$("drum-swing").value+"%";
  window.addEventListener("beforeunload",()=>{stopPlayback(false);if(audioContext&&audioContext.state!=="closed")audioContext.close();});
})();