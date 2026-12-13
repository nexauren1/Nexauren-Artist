(() => {
  "use strict";

  const panels = Array.from(document.querySelectorAll("[data-panel]"));
  const workspace = document.getElementById("tool-workspace");
  const workspaceEmpty = document.getElementById("workspace-empty");

  function openTool(name) {
    let found = false;
    panels.forEach((panel) => {
      const active = panel.dataset.panel === name;
      panel.hidden = !active;
      if (active) found = true;
    });
    workspaceEmpty.hidden = found;
    if (found) {
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.querySelectorAll("[data-open-tool]").forEach((button) => {
    button.addEventListener("click", () => openTool(button.dataset.openTool));
  });
  document.querySelectorAll("[data-close-tool]").forEach((button) => {
    button.addEventListener("click", () => {
      panels.forEach((panel) => { panel.hidden = true; });
      workspaceEmpty.hidden = false;
    });
  });

  // Lyrics Studio: drafts remain in this browser until account-based saving is added.
  const STORAGE_KEY = "nexauren-artist-lyrics-v1";
  const titleInput = document.getElementById("lyrics-title");
  const contentInput = document.getElementById("lyrics-content");
  const languageInput = document.getElementById("lyrics-language");
  const draftPicker = document.getElementById("draft-picker");
  const lyricsFeedback = document.getElementById("lyrics-feedback");
  const wordCount = document.getElementById("word-count");
  let currentDraftId = null;

  function loadDrafts() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function storeDrafts(drafts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
      return true;
    } catch {
      lyricsFeedback.textContent = "This browser could not save the draft. Check available device storage.";
      return false;
    }
  }

  function updateWordCount() {
    const text = contentInput.value.trim();
    const count = text ? text.split(/\s+/).length : 0;
    wordCount.textContent = count + (count === 1 ? " word" : " words");
  }

  function refreshDraftPicker(selectedId = "") {
    const drafts = loadDrafts();
    draftPicker.replaceChildren();
    const newOption = document.createElement("option");
    newOption.value = "";
    newOption.textContent = "New draft";
    draftPicker.append(newOption);

    drafts.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    drafts.forEach((draft) => {
      const option = document.createElement("option");
      option.value = draft.id;
      option.textContent = draft.title || "Untitled draft";
      draftPicker.append(option);
    });
    draftPicker.value = selectedId;
  }

  function clearLyricsEditor() {
    currentDraftId = null;
    titleInput.value = "";
    contentInput.value = "";
    languageInput.value = "en";
    draftPicker.value = "";
    updateWordCount();
    lyricsFeedback.textContent = "New draft. It will be saved only in this browser.";
  }

  function loadSelectedDraft(id) {
    if (!id) {
      clearLyricsEditor();
      return;
    }
    const draft = loadDrafts().find((item) => item.id === id);
    if (!draft) return;
    currentDraftId = draft.id;
    titleInput.value = draft.title || "";
    contentInput.value = draft.content || "";
    languageInput.value = draft.language || "en";
    updateWordCount();
    lyricsFeedback.textContent = "Draft opened from this browser's local storage.";
  }

  function saveCurrentDraft() {
    const drafts = loadDrafts();
    const now = new Date().toISOString();
    const draft = {
      id: currentDraftId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title: titleInput.value.trim() || "Untitled draft",
      content: contentInput.value,
      language: languageInput.value,
      updatedAt: now
    };
    const index = drafts.findIndex((item) => item.id === draft.id);
    if (index >= 0) drafts[index] = draft;
    else drafts.push(draft);

    if (!storeDrafts(drafts)) return;
    currentDraftId = draft.id;
    refreshDraftPicker(draft.id);
    lyricsFeedback.textContent = "Draft saved on this device.";
  }

  function safeFileName(value) {
    const cleaned = value.toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");
    return cleaned || "nexauren-lyrics";
  }

  function downloadText(name, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  document.getElementById("save-lyrics").addEventListener("click", saveCurrentDraft);
  document.getElementById("new-draft").addEventListener("click", clearLyricsEditor);
  draftPicker.addEventListener("change", () => loadSelectedDraft(draftPicker.value));
  contentInput.addEventListener("input", updateWordCount);
  document.getElementById("copy-lyrics").addEventListener("click", async () => {
    const text = contentInput.value;
    if (!text) {
      lyricsFeedback.textContent = "Write something before copying.";
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      lyricsFeedback.textContent = "Lyrics copied to clipboard.";
    } catch {
      lyricsFeedback.textContent = "Clipboard access is unavailable in this browser. Use Export .txt instead.";
    }
  });
  document.getElementById("export-lyrics").addEventListener("click", () => {
    const title = titleInput.value.trim() || "Nexauren lyrics";
    const text = title + "\n\n" + contentInput.value;
    downloadText(safeFileName(title) + ".txt", text);
    lyricsFeedback.textContent = "Text file exported to your device.";
  });
  refreshDraftPicker();

  // Audio Converter: decode and export in the browser; no file is sent to the Worker.
  const audioInput = document.getElementById("audio-file");
  const audioFileCard = document.getElementById("audio-file-card");
  const audioFileName = document.getElementById("audio-file-name");
  const audioFileInfo = document.getElementById("audio-file-info");
  const audioPreviewWrap = document.getElementById("audio-preview-wrap");
  const audioPreview = document.getElementById("audio-preview");
  const convertButton = document.getElementById("convert-audio");
  const audioFeedback = document.getElementById("audio-feedback");
  const wavDownload = document.getElementById("wav-download");
  let selectedAudioFile = null;
  let previewUrl = null;
  let wavUrl = null;

  function formatBytes(bytes) {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function resetAudio() {
    selectedAudioFile = null;
    audioInput.value = "";
    audioFileCard.hidden = true;
    audioPreviewWrap.hidden = true;
    audioPreview.removeAttribute("src");
    convertButton.disabled = true;
    wavDownload.hidden = true;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (wavUrl) URL.revokeObjectURL(wavUrl);
    previewUrl = null;
    wavUrl = null;
    audioFeedback.textContent = "Select a file to begin. Large files may require more memory.";
  }

  audioInput.addEventListener("change", () => {
    const file = audioInput.files && audioInput.files[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      audioFeedback.textContent = "Choose a recognised audio file.";
      audioInput.value = "";
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      audioFeedback.textContent = "This first version supports files up to 50 MB to reduce memory problems on mobile devices.";
      audioInput.value = "";
      return;
    }

    selectedAudioFile = file;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (wavUrl) URL.revokeObjectURL(wavUrl);
    wavUrl = null;
    previewUrl = URL.createObjectURL(file);
    audioPreview.src = previewUrl;
    audioFileName.textContent = file.name;
    audioFileInfo.textContent = formatBytes(file.size) + " · " + (file.type || "audio file");
    audioFileCard.hidden = false;
    audioPreviewWrap.hidden = false;
    convertButton.disabled = false;
    wavDownload.hidden = true;
    audioFeedback.textContent = "File selected. Preview it, then convert to WAV.";
  });

  document.getElementById("remove-audio").addEventListener("click", resetAudio);

  function writeAscii(view, offset, text) {
    for (let i = 0; i < text.length; i += 1) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  }

  function audioBufferToWav(audioBuffer) {
    const channels = Math.min(audioBuffer.numberOfChannels, 2);
    const frames = audioBuffer.length;
    const bytesPerSample = 2;
    const blockAlign = channels * bytesPerSample;
    const dataSize = frames * blockAlign;
    const arrayBuffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(arrayBuffer);

    writeAscii(view, 0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(view, 8, "WAVE");
    writeAscii(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, audioBuffer.sampleRate, true);
    view.setUint32(28, audioBuffer.sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, "data");
    view.setUint32(40, dataSize, true);

    const channelData = [];
    for (let channel = 0; channel < channels; channel += 1) {
      channelData.push(audioBuffer.getChannelData(channel));
    }

    let offset = 44;
    for (let frame = 0; frame < frames; frame += 1) {
      for (let channel = 0; channel < channels; channel += 1) {
        const sample = Math.max(-1, Math.min(1, channelData[channel][frame]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }

    return new Blob([arrayBuffer], { type: "audio/wav" });
  }

  convertButton.addEventListener("click", async () => {
    if (!selectedAudioFile) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      audioFeedback.textContent = "This browser does not support local audio conversion. Try a newer browser.";
      return;
    }

    convertButton.disabled = true;
    convertButton.textContent = "Converting…";
    audioFeedback.textContent = "Decoding audio on this device. Keep this page open.";
    wavDownload.hidden = true;
    let context = null;

    try {
      const fileData = await selectedAudioFile.arrayBuffer();
      context = new AudioContextClass();
      const decoded = await context.decodeAudioData(fileData);
      const wavBlob = audioBufferToWav(decoded);
      if (wavUrl) URL.revokeObjectURL(wavUrl);
      wavUrl = URL.createObjectURL(wavBlob);

      const baseName = selectedAudioFile.name.replace(/\.[^.]+$/, "") || "audio";
      wavDownload.href = wavUrl;
      wavDownload.download = baseName + "-converted.wav";
      wavDownload.textContent = "Download WAV · " + formatBytes(wavBlob.size);
      wavDownload.hidden = false;
      audioFeedback.textContent = "Conversion complete. " + decoded.sampleRate + " Hz · " + Math.min(decoded.numberOfChannels, 2) + " channel(s) · 16-bit PCM. Files with more than two channels are exported as the first two channels.";
    } catch (error) {
      console.error("Audio conversion failed:", error);
      audioFeedback.textContent = "This audio format could not be decoded by the browser. Try an MP3 or WAV file.";
    } finally {
      if (context && context.state !== "closed") {
        try { await context.close(); } catch {}
      }
      convertButton.disabled = !selectedAudioFile;
      convertButton.innerHTML = "Convert to WAV <span>→</span>";
    }
  });

  window.addEventListener("beforeunload", () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (wavUrl) URL.revokeObjectURL(wavUrl);
  });

  // Public community data comes from the test Worker API.
  async function loadEvents() {
    const list = document.getElementById("events-list");
    try {
      const response = await fetch("/api/events?limit=6", { headers: { accept: "application/json" } });
      if (!response.ok) throw new Error("Events API unavailable");
      const data = await response.json();
      const events = Array.isArray(data.events) ? data.events : [];
      list.replaceChildren();

      if (!events.length) {
        const empty = document.createElement("div");
        empty.className = "events-empty";
        empty.textContent = "No public events yet. Artist event publishing will be enabled in a later stage.";
        list.append(empty);
        return;
      }

      events.forEach((event) => {
        const card = document.createElement("article");
        card.className = "event-card";
        if (event.cover_url) {
          const image = document.createElement("img");
          image.src = event.cover_url;
          image.alt = "";
          image.loading = "lazy";
          card.append(image);
        }
        const body = document.createElement("div");
        body.className = "event-card-body";
        const time = document.createElement("time");
        const date = new Date(event.starts_at);
        time.textContent = Number.isNaN(date.getTime()) ? event.starts_at : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
        const title = document.createElement("h3");
        title.textContent = event.title;
        const details = document.createElement("p");
        details.textContent = [event.artist_name, [event.venue, event.city, event.country].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
        body.append(time, title, details);
        card.append(body);
        list.append(card);
      });
    } catch {
      list.innerHTML = '<div class="events-empty">Events are not available yet. The test API will appear here after the database migration.</div>';
    }
  }

  loadEvents();
})();
