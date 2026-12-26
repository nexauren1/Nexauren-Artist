(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const language = document.documentElement.lang || "en";
  const translations = {
    en: {
      pitchBendNotes:"Notes with pitch bends",
      mpeSummary:"Expressive MIDI · per-note pitch movement",
      mpeNoBends:"No pitch bends were detected in this recording.",
      uploadTitle:"Drop an audio file here", uploadHint:"MP3, WAV, M4A, OGG or FLAC · 25 MB · 5 minutes", browse:"Choose audio", stemTitle:"Better results with separated tracks", stemText:"Choose one clear melody, voice or instrument at a time. Full songs with many layers may need a little editing after conversion.", stemAction:"Open Moises Web App", stemActionAlt:"Try StemConsole", stemPrivacy:"These are external services: your audio is uploaded to their servers for separation. Only upload music you own or have permission to process.", advancedSummary:"Optional settings — most people can leave these as they are", advancedHint:"Only change these if you understand note range, tuning or timing. The default settings are a good starting point.", stemUpload:"Choose separated tracks (up to 4)", stemHint:"Select the exported vocals, bass, guitar, piano or other stems. WAV is recommended.", stemSource:"Track", stemClear:"Clear separated tracks", stemSelected:"{count} separated track(s) selected: {files}", stemUse:"Separated tracks selected. The full-mix file will be ignored during conversion.", stemRemoved:"Separated tracks cleared.", stemMax:"Choose no more than four separated tracks at a time.", stemLimit:"Each stem must be 25 MB or less and the combined selection must be 60 MB or less.", stemNoPitch:"No pitched tracks selected. Choose vocals, bass, guitar, piano or other melodic stems; drums are not converted to pitched notes.", stemAnalysing:"Analysing separated track", stemNoNotes:"No stable notes found in {track}. It will be omitted from the MIDI.",
      localFile:"Your file stays on this device.", selected:"Selected audio", remove:"Remove file",
      settings:"Transcription settings", a4:"Tuning reference", low:"Lowest pitch to detect", high:"Highest pitch to detect",
      tempo:"MIDI tempo (BPM)", quantize:"Timing grid", quantizeOff:"Free timing", sixteenth:"1/16 note", eighth:"1/8 note", quarter:"1/4 note",
      sensitivity:"How easily a new note starts", gate:"How clearly a note must be heard", minLength:"Shortest note to keep",
      convert:"Create MIDI file", processing:"Analysing audio…", modelLoading:"Loading Spotify Basic Pitch model…", preparing:"Preparing audio at 22.05 kHz…", modelError:"Could not load the AI model. Check your internet connection and try again.", engine:"Conversion method", engineAuto:"Recommended · Multi-note + melody backup", engineSpotify:"Multi-note only", engineYin:"Single-melody mode", fallbackProcessing:"Using melody backup", fallbackUsed:"Spotify did not detect notes. The melody backup found results.", analysing:"Detecting simultaneous notes", results:"Transcription results",
      downloadMidi:"Download MIDI", downloadCsv:"Export note list (CSV)", preview:"Audio preview", waveform:"Waveform",
      notesDetected:"Notes detected", duration:"Audio duration", pitchRange:"Pitch range", noteTable:"Detected notes",
      note:"Note", start:"Start (s)", length:"Length (s)", frequency:"Frequency", activation:"Activation", noNotes:"No notes passed the current thresholds. Try lowering the thresholds or adjusting the note range.",
      ready:"Ready. Choose an audio recording to begin.", tooLarge:"The file is larger than 25 MB. Choose a smaller file.",
      badFile:"Choose an audio file in a supported format.", tooLong:"This version supports recordings up to 5 minutes.",
      decodeError:"The browser could not decode this audio. Try WAV or MP3.", noSupport:"Audio processing is not supported by this browser.",
      invalidRange:"The highest note must be above the lowest note.", error:"The audio could not be analysed. Try another file.",
      done:"MIDI file created. Review the detected notes, then export.", privacy:"Private by design", privacyText:"Audio is analysed on this device and is never uploaded. The AI model and runtime download on first use.",
      limits:"Best with a clear melody", limitsText:"A single voice or instrument gives the cleanest result. Full songs can contain overlapping notes that need a quick review after conversion.",
      steps:"How to use it", step1:"For a complete song, split the instruments with Moises Web or StemConsole first.", step2:"Upload up to four separated tracks (vocals, bass, guitar, piano or other).", step3:"Create and download one MIDI file with a separate track for each input.",
      emptyTable:"No notes to show yet.", tuning:"A4 reference pitch", noteCount:"notes", exportOptions:"Make it fit your track", exportTempo:"MIDI tempo", transpose:"Transpose", exportVelocity:"MIDI note strength", exportConfidence:"Ignore weak notes below", exportGrid:"Export timing", exportReady:"{count} notes ready for export.", exportNoNotes:"No notes remain with these export settings."
    },
    pt: {
      pitchBendNotes:"Notas com variação de afinação",
      mpeSummary:"MIDI expressivo · variação de afinação por nota",
      mpeNoBends:"Não foram detetadas variações de afinação nesta gravação.",
      uploadTitle:"Arrasta um áudio para aqui", uploadHint:"MP3, WAV, M4A, OGG ou FLAC · 25 MB · 5 minutos", browse:"Escolher áudio", stemTitle:"Melhores resultados com pistas separadas", stemText:"Para uma música completa, separa primeiro as pistas. O Basic Pitch funciona melhor com um instrumento de cada vez. Usa o Moises Web ou o StemConsole para criar pistas separadas e depois escolhe aqui voz, baixo, guitarra, piano ou outras pistas melódicas. Não incluas a bateria.", stemAction:"Abrir Moises Web App", stemActionAlt:"Experimentar o StemConsole", stemPrivacy:"Estes serviços são externos: o áudio é enviado para os servidores deles para ser separado. Carrega apenas músicas tuas ou que tenhas autorização para utilizar.", advancedSummary:"Definições opcionais — a maioria das pessoas pode deixar como está", advancedHint:"Altera apenas se perceberes o intervalo das notas, a afinação ou o ritmo. As opções iniciais são um bom ponto de partida.", stemUpload:"Escolher pistas separadas (até 4)", stemHint:"Seleciona as pistas exportadas de voz, baixo, guitarra, piano ou outros instrumentos. Recomendamos WAV.", stemSource:"Pista", stemClear:"Limpar pistas separadas", stemSelected:"{count} pista(s) separada(s) selecionada(s): {files}", stemUse:"Pistas separadas selecionadas. O ficheiro da mistura completa será ignorado na conversão.", stemRemoved:"Pistas separadas removidas.", stemMax:"Escolhe no máximo quatro pistas separadas de cada vez.", stemLimit:"Cada pista deve ter até 25 MB e a seleção total não pode ultrapassar 60 MB.", stemNoPitch:"Não selecionaste pistas melódicas. Escolhe voz, baixo, guitarra, piano ou outros instrumentos melódicos; a bateria não é convertida em notas.", stemAnalysing:"A analisar a pista separada", stemNoNotes:"Não foram encontradas notas estáveis em {track}. Esta pista será excluída do MIDI.",
      localFile:"O ficheiro permanece neste dispositivo.", selected:"Áudio selecionado", remove:"Remover ficheiro",
      settings:"Definições da transcrição", a4:"Referência de afinação", low:"Nota mais grave a detetar", high:"Nota mais aguda a detetar",
      tempo:"Tempo MIDI (BPM)", quantize:"Grelha rítmica", quantizeOff:"Tempo livre", sixteenth:"Semicolcheia (1/16)", eighth:"Colcheia (1/8)", quarter:"Semínima (1/4)",
      sensitivity:"Facilidade para iniciar uma nota", gate:"Clareza mínima para aceitar uma nota", minLength:"Nota mais curta a manter",
      convert:"Detetar notas e criar MIDI", processing:"A analisar o áudio…", modelLoading:"A carregar o modelo Spotify Basic Pitch…", preparing:"A preparar o áudio a 22,05 kHz…", modelError:"Não foi possível carregar o modelo de IA. Verifica a ligação à internet e tenta novamente.", engine:"Método de conversão", engineAuto:"Recomendado · várias notas + alternativa", engineSpotify:"Apenas várias notas", engineYin:"Modo de melodia simples", fallbackProcessing:"A utilizar o detetor alternativo", fallbackUsed:"O Spotify não detetou notas. A alternativa de melodia encontrou resultados.", analysing:"A detetar várias notas ao mesmo tempo", results:"Resultados da transcrição",
      downloadMidi:"Descarregar MIDI", downloadCsv:"Exportar lista de notas (CSV)", preview:"Pré-visualização do áudio", waveform:"Forma de onda",
      notesDetected:"Notas detetadas", duration:"Duração do áudio", pitchRange:"Extensão das notas", noteTable:"Notas detetadas",
      note:"Nota", start:"Início (s)", length:"Duração (s)", frequency:"Frequência", activation:"Ativação", noNotes:"Não foram detetadas notas com estes limiares. Experimenta reduzi-los ou ajustar o intervalo de notas.",
      ready:"Pronto. Escolhe um ficheiro de áudio para começar.", tooLarge:"O ficheiro ultrapassa 25 MB. Escolhe um ficheiro mais pequeno.",
      badFile:"Escolhe um ficheiro de áudio num formato compatível.", tooLong:"Esta versão aceita gravações até 5 minutos.",
      decodeError:"O navegador não conseguiu descodificar este áudio. Experimenta WAV ou MP3.", noSupport:"Este navegador não suporta o processamento de áudio.",
      invalidRange:"A nota mais aguda tem de ser superior à nota mais grave.", error:"Não foi possível analisar o áudio. Experimenta outro ficheiro.",
      done:"Ficheiro MIDI criado. Revê as notas detetadas e exporta.", privacy:"Privacidade desde o início", privacyText:"O áudio é analisado neste dispositivo e nunca é enviado para a Nexauren. O modelo e o motor de IA são descarregados na primeira utilização.",
      limits:"Melhores resultados com uma melodia clara", limitsText:"Uma voz ou um instrumento de cada vez costuma dar um resultado mais limpo. Músicas completas podem ter notas sobrepostas que precisam de uma revisão rápida.",
      steps:"Como utilizar", step1:"Para uma música completa, separa primeiro os instrumentos no Moises Web ou no StemConsole.", step2:"Carrega até quatro pistas separadas (voz, baixo, guitarra, piano ou outras).", step3:"Cria e descarrega um MIDI com uma faixa separada para cada pista.",
      emptyTable:"Ainda não existem notas para mostrar.", tuning:"Afinação de referência A4", noteCount:"notas", exportOptions:"Ajusta o MIDI à tua música", exportTempo:"Tempo do MIDI", transpose:"Transposição", exportVelocity:"Intensidade das notas", exportConfidence:"Ignorar notas fracas abaixo de", exportGrid:"Grelha de exportação", exportReady:"{count} notas prontas para exportar.", exportNoNotes:"Não restaram notas com estas definições de exportação."
    },
    es: {
      pitchBendNotes:"Notas con variación de afinación",
      mpeSummary:"MIDI expresivo · variación de afinación por nota",
      mpeNoBends:"No se detectaron variaciones de afinación en esta grabación.",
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
      tooLong:"Esta versión admite grabaciones de hasta 5 minutos.", decodeError:"El navegador no pudo decodificar el audio. Prueba WAV o MP3.",
      noSupport:"Este navegador no admite el procesamiento de audio.", invalidRange:"La nota más aguda debe ser superior a la más grave.",
      error:"No se pudo analizar el audio.", engine:"Motor de transcripción", engineAuto:"Automático · Spotify + alternativa", engineSpotify:"Solo Spotify Basic Pitch", engineYin:"Alternativa de melodía · YIN", fallbackProcessing:"Usando el detector alternativo", fallbackUsed:"Spotify no detectó notas. El detector alternativo encontró resultados.", done:"Archivo MIDI creado. Revisa las notas y expórtalo.",
      privacy:"Privacidad desde el diseño", privacyText:"El audio se analiza en el navegador. No se sube ningún archivo a Nexauren.",
      limits:"Transcripción polifónica", limitsText:"Spotify Basic Pitch detecta varias notas simultáneas. Funciona mejor con un instrumento a la vez; las mezclas completas aún pueden generar notas adicionales o perder algunas.",
      steps:"Cómo usarlo", step1:"Elige una grabación breve y limpia.", step2:"Ajusta el rango y el tempo.", step3:"Analiza y exporta el MIDI.",
      noteCount:"notas", emptyTable:"Todavía no hay notas."
    },
    fr: {
      pitchBendNotes:"Notes avec variation de hauteur",
      mpeSummary:"MIDI expressif · variation de hauteur par note",
      mpeNoBends:"Aucune variation de hauteur détectée dans cet enregistrement.",
      uploadTitle:"Dépose un fichier audio ici", uploadHint:"MP3, WAV, M4A, OGG ou FLAC · 25 Mo max.", browse:"Choisir un audio",
      localFile:"Le fichier reste sur cet appareil.", selected:"Audio sélectionné", remove:"Retirer le fichier",
      settings:"Paramètres de transcription", a4:"Référence de fréquence", low:"Note la plus basse", high:"Note la plus haute",
      tempo:"Tempo MIDI (BPM)", quantize:"Grille rythmique", quantizeOff:"Libre", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Seuil de début de note", gate:"Seuil d’activation de note", minLength:"Durée minimale de note",
      convert:"Détecter les notes et créer le MIDI", processing:"Analyse audio…", analysing:"Détection de notes simultanées", results:"Résultats de transcription",
      downloadMidi:"Télécharger le MIDI", downloadCsv:"Exporter la liste des notes (CSV)", preview:"Aperçu audio", waveform:"Forme d’onde",
      notesDetected:"Notes détectées", duration:"Durée audio", pitchRange:"Étendue des notes", noteTable:"Notes détectées",
      note:"Note", start:"Début (s)", length:"Durée (s)", frequency:"Fréquence", activation:"Activation", ready:"Prêt. Choisis un enregistrement mélodique.",
      tooLarge:"Le fichier dépasse 25 Mo.", badFile:"Choisis un fichier audio compatible.", tooLong:"Cette version accepte les enregistrements de 5 minutes maximum.",
      decodeError:"Le navigateur ne peut pas décoder cet audio. Essaie WAV ou MP3.", noSupport:"Ce navigateur ne prend pas en charge le traitement audio.",
      invalidRange:"La note la plus haute doit dépasser la plus basse.", error:"Impossible d’analyser l’audio.", engine:"Moteur de transcription", engineAuto:"Automatique · Spotify + solution de secours", engineSpotify:"Spotify Basic Pitch uniquement", engineYin:"Solution mélodie · YIN", fallbackProcessing:"Utilisation du détecteur de secours", fallbackUsed:"Spotify n’a détecté aucune note. Le détecteur de secours a trouvé des résultats.", done:"Fichier MIDI créé. Vérifie les notes avant l’export.",
      noNotes:"Aucune note stable détectée. Essaie un enregistrement plus propre ou ajuste la plage.", privacy:"Conçu pour la confidentialité",
      privacyText:"L’audio est analysé dans ton navigateur. Aucun fichier n’est envoyé à Nexauren.",
      limits:"Transcription polyphonique", limitsText:"Spotify Basic Pitch détecte plusieurs notes simultanées. Il fonctionne mieux avec un instrument à la fois ; les mixages complets peuvent encore produire des notes en trop ou en manquer.",
      steps:"Mode d’emploi", step1:"Choisis un enregistrement court et clair.", step2:"Règle la plage de notes et le tempo.", step3:"Analyse, vérifie et exporte le MIDI.",
      noteCount:"notes", emptyTable:"Aucune note à afficher."
    },
    id: {
      pitchBendNotes:"Nada dengan perubahan nada",
      mpeSummary:"MIDI ekspresif · perubahan nada per not",
      mpeNoBends:"Tidak ada perubahan nada yang terdeteksi dalam rekaman ini.",
      uploadTitle:"Letakkan file audio di sini", uploadHint:"MP3, WAV, M4A, OGG atau FLAC · maks. 25 MB", browse:"Pilih audio",
      localFile:"File tetap berada di perangkat ini.", selected:"Audio dipilih", remove:"Hapus file",
      settings:"Pengaturan transkripsi", a4:"Referensi frekuensi", low:"Nada terendah", high:"Nada tertinggi",
      tempo:"Tempo MIDI (BPM)", quantize:"Grid ritme", quantizeOff:"Bebas", sixteenth:"1/16", eighth:"1/8", quarter:"1/4",
      sensitivity:"Ambang awal nada", gate:"Ambang aktivasi nada", minLength:"Durasi nada minimum",
      convert:"Deteksi nada dan buat MIDI", processing:"Menganalisis audio…", analysing:"Mendeteksi beberapa nada sekaligus", results:"Hasil transkripsi",
      downloadMidi:"Unduh MIDI", downloadCsv:"Ekspor daftar nada (CSV)", preview:"Pratinjau audio", waveform:"Gelombang audio",
      notesDetected:"Nada terdeteksi", duration:"Durasi audio", pitchRange:"Rentang nada", noteTable:"Nada terdeteksi",
      note:"Nada", start:"Mulai (d)", length:"Durasi (d)", frequency:"Frekuensi", activation:"Aktivasi", ready:"Siap. Pilih rekaman melodi untuk memulai.",
      tooLarge:"File melebihi 25 MB.", badFile:"Pilih file audio yang didukung.", tooLong:"Versi ini mendukung rekaman hingga 5 menit.",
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
  const stemFileInput = $("midi-stems-files");
  const stemStatus = $("midi-stems-status");
  const stemClearButton = $("midi-stems-clear");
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
  let selectedStemFiles = [];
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
  function updateConvertAvailability() {
    convertButton.disabled = !selectedFile && selectedStemFiles.length === 0;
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
    updateConvertAvailability();
    setStatus(selectedStemFiles.length ? (selectedStemFiles.length + " separated tracks ready. They will be used instead of the full mix.") : message("ready"), "info");
    fileInput.value = "";
  }

  function chooseStemFiles(files) {
    const selected = Array.from(files || []);
    if (!selected.length) return;
    const allowed = /\.(mp3|wav|m4a|aac|ogg|oga|flac|webm)$/i;
    if (selected.length > 4) {
      setStatus(message("stemMax"), "error");
      return;
    }
    if (selected.some((file) => !(file.type && file.type.startsWith("audio/")) && !allowed.test(file.name || ""))) {
      setStatus(message("badFile"), "error");
      return;
    }
    if (selected.some((file) => file.size > 25 * 1024 * 1024) || selected.reduce((sum, file) => sum + file.size, 0) > 60 * 1024 * 1024) {
      setStatus(message("stemLimit"), "error");
      return;
    }
    selectedStemFiles = selected;
    outputBaseName = getStemDisplayName(selected[0]).toLowerCase().replace(/[^a-z0-9-_]+/g, "-") || "nexauren-stems";
    stemStatus.textContent = message("stemSelected").replace("{count}", String(selected.length)).replace("{files}", selected.map((file) => file.name).join(", "));
    stemClearButton.disabled = false;
    updateConvertAvailability();
    results.hidden = true;
    detectedNotes = [];
    $("midi-download").disabled = true;
    $("midi-csv").disabled = true;
    setStatus(message("stemUse"), "info");
    stemFileInput.value = "";
  }

  fileInput.addEventListener("change", () => chooseFile(fileInput.files && fileInput.files[0]));
  stemFileInput.addEventListener("change", () => chooseStemFiles(stemFileInput.files));
  stemClearButton.addEventListener("click", () => {
    selectedStemFiles = [];
    stemStatus.textContent = message("stemHint");
    stemClearButton.disabled = true;
    updateConvertAvailability();
    results.hidden = true;
    detectedNotes = [];
    $("midi-download").disabled = true;
    $("midi-csv").disabled = true;
    setStatus(selectedFile ? message("ready") : message("stemRemoved"), "info");
  });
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
    updateConvertAvailability();
    detectedNotes = [];
    setStatus(selectedStemFiles.length ? (selectedStemFiles.length + " separated tracks ready.") : message("ready"), "info");
  });

  function drawWaveform(source, sampleRate) {
    const canvas = waveform;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const width = Math.max(320, Math.floor(rect.width || 600));
    const height = 68;
    const isAudioBuffer = source && typeof source.getChannelData === "function";
    const channels = isAudioBuffer
      ? Array.from({ length: source.numberOfChannels }, (_, index) => source.getChannelData(index))
      : null;
    const sourceLength = source.length;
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
    ctx.strokeStyle = "#9ce4cb";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < width; x++) {
      const start = Math.floor(x * sourceLength / width);
      const end = Math.max(start + 1, Math.min(sourceLength, Math.floor((x + 1) * sourceLength / width)));
      const stride = Math.max(1, Math.floor((end - start) / 256));
      let low = 1, high = -1;
      for (let i = start; i < end; i += stride) {
        let value;
        if (isAudioBuffer) {
          value = 0;
          for (let channel = 0; channel < channels.length; channel++) value += channels[channel][i] || 0;
          value /= Math.max(1, channels.length);
        } else {
          value = source[i];
        }
        if (value < low) low = value;
        if (value > high) high = value;
      }
      const mid = height / 2;
      ctx.moveTo(x + .5, mid + low * height * .43);
      ctx.lineTo(x + .5, mid + high * height * .43);
    }
    ctx.stroke();
  }

  async function decodeAndPrepareAudio(buffer, startSeconds = 0, endSeconds = buffer.duration) {
    const safeStart = Math.max(0, Math.min(buffer.duration, Number(startSeconds) || 0));
    const safeEnd = Math.max(safeStart, Math.min(buffer.duration, Number(endSeconds) || buffer.duration));
    const firstSample = Math.max(0, Math.min(buffer.length - 1, Math.floor(safeStart * buffer.sampleRate)));
    const lastSample = Math.max(firstSample + 1, Math.min(buffer.length, Math.ceil(safeEnd * buffer.sampleRate)));
    const segmentLength = lastSample - firstSample;
    const channels = [];
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      channels.push(buffer.getChannelData(channel));
    }

    const mono = new Float32Array(segmentLength);
    const channelEnergy = new Float64Array(channels.length);
    let mixEnergy = 0;
    const channelGain = 1 / Math.max(1, channels.length);
    for (let i = 0; i < segmentLength; i++) {
      const sourceIndex = firstSample + i;
      let sample = 0;
      for (let channel = 0; channel < channels.length; channel++) {
        const value = channels[channel][sourceIndex];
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
        for (let i = 0; i < mono.length; i++) mono[i] = channels[strongestChannel][firstSample + i];
      }
    }

    if (buffer.sampleRate === MODEL_SAMPLE_RATE) {
      return { samples: mono, sampleRate: MODEL_SAMPLE_RATE };
    }

    const segmentDuration = mono.length / buffer.sampleRate;
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (OfflineContext) {
      const outputLength = Math.max(1, Math.ceil(segmentDuration * MODEL_SAMPLE_RATE));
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
        if (!module.BasicPitch || !module.outputToNotesPoly || !module.noteFramesToTime || !module.addPitchBendsToNoteEvents) {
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

  async function transcribeBasicPitchBuffer(buffer, settings, onProgress) {
    const { module, engine } = await getBasicPitchEngine();
    const sampleRate = MODEL_SAMPLE_RATE;
    const chunkSeconds = 60;
    const overlapSeconds = 5;
    const strideSeconds = chunkSeconds - overlapSeconds;
    const chunks = [];
    for (let start = 0; start < buffer.duration; start += strideSeconds) {
      const end = Math.min(buffer.duration, start + chunkSeconds);
      chunks.push({ start, end });
      if (end >= buffer.duration) break;
    }

    const notes = [];
    for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
      const chunk = chunks[chunkIndex];
      // Decode, downmix and resample only this window instead of copying the
      // full song into another in-memory audio buffer.
      const prepared = await decodeAndPrepareAudio(buffer, chunk.start, chunk.end);
      const chunkAudio = prepared.samples;
      const chunkDuration = chunkAudio.length / sampleRate;
      const frames = [];
      const onsets = [];
      const contours = [];

      await engine.evaluateModel(
        chunkAudio,
        (frameBatch, onsetBatch, contourBatch) => {
          for (let index = 0; index < frameBatch.length; index++) frames.push(frameBatch[index]);
          for (let index = 0; index < onsetBatch.length; index++) onsets.push(onsetBatch[index]);
          for (let index = 0; index < (contourBatch || []).length; index++) contours.push(contourBatch[index]);
        },
        (percent) => {
          const chunkProgress = Math.max(0, Math.min(1, Number(percent) || 0));
          const progress = ((chunkIndex + chunkProgress) / chunks.length) * 100;
          onProgress(Math.round(Math.max(0, Math.min(100, progress))));
        }
      );

      const minimumNoteFrames = Math.max(5, Math.round(settings.minimumDuration * (MODEL_SAMPLE_RATE / 256)));
      const noteFrames = module.outputToNotesPoly(
        frames,
        onsets,
        settings.onsetThreshold,
        settings.frameThreshold,
        minimumNoteFrames,
        false,
        settings.maximumFrequency,
        settings.minimumFrequency
      );
      const expressiveNoteFrames = module.addPitchBendsToNoteEvents(contours, noteFrames);
      const timedNotes = module.noteFramesToTime(expressiveNoteFrames);
      const maximumNoteDuration = settings.separatedStems
        ? Math.min(24, Math.max(8, chunkDuration * 0.4))
        : Math.min(8, Math.max(3, chunkDuration * 0.25));

      timedNotes.forEach((note) => {
        const pitch = Number(note.pitchMidi);
        const localStart = Number(note.startTimeSeconds);
        const duration = Number(note.durationSeconds);
        const frequency = Number.isInteger(pitch) ? settings.tuning * Math.pow(2, (pitch - 69) / 12) : NaN;
        const amplitude = Number(note.amplitude);
        if (
          !Number.isInteger(pitch) || pitch < 0 || pitch > 127 ||
          !Number.isFinite(localStart) || localStart < 0 || localStart >= chunkDuration ||
          !Number.isFinite(duration) || duration < settings.minimumDuration * 0.65 || duration > maximumNoteDuration ||
          localStart + duration > chunkDuration + 0.15 ||
          !Number.isFinite(frequency) ||
          frequency < settings.minimumFrequency * 0.98 || frequency > settings.maximumFrequency * 1.02
        ) return;

        const start = chunk.start + localStart;
        const end = Math.min(buffer.duration, start + duration);
        if (end <= start) return;
        notes.push({
          pitch,
          name: getNoteName(pitch),
          start,
          end,
          duration: end - start,
          frequency,
          amplitude: Number.isFinite(amplitude) ? Math.max(0, Math.min(1, amplitude)) : 0,
          pitchBends: Array.isArray(note.pitchBends) ? note.pitchBends.slice() : [],
          chunkIndex
        });
      });
    }

    // Only deduplicate likely repeats reported by two overlapping chunks.
    // Keep repeated notes from the same chunk as separate MIDI attacks.
    notes.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
    const merged = [];
    const lastByPitch = new Map();
    for (const note of notes) {
      const previous = lastByPitch.get(note.pitch);
      const isChunkDuplicate = previous &&
        previous.chunkIndex !== note.chunkIndex &&
        Math.abs(note.start - previous.start) <= 0.15;
      if (isChunkDuplicate) {
        if (note.end > previous.end) previous.end = note.end;
        previous.duration = previous.end - previous.start;
        previous.amplitude = Math.max(previous.amplitude, note.amplitude);
      } else {
        merged.push(note);
        lastByPitch.set(note.pitch, note);
      }
    }
    merged.forEach((note) => { delete note.chunkIndex; });
    return { notes: merged.sort((a, b) => a.start - b.start || a.pitch - b.pitch) };
  }

  function getStemDisplayName(file) {
    return (file.name || "Audio track")
      .replace(/\.[^.]+$/, "")
      .replace(/^\d+[ ._-]*/, "")
      .replace(/[_-]+/g, " ")
      .trim()
      .slice(0, 32) || "Audio track";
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

  function hasPitchBend(note) {
    return Array.isArray(note.pitchBends) && note.pitchBends.some((value) => Number.isFinite(Number(value)) && Math.abs(Number(value)) >= 1);
  }

  function pitchBendMessage(value, channel) {
    // Basic Pitch values are one-third-semitone units; each MPE member uses a +/-12 semitone range.
    const normalized = Math.max(-1, Math.min(1, Number(value) / 36));
    const bend14 = normalized < 0 ? Math.round(8192 + normalized * 8192) : Math.round(8192 + normalized * 8191);
    return [0xE0 | channel, bend14 & 0x7F, (bend14 >> 7) & 0x7F];
  }

  function makeMidi(notes, bpm, quantize) {
    const ppq=480, ticksPerSecond=bpm*ppq/60, grid=quantize?Number(quantize):0;
    const groups=new Map();
    notes.forEach((note)=>{const name=String(note.trackName||"Nexauren Audio").slice(0,48);if(!groups.has(name))groups.set(name,[]);groups.get(name).push(note);});
    const useMpe=notes.some(hasPitchBend), memberChannelByNote=new Map();
    let mpeOverflow=0;
    if(useMpe){
      // Allocate member channels globally across tracks: pitch bend is channel-wide, not note-local.
      const activeChannels=new Array(15).fill(null);
      const ordered=notes.map((note)=>({note,startTick:Math.max(0,Math.round(note.start*ticksPerSecond)),endTick:Math.max(1,Math.round(note.end*ticksPerSecond))})).sort((a,b)=>a.startTick-b.startTick||a.endTick-b.endTick);
      for(const item of ordered){
        for(let i=0;i<activeChannels.length;i++)if(activeChannels[i]&&activeChannels[i].endTick<item.startTick)activeChannels[i]=null;
        const available=activeChannels.findIndex((active)=>active===null);
        if(available>=0){memberChannelByNote.set(item.note,available+1);activeChannels[available]={endTick:item.endTick};}
        else{memberChannelByNote.set(item.note,0);mpeOverflow++;}
      }
    }
    const parts=[],trackCount=groups.size+1;
    parts.push(new Uint8Array([
      0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06,
      0x00, 0x01, (trackCount >> 8) & 255, trackCount & 255, 0x01, 0xe0
    ]));
    function appendTrack(bytes){const length=bytes.length;parts.push(new Uint8Array([0x4d,0x54,0x72,0x6b,(length>>>24)&255,(length>>>16)&255,(length>>>8)&255,length&255]));parts.push(new Uint8Array(bytes));}
    const conductor=[],conductorName=Array.from("Nexauren Artist").map((character)=>character.charCodeAt(0));
    conductor.push(0,0xff,0x03,...encodeVariableLength(conductorName.length),...conductorName);
    const microseconds=Math.round(60000000/bpm);
    conductor.push(0,0xff,0x51,0x03,(microseconds>>16)&255,(microseconds>>8)&255,microseconds&255);
    conductor.push(0,0xff,0x58,0x04,0x04,0x02,0x18,0x08);
    if(useMpe){
      // Lower Zone: manager channel 1 plus 15 member channels (2–16).
      conductor.push(0,0xB0,101,0,0,0xB0,100,6,0,0xB0,6,15,0,0xB0,101,127,0,0xB0,100,127);
      // RPN 0 sets +/-12-semitone pitch-bend sensitivity on each member channel.
      for(let channel=1;channel<16;channel++){const status=0xB0|channel;conductor.push(0,status,101,0,0,status,100,0,0,status,6,12,0,status,38,0,0,status,101,127,0,status,100,127);}
    }
    conductor.push(0,0xff,0x2f,0);appendTrack(conductor);
    let legacyChannel=0;
    for(const [name,trackNotes] of groups){
      const safeName=Array.from(name.replace(/[^\x20-\x7e]/g,"").slice(0,80)).map((character)=>character.charCodeAt(0));
      const track=[];track.push(0,0xff,0x03,...encodeVariableLength(safeName.length),...safeName);
      const events=[];
      trackNotes.forEach((note)=>{
        let startTick=Math.max(0,Math.round(note.start*ticksPerSecond)),endTick=Math.max(startTick+1,Math.round(note.end*ticksPerSecond));
        if(grid){startTick=Math.round(startTick/grid)*grid;endTick=Math.max(startTick+grid,Math.round(endTick/grid)*grid);}
        const channel=useMpe?(memberChannelByNote.get(note)??0):legacyChannel;
        const velocity=Math.max(1,Math.min(127,Math.round((Number(note.amplitude)||0.75)*127)));
        if(useMpe&&hasPitchBend(note)){note.pitchBends.forEach((bend,index)=>{const fraction=index/Math.max(1,note.pitchBends.length);const tick=Math.min(endTick-1,startTick+Math.round((endTick-startTick)*fraction));events.push({tick,order:index===0?1:2,data:pitchBendMessage(bend,channel)});});}
        events.push({tick:startTick,order:3,data:[0x90|channel,note.pitch,velocity]});
        events.push({tick:endTick,order:0,data:[0x80|channel,note.pitch,0]});
        if(useMpe&&hasPitchBend(note))events.push({tick:endTick,order:1,data:pitchBendMessage(0,channel)});
      });
      events.sort((a,b)=>a.tick-b.tick||a.order-b.order);
      let previousTick=0;events.forEach((event)=>{track.push(...encodeVariableLength(Math.max(0,event.tick-previousTick)),...event.data);previousTick=event.tick;});
      track.push(0,0xff,0x2f,0);appendTrack(track);legacyChannel=(legacyChannel+1)%16;
    }
    const blob=new Blob(parts,{type:"audio/midi"});blob.mpeOverflow=mpeOverflow;return blob;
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

    let lowestPitch = 127, highestPitch = 0;
    for (const note of notes) {
      if (note.pitch < lowestPitch) lowestPitch = note.pitch;
      if (note.pitch > highestPitch) highestPitch = note.pitch;
    }
    const minPitch = Math.max(0, lowestPitch - 2);
    const maxPitch = Math.min(127, highestPitch + 2);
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
    const visualStride = Math.max(1, Math.ceil(notes.length / 20000));
    notes.forEach((note, noteIndex) => {
      if (noteIndex % visualStride !== 0) return;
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

  function getMidiExportNotes() {
    if (!detectedNotes.length) return [];
    const transpose = Number($("midi-export-transpose")?.value) || 0;
    const velocity = Math.max(1, Math.min(127, Number($("midi-export-velocity")?.value) || 100));
    const confidence = Math.max(0, Math.min(60, Number($("midi-export-confidence")?.value) || 0));
    const bpm = Math.max(40, Math.min(240, Number($("midi-output-bpm")?.value) || Number($("midi-bpm")?.value) || 120));
    const grid = Number($("midi-export-quantize")?.value) || 0;
    const secondsPerGrid = grid ? (grid * 60 / (bpm * 480)) : 0;
    return detectedNotes.filter(note => {
      const pitch = Number(note.pitch) + transpose;
      return Number(note.amplitude || 0) * 100 >= confidence && pitch >= 0 && pitch <= 127;
    }).map(note => {
      const pitch = Number(note.pitch) + transpose;
      let start = Number(note.start) || 0;
      let end = Number(note.end) || (start + Math.max(0.02, Number(note.duration) || 0.1));
      if (secondsPerGrid > 0) {
        start = Math.round(start / secondsPerGrid) * secondsPerGrid;
        end = Math.max(start + secondsPerGrid, Math.round(end / secondsPerGrid) * secondsPerGrid);
      }
      return {
        ...note,
        pitch,
        name: getNoteName(pitch),
        start,
        end,
        duration: Math.max(0.01, end - start),
        frequency: Number(note.frequency || 0) * Math.pow(2, transpose / 12),
        amplitude: velocity / 127
      };
    }).sort((a,b) => a.start - b.start || a.pitch - b.pitch);
  }

  function updateMidiExportOptions() {
    if (!detectedNotes.length) return;
    const velocity = Number($("midi-export-velocity")?.value) || 100;
    const confidence = Number($("midi-export-confidence")?.value) || 0;
    if ($("midi-export-velocity-value")) $("midi-export-velocity-value").textContent = String(velocity);
    if ($("midi-export-confidence-value")) $("midi-export-confidence-value").textContent = confidence + "%";
    const selected = getMidiExportNotes();
    const count = $("midi-export-count");
    if (count) count.textContent = message(selected.length ? "exportReady" : "exportNoNotes").replace("{count}", String(selected.length));
    $("midi-download").disabled = selected.length === 0;
    $("midi-csv").disabled = selected.length === 0;
  }

  function fillResults(notes, duration, bpm) {
    detectedNotes = notes;
    audioDuration = duration;
    results.hidden = false;
    $("midi-note-count").textContent = String(notes.length);
    $("midi-audio-duration").textContent = duration.toFixed(1) + " s";
    let lowestPitch = 127, highestPitch = 0;
    for (const note of notes) {
      if (note.pitch < lowestPitch) lowestPitch = note.pitch;
      if (note.pitch > highestPitch) highestPitch = note.pitch;
    }
    $("midi-pitch-range").textContent = getNoteName(lowestPitch) + " – " + getNoteName(highestPitch);
    const expressiveCount = notes.filter(hasPitchBend).length;
    const expressionSummary = $("midi-expression-summary");
    if (expressionSummary) expressionSummary.textContent = expressiveCount
      ? message("mpeSummary") + " · " + expressiveCount + " " + message("pitchBendNotes")
      : message("mpeNoBends");
    const exportBpm = Number($("midi-output-bpm")?.value) || bpm;
    if ($("midi-output-bpm")) $("midi-output-bpm").value = String(Math.max(40, Math.min(240, exportBpm)));
    if ($("midi-export-quantize")) $("midi-export-quantize").value = $("midi-quantize")?.value || "0";
    drawPianoRoll(notes, duration, exportBpm);
    updateMidiExportOptions();
    tableBody.replaceChildren();
    notes.slice(0, 80).forEach((note) => {
      const row = document.createElement("tr");
      [note.trackName || "Audio", note.name, note.start.toFixed(2), note.duration.toFixed(2), note.frequency.toFixed(1) + " Hz", Math.round(note.amplitude * 100) + "%"].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      tableBody.appendChild(row);
    });
    if (notes.length > 80) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.textContent = "+" + (notes.length - 80) + " more notes";
      row.appendChild(cell);
      tableBody.appendChild(row);
    }
    $("midi-download").disabled = false;
    $("midi-csv").disabled = false;
  }

  convertButton.addEventListener("click", async () => {
    const usingSeparatedStems = selectedStemFiles.length > 0;
    const candidateFiles = usingSeparatedStems ? selectedStemFiles : (selectedFile ? [selectedFile] : []);
    const percussionPattern = /drum|bateria|percuss|kick|snare|hi[ _-]?hat|cymbal|chimbal|pratos?/i;
    const skippedPercussion = candidateFiles.filter((file) => percussionPattern.test(file.name || ""));
    const filesToProcess = candidateFiles.filter((file) => !percussionPattern.test(file.name || ""));
    if (!filesToProcess.length) {
      setStatus(message("stemNoPitch"), "error");
      return;
    }

    const minimumFrequency = Number($("midi-low").value);
    const maximumFrequency = Number($("midi-high").value);
    const tuning = Number($("midi-a4").value) || 440;
    const bpm = Math.max(40, Math.min(240, Number($("midi-bpm").value) || 120));
    const onsetThreshold = Math.max(0.05, Math.min(0.9, Number($("midi-sensitivity").value) || 0.25));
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
    stemClearButton.disabled = true;
    fileInput.disabled = true;
    stemFileInput.disabled = true;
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
      context = new AudioContextClass();
      const allNotes = [];
      let duration = 0;
      let sourceLabel = engineMode === "yin" ? "YIN melody" : "Spotify Basic Pitch";
      const settings = { minimumFrequency, maximumFrequency, tuning, onsetThreshold, frameThreshold, minimumDuration, separatedStems: usingSeparatedStems };

      for (let index = 0; index < filesToProcess.length; index++) {
        const file = filesToProcess[index];
        const trackName = getStemDisplayName(file);
        const trackPrefix = usingSeparatedStems ? (trackName + " · " + (index + 1) + "/" + filesToProcess.length) : trackName;
        setStatus((usingSeparatedStems ? message("stemAnalysing") + " " + trackPrefix : message("preparing")), "busy");
        const buffer = await context.decodeAudioData(await file.arrayBuffer());
        if (buffer.duration > 300) throw new Error("too_long");
        if (index === 0) drawWaveform(buffer, buffer.sampleRate);
        duration = Math.max(duration, buffer.duration);

        let trackNotes = [];
        if (engineMode === "yin") {
          const prepared = await decodeAndPrepareAudio(buffer);
          trackNotes = await runYinFallback(prepared.samples, prepared.sampleRate, minimumFrequency, maximumFrequency, tuning, minimumDuration);
          sourceLabel = "YIN melody";
        } else {
          try {
            const result = await transcribeBasicPitchBuffer(buffer, settings, (percent) => {
              const overall = 8 + ((index + percent / 100) / filesToProcess.length) * 87;
              setProgress(overall);
              setStatus(message("analysing") + " · " + (index + 1) + "/" + filesToProcess.length + " · " + percent + "%", "busy");
            });
            trackNotes = result.notes;
            if (!trackNotes.length && !usingSeparatedStems && engineMode === "auto") {
              sourceLabel = "YIN melody backup";
              const prepared = await decodeAndPrepareAudio(buffer);
              setStatus(message("fallbackProcessing"), "busy");
              trackNotes = await runYinFallback(prepared.samples, prepared.sampleRate, minimumFrequency, maximumFrequency, tuning, minimumDuration);
            }
          } catch (error) {
            if (!usingSeparatedStems && engineMode === "auto") {
              sourceLabel = "YIN melody backup";
              const prepared = await decodeAndPrepareAudio(buffer);
              setStatus(message("fallbackProcessing"), "busy");
              trackNotes = await runYinFallback(prepared.samples, prepared.sampleRate, minimumFrequency, maximumFrequency, tuning, minimumDuration);
            } else {
              throw error;
            }
          }
        }

        for (const note of trackNotes) {
          note.trackName = trackName;
          allNotes.push(note);
        }
        if (!trackNotes.length) {
          setStatus(message("stemNoNotes").replace("{track}", trackName), "busy");
        }
      }

      if (!allNotes.length) {
        setStatus(message("noNotes"), "error");
        return;
      }

      fillResults(allNotes, duration, bpm);
      window.NEXAUREN_ANALYTICS?.track?.("midi_conversion_complete", { note_count: allNotes.length, duration_seconds: Math.round(duration) });
      const trackCount = new Set(allNotes.map((note) => note.trackName)).size;
      const summary = allNotes.length + " notes across " + trackCount + " MIDI track(s)";
      const percussionNote = skippedPercussion.length ? " · percussion skipped" : "";
      setStatus(message("done") + " · " + summary + percussionNote + " · " + sourceLabel, "success");
    } catch (error) {
      if (error && error.message === "too_long") setStatus(message("tooLong"), "error");
      else if (error && error.message === "unsupported") setStatus(message("noSupport"), "error");
      else if (error && error.name && ["EncodingError", "NotSupportedError", "DataError"].includes(error.name)) setStatus(message("decodeError"), "error");
      else if (error && (error.message === "basic_pitch_exports_missing" || error.name === "TypeError" || error.name === "NetworkError")) {
        console.error("Spotify Basic Pitch could not be loaded", error);
        setStatus(message("modelError"), "error");
      } else {
        console.error("Audio-to-MIDI transcription failed", error);
        setStatus(message("error") + " · " + (error && error.message ? error.message : "unknown"), "error");
      }
    } finally {
      if (context && context.state !== "closed") {
        try { await context.close(); } catch {}
      }
      convertButton.disabled = !selectedFile && selectedStemFiles.length === 0;
      $("midi-remove").disabled = !selectedFile;
      stemClearButton.disabled = selectedStemFiles.length === 0;
      fileInput.disabled = false;
      stemFileInput.disabled = false;
      dropzone.classList.remove("is-processing");
      convertButton.textContent = originalButtonText;
    }
  });

  function updateExportPreview() {
    updateMidiExportOptions();
    if (!results.hidden && detectedNotes.length) {
      const bpm = Math.max(40, Math.min(240, Number($("midi-output-bpm")?.value) || 120));
      const exportNotes = getMidiExportNotes();
      drawPianoRoll(exportNotes.length ? exportNotes : detectedNotes, audioDuration, bpm);
    }
  }

  ["midi-export-transpose","midi-export-velocity","midi-export-confidence","midi-export-quantize","midi-output-bpm"].forEach(id => {
    $(id)?.addEventListener("input", updateExportPreview);
    $(id)?.addEventListener("change", updateExportPreview);
  });

  $("midi-download").addEventListener("click", () => {
    const exportNotes = getMidiExportNotes();
    if (!exportNotes.length) { setStatus(message("exportNoNotes"), "error"); return; }
    const bpm = Math.max(40, Math.min(240, Number($("midi-output-bpm")?.value) || 120));
    const midi = makeMidi(exportNotes, bpm, 0);
    downloadBlob(midi, outputBaseName + "-nexauren.mid");
    if (midi.mpeOverflow) setStatus(message("done") + " · MPE expression was limited on " + midi.mpeOverflow + " overlapping note(s).", "success");
    window.NEXAUREN_ANALYTICS?.track?.("midi_export", { note_count: exportNotes.length });
  });

  $("midi-csv").addEventListener("click", () => {
    const exportNotes = getMidiExportNotes();
    if (!exportNotes.length) { setStatus(message("exportNoNotes"), "error"); return; }
    const rows = [["Track", "Note", "MIDI number", "Start (seconds)", "Duration (seconds)", "Frequency (Hz)", "Velocity", "Pitch bend samples (1/3 semitone)"]];
    exportNotes.forEach(note => rows.push([note.trackName || "Audio", note.name, note.pitch, note.start.toFixed(3), note.duration.toFixed(3), note.frequency.toFixed(2), Math.round(note.amplitude * 127), Array.isArray(note.pitchBends) ? note.pitchBends.join(" ") : ""]));
    const csv = rows.map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(",")).join("\r\n");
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
      const bpm = Math.max(40, Math.min(240, Number($("midi-output-bpm")?.value) || Number($("midi-bpm").value) || 120));
      const exportNotes = getMidiExportNotes();
      drawPianoRoll(exportNotes.length ? exportNotes : detectedNotes, audioDuration, bpm);
    }
  });
  window.addEventListener("beforeunload", () => revoke(previewUrl));
  setStatus(message("ready"), "info");
})();