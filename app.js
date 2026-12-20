const state = {
  notes: [],
  highlights: [],
  speed: 1,
  voiceURI: "",
  isSpeaking: false,
  utterance: null,
  audio: null,
  audioURL: null,
  selectedFile: null,
  selectedFiles: []
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function saveState() {
  localStorage.setItem("lorienNotes", JSON.stringify(state.notes));
  localStorage.setItem("lorienHighlights", JSON.stringify(state.highlights));
}

function loadState() {
  state.notes = JSON.parse(localStorage.getItem("lorienNotes") || "[]");
  state.highlights = JSON.parse(localStorage.getItem("lorienHighlights") || "[]");
  state.notes.forEach(renderNote);
  state.highlights.forEach((text) => renderNote(text, "highlight"));
  updateCounts();
  if (state.notes.length || state.highlights.length) $("#emptyNote").classList.add("hidden");
}

function renderNote(text, type = "note") {
  const card = document.createElement("article");
  card.className = "note-card";
  card.textContent = text;
  const meta = document.createElement("small");
  meta.textContent = type === "highlight" ? "Highlighted text" : "Personal note";
  card.appendChild(meta);
  $("#notesList").appendChild(card);
}

function updateCounts() {
  $("#noteCount").textContent = state.notes.length + state.highlights.length;
  $("#highlightCount").textContent = state.highlights.length;
  $("#emptyNote").classList.toggle("hidden", state.notes.length > 0 || state.highlights.length > 0);
}

function addNote(text) {
  const cleanText = text.trim();
  if (!cleanText) return;
  state.notes.push(cleanText);
  renderNote(cleanText);
  saveState();
  updateCounts();
  $("#noteInput").value = "";
  showToast("Note added");
}

$("#addNoteButton").addEventListener("click", () => addNote($("#noteInput").value));
$("#noteInput").addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") addNote(event.target.value);
});

$("#highlightButton").addEventListener("click", () => {
  const selection = window.getSelection();
  const text = selection ? selection.toString().trim() : "";
  if (!text) {
    showToast("Select text from the lecture first");
    return;
  }
  if (!state.highlights.includes(text)) {
    state.highlights.push(text);
    renderNote(text, "highlight");
    saveState();
    updateCounts();
    showToast("Text highlighted");
  } else {
    showToast("This passage is already highlighted");
  }
  selection.removeAllRanges();
});

$$(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".tab").forEach((item) => item.classList.remove("active"));
    $$(".tab-content").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    $(`#${tab.dataset.tab}Tab`).classList.add("active");
  });
});

$("#generateButton").addEventListener("click", () => {
  const text = $("#documentText").innerText;
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => sentence.length > 35);
  const selected = sentences.slice(0, 5);
  const summary = `Study summary:\n${selected.map((sentence) => `• ${sentence}`).join("\n")}`;
  addNote(summary);
  showToast("Notes generated from lecture");
});

let progressTimer = null;
async function playClonedVoice(text) {
  $("#audioStatus").textContent = "Generating audio...";
  $("#playButton").disabled = true;

  try {
    const response = await fetch("/api/lecture-audio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({ error: "Audio generation failed." }));
      throw new Error(result.error || "Audio generation failed.");
    }

    const blob = await response.blob();
    if (state.audioURL) URL.revokeObjectURL(state.audioURL);
    state.audioURL = URL.createObjectURL(blob);
    state.audio = new Audio(state.audioURL);
    state.audio.playbackRate = state.speed;
    state.audio.onended = () => {
      state.isSpeaking = false;
      $("#playButton").disabled = false;
      $("#playButton").innerHTML = '<svg class="play-icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7V5z"/></svg>';
      $("#audioStatus").textContent = "Finished";
      $("#audioProgress").style.width = "100%";
      window.clearInterval(progressTimer);
    };
    state.audio.onpause = () => {
      if (!state.audio.ended) window.clearInterval(progressTimer);
    };
    await state.audio.play();
    state.isSpeaking = true;
    $("#playButton").disabled = false;
    $("#playButton").innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg>';
    $("#audioStatus").textContent = "Playing cloned voice";

    let progress = 0;
    window.clearInterval(progressTimer);
    progressTimer = window.setInterval(() => {
      progress = Math.min(progress + 0.5, 96);
      $("#audioProgress").style.width = `${progress}%`;
    }, 500);
  } catch (error) {
    $("#playButton").disabled = false;
    $("#playButton").innerHTML = '<svg class="play-icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7V5z"/></svg>';
    $("#audioStatus").textContent = "Audio unavailable";
    showToast(error.message);
  }
}

$("#playButton").addEventListener("click", async () => {
  const text = $("#documentText").innerText;

  if (state.voiceURI === "__cloned_voice__") {
    if (state.isSpeaking && state.audio) {
      state.audio.pause();
      state.isSpeaking = false;
      $("#playButton").innerHTML = '<svg class="play-icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7V5z"/></svg>';
      $("#audioStatus").textContent = "Paused";
      window.clearInterval(progressTimer);
      return;
    }

    if (state.audio && state.audio.paused && state.audio.currentTime > 0) {
      await state.audio.play();
      state.isSpeaking = true;
      $("#playButton").innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg>';
      $("#audioStatus").textContent = "Playing cloned voice";
      return;
    }

    await playClonedVoice(text);
    return;
  }

  if (!("speechSynthesis" in window)) {
    showToast("Audio playback is not supported in this browser");
    return;
  }

  if (state.isSpeaking) {
    window.speechSynthesis.cancel();
    state.isSpeaking = false;
    $("#playButton").innerHTML = '<svg class="play-icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7V5z"/></svg>';
    $("#audioStatus").textContent = "Paused";
    window.clearInterval(progressTimer);
    return;
  }

  state.utterance = new SpeechSynthesisUtterance(text);
  state.utterance.rate = state.speed;
  state.utterance.pitch = 1;
  if (state.voiceURI) {
    const voice = window.speechSynthesis
      .getVoices()
      .find((item) => item.voiceURI === state.voiceURI);
    if (voice) state.utterance.voice = voice;
  }
  state.utterance.onend = () => {
    state.isSpeaking = false;
    $("#playButton").innerHTML = '<svg class="play-icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7V5z"/></svg>';
    $("#audioStatus").textContent = "Finished";
    $("#audioProgress").style.width = "100%";
    window.clearInterval(progressTimer);
  };
  window.speechSynthesis.speak(state.utterance);
  state.isSpeaking = true;
  $("#playButton").innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg>';
  $("#audioStatus").textContent = "Playing";
  let progress = 0;
  window.clearInterval(progressTimer);
  progressTimer = window.setInterval(() => {
    progress = Math.min(progress + 0.5, 96);
    $("#audioProgress").style.width = `${progress}%`;
  }, 500);
});

$$(".speed-button").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".speed-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.speed = Number(button.dataset.speed);
    if (state.voiceURI === "__cloned_voice__" && state.audio) {
      state.audio.playbackRate = state.speed;
      return;
    }
    if (state.isSpeaking) {
      window.speechSynthesis.cancel();
      state.isSpeaking = false;
      $("#playButton").click();
    }
  });
});

function populateVoices() {
  if (!("speechSynthesis" in window)) {
    $("#voiceSelect").disabled = true;
    return;
  }

  const select = $("#voiceSelect");
  const voices = window.speechSynthesis.getVoices();
  const currentValue = state.voiceURI || localStorage.getItem("lorienVoice") || "";

  select.innerHTML = '<option value="">Browser default</option>';
  const clonedOption = document.createElement("option");
  clonedOption.value = "__cloned_voice__";
  clonedOption.textContent = "My cloned voice";
  select.appendChild(clonedOption);
  voices
    .slice()
    .sort((a, b) => {
      const aNatural = /natural|google|microsoft|aria|samantha|serena|eva/i.test(`${a.name} ${a.voiceURI}`) ? 0 : 1;
      const bNatural = /natural|google|microsoft|aria|samantha|serena|eva/i.test(`${b.name} ${b.voiceURI}`) ? 0 : 1;
      return aNatural - bNatural || a.name.localeCompare(b.name);
    })
    .forEach((voice) => {
      const option = document.createElement("option");
      option.value = voice.voiceURI;
      option.textContent = `${voice.name}${voice.localService ? "" : " · online"}`;
      select.appendChild(option);
    });

  if (currentValue === "__cloned_voice__") {
    select.value = currentValue;
    state.voiceURI = currentValue;
  } else if (voices.some((voice) => voice.voiceURI === currentValue)) {
    select.value = currentValue;
    state.voiceURI = currentValue;
  }
}

$("#voiceSelect").addEventListener("change", (event) => {
  state.voiceURI = event.target.value;
  localStorage.setItem("lorienVoice", state.voiceURI);
  if (state.voiceURI === "__cloned_voice__") {
    showToast("Cloned voice selected");
  } else {
    showToast(state.voiceURI ? "Voice changed" : "Using browser default voice");
  }
});

if ("speechSynthesis" in window) {
  populateVoices();
  window.speechSynthesis.onvoiceschanged = populateVoices;
}

const modal = $("#uploadModal");
function openUpload() {
  modal.hidden = false;
  $("#fileInput").value = "";
  state.selectedFile = null;
  state.selectedFiles = [];
  dropzone.querySelector("strong").textContent = "Choose files";
  dropzone.querySelector("span").textContent = "or add pictures and drag and drop them here";
}
function closeUpload() { modal.hidden = true; }

$("#openUpload").addEventListener("click", openUpload);
$("#libraryUpload").addEventListener("click", openUpload);
$("#closeUpload").addEventListener("click", closeUpload);
$("#cancelUpload").addEventListener("click", closeUpload);
modal.addEventListener("click", (event) => { if (event.target === modal) closeUpload(); });

const dropzone = $("#dropzone");
["dragenter", "dragover"].forEach((name) => {
  dropzone.addEventListener(name, (event) => {
    event.preventDefault();
    dropzone.classList.add("dragging");
  });
});
["dragleave", "drop"].forEach((name) => {
  dropzone.addEventListener(name, (event) => {
    event.preventDefault();
    dropzone.classList.remove("dragging");
  });
});

dropzone.addEventListener("drop", (event) => {
  const files = [...event.dataTransfer.files];
  if (files.length) selectFiles(files);
});

$("#fileInput").addEventListener("change", (event) => {
  const files = [...event.target.files];
  if (files.length) selectFiles(files);
});

function selectFiles(files) {
  state.selectedFiles = files.slice(0, 10);
  state.selectedFile = state.selectedFiles[0];
  if (state.selectedFiles.length === 1) {
    const file = state.selectedFiles[0];
    dropzone.querySelector("strong").textContent = file.name;
    dropzone.querySelector("span").textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
  } else {
    dropzone.querySelector("strong").textContent = `${state.selectedFiles.length} items selected`;
    dropzone.querySelector("span").textContent = "Files and pictures will be combined";
  }
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderExtractedMaterial(title, text) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .slice(0, 40);

  if (!blocks.length) {
    $("#documentText").innerHTML = `
      <p class="document-label">UPLOADED MATERIAL</p>
      <h2>${escapeHtml(title)}</h2>
      <p class="lead">No readable text was found. Try a clearer picture or a text-based PDF.</p>
    `;
    return;
  }

  $("#documentText").innerHTML = `
    <p class="document-label">UPLOADED MATERIAL</p>
    <h2>${escapeHtml(title)}</h2>
    ${blocks.map((block, index) => `
      <div class="document-section">
        ${block.startsWith("## ") ? `<h3>${escapeHtml(block.slice(3).split("\n")[0])}</h3>` : index === 0 ? "<h3>Lecture material</h3>" : ""}
        <p>${escapeHtml(block.replace(/^## .+\n/, "")).replace(/\n/g, "<br>")}</p>
      </div>
    `).join("")}
  `;
}

$("#confirmUpload").addEventListener("click", async () => {
  if (!state.selectedFiles.length) {
    showToast("Choose a file or picture to upload");
    return;
  }

  const button = $("#confirmUpload");
  button.disabled = true;
  button.textContent = "Reading...";
  const formData = new FormData();
  state.selectedFiles.forEach((file) => formData.append("files", file));

  try {
    const response = await fetch("/api/extract-material", {
      method: "POST",
      body: formData
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not read the material.");

    const firstName = state.selectedFiles[0].name;
    const title = state.selectedFiles.length === 1
      ? firstName.replace(/\.[^.]+$/, "")
      : `${state.selectedFiles.length} lecture items`;
    $("#materialTitle").textContent = title;
    const totalSize = state.selectedFiles.reduce((sum, file) => sum + file.size, 0);
    $("#materialMeta").textContent = `${(totalSize / 1024).toFixed(0)} KB · Uploaded just now`;
    renderExtractedMaterial(title, result.text);
    closeUpload();
    showToast(`${result.count} item${result.count === 1 ? "" : "s"} added and text extracted`);
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Upload";
  }

  $("#lectureCount").textContent = "2";
});

$$(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    $$(".nav-item[data-view]").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    const view = item.dataset.view;
    $("#workspaceView").hidden = view !== "workspace";
    $("#libraryView").hidden = view !== "library";
    $("#progressView").hidden = view !== "progress";
    $("#pageTitle").textContent = view === "library" ? "My courses" : view === "progress" ? "Learning progress" : "Good morning, Alex";
    $("#menuButton").closest?.(".sidebar");
    $("#menuButton");
    $(".sidebar").classList.remove("open");
  });
});

$(".continue-action").addEventListener("click", () => {
  $('.nav-item[data-view="workspace"]').click();
});

$(".exam-action").addEventListener("click", () => {
  showToast("Exam registration opened");
});

$("#chooseCourseButton").addEventListener("click", openUpload);
$("#viewAllCourses").addEventListener("click", () => showToast("Showing all courses"));
$("#menuButton").addEventListener("click", () => $(".sidebar").classList.toggle("open"));

$("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  $("#themeButton span").textContent = document.body.classList.contains("dark") ? "Light mode" : "Dark mode";
  localStorage.setItem("lorienTheme", document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem("lorienTheme") === "dark") {
  document.body.classList.add("dark");
  $("#themeButton span").textContent = "Light mode";
}

loadState();
