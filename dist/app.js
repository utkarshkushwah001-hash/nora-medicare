"use strict";

const $ = selector => document.querySelector(selector);
const chat = $("#chat");
const reader = $("#prescription");
const messages = $("#messages");
const message = $("#message");
const rxText = $("#rx-text");
const rxResult = $("#rx-result");
const upload = $("#photo");
const imageContainer = $("#image-container");
const ocrStatus = $("#ocr-status");
const dialog = $("#dialog");
let context = null;
const voice = NoraVoice.connect(text => send(text, {spoken: true}));
let imageUrl = null;
let ocrRun = 0;
let activeWorker = null;
let ocrScripts;
const ocrBase = new URL("./ocr/", document.baseURI).href;

const icons = {
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6"/>',
  cross: '<path d="M12 5v14M5 12h14"/><path d="M8 5h8M8 19h8" opacity=".35"/>',
  alert: '<path d="M10.3 4.7 2.8 18a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L13.7 4.7a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3h.01"/>',
  chat: '<path d="M20.5 11.5a8 8 0 0 1-8 8H5l1.4-3.1a8 8 0 1 1 14.1-4.9Z"/><path d="M9 12h6"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pulse: '<path d="M2 12h5l3-6 4 12 3-6h5"/>',
  heart: '<path d="M20.8 5.9a4.7 4.7 0 0 0-6.7 0L12 8l-2.1-2.1a4.7 4.7 0 0 0-6.7 6.6L12 21l8.8-8.5a4.7 4.7 0 0 0 0-6.6Z"/>',
  pill: '<path d="M8.8 19.8a5 5 0 0 1-7-7l11-11a5 5 0 0 1 7 7z" transform="translate(1 1)"/><path d="m8 8 8 8"/>',
  clip: '<path d="m8 13 6-6a2 2 0 1 1 3 3l-7.5 7.5a3.4 3.4 0 0 1-4.8-4.8l8-8a4.7 4.7 0 0 1 6.6 6.6l-8.1 8.1"/>',
  send: '<path d="m21 3-7 18-3.7-7.3L3 10zM10.3 13.7 21 3"/>',
  shield: '<path d="m12 2 8 4v6c0 4.3-3.1 7.8-8 10-4.9-2.2-8-5.7-8-10V6z"/><path d="m8.5 12 2.3 2.3 4.7-4.6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>'
};

for (const node of document.querySelectorAll("[data-icon]")) {
  // Icon paths above are static. User text is inserted with textContent.
  node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[node.dataset.icon] + '</svg>';
}

function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function sourceLinks(links) {
  const list = make("ul", null, "source-list");
  for (const source of links) {
    const item = make("li");
    const link = make("a", source.label);
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    list.append(item);
  }
  return list;
}

function showResponse(container, response) {
  container.classList.add(response.type);
  const urgent = response.type !== "general";
  container.append(make("h3", urgent ? response.title : "Nora"), make("p", response.body));
  if (response.question) container.append(make("p", response.question, "follow-up"));
  if (response.links.length) container.append(sourceLinks(response.links));
}

function view() {
  const isReader = location.hash === "#prescription";
  if (isReader) voice.stop();
  chat.hidden = isReader;
  reader.hidden = !isReader;
  $("#reset").hidden = isReader;
  $("#tab-chat").toggleAttribute("aria-current", !isReader);
  $("#tab-prescription").toggleAttribute("aria-current", isReader);
  (isReader ? $("#tab-prescription") : $("#tab-chat")).setAttribute("aria-current", "page");
}

function send(text, {spoken = false} = {}) {
  if (!text.trim()) {
    message.focus();
    return;
  }
  if (!spoken) voice.stop();
  $("#welcome").hidden = true;
  messages.hidden = false;
  const user = make("article", null, "bubble user");
  user.append(make("h3", "You"), make("p", text));
  const response = Nora.answer(text, context);
  context = response.followUp;
  const bot = make("article", null, "bubble nora");
  showResponse(bot, response);
  messages.append(user, bot);
  if (!spoken) message.value = "";
  messages.scrollTop = response.type === "emergency" ? bot.getBoundingClientRect().top - messages.getBoundingClientRect().top + messages.scrollTop : messages.scrollHeight;
  if (!spoken) message.focus({preventScroll:true});
  return response;
}

function explainPrescription(text) {
  rxResult.replaceChildren();
  rxResult.hidden = false;

  const matches = Nora.lookup(text);
  rxResult.append(make("h2", matches.length ? "Names found in the text" : "No supported medicine names found"));
  if (matches.length) {
    for (const med of matches) {
      const entry = make("article", null, "medicine");
      entry.append(make("h3", med.name), make("p", med.use + " " + med.caution), sourceLinks([med.source]));
      rxResult.append(entry);
    }
    rxResult.append(make("p", "Other ingredients or entries may be missing. Ask a pharmacist to confirm the full prescription, including the product, strength and directions.", "hint"));
  } else {
    rxResult.append(make("p", "Double-check the spelling and enter the active ingredient if it’s printed on the label. A pharmacist can help with unfamiliar or unclear names."));
  }
}

function openInfo(title, paragraphs, sources) {
  voice.stop();
  const content = $("#dialog-content");
  const heading = make("h2", title);
  heading.id = "dialog-title";
  dialog.setAttribute("aria-labelledby", heading.id);
  content.replaceChildren(heading, ...paragraphs.map(text => make("p", text)), sourceLinks(sources));
  dialog.showModal();
}

function urgentHelp() {
  openInfo("When to get urgent help", [Nora.emergencyAdvice.replace("if this is happening or just happened", "if you think there’s a medical emergency"), Nora.emergencySigns], [Nora.sources.emergency, Nora.sources.crisis, Nora.sources.poisoning]);
}

function loadOcr() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (ocrScripts) return ocrScripts;
  ocrScripts = new Promise((resolve, reject) => {
    const script = make("script");
    script.src = ocrBase + "tesseract.min.js";
    script.referrerPolicy = "no-referrer";
    const timer = window.setTimeout(fail, 15000);
    function fail() {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error("Could not load OCR"));
    }
    script.onload = () => {
      window.clearTimeout(timer);
      if (window.Tesseract) resolve(window.Tesseract);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch(error => {
    ocrScripts = null;
    throw error;
  });
  return ocrScripts;
}

function cancelOcr() {
  ocrRun += 1;
  if (activeWorker) {
    void activeWorker.terminate().catch(() => {});
    activeWorker = null;
  }
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = null;
  imageContainer.replaceChildren();
  ocrStatus.textContent = "";
  $("#rx-submit").disabled = false;
  return ocrRun;
}

async function readImage(file) {
  if (!file) return;
  const run = cancelOcr();
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024 || !file.size) {
    ocrStatus.textContent = "Choose a PNG, JPG or WebP image up to 10 MB.";
    return;
  }

  imageUrl = URL.createObjectURL(file);
  const preview = make("img");
  preview.id = "preview";
  preview.alt = "Selected prescription image";
  preview.src = imageUrl;
  imageContainer.append(preview);
  rxResult.hidden = true;
  $("#rx-submit").disabled = true;
  ocrStatus.textContent = "Preparing the text reader…";
  const originalText = rxText.value;
  let worker;
  let expired = false;
  let timer;
  try {
    await Promise.race([
      (async () => {
        const tesseract = await loadOcr();
        if (run !== ocrRun || expired) return;
        worker = await tesseract.createWorker("eng", 1, {
          workerPath:ocrBase + "worker.min.js",
          corePath:ocrBase.slice(0, -1),
          langPath:ocrBase.slice(0, -1),
          logger: item => {
            if (run === ocrRun && !expired && item.status === "recognizing text") {
              ocrStatus.textContent = "Reading text… " + Math.round(item.progress * 100) + "%";
            }
          },
          errorHandler: () => {}
        });
        if (run !== ocrRun || expired) {
          await worker.terminate();
          return;
        }
        activeWorker = worker;
        const {data} = await worker.recognize(file);
        if (run !== ocrRun || expired) return;
        const extracted = data.text.trim();
        if (!extracted) {
          ocrStatus.textContent = "No readable text found. Try a sharper image or paste the text below.";
          return;
        }
        const prefix = rxText.value !== originalText && rxText.value.trim() ? rxText.value.trimEnd() + "\n\n" : "";
        rxText.value = (prefix + extracted).slice(0, rxText.maxLength);
        ocrStatus.textContent = "Text extracted. Check every name before choosing Explain medicines.";
      })(),
      new Promise((_, reject) => {
        timer = window.setTimeout(() => {
          expired = true;
          reject(new Error("OCR timed out"));
        }, 65000);
      })
    ]);
  } catch {
    if (run === ocrRun) ocrStatus.textContent = "Couldn’t read this image. Open the app from a web server, try a clearer photo, or paste the text below.";
  } finally {
    window.clearTimeout(timer);
    if (worker && activeWorker === worker) {
      activeWorker = null;
      void worker.terminate().catch(() => {});
    }
    if (run === ocrRun) $("#rx-submit").disabled = false;
  }
}

window.addEventListener("hashchange", view);
view();

$("#chat-form").addEventListener("submit", event => {
  event.preventDefault();
  send(message.value);
});
message.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $("#chat-form").requestSubmit();
  }
});
for (const button of document.querySelectorAll("[data-prompt]")) {
  button.addEventListener("click", () => send(button.dataset.prompt));
}
$("#reset").addEventListener("click", () => {
  if (messages.childElementCount && !window.confirm("Clear this conversation and start a new chat?")) return;
  voice.stop();
  context = null;
  messages.replaceChildren();
  messages.hidden = true;
  $("#welcome").hidden = false;
  message.value = "";
  message.focus();
});
$("#medicine-shortcut").addEventListener("click", () => {
  window.setTimeout(() => message.focus(), 0);
});
$("#help").addEventListener("click", urgentHelp);
$("#side-help").addEventListener("click", urgentHelp);
$("#sources").addEventListener("click", () => {
  openInfo("Sources and limitations", [
    "Nora Health is an educational PBL demo. Chat uses written rules and a small medicine library. It can miss warning signs and cannot assess whether an individual treatment is safe.",
    "The reader uses bundled English OCR. Your images, prescription text and typed chats stay in this page’s session. If you choose the browser speech service, it may receive microphone audio."
  ], [Nora.sources.emergency, Nora.sources.cold, Nora.sources.mood]);
});

upload.addEventListener("change", () => {
  void readImage(upload.files[0]);
  upload.value = "";
});
const drop = $("#drop");
drop.addEventListener("dragover", event => {
  event.preventDefault();
  drop.classList.add("over");
});
drop.addEventListener("dragleave", () => drop.classList.remove("over"));
drop.addEventListener("drop", event => {
  event.preventDefault();
  drop.classList.remove("over");
  void readImage(event.dataTransfer.files[0]);
});
$("#sample-image").addEventListener("click", () => {
  const canvas = make("canvas");
  canvas.width = 920;
  canvas.height = 360;
  const drawing = canvas.getContext("2d");
  drawing.fillStyle = "white";
  drawing.fillRect(0, 0, canvas.width, canvas.height);
  drawing.fillStyle = "black";
  drawing.font = "bold 44px sans-serif";
  drawing.fillText("Sample prescription", 48, 74);
  drawing.font = "28px sans-serif";
  drawing.fillText("Classroom demonstration only", 48, 120);
  drawing.font = "38px sans-serif";
  ["Paracetamol", "Cetirizine", "Omeprazole"].forEach((name, index) => {
    drawing.fillText(name, 48, 190 + index * 58);
  });
  canvas.toBlob(blob => { void readImage(blob); }, "image/png");
});
$("#sample").addEventListener("click", () => {
  cancelOcr();
  rxResult.hidden = true;
  rxText.value = "PBL sample prescription — for demonstration\nParacetamol\nCetirizine\nOmeprazole";
  rxText.focus();
});
$("#rx-clear").addEventListener("click", () => {
  cancelOcr();
  rxText.value = "";
  rxResult.replaceChildren();
  rxResult.hidden = true;
  rxText.focus();
});
rxText.addEventListener("input", () => {
  rxResult.hidden = true;
});
$("#rx-form").addEventListener("submit", event => {
  event.preventDefault();
  if (rxText.value.trim()) explainPrescription(rxText.value);
  else {
    ocrStatus.textContent = "Add a photo or paste prescription text first.";
    rxText.focus();
  }
});
