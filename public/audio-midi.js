(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const language = document.documentElement.lang || "en";
  const translations = {
    en: {
      uploadTitle:"Drop an audio file here", uploadHint:"MP3, WAV, M4A, OGG or FLAC · up to 25 MB", browse:"Choose audio",
      localFile:"Your file stays on this device.", selected:"Selected audio", remove:"Remove file",
      settings:"Transcription settings", a4:"Frequency display reference", low:"Lowest note", high:"Highest note",
      tempo:"MIDI tempo (BPM)", quantize:"Timing grid", quantizeOff:"Free timing", sixteenth:"1/16 note", eighth:"1/8 note", quarter:"1/4 note",
      sensitivity:"Onset threshold", gate:"Note activation threshold", minLength:"Minimum note length",
      convert:"Detect notes and create MIDI", processing:"Analysing audio…", modelLoading:"Loading Spotify Basic Pitch model…", preparing:"Preparing audio at 22.05 kHz…", modelError:"Could not load the AI model. Check your internet connection and try again.", engine:"Transcription engine", engineAuto:"Auto · Spotify + melody backup", engineSpotify:"Spotify Basic Pitch only", engineYin:"Melody backup · YIN", fallbackProcessing:"Using melody backup", fallbackUsed:"Spotify did not detect notes. The melody backup found results.", analysing:"Detecting simultaneous notes", results:"Transcription results",
      downloadMidi:"Download MIDI", downloadCsv:"Export note list (CSV)", preview:"Audio preview", waveform:"Waveform",
      notesDetected:"Notes detected", duration:"Audio duration", pitchRange:"Pitch range", noteTable:"Detected notes",
      note:"Note", start:"Start (s)", length:"Length (s)", frequency:"Frequency", activation:"Activation", noNotes:"No notes passed the current thresholds. Try lowering the thresholds or adjusting the note range.",
      ready:"Ready. Choose an audio recording to begin.", tooLarge:"The file is larger than 25 MB. Choose a smaller file.",
      badFile:"Choose an audio file in a supported format.", tooLong:"This first version supports recordings up to 2 minutes.",
      decodeError:"The browser could not decode this audio. Try WAV or MP3.", noSupport:"Audio processing is not supported by this browser.",
      invalidRange:"The highest note must be above the lowest note.", error:"The audio could not be analysed. Try another file.",
      done:"MIDI file created. Review the detected notes, then export.", privacy:"Private by design", privacyText:"Audio is analysed on this device and is never uploaded. The AI model and runtime download on first use.",
      limits:"Polyphonic transcription", limitsText:"Spotify Basic Pitch can detect several notes at once. It works best with one instrument at a time; full mixes with vocals, drums and many instruments can still produce extra or missed notes.",
      steps:"How to use it", step1:"Choose a clear recording (up to 2 minutes).", step2:"Set the pitch range, thresholds and tempo.", step3:"Analyse the notes, review the piano roll and export MIDI.",
      emptyTable:"No notes to show yet.", tuning:"A4 reference pitch", noteCount:"notes"
    },
    pt: {
      uploadTitle:"Arrasta um áudio para aqui", uploadHint:"MP3, WAV, M4A, OGG ou FLAC · até 25 MB", browse:"Escolher áudio",
      localFile:"O ficheiro permanece neste dispositivo.", selected:"Áudio selecionado", remove:"Remover ficheiro",
      settings:"Definições da transcrição", a4:"Referência de frequência", low:"Nota mais grave", high:"Nota mais aguda",
      tempo:"Tempo MIDI (BPM)", quantize:"Grelha rítmica", quantizeOff:"Tempo livre", sixteenth:"Semicolcheia (1/16)", eighth:"Colcheia (1/8)", quarter:"Semínima (1/4)",
      sensitivity:"Limiar de início da nota", gate:"Limiar de ativação da nota", minLength:"Duração mínima da nota",
      convert:"Detetar notas e criar MIDI", processing:"A analisar o áudio…", modelLoading:"A carregar o modelo Spotify Basic Pitch…", preparing:"A preparar o áudio a 22,05 kHz…", modelError:"Não foi possível carregar o modelo de IA. Verifica a ligação à internet e tenta novamente.", engine:"Motor de transcrição", engineAuto:"Automático · Spotify + alternativa de melodia", engineSpotify:"Apenas Spotify Basic Pitch", engineYin:"Alternativa para melodia · YIN", fallbackProcessing:"A utilizar o detetor alternativo", fallbackUsed:"O Spotify não detetou notas. A alternativa de melodia encontrou resultados.", analysing:"A detetar várias notas ao mesmo tempo", results:"Resultados da transcrição",
      downloadMidi:"Descarregar MIDI", downloadCsv:"Exportar lista de notas (CSV)", preview:"Pré-visualização do áudio", waveform:"Forma de onda",
      notesDetected:"Notas detetadas", duration:"Duração do áudio", pitchRange:"Extensão das notas", noteTable:"Notas detetadas",
      note:"Nota", start:"Início (s)", length:"Duração (s)", frequency:"Frequência", activation:"Ativação", noNotes:"Não foram detetadas notas com estes limiares. Experimenta reduzi-los ou ajustar o intervalo de notas.",
      ready:"Pronto. Escolhe um ficheiro de áudio para começar.", tooLarge:"O ficheiro ultrapassa 25 MB. Escolhe um ficheiro mais pequeno.",
      badFile:"Escolhe um ficheiro de áudio num formato compatível.", tooLong:"Esta primeira versão aceita gravações até 2 minutos.",
      decodeError:"O navegador não conseguiu descodificar este áudio. Experimenta WAV ou MP3.", noSupport:"Este navegador não suporta o processamento de áudio.",
      invalidRange:"A nota mais aguda tem de ser superior à nota mais grave.", error:"Não foi possível analisar o áudio. Experimenta outro ficheiro.",
      done:"Ficheiro MIDI criado. Revê as notas detetadas e exporta.", privacy:"Privacidade desde o início", privacyText:"O áudio é analisado neste dispositivo e nunca é enviado para a Nexauren. O modelo e o motor de IA são descarregados na primeira utilização.",
      limits:"Transcrição polifónica", limitsText:"O Spotify Basic Pitch consegue detetar várias notas ao mesmo tempo. Funciona melhor com um instrumento de cada vez; músicas completas com voz, bateria e muitos instrumentos ainda podem gerar notas a mais ou falhar algumas.",
      steps:"Como utilizar", step1:"Escolhe uma gravação clara (até 2 minutos).", step2:"Define o intervalo de notas, os limiares e o tempo.", step3:"Analisa as notas, revê o piano roll e exporta o MIDI.",
      emptyTable:"Ainda não existem notas para mostrar.", tuning:"Afinação de referência A4", noteCount:"notas"
    },
    es: {
      uploadTitle:"Suelta un archivo de audio aquí", uploadHint:"MP3, WAV, M4A, OGG o FLAC · hasta 25 MB", browse:"Elegir audio",
      localFile:"El archivo permanece en este dispositivo.", selected:"Audio seleccionado", remove:"Eliminar archivo",
      settings:"Ajustes de transcripción", a4:"Referencia de frecuencia", low:"Nota más grave", high:"Nota más aguda",
      tempo:"Tempo MIDI (BPM)", quantize:"Rejilla rítmica", quantizeOff:"Tiempo libre", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Umbral de inicio", gate:"Umbral de activación de nota", minLength:"Duración mínima de nota",
      convert:"Detectar notas y crear MIDI", processing:"Analizando audio…", analysing:"Detectando varias notas a la vez", results:"Resultados de transcripción",
      downloadMidi:"Descargar MIDI", downloadCsv:"Exportar lista de notas (CSV)", preview:"Vista previa de audio", waveform:"Forma de onda",
      notesDetected:"Notas detectadas", duration:"Duración del audio", pitchRange:"Rango de notas", noteTable:"Notas detectadas",
      note:"Nota", start:"Inicio (s)", length:"Duración (s)", frequency:"Frecuencia", activation:"Activación", noNotes:"No se detectaron notas estables. Prueba una grabación más limpia o ajusta el rango de notas.",
      ready:"Listo. Elige una grabación de melodía para comenzar.", tooLarge:"El archivo supera 25 MB.", badFile:"Elige un archivo de audio compatible.",
      tooLong:"Esta versión admite grabaciones de hasta 2 minutos.", decodeError:"El navegador no pudo decodificar el audio. Prueba WAV o MP3.",
      noSupport:"Este navegador no admite el procesamiento de audio.", invalidRange:"La nota más aguda debe ser superior a la más grave.",
      error:"No se pudo analizar el audio.", engine:"Motor de transcripción", engineAuto:"Automático · Spotify + alternativa", engineSpotify:"Solo Spotify Basic Pitch", engineYin:"Alternativa de melodía · YIN", fallbackProcessing:"Usando el detector alternativo", fallbackUsed:"Spotify no detectó notas. El detector alternativo encontró resultados.", done:"Archivo MIDI creado. Revisa las notas y expórtalo.",
      privacy:"Privacidad desde el diseño", privacyText:"El audio se analiza en el navegador. No se sube ningún archivo a Nexauren.",
      limits:"Transcripción polifónica", limitsText:"Spotify Basic Pitch detecta varias notas simultáneas. Funciona mejor con un instrumento a la vez; las mezclas completas aún pueden generar notas adicionales o perder algunas.",
      steps:"Cómo usarlo", step1:"Elige una grabación breve y limpia.", step2:"Ajusta el rango y el tempo.", step3:"Analiza y exporta el MIDI.",
      noteCount:"notas", emptyTable:"Todavía no hay notas."
    },
    fr: {
      uploadTitle:"Dépose un fichier audio ici", uploadHint:"MP3, WAV, M4A, OGG ou FLAC · 25 Mo max.", browse:"Choisir un audio",
      localFile:"Le fichier reste sur cet appareil.", selected:"Audio sélectionné", remove:"Retirer le fichier",
      settings:"Paramètres de transcription", a4:"Référence de fréquence", low:"Note la plus basse", high:"Note la plus haute",
      tempo:"Tempo MIDI (BPM)", quantize:"Grille rythmique", quantizeOff:"Libre", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Seuil de début de note", gate:"Seuil d’activation de note", minLength:"Durée minimale de note",
      convert:"Détecter les notes et créer le MIDI", processing:"Analyse audio…", analysing:"Détection de notes simultanées", results:"Résultats de transcription",
      downloadMidi:"Télécharger le MIDI", downloadCsv:"Exporter la liste des notes (CSV)", preview:"Aperçu audio", waveform:"Forme d’onde",
      notesDetected:"Notes détectées", duration:"Durée audio", pitchRange:"Étendue des notes", noteTable:"Notes détectées",
      note:"Note", start:"Début (s)", length:"Durée (s)", frequency:"Fréquence", activation:"Activation", ready:"Prêt. Choisis un enregistrement mélodique.",
      tooLarge:"Le fichier dépasse 25 Mo.", badFile:"Choisis un fichier audio compatible.", tooLong:"Cette version accepte les enregistrements de 2 minutes maximum.",
      decodeError:"Le navigateur ne peut pas décoder cet audio. Essaie WAV ou MP3.", noSupport:"Ce navigateur ne prend pas en charge le traitement audio.",
      invalidRange:"La note la plus haute doit dépasser la plus basse.", error:"Impossible d’analyser l’audio.", engine:"Moteur de transcription", engineAuto:"Automatique · Spotify + solution de secours", engineSpotify:"Spotify Basic Pitch uniquement", engineYin:"Solution mélodie · YIN", fallbackProcessing:"Utilisation du détecteur de secours", fallbackUsed:"Spotify n’a détecté aucune note. Le détecteur de secours a trouvé des résultats.", done:"Fichier MIDI créé. Vérifie les notes avant l’export.",
      noNotes:"Aucune note stable détectée. Essaie un enregistrement plus propre ou ajuste la plage.", privacy:"Conçu pour la confidentialité",
      privacyText:"L’audio est analysé dans ton navigateur. Aucun fichier n’est envoyé à Nexauren.",
      limits:"Transcription polyphonique", limitsText:"Spotify Basic Pitch détecte plusieurs notes simultanées. Il fonctionne mieux avec un instrument à la fois ; les mixages complets peuvent encore produire des notes en trop ou en manquer.",
      steps:"Mode d’emploi", step1:"Choisis un enregistrement court et clair.", step2:"Règle la plage de notes et le tempo.", step3:"Analyse, vérifie et exporte le MIDI.",
      noteCount:"notes", emptyTable:"Aucune note à afficher."
    },
    id: {
      uploadTitle:"Letakkan file audio di sini", uploadHint:"MP3, WAV, M4A, OGG atau FLAC · maks. 25 MB", browse:"Pilih audio",
      localFile:"File tetap berada di perangkat ini.", selected:"Audio dipilih", remove:"Hapus file",
      settings:"Pengaturan transkripsi", a4:"Referensi frekuensi", low:"Nada terendah", high:"Nada tertinggi",
      tempo:"Tempo MIDI (BPM)", quantize:"Grid ritme", quantizeOff:"Bebas", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Ambang awal nada", gate:"Ambang aktivasi nada", minLength:"Durasi nada minimum",
      convert:"Deteksi nada dan buat MIDI", processing:"Menganalisis audio…", analysing:"Mendeteksi beberapa nada sekaligus", results:"Hasil transkripsi",
      downloadMidi:"Unduh MIDI", downloadCsv:"Ekspor daftar nada (CSV)", preview:"Pratinjau audio", waveform:"Gelombang audio",
      notesDetected:"Nada terdeteksi", duration:"Durasi audio", pitchRange:"Rentang nada", noteTable:"Nada terdeteksi",
      note:"Nada", start:"Mulai (d)", length:"Durasi (d)", frequency:"Frekuensi", activation:"Aktivasi", ready:"Siap. Pilih rekaman melodi untuk memulai.",
      tooLarge:"File melebihi 25 MB.", badFile:"Pilih file audio yang didukung.", tooLong:"Versi ini mendukung rekaman hingga 2 menit.",
      decodeError:"Browser tidak dapat membaca audio ini. Coba WAV atau MP3.", noSupport:"Browser ini tidak mendukung pemrosesan audio.",
      invalidRange:"Nada tertinggi harus lebih tinggi dari nada terendah.", error:"Audio tidak dapat dianalisis.", engine:"Mesin transkripsi", engineAuto:"Otomatis · Spotify + cadangan melodi", engineSpotify:"Hanya Spotify Basic Pitch", engineYin:"Cadangan melodi · YIN", fallbackProcessing:"Menggunakan detektor cadangan", fallbackUsed:"Spotify tidak mendeteksi nada. Detektor cadangan menemukan hasil.", done:"File MIDI dibuat. Periksa nada lalu ekspor.",
      noNotes:"Tidak ada nada stabil yang terdeteksi. Coba rekaman yang lebih bersih atau ubah rentangnya.",
      privacy:"Privasi sejak awal", privacyText:"Audio dianalisis di browser. Tidak ada file yang diunggah ke Nexauren.",
      limits:"Transkripsi polifonik", limitsText:"Spotify Basic Pitch dapat mendeteksi beberapa nada sekaligus. Hasil terbaik biasanya dengan satu instrumen; campuran penuh masih dapat menghasilkan nada tambahan atau melewatkan nada.",
      steps:"Cara menggunakan", step1:"Pilih rekaman pendek dan bersih.", step2:"Atur rentang nada dan tempo.", step3:"Analisis, periksa nada, lalu ekspor MIDI.",
      noteCount:"nada", emptyTable:"Belum ada nada."
    }
  };
  const t = translations[language] || translations.en;
  document.querySelectorAll("[data-midi-copy]").forEach((element) => {
    const value = t[element.dataset.midiCopy];
    if (value) element.textContent = value;
  });

  const fileInput = $("midi-file");
  const dropzone = $("midi-dropzone");
  const selectedPanel = $("midi-selected");
  const preview = $("midi-preview");
  const waveform = $("midi-waveform");
  const convertButton = $("midi-convert");
  const status = $("midi-status");
  const results = $("midi-results");
  const roll = $("midi-roll");
  const tableBody = $("midi-note-rows");
  let selectedFile = null;
  let previewUrl = null;
  let detectedNotes = [];
  let audioDuration = 0;
  let outputBaseName = "nexauren-melody";
  let basicPitchModulePromise = null;
  let basicPitchInstance = null;
  const BASIC_PITCH_MODULE_URL = "https://esm.sh/@spotify/basic-pitch@1.0.1?bundle";
  const BASIC_PITCH_MODEL_URL = "https://cdn.jsdelivr.net/npm/@spotify/basic-pitch@1.0.1/model/model.json";
  const MODEL_SAMPLE_RATE = 22050;

  function message(key) { return t[key] || translations.en[key] || key; }
  function setProgress(value) {
    const progress = $("midi-progress");
    const bar = $("midi-progress-bar");
    const percent = Math.max(0, Math.min(100, Number(value) || 0));
    if (progress) progress.setAttribute("aria-valuenow", String(Math.round(percent)));
    if (bar) bar.style.width = percent + "%";
  }
  function setStatus(text, kind) {
    status.textContent = text;
    status.dataset.state = kind || "info";
    if (kind === "success") setProgress(100);
    else if (kind === "error" || kind === "info") setProgress(0);
  }
  function revoke(url) { if (url) URL.revokeObjectURL(url); }

  function chooseFile(file) {
    if (!file) return;
    const extensionOkay = /\.(mp3|wav|m4a|aac|ogg|oga|flac|webm)$/i.test(file.name || "");
    if (!(file.type && file.type.startsWith("audio/")) && !extensionOkay) {
      setStatus(message("badFile"), "error");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setStatus(message("tooLarge"), "error");
      return;
    }
    selectedFile = file;
    detectedNotes = [];
    audioDuration = 0;
    $("midi-download").disabled = true;
    $("midi-csv").disabled = true;
    outputBaseName = (file.name || "nexauren-melody").replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "nexauren-melody";
    revoke(previewUrl);
    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    $("midi-file-name").textContent = file.name;
    $("midi-file-meta").textContent = (file.size / 1048576).toFixed(2) + " MB · " + (file.type || "audio file");
    selectedPanel.hidden = false;
    results.hidden = true;
    convertButton.disabled = false;
    setStatus(message("ready"), "info");
    fileInput.value = "";
  }

  fileInput.addEventListener("change", () => chooseFile(fileInput.files && fileInput.files[0]));
  dropzone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });
  ["dragleave", "dragend"].forEach((name) => dropzone.addEventListener(name, () => dropzone.classList.remove("is-dragging")));
  dropzone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
    chooseFile(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]);
  });
  $("midi-remove").addEventListener("click", () => {
    selectedFile = null;
    preview.pause();
    preview.removeAttribute("src");
    preview.load();
    revoke(previewUrl);
    previewUrl = null;
    selectedPanel.hidden = true;
    results.hidden = true;
    convertButton.disabled = true;
    detectedNotes = [];
    setStatus(message("ready"), "info");
  });

  function drawWaveform(samples, sampleRate) {
    const canvas = waveform;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const width = Math.max(320, Math.floor(rect.width || 600));
    const height = 68;
    canvas.width = Math.floor(width * scale);
    canvas.height = Math.floor(height * scale);
    canvas.style.height = height + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255,255,255,.025)";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,255,255,.07)";
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    const step = Math.max(1, Math.floor(samples.length / width));
    ctx.strokeStyle = "#9ce4cb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < width; x++) {
      const start = x * step;
      let low = 1, high = -1;
      for (let i = start; i < Math.min(samples.length, start + step); i++) {
        const value = samples[i];
        if (value < low) low = value;
        if (value > high) high = value;
      }
      const mid = height / 2;
      ctx.moveTo(x + .5, mid + low * height * .43);
      ctx.lineTo(x + .5, mid + high * height * .43);
    }
    ctx.stroke();
  }

  async function decodeAndPrepareAudio(buffer) {
    const channels = [];
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      channels.push(buffer.getChannelData(channel));
    }
    const mono = new Float32Array(buffer.length);
    const channelEnergy = new Float64Array(channels.length);
    let mixEnergy = 0;
    const channelGain = 1 / Math.max(1, channels.length);
    for (let i = 0; i < mono.length; i++) {
      let sample = 0;
      for (let channel = 0; channel < channels.length; channel++) {
        const value = channels[channel][i];
        sample += value;
        channelEnergy[channel] += value * value;
      }
      sample *= channelGain;
      mono[i] = sample;
      mixEnergy += sample * sample;
    }

    // Avoid destructive phase cancellation in stereo files: use the strongest
    // channel when the averaged mono signal is substantially weaker.
    if (channels.length > 1 && mono.length) {
      const mixedRms = Math.sqrt(mixEnergy / mono.length);
      let strongestChannel = 0;
      let strongestRms = 0;
      for (let channel = 0; channel < channels.length; channel++) {
        const rms = Math.sqrt(channelEnergy[channel] / mono.length);
        if (rms > strongestRms) {
          strongestRms = rms;
          strongestChannel = channel;
        }
      }
      if (strongestRms > 0 && mixedRms < strongestRms * 0.55) {
        mono.set(channels[strongestChannel]);
      }
    }

    if (buffer.sampleRate === MODEL_SAMPLE_RATE) {
      return { samples: mono, sampleRate: MODEL_SAMPLE_RATE };
    }

    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (OfflineContext) {
      const outputLength = Math.max(1, Math.ceil(buffer.duration * MODEL_SAMPLE_RATE));
      const offline = new OfflineContext(1, outputLength, MODEL_SAMPLE_RATE);
      const monoBuffer = offline.createBuffer(1, mono.length, buffer.sampleRate);
      monoBuffer.getChannelData(0).set(mono);
      const source = offline.createBufferSource();
      source.buffer = monoBuffer;
      source.connect(offline.destination);
      source.start(0);
      const rendered = await offline.startRendering();
      return { samples: rendered.getChannelData(0), sampleRate: MODEL_SAMPLE_RATE };
    }

    // Fallback for older mobile browsers without OfflineAudioContext.
    const outputLength = Math.max(1, Math.floor(mono.length * MODEL_SAMPLE_RATE / buffer.sampleRate));
    const output = new Float32Array(outputLength);
    const ratio = buffer.sampleRate / MODEL_SAMPLE_RATE;
    for (let i = 0; i < output.length; i++) {
      const position = i * ratio;
      const left = Math.min(mono.length - 1, Math.floor(position));
      const right = Math.min(mono.length - 1, left + 1);
      const fraction = position - left;
      output[i] = mono[left] * (1 - fraction) + mono[right] * fraction;
    }
    return { samples: output, sampleRate: MODEL_SAMPLE_RATE };
  }

  async function getBasicPitchEngine() {
    if (!basicPitchModulePromise) {
      basicPitchModulePromise = import(BASIC_PITCH_MODULE_URL).then((module) => {
        if (!module.BasicPitch || !module.outputToNotesPoly || !module.noteFramesToTime) {
          throw new Error("basic_pitch_exports_missing");
        }
        return module;
      }).catch((error) => {
        basicPitchModulePromise = null;
        throw error;
      });
    }

    const module = await basicPitchModulePromise;
    if (!basicPitchInstance) basicPitchInstance = new module.BasicPitch(BASIC_PITCH_MODEL_URL);
    try {
      await basicPitchInstance.model;
    } catch (error) {
      basicPitchInstance = null;
      throw error;
    }
    return { module, engine: basicPitchInstance };
  }

  function getNoteName(number) {
    const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
    return names[number % 12] + (Math.floor(number / 12) - 1);
  }

  // Legacy YIN fallback retained for clean, monophonic melody recordings.
  function detectPitch(frame, sampleRate, minimumFrequency, maximumFrequency, threshold, gate) {
    const halfLength = frame.length >> 1;
    let sumSquares = 0;
    for (let i = 0; i < frame.length; i += 2) sumSquares += frame[i] * frame[i];
    const rms = Math.sqrt(sumSquares / halfLength);
    if (rms < gate) return null;

    const effectiveRate = sampleRate / 2;
    const minTau = Math.max(2, Math.floor(effectiveRate / maximumFrequency));
    const maxTau = Math.min(240, Math.floor(effectiveRate / minimumFrequency), halfLength - 8);
    if (maxTau <= minTau + 2) return null;

    const difference = new Float32Array(maxTau + 1);
    const normalized = new Float32Array(maxTau + 1);
    for (let tau = 1; tau <= maxTau; tau++) {
      let delta = 0;
      const limit = halfLength - tau;
      for (let i = 0; i < limit; i++) {
        const d = frame[i * 2] - frame[(i + tau) * 2];
        delta += d * d;
      }
      difference[tau] = delta;
    }

    let running = 0;
    let bestTau = 0;
    let bestValue = Infinity;
    for (let tau = 1; tau <= maxTau; tau++) {
      running += difference[tau];
      if (tau < minTau) continue;
      const value = running > 0 ? difference[tau] * tau / running : 1;
      normalized[tau] = value;
      if (value < bestValue) { bestValue = value; bestTau = tau; }
    }

    let selectedTau = 0;
    for (let tau = minTau; tau < maxTau; tau++) {
      if (normalized[tau] < threshold && normalized[tau] <= normalized[tau + 1]) {
        selectedTau = tau;
        while (selectedTau + 1 <= maxTau && normalized[selectedTau + 1] < normalized[selectedTau]) selectedTau++;
        break;
      }
    }
    if (!selectedTau && bestValue < threshold * 1.5) selectedTau = bestTau;
    if (!selectedTau) return null;

    const left = normalized[selectedTau - 1] || normalized[selectedTau];
    const centre = normalized[selectedTau];
    const right = normalized[selectedTau + 1] || centre;
    const denominator = left - 2 * centre + right;
    const adjustment = denominator ? 0.5 * (left - right) / denominator : 0;
    const refinedTau = selectedTau + Math.max(-0.5, Math.min(0.5, adjustment));
    const frequency = effectiveRate / refinedTau;
    if (!Number.isFinite(frequency) || frequency < minimumFrequency || frequency > maximumFrequency) return null;
    return frequency;
  }

  function smoothPitches(values) {
    const output = values.slice();
    for (let i = 1; i < values.length - 1; i++) {
      if (values[i - 1] !== null && values[i - 1] === values[i + 1] && values[i] !== values[i - 1]) output[i] = values[i - 1];
      if (values[i] === null && values[i - 1] !== null && values[i - 1] === values[i + 1]) output[i] = values[i - 1];
    }
    return output;
  }

  function segmentPitches(pitches, sampleRate, hopSize, minimumDuration, tuning) {
    const values = smoothPitches(pitches);
    const notes = [];
    let active = null;
    let startFrame = 0;
    function finish(endFrame) {
      if (active === null) return;
      const start = startFrame * hopSize / sampleRate;
      const end = endFrame * hopSize / sampleRate;
      const duration = end - start;
      if (duration >= minimumDuration) {
        notes.push({
          pitch: active,
          name: getNoteName(active),
          start,
          end,
          duration,
          frequency: tuning * Math.pow(2, (active - 69) / 12),
          amplitude: 0.75
        });
      }
      active = null;
    }
    for (let i = 0; i <= values.length; i++) {
      const next = i < values.length ? values[i] : null;
      if (next === active) continue;
      finish(i);
      if (next !== null) { active = next; startFrame = i; }
    }
    return notes;
  }

  async function runYinFallback(samples, sampleRate, minimumFrequency, maximumFrequency, tuning, minimumDuration) {
    const windowSize = 2048;
    const hopSize = 1024;
    const frameCount = Math.max(0, Math.floor((samples.length - windowSize) / hopSize) + 1);
    const pitches = new Array(frameCount).fill(null);
    let frameIndex = 0;
    const chunkSize = 12;

    await new Promise((resolve, reject) => {
      const processChunk = () => {
        try {
          const stop = Math.min(frameCount, frameIndex + chunkSize);
          for (; frameIndex < stop; frameIndex++) {
            const offset = frameIndex * hopSize;
            const frame = samples.subarray(offset, offset + windowSize);
            const frequency = detectPitch(frame, sampleRate, minimumFrequency, maximumFrequency, 0.16, 0.006);
            if (frequency) {
              const midiNumber = Math.round(69 + 12 * Math.log2(frequency / tuning));
              if (midiNumber >= 0 && midiNumber <= 127) pitches[frameIndex] = midiNumber;
            }
          }
          const percent = frameCount ? Math.round(frameIndex / frameCount * 100) : 100;
          setProgress(10 + percent * 0.85);
          setStatus(message("fallbackProcessing") + " · " + percent + "%", "busy");
          if (frameIndex < frameCount) window.setTimeout(processChunk, 0);
          else resolve();
        } catch (error) { reject(error); }
      };
      processChunk();
    });

    return segmentPitches(pitches, sampleRate, hopSize, minimumDuration, tuning);
  }

  function encodeVariableLength(value) {
    let buffer = value & 0x7f;
    const bytes = [];
    while ((value >>= 7) > 0) {
      buffer <<= 8;
      buffer |= ((value & 0x7f) | 0x80);
    }
    while (true) {
      bytes.push(buffer & 0xff);
      if (buffer & 0x80) buffer >>= 8;
      else break;
    }
    return bytes;
  }

  function makeMidi(notes, bpm, quantize) {
    const ppq = 480;
    const ticksPerSecond = bpm * ppq / 60;
    const grid = quantize ? Number(quantize) : 0;
    const events = [];
    notes.forEach((note) => {
      let startTick = Math.max(0, Math.round(note.start * ticksPerSecond));
      let endTick = Math.max(startTick + 1, Math.round(note.end * ticksPerSecond));
      if (grid) {
        startTick = Math.round(startTick / grid) * grid;
        endTick = Math.max(startTick + grid, Math.round(endTick / grid) * grid);
      }
      const velocity = Math.max(1, Math.min(127, Math.round((Number(note.amplitude) || 0.75) * 127)));
      events.push({ tick: startTick, order: 1, data: [0x90, note.pitch, velocity] });
      events.push({ tick: endTick, order: 0, data: [0x80, note.pitch, 0] });
    });
    events.sort((a, b) => a.tick - b.tick || a.order - b.order);

    const track = [];
    const trackName = Array.from("Nexauren Artist Basic Pitch").map((c) => c.charCodeAt(0));
    track.push(0x00, 0xff, 0x03, trackName.length, ...trackName);
    const microseconds = Math.round(60000000 / bpm);
    track.push(0x00, 0xff, 0x51, 0x03, (microseconds >> 16) & 255, (microseconds >> 8) & 255, microseconds & 255);
    track.push(0x00, 0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08);

    let previousTick = 0;
    events.forEach((event) => {
      const delta = Math.max(0, event.tick - previousTick);
      track.push(...encodeVariableLength(delta), ...event.data);
      previousTick = event.tick;
    });
    track.push(0x00, 0xff, 0x2f, 0x00);

    const header = [0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06, 0x00, 0x00, 0x00, 0x01, 0x01, 0xe0];
    const trackHeader = [0x4d, 0x54, 0x72, 0x6b,
      (track.length >>> 24) & 255, (track.length >>> 16) & 255, (track.length >>> 8) & 255, track.length & 255];
    return new Blob([new Uint8Array([...header, ...trackHeader, ...track])], { type: "audio/midi" });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function drawPianoRoll(notes, totalDuration, bpm) {
    const canvas = roll;
    const cssWidth = Math.max(320, Math.floor(canvas.getBoundingClientRect().width || 700));
    const cssHeight = 270;
    const scale = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.floor(cssWidth * scale);
    canvas.height = Math.floor(cssHeight * scale);
    canvas.style.height = cssHeight + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = "#11111b";
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    const minPitch = Math.max(0, Math.min(...notes.map((n) => n.pitch)) - 2);
    const maxPitch = Math.min(127, Math.max(...notes.map((n) => n.pitch)) + 2);
    const rows = Math.max(1, maxPitch - minPitch + 1);
    const left = 44, right = 12, top = 12, bottom = 22;
    const plotWidth = cssWidth - left - right;
    const plotHeight = cssHeight - top - bottom;
    const rowHeight = plotHeight / rows;
    const secondsPerBeat = 60 / bpm;
    const beatWidth = plotWidth * secondsPerBeat / Math.max(totalDuration, secondsPerBeat);

    for (let pitch = minPitch; pitch <= maxPitch; pitch++) {
      const y = top + (maxPitch - pitch) * rowHeight;
      ctx.fillStyle = pitch % 12 === 0 ? "rgba(255,255,255,.045)" : "rgba(255,255,255,.018)";
      ctx.fillRect(left, y, plotWidth, rowHeight);
      ctx.strokeStyle = "rgba(255,255,255,.07)";
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(cssWidth - right, y);
      ctx.stroke();
      if (pitch % 12 === 0 || rows <= 12) {
        ctx.fillStyle = "#9e97a9";
        ctx.font = "10px system-ui";
        ctx.textAlign = "right";
        ctx.fillText(getNoteName(pitch), left - 8, y + Math.min(rowHeight - 2, 12));
      }
    }
    const beatSeconds = secondsPerBeat;
    const beatCount = Math.ceil(totalDuration / beatSeconds);
    for (let beat = 0; beat <= beatCount; beat++) {
      const x = left + beat * beatWidth;
      ctx.strokeStyle = beat % 4 === 0 ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.055)";
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, cssHeight - bottom);
      ctx.stroke();
    }
    notes.forEach((note) => {
      const x = left + (note.start / totalDuration) * plotWidth;
      const width = Math.max(3, (note.duration / totalDuration) * plotWidth);
      const y = top + (maxPitch - note.pitch) * rowHeight + 1;
      const height = Math.max(3, rowHeight - 2);
      ctx.fillStyle = "rgba(255,157,132,.95)";
      ctx.shadowColor = "rgba(255,126,105,.35)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      const radius = Math.min(5, height / 2, width / 2);
      if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, width, height, radius);
      else ctx.rect(x, y, width, height);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.fillStyle = "#8e8799";
    ctx.font = "10px system-ui";
    ctx.textAlign = "left";
    ctx.fillText("0s", left, cssHeight - 6);
    ctx.textAlign = "right";
    ctx.fillText(totalDuration.toFixed(1) + "s", cssWidth - right, cssHeight - 6);
  }

  function fillResults(notes, duration, bpm) {
    detectedNotes = notes;
    audioDuration = duration;
    results.hidden = false;
    $("midi-note-count").textContent = String(notes.length);
    $("midi-audio-duration").textContent = duration.toFixed(1) + " s";
    const pitches = notes.map((note) => note.pitch);
    $("midi-pitch-range").textContent = getNoteName(Math.min(...pitches)) + " – " + getNoteName(Math.max(...pitches));
    drawPianoRoll(notes, duration, bpm);
    tableBody.replaceChildren();
    notes.slice(0, 80).forEach((note) => {
      const row = document.createElement("tr");
      [note.name, note.start.toFixed(2), note.duration.toFixed(2), note.frequency.toFixed(1) + " Hz", Math.round(note.amplitude * 100) + "%"].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      tableBody.appendChild(row);
    });
    if (notes.length > 80) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 5;
      cell.textContent = "+" + (notes.length - 80) + " more notes";
      row.appendChild(cell);
      tableBody.appendChild(row);
    }
    $("midi-download").disabled = false;
    $("midi-csv").disabled = false;
  }

  convertButton.addEventListener("click", async () => {
    if (!selectedFile) return;
    const minimumFrequency = Number($("midi-low").value);
    const maximumFrequency = Number($("midi-high").value);
    const tuning = Number($("midi-a4").value) || 440;
    const bpm = Math.max(40, Math.min(240, Number($("midi-bpm").value) || 120));
    const onsetThreshold = Math.max(0.05, Math.min(0.9, Number($("midi-sensitivity").value) || 0.25));
    // Prevent extremely low sustain thresholds from turning background energy into whole-song notes.
    const frameThreshold = Math.max(0.18, Math.min(0.9, Number($("midi-gate").value) || 0.25));
    const minimumDuration = Number($("midi-min-duration").value) || 0.1;
    const engineMode = $("midi-engine")?.value || "auto";

    if (maximumFrequency <= minimumFrequency) {
      setStatus(message("invalidRange"), "error");
      return;
    }

    convertButton.disabled = true;
    $("midi-download").disabled = true;
    $("midi-csv").disabled = true;
    $("midi-remove").disabled = true;
    fileInput.disabled = true;
    dropzone.classList.add("is-processing");
    results.hidden = true;
    setProgress(3);
    setStatus(engineMode === "yin" ? message("fallbackProcessing") : message("modelLoading"), "busy");
    const originalButtonText = convertButton.textContent;
    convertButton.textContent = message("processing");
    let context = null;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("unsupported");

      setProgress(8);
      setStatus(message("preparing"), "busy");
      context = new AudioContextClass();
      const buffer = await context.decodeAudioData(await selectedFile.arrayBuffer());
      if (buffer.duration > 120) throw new Error("too_long");

      const prepared = await decodeAndPrepareAudio(buffer);
      drawWaveform(prepared.samples, prepared.sampleRate);
      let notes = [];
      let source = "Spotify Basic Pitch";
      let spotifyError = null;
      const useYin = engineMode === "yin";
      let shouldFallback = useYin;

      if (!useYin) {
        try {
          setProgress(20);
          const { module, engine } = await getBasicPitchEngine();
          const frames = [];
          const onsets = [];
          setStatus(message("analysing") + " · 0%", "busy");
          await engine.evaluateModel(
            prepared.samples,
            (frameBatch, onsetBatch) => {
              frames.push(...frameBatch);
              onsets.push(...onsetBatch);
            },
            (percent) => {
              const complete = Math.max(0, Math.min(100, Math.round(percent * 100)));
              setProgress(20 + complete * 0.72);
              setStatus(message("analysing") + " · " + complete + "%", "busy");
            }
          );

          setStatus(message("analysing") + " · 95%", "busy");
          setProgress(95);
          const minimumNoteFrames = Math.max(5, Math.round(minimumDuration * (MODEL_SAMPLE_RATE / 256)));
          const noteFrames = module.outputToNotesPoly(
            frames,
            onsets,
            onsetThreshold,
            frameThreshold,
            minimumNoteFrames,
            false,
            maximumFrequency,
            minimumFrequency
          );
          const timedNotes = module.noteFramesToTime(noteFrames);
          const maximumNoteDuration = Math.min(8, Math.max(3, buffer.duration * 0.25));
          notes = timedNotes.map((note) => {
            const pitch = Number(note.pitchMidi);
            const rawStart = Number(note.startTimeSeconds);
            const rawDuration = Number(note.durationSeconds);
            const start = Number.isFinite(rawStart) ? Math.max(0, rawStart) : NaN;
            const duration = Number.isFinite(rawDuration) ? Math.max(0, rawDuration) : NaN;
            const frequency = Number.isInteger(pitch) ? tuning * Math.pow(2, (pitch - 69) / 12) : NaN;
            const rawAmplitude = Number(note.amplitude);
            return {
              pitch,
              name: Number.isInteger(pitch) ? getNoteName(pitch) : "",
              start,
              end: start + duration,
              duration,
              frequency,
              amplitude: Number.isFinite(rawAmplitude) ? Math.max(0, Math.min(1, rawAmplitude)) : 0
            };
          }).filter((note) =>
            Number.isInteger(note.pitch) &&
            note.pitch >= 0 && note.pitch <= 127 &&
            Number.isFinite(note.start) && note.start < buffer.duration &&
            Number.isFinite(note.duration) && note.duration >= minimumDuration * 0.65 &&
            note.duration <= maximumNoteDuration &&
            note.start + note.duration <= buffer.duration + 0.15 &&
            Number.isFinite(note.frequency) &&
            note.frequency >= minimumFrequency * 0.98 &&
            note.frequency <= maximumFrequency * 1.02
          ).map((note) => {
            note.duration = Math.min(note.duration, buffer.duration - note.start);
            note.end = note.start + note.duration;
            return note;
          }).filter((note) => note.duration > 0)
            .sort((a, b) => a.start - b.start || a.pitch - b.pitch);

          shouldFallback = notes.length === 0;
        } catch (error) {
          spotifyError = error;
          shouldFallback = engineMode === "auto";
          if (!shouldFallback) throw error;
        }
      }

      if (shouldFallback) {
        source = "YIN melody backup";
        setProgress(8);
        setStatus(spotifyError ? message("modelError") + " · " + message("fallbackProcessing") : message("fallbackProcessing"), "busy");
        notes = await runYinFallback(
          prepared.samples,
          prepared.sampleRate,
          minimumFrequency,
          maximumFrequency,
          tuning,
          minimumDuration
        );
        if (notes.length && !spotifyError) setStatus(message("fallbackUsed"), "busy");
      }

      if (!notes.length) {
        setStatus(message("noNotes"), "error");
        return;
      }

      fillResults(notes, buffer.duration, bpm);
      const suffix = source === "Spotify Basic Pitch" ? "Spotify Basic Pitch" : "YIN melody backup";
      setStatus(message("done") + " · " + suffix, "success");
    } catch (error) {
      if (error && error.message === "too_long") setStatus(message("tooLong"), "error");
      else if (error && error.message === "unsupported") setStatus(message("noSupport"), "error");
      else if (error && error.name && ["EncodingError", "NotSupportedError", "DataError"].includes(error.name)) setStatus(message("decodeError"), "error");
      else if (error && (error.message === "basic_pitch_exports_missing" || error.name === "TypeError" || error.name === "NetworkError")) {
        console.error("Spotify Basic Pitch could not be loaded", error);
        setStatus(message("modelError"), "error");
      } else {
        console.error("Audio-to-MIDI transcription failed", error);
        setStatus(message("error"), "error");
      }
    } finally {
      if (context && context.state !== "closed") {
        try { await context.close(); } catch {}
      }
      convertButton.disabled = !selectedFile;
      $("midi-remove").disabled = !selectedFile;
      fileInput.disabled = false;
      dropzone.classList.remove("is-processing");
      convertButton.textContent = originalButtonText;
    }
  });

  $("midi-download").addEventListener("click", () => {
    if (!detectedNotes.length) return;
    const bpm = Math.max(40, Math.min(240, Number($("midi-bpm").value) || 120));
    const midi = makeMidi(detectedNotes, bpm, $("midi-quantize").value);
    downloadBlob(midi, outputBaseName + "-nexauren.mid");
  });

  $("midi-csv").addEventListener("click", () => {
    if (!detectedNotes.length) return;
    const rows = [["Note", "MIDI number", "Start (seconds)", "Duration (seconds)", "Frequency (Hz)", "Activation"]];
    detectedNotes.forEach((note) => rows.push([note.name, note.pitch, note.start.toFixed(3), note.duration.toFixed(3), note.frequency.toFixed(2), note.amplitude.toFixed(3)]));
    const csv = rows.map((row) => row.map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(",")).join("\r\n");
    downloadBlob(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), outputBaseName + "-notes.csv");
  });

  $("midi-sensitivity").addEventListener("input", () => {
    $("midi-sensitivity-value").textContent = Number($("midi-sensitivity").value).toFixed(2);
  });
  $("midi-gate").addEventListener("input", () => {
    $("midi-gate-value").textContent = Number($("midi-gate").value).toFixed(3);
  });

  window.addEventListener("resize", () => {
    if (!results.hidden && detectedNotes.length) {
      const bpm = Math.max(40, Math.min(240, Number($("midi-bpm").value) || 120));
      drawPianoRoll(detectedNotes, audioDuration, bpm);
    }
  });
  window.addEventListener("beforeunload", () => revoke(previewUrl));
  setStatus(message("ready"), "info");
})();