(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const language = document.documentElement.lang || "en";
  const translations = {
    en: {
      uploadTitle:"Drop an audio file here", uploadHint:"MP3, WAV, M4A, OGG or FLAC · up to 25 MB", browse:"Choose audio",
      localFile:"Your file stays on this device.", selected:"Selected audio", remove:"Remove file",
      settings:"Transcription settings", a4:"Tuning reference", low:"Lowest note", high:"Highest note",
      tempo:"MIDI tempo (BPM)", quantize:"Timing grid", quantizeOff:"Free timing", sixteenth:"1/16 note", eighth:"1/8 note", quarter:"1/4 note",
      sensitivity:"Pitch sensitivity", gate:"Silence filter", minLength:"Minimum note length",
      convert:"Detect notes and create MIDI", processing:"Analysing audio…", analysing:"Analysing melody", results:"Transcription results",
      downloadMidi:"Download MIDI", downloadCsv:"Export note list (CSV)", preview:"Audio preview", waveform:"Waveform",
      notesDetected:"Notes detected", duration:"Audio duration", pitchRange:"Pitch range", noteTable:"Detected notes",
      note:"Note", start:"Start (s)", length:"Length (s)", frequency:"Frequency", noNotes:"No stable notes were detected. Try a cleaner recording, adjust the pitch range or lower the silence filter.",
      ready:"Ready. Choose a melody recording to begin.", tooLarge:"The file is larger than 25 MB. Choose a smaller file.",
      badFile:"Choose an audio file in a supported format.", tooLong:"This first version supports recordings up to 2 minutes.",
      decodeError:"The browser could not decode this audio. Try WAV or MP3.", noSupport:"Audio processing is not supported by this browser.",
      invalidRange:"The highest note must be above the lowest note.", error:"The audio could not be analysed. Try another file.",
      done:"MIDI file created. Review the detected notes, then export.", privacy:"Private by design", privacyText:"Audio is decoded and analysed inside your browser. No file is uploaded to Nexauren.",
      limits:"Best with a single melody", limitsText:"Use voice, humming, bass, flute or a clean guitar line. Chords, drums and full mixes are not separated into individual instruments.",
      steps:"How to use it", step1:"1. Choose a short, clean recording.", step2:"2. Set the pitch range and tempo.", step3:"3. Analyse, review the notes and export MIDI.",
      emptyTable:"No notes to show yet.", tuning:"A4 reference pitch", noteCount:"notes"
    },
    pt: {
      uploadTitle:"Arrasta um áudio para aqui", uploadHint:"MP3, WAV, M4A, OGG ou FLAC · até 25 MB", browse:"Escolher áudio",
      localFile:"O ficheiro permanece neste dispositivo.", selected:"Áudio selecionado", remove:"Remover ficheiro",
      settings:"Definições da transcrição", a4:"Referência de afinação", low:"Nota mais grave", high:"Nota mais aguda",
      tempo:"Tempo MIDI (BPM)", quantize:"Grelha rítmica", quantizeOff:"Tempo livre", sixteenth:"Semicolcheia (1/16)", eighth:"Colcheia (1/8)", quarter:"Semínima (1/4)",
      sensitivity:"Sensibilidade de afinação", gate:"Filtro de silêncio", minLength:"Duração mínima da nota",
      convert:"Detetar notas e criar MIDI", processing:"A analisar o áudio…", analysing:"A analisar a melodia", results:"Resultados da transcrição",
      downloadMidi:"Descarregar MIDI", downloadCsv:"Exportar lista de notas (CSV)", preview:"Pré-visualização do áudio", waveform:"Forma de onda",
      notesDetected:"Notas detetadas", duration:"Duração do áudio", pitchRange:"Extensão das notas", noteTable:"Notas detetadas",
      note:"Nota", start:"Início (s)", length:"Duração (s)", frequency:"Frequência", noNotes:"Não foram detetadas notas estáveis. Experimenta uma gravação mais limpa, ajusta o intervalo de notas ou reduz o filtro de silêncio.",
      ready:"Pronto. Escolhe uma gravação de melodia para começar.", tooLarge:"O ficheiro ultrapassa 25 MB. Escolhe um ficheiro mais pequeno.",
      badFile:"Escolhe um ficheiro de áudio num formato compatível.", tooLong:"Esta primeira versão aceita gravações até 2 minutos.",
      decodeError:"O navegador não conseguiu descodificar este áudio. Experimenta WAV ou MP3.", noSupport:"Este navegador não suporta o processamento de áudio.",
      invalidRange:"A nota mais aguda tem de ser superior à nota mais grave.", error:"Não foi possível analisar o áudio. Experimenta outro ficheiro.",
      done:"Ficheiro MIDI criado. Revê as notas detetadas e exporta.", privacy:"Privacidade desde o início", privacyText:"O áudio é descodificado e analisado no teu navegador. Nenhum ficheiro é enviado para a Nexauren.",
      limits:"Melhor com uma melodia isolada", limitsText:"Usa voz, humming, baixo, flauta ou uma linha de guitarra limpa. A ferramenta não separa acordes, bateria nem misturas completas em instrumentos individuais.",
      steps:"Como utilizar", step1:"1. Escolhe uma gravação curta e limpa.", step2:"2. Define o intervalo de notas e o tempo.", step3:"3. Analisa, revê as notas e exporta o MIDI.",
      emptyTable:"Ainda não existem notas para mostrar.", tuning:"Afinação de referência A4", noteCount:"notas"
    },
    es: {
      uploadTitle:"Suelta un archivo de audio aquí", uploadHint:"MP3, WAV, M4A, OGG o FLAC · hasta 25 MB", browse:"Elegir audio",
      localFile:"El archivo permanece en este dispositivo.", selected:"Audio seleccionado", remove:"Eliminar archivo",
      settings:"Ajustes de transcripción", a4:"Referencia de afinación", low:"Nota más grave", high:"Nota más aguda",
      tempo:"Tempo MIDI (BPM)", quantize:"Rejilla rítmica", quantizeOff:"Tiempo libre", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Sensibilidad de tono", gate:"Filtro de silencio", minLength:"Duración mínima de nota",
      convert:"Detectar notas y crear MIDI", processing:"Analizando audio…", analysing:"Analizando melodía", results:"Resultados de transcripción",
      downloadMidi:"Descargar MIDI", downloadCsv:"Exportar lista de notas (CSV)", preview:"Vista previa de audio", waveform:"Forma de onda",
      notesDetected:"Notas detectadas", duration:"Duración del audio", pitchRange:"Rango de notas", noteTable:"Notas detectadas",
      note:"Nota", start:"Inicio (s)", length:"Duración (s)", frequency:"Frecuencia", noNotes:"No se detectaron notas estables. Prueba una grabación más limpia o ajusta el rango de notas.",
      ready:"Listo. Elige una grabación de melodía para comenzar.", tooLarge:"El archivo supera 25 MB.", badFile:"Elige un archivo de audio compatible.",
      tooLong:"Esta versión admite grabaciones de hasta 2 minutos.", decodeError:"El navegador no pudo decodificar el audio. Prueba WAV o MP3.",
      noSupport:"Este navegador no admite el procesamiento de audio.", invalidRange:"La nota más aguda debe ser superior a la más grave.",
      error:"No se pudo analizar el audio.", done:"Archivo MIDI creado. Revisa las notas y expórtalo.",
      privacy:"Privacidad desde el diseño", privacyText:"El audio se analiza en el navegador. No se sube ningún archivo a Nexauren.",
      limits:"Mejor con una melodía individual", limitsText:"Usa voz, bajo, flauta o guitarra limpia. Los acordes y las mezclas completas no se separan en instrumentos.",
      steps:"Cómo usarlo", step1:"1. Elige una grabación breve y limpia.", step2:"2. Ajusta el rango y el tempo.", step3:"3. Analiza y exporta el MIDI.",
      noteCount:"notas", emptyTable:"Todavía no hay notas."
    },
    fr: {
      uploadTitle:"Dépose un fichier audio ici", uploadHint:"MP3, WAV, M4A, OGG ou FLAC · 25 Mo max.", browse:"Choisir un audio",
      localFile:"Le fichier reste sur cet appareil.", selected:"Audio sélectionné", remove:"Retirer le fichier",
      settings:"Paramètres de transcription", a4:"Référence d’accordage", low:"Note la plus basse", high:"Note la plus haute",
      tempo:"Tempo MIDI (BPM)", quantize:"Grille rythmique", quantizeOff:"Libre", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Sensibilité de hauteur", gate:"Filtre de silence", minLength:"Durée minimale de note",
      convert:"Détecter les notes et créer le MIDI", processing:"Analyse audio…", analysing:"Analyse de la mélodie", results:"Résultats de transcription",
      downloadMidi:"Télécharger le MIDI", downloadCsv:"Exporter la liste des notes (CSV)", preview:"Aperçu audio", waveform:"Forme d’onde",
      notesDetected:"Notes détectées", duration:"Durée audio", pitchRange:"Étendue des notes", noteTable:"Notes détectées",
      note:"Note", start:"Début (s)", length:"Durée (s)", frequency:"Fréquence", ready:"Prêt. Choisis un enregistrement mélodique.",
      tooLarge:"Le fichier dépasse 25 Mo.", badFile:"Choisis un fichier audio compatible.", tooLong:"Cette version accepte les enregistrements de 2 minutes maximum.",
      decodeError:"Le navigateur ne peut pas décoder cet audio. Essaie WAV ou MP3.", noSupport:"Ce navigateur ne prend pas en charge le traitement audio.",
      invalidRange:"La note la plus haute doit dépasser la plus basse.", error:"Impossible d’analyser l’audio.", done:"Fichier MIDI créé. Vérifie les notes avant l’export.",
      noNotes:"Aucune note stable détectée. Essaie un enregistrement plus propre ou ajuste la plage.", privacy:"Conçu pour la confidentialité",
      privacyText:"L’audio est analysé dans ton navigateur. Aucun fichier n’est envoyé à Nexauren.",
      limits:"Idéal pour une mélodie seule", limitsText:"Utilise une voix, une basse, une flûte ou une guitare claire. Les accords et les mixages complets ne sont pas séparés.",
      steps:"Mode d’emploi", step1:"1. Choisis un enregistrement court et clair.", step2:"2. Règle la plage de notes et le tempo.", step3:"3. Analyse, vérifie et exporte le MIDI.",
      noteCount:"notes", emptyTable:"Aucune note à afficher."
    },
    id: {
      uploadTitle:"Letakkan file audio di sini", uploadHint:"MP3, WAV, M4A, OGG atau FLAC · maks. 25 MB", browse:"Pilih audio",
      localFile:"File tetap berada di perangkat ini.", selected:"Audio dipilih", remove:"Hapus file",
      settings:"Pengaturan transkripsi", a4:"Referensi tuning", low:"Nada terendah", high:"Nada tertinggi",
      tempo:"Tempo MIDI (BPM)", quantize:"Grid ritme", quantizeOff:"Bebas", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Sensitivitas nada", gate:"Filter senyap", minLength:"Durasi nada minimum",
      convert:"Deteksi nada dan buat MIDI", processing:"Menganalisis audio…", analysing:"Menganalisis melodi", results:"Hasil transkripsi",
      downloadMidi:"Unduh MIDI", downloadCsv:"Ekspor daftar nada (CSV)", preview:"Pratinjau audio", waveform:"Gelombang audio",
      notesDetected:"Nada terdeteksi", duration:"Durasi audio", pitchRange:"Rentang nada", noteTable:"Nada terdeteksi",
      note:"Nada", start:"Mulai (d)", length:"Durasi (d)", frequency:"Frekuensi", ready:"Siap. Pilih rekaman melodi untuk memulai.",
      tooLarge:"File melebihi 25 MB.", badFile:"Pilih file audio yang didukung.", tooLong:"Versi ini mendukung rekaman hingga 2 menit.",
      decodeError:"Browser tidak dapat membaca audio ini. Coba WAV atau MP3.", noSupport:"Browser ini tidak mendukung pemrosesan audio.",
      invalidRange:"Nada tertinggi harus lebih tinggi dari nada terendah.", error:"Audio tidak dapat dianalisis.", done:"File MIDI dibuat. Periksa nada lalu ekspor.",
      noNotes:"Tidak ada nada stabil yang terdeteksi. Coba rekaman yang lebih bersih atau ubah rentangnya.",
      privacy:"Privasi sejak awal", privacyText:"Audio dianalisis di browser. Tidak ada file yang diunggah ke Nexauren.",
      limits:"Terbaik untuk melodi tunggal", limitsText:"Gunakan vokal, bass, seruling, atau gitar yang bersih. Akor dan campuran penuh tidak dipisahkan menjadi instrumen.",
      steps:"Cara menggunakan", step1:"1. Pilih rekaman pendek dan bersih.", step2:"2. Atur rentang nada dan tempo.", step3:"3. Analisis, periksa nada, lalu ekspor MIDI.",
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

  function message(key) { return t[key] || translations.en[key] || key; }
  function setStatus(text, kind) {
    status.textContent = text;
    status.dataset.state = kind || "info";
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

  function decodeAndDownmix(buffer) {
    const channels = [];
    for (let c = 0; c < buffer.numberOfChannels; c++) channels.push(buffer.getChannelData(c));
    const mono = new Float32Array(buffer.length);
    const factor = 1 / channels.length;
    for (let i = 0; i < mono.length; i++) {
      let value = 0;
      for (let c = 0; c < channels.length; c++) value += channels[c][i];
      mono[i] = value * factor;
    }
    const targetRate = Math.min(buffer.sampleRate, 22050);
    if (targetRate === buffer.sampleRate) return { samples: mono, sampleRate: targetRate };
    const ratio = buffer.sampleRate / targetRate;
    const output = new Float32Array(Math.floor(mono.length / ratio));
    for (let i = 0; i < output.length; i++) {
      const start = Math.floor(i * ratio);
      const end = Math.max(start + 1, Math.min(mono.length, Math.floor((i + 1) * ratio)));
      let sum = 0;
      for (let j = start; j < end; j++) sum += mono[j];
      output[i] = sum / (end - start);
    }
    return { samples: output, sampleRate: targetRate };
  }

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

  function getNoteName(number) {
    const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
    return names[number % 12] + (Math.floor(number / 12) - 1);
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
          start: start,
          end: end,
          duration: duration,
          frequency: tuning * Math.pow(2, (active - 69) / 12)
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
      events.push({ tick: startTick, order: 1, data: [0x90, note.pitch, 96] });
      events.push({ tick: endTick, order: 0, data: [0x80, note.pitch, 0] });
    });
    events.sort((a, b) => a.tick - b.tick || a.order - b.order);

    const track = [];
    const trackName = Array.from("Nexauren Artist Melody").map((c) => c.charCodeAt(0));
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
      [note.name, note.start.toFixed(2), note.duration.toFixed(2), note.frequency.toFixed(1) + " Hz"].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      tableBody.appendChild(row);
    });
    if (notes.length > 80) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 4;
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
    const sensitivity = Number($("midi-sensitivity").value) || 0.16;
    const gate = Number($("midi-gate").value) || 0.006;
    const minimumDuration = Number($("midi-min-duration").value) || 0.1;
    const quantize = $("midi-quantize").value;
    if (maximumFrequency <= minimumFrequency) {
      setStatus(message("invalidRange"), "error");
      return;
    }

    convertButton.disabled = true;
    $("midi-download").disabled = true;
    $("midi-csv").disabled = true;
    results.hidden = true;
    setStatus(message("processing"), "busy");
    const originalButtonText = convertButton.textContent;
    convertButton.textContent = message("processing");
    let context = null;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("unsupported");
      context = new AudioContextClass();
      const buffer = await context.decodeAudioData(await selectedFile.arrayBuffer());
      if (buffer.duration > 120) throw new Error("too_long");
      const prepared = decodeAndDownmix(buffer);
      const samples = prepared.samples;
      const sampleRate = prepared.sampleRate;
      drawWaveform(samples, sampleRate);
      const windowSize = 2048;
      const hopSize = 1024;
      const halfRate = sampleRate / 2;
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
              const frequency = detectPitch(frame, sampleRate, minimumFrequency, maximumFrequency, sensitivity, gate);
              if (frequency) {
                const midiNumber = Math.round(69 + 12 * Math.log2(frequency / tuning));
                if (midiNumber >= 0 && midiNumber <= 127) pitches[frameIndex] = midiNumber;
              }
            }
            const percent = frameCount ? Math.round(frameIndex / frameCount * 100) : 100;
            setStatus(message("analysing") + " · " + percent + "%", "busy");
            if (frameIndex < frameCount) window.setTimeout(processChunk, 0);
            else resolve();
          } catch (error) { reject(error); }
        };
        processChunk();
      });

      const notes = segmentPitches(pitches, sampleRate, hopSize, minimumDuration, tuning);
      if (!notes.length) {
        setStatus(message("noNotes"), "error");
        return;
      }
      fillResults(notes, buffer.duration, bpm);
      setStatus(message("done"), "success");
    } catch (error) {
      if (error.message === "too_long") setStatus(message("tooLong"), "error");
      else if (error.message === "unsupported") setStatus(message("noSupport"), "error");
      else if (error && (error.name === "EncodingError" || error.name === "NotSupportedError" || error.name === "DataError")) setStatus(message("decodeError"), "error");
      else {
        console.error("Audio-to-MIDI transcription failed", error);
        setStatus(message("error"), "error");
      }
    } finally {
      if (context && context.state !== "closed") {
        try { await context.close(); } catch {}
      }
      convertButton.disabled = !selectedFile;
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
    const rows = [["Note", "MIDI number", "Start (seconds)", "Duration (seconds)", "Frequency (Hz)"]];
    detectedNotes.forEach((note) => rows.push([note.name, note.pitch, note.start.toFixed(3), note.duration.toFixed(3), note.frequency.toFixed(2)]));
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