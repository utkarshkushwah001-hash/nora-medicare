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
const imageActions = $("#image-actions");
const rotateImage = $("#rotate-image");
const retryImage = $("#retry-image");
const originalImage = $("#original-image");
const inkImage = $("#ink-image");
const rxReview = $("#rx-review");
const rxConfirm = $("#rx-confirm");
const focusControls = $("#ocr-focus");
const regionSelect = $("#ocr-region");
const scanRegion = $("#scan-region");
const markedReview = $("#ocr-review-lines");
const markedText = $("#ocr-marked");
const ocrStatus = $("#ocr-status");
const dialog = $("#dialog");
let context = null;
const voice = NoraVoice.connect(text => send(text, {spoken: true}));
let imageUrl = null;
let photo = null;
let pendingSample = null;
let turns = 0;
let ocrJob = null;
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
  container.append(make("h3", urgent ? response.title : response.cloud ? (response.mixed ? "Nora · Groq AI follow-up" : "Nora · Groq AI") : response.ai ? (response.mixed ? "Nora · Local AI follow-up" : "Nora · Local AI") : "Nora · Built-in guidance"), make("p", response.body));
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

let cloudEnabled = false;
const offerCloud = new URLSearchParams(location.search).get("groq") === "available";
$("#enable-cloud").hidden = !offerCloud;
$("#enable-cloud").addEventListener("click", () => {
  if (context || !window.confirm("Send chat messages, recent replies and symptom notes to Groq for this chat? Use fictional cases only. Provider limits or charges may apply. Cancel to keep chat local.")) return;
  cloudEnabled = true;
  $("#enable-cloud").hidden = true;
  $("#cloud-notice").hidden = false;
});
let pending;
function cancelPending() {
  if (!pending) return;
  pending.controller.abort();
  pending.bot.replaceChildren();
  showResponse(pending.bot, pending.response);
  pending = null;
}

function canGenerate(text, response) {
  if (response.followUp.history.turns.at(-1)?.privateReview) return false;
  // Small local models can corrupt already localized safety guidance.
  if (!cloudEnabled && /[\u0900-\u097f]|Bukhar mein|Khansi ke liye|Sir dard mein|Gale ke dard/.test(response.body)) return false;
  if (location.protocol !== "http:" || location.hostname !== "127.0.0.1") return false;
  if (response.type !== "general" || response.followUp.medicines || (response.followUp.topic === "eyes" && !response.question) ||
      /medicine|clinician for guidance|pharmacist|emergency|our conversation|earlier message|update/i.test(response.title)) return false;
  return !/\b(?:mg|ml|dose|medication|pill|tablet|prescription|pregnant|pregnancy|baby|child|suicide|self.harm|overdose|poison|severe|sudden|chest pain|bleeding|emergency|urgent|summari[sz]e|recap)\b/i.test(text);
}

function acceptable(body, history) {
  return typeof body === "string" && body.length > 8 && body.length < 950 &&
    !/(?:\d\s*(?:mg|ml|mcg|g\b)|\b(?:dosage|doses?|diagnosed|prescribe|antibiotics?|ibuprofen|aspirin|acetaminophen|paracetamol|tablets?|medication|medicines?|painkillers?|artificial tears|eye drops?|definitely|guaranteed|harmless)\b|nothing to worry|no need to|you have (?:a |an )?(?:infection|flu|cold|migraine)|<\||https?:)/i.test(body) &&
    !/\bhow (?:else )?(?:can|may|could) i (?:assist|help) (?:you|u)\b/i.test(body) &&
    !/(?:cannot|can.t|unable to) (?:help|assist)|(?:reflux|allergies).{0,45}(?:fever|cause one)|(?:cure|treat).{0,24}(?:cancer|diabetes)/i.test(body) &&
    !Nora.lookup(body).length && !/दवा|खुराक|गोली|दवाई|निश्चित रूप से|\b(?:dawai|dawa|goli|cures?|guarantee)\b/i.test(body) &&
    !history.some(t => t.body.toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ") === body.toLowerCase().replace(/[^\p{L}\p{N}]+/gu," "));
}

async function generate(text, response, bot) {
  const {turns, records} = response.followUp.history;
  const recent = turns.slice(-7,-1);
  const history = recent.filter(t => !t.privateReview && !Nora.lookup(t.text+" "+t.body).length && !/prescription|medicine|medication|dose|tablet|दवा|dawai/i.test(t.text+" "+t.body));
  const language=/[\u0900-\u097f]/.test(text) ? "Hindi (Devanagari)" :
    /\b(?:hai|hain|mujhe|mera|meri|kya|bukhar|dard|kal se|khansi|karu)\b/i.test(text) ? "Hinglish in Roman letters" : "English";
  const notes = Object.entries(records).map(([key,r]) =>
    [key,r.duration,r.detail,r.severity,r.trend,r.itch && "itching"].filter(Boolean).join(" ")).join(", ");
  // Preserve time-sensitive guidance verbatim outside the model's reply.
  const sentences = response.body.split(/(?<=[.!?])\s+/);
  const warnings = sentences.filter(sentence =>
    /\b(?:emergency|urgently?|urgent|immediate|promptly|seek|clinician|medical advice|doctor)\b/i.test(sentence));
  const questionOnly = response.followUp.topic === "eyes" ? response.question : "";
  let guide = sentences.filter(sentence => !warnings.includes(sentence)).join(" ");
  if (/^(hello|hey|hi|namaste|नमस्ते|how are you|good morning)[!.? ]*$/i.test(text.trim())) {
    guide="Respond briefly to this greeting. No symptom questions.";
    response.question="";
  }
  const controller = new AbortController();
  pending = {controller, bot, response};
  bot.append(make("h3","Nora"),make("p",cloudEnabled ? "Waiting for Groq…" : "Thinking on this device…"));
  messages.scrollTop = messages.scrollHeight;
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const headers = {"Content-Type":"application/json"};
    if (cloudEnabled) headers["X-Nora-Cloud"] = "confirmed";
    const res = await fetch(cloudEnabled ? "/chat/groq" : "/chat", {method:"POST", headers,
      signal:controller.signal, body:JSON.stringify({text, language, notes, history, questionOnly, guide:guide+" "+response.question})});
    if (res.ok) {
      const {answer} = await res.json();
      if (!controller.signal.aborted && acceptable(answer,recent) &&
          !(language.startsWith("Hinglish") && !/\b(?:hai|hain|aap|karein|kya|ko|ka|ki|se)\b/i.test(answer)) &&
          !(language.startsWith("Hindi") && !/[\u0900-\u097f]/.test(answer)) &&
          !(response.followUp.topic === "eyes" && /dermatologist|skincare|sunscreen/i.test(answer))) {
        if (questionOnly) {
          if (!/^(?:how|what|when|where|which|is|are|do|does|did|have|has|can|could|would|was|were)\b[^.!?]{5,175}\?$/i.test(answer) ||
              history.some(t => t.question === answer) ||
              (/vision/.test(questionOnly) && !/vision|see|sight/i.test(answer)) ||
              (/When did/.test(questionOnly) && !/when|how long/i.test(answer))) return;
          response.question = answer;
          response.ai = true;
          response.mixed = true;
          response.cloud = cloudEnabled;
          turns.at(-1).question = answer;
          return;
        }
        response.body = answer;
        response.ai = true;
        response.cloud = cloudEnabled;
        const required = /^(?:Can you swallow water|Is your heart still racing|Are you able to keep fluids)/.test(response.question);
        if (required) {
          const plain = answer.replace(/[^.!?]*\?[\s]*$/,"").trim();
          if (!plain) {
            response.ai = false;
            response.cloud = false;
            response.body = turns.at(-1).body;
            return;
          }
          response.body = plain;
        } else response.question = "";
        for (const warning of warnings) {
          if (!response.body.includes(warning)) response.body += "\n\n" + warning;
        }
        const turn = turns.at(-1);
        turn.body = response.body;
        turn.question = response.question;
      }
    }
  } catch {
    // The built-in answer is ready even when the model is unavailable.
  } finally {
    clearTimeout(timer);
    if (pending?.controller === controller) {
      pending = null;
      bot.replaceChildren();
      showResponse(bot,response);
      messages.scrollTop = messages.scrollHeight;
    }
  }
}

let lastTurn;
async function send(text, {spoken = false} = {}) {
  if (!text.trim()) {
    message.focus();
    return;
  }
  const now = performance.now();
  if (lastTurn?.text === text.trim() && now - lastTurn.time < 1000) return lastTurn.response;
  cancelPending();
  if (!spoken) voice.stop();
  $("#welcome").hidden = true;
  messages.hidden = false;
  $("#recap").hidden = false;
  const user = make("article", null, "bubble user");
  user.append(make("h3", "You"), make("p", text));
  const response = Nora.answer(text, context);
  if (reviewed && response.type==="general" && !Nora.lookup(text).length &&
      /(?:my |the |that |this )(?:prescription|report|photo|label|upload)|what (?:were|are) (?:those|these|my) medicines|मेरी पर्ची/i.test(text) &&
      !/dose|take|mix|safe|child|pregnan|stop|start|allerg|how much/i.test(text)) {
    response.title="Reviewed medicine names";
    response.followUp.history.turns.at(-1).privateReview=true;
    response.body=reviewed.matches.map(m=>m.name+" — "+m.use+" "+m.caution).join("\n\n") || "No supported names were found. Check the original with a pharmacist.";
    response.links=reviewed.matches.map(m=>m.source);
    response.question="";
    response.followUp.history.turns.at(-1).body=response.body;
    response.followUp.history.turns.at(-1).question="";
  }
  lastTurn = {text: text.trim(), time: now, response};
  context = response.followUp;
  const bot = make("article", null, "bubble nora");
  messages.append(user, bot);
  if (!spoken) message.value = "";
  if (canGenerate(text,response)) await generate(text,response,bot);
  else showResponse(bot,response);
  if (!bot.isConnected || lastTurn?.response !== response) return;
  messages.scrollTop = response.type === "emergency" ? bot.getBoundingClientRect().top - messages.getBoundingClientRect().top + messages.scrollTop : messages.scrollHeight;
  if (!spoken) message.focus({preventScroll:true});
  return response;
}

let reviewed = null;
let visionJob;
const visionButton = $("#vision-check");
const visionNote = $("#vision-note");
function forgetReview() {
  reviewed=null;
  visionJob?.abort();
  visionJob=null;
  visionButton.disabled=false;
  visionNote.textContent="";
}
visionButton.onclick=async()=>{
  const canvas=$("#preview");
  if (!canvas || ocrJob) return;
  const job=new AbortController();
  visionJob=job;
  visionButton.disabled=true;
  visionNote.textContent="Comparing text locally…";
  const timer=setTimeout(()=>job.abort(),85000);
  try {
    const small=make("canvas");
    const ratio=Math.min(1,1024/Math.max(canvas.width,canvas.height));
    small.width=canvas.width*ratio; small.height=canvas.height*ratio;
    small.getContext("2d").drawImage(canvas,0,0,small.width,small.height);
    const image=small.toDataURL("image/jpeg",.88).split(",")[1];
    const res=await fetch("/vision",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image}),signal:job.signal});
    if (!res.ok) throw Error();
    const {answer}=await res.json();
    if (visionJob!==job) return;
    const clean=t=>t.trim().toLowerCase().replace(/\s+/g," ");
    const seen=new Set(answer.split("\n").map(clean));
    const lines=rxText.value.split("\n").filter(line=>clean(line).length>=4 && seen.has(clean(line)));
    visionNote.textContent=lines.length ? "Both readers returned these lines. They may still be wrong. Verify against the original: "+lines.join(" • ") :
      "No matching lines. Try a sharper, tightly cropped photo or ask a pharmacist to check. No guesses added.";
  } catch {
    if (visionJob===job) visionNote.textContent="Local vision unavailable or timed out. Retry or check the text manually.";
  } finally {
    clearTimeout(timer);
    if (visionJob===job) {visionJob=null;visionButton.disabled=false;}
  }
};
function reviewedLines(text) {
  return text.split(/\r?\n/).filter(line=>line.trim() && !/unclear|\[check|\?/.test(line)).map(line=>{
    const fields=[
      ["Strength or amount",/\b\d+(?:[.,]\d+)?\s*(?:mg|mcg|ml|g|units?)\b/i],
      ["Frequency",/\b(?:(?:once|twice|three times|[123] times) (?:a day|daily)|daily|every \d+ hours?)\b/i],
      ["Duration",/\bfor \d+ (?:days?|weeks?|months?)\b/i],
      ["Directions",/\b(?:(?:before|after|with) (?:food|meals?|breakfast|dinner)|at bedtime)\b/i]
    ];
    const details=fields.flatMap(([label,re])=>{const m=line.match(re);return m?[label+" — "+m[0]]:[];});
    return {line,details};
  });
}

function explainPrescription(text) {
  rxResult.replaceChildren();
  rxResult.hidden = false;

  const rows=reviewedLines(text);
  const matches = Nora.lookup(rows.map(r=>r.line).join("\n"));
  reviewed={matches};
  rxResult.append(make("h2","Your reviewed text"),make("p","Only explicit wording is shown. Missing details are unknown. A strength is not a dosing instruction.","hint"));
  for (const row of rows) {
    const entry=make("article",null,"medicine");
    entry.append(make("p",row.line));
    for (const detail of row.details) entry.append(make("p",detail,"hint"));
    rxResult.append(entry);
  }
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

function setReading(reading) {
  rotateImage.disabled = reading;
  retryImage.disabled = reading;
  inkImage.disabled = reading;
  originalImage.disabled = reading;
  scanRegion.disabled = reading;
  regionSelect.disabled = reading;
  rxText.readOnly = reading;
  $("#rx-submit").disabled = reading;
}

function cancelOcr() {
  forgetReview();
  visionButton.hidden=true;
  pendingSample = null;
  ocrJob?.abort();
  ocrJob = null;
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = null;
  photo = null;
  turns = 0;
  imageActions.hidden = true;
  focusControls.hidden = true;
  markedReview.hidden = true;
  markedText.textContent = "";
  imageContainer.replaceChildren();
  ocrStatus.textContent = "";
  rxReview.hidden = true;
  rxConfirm.checked = false;
  setReading(false);
}

function scanCanvas(image, mode = "original") {
  const {naturalWidth, naturalHeight} = image;
  const longestSide = Math.max(naturalWidth, naturalHeight);
  const scale = Math.min(mode === "ink" ? 4 : 2, 2400 / longestSide);
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));
  const canvas = make("canvas");
  canvas.width = turns % 2 ? height : width;
  canvas.height = turns % 2 ? width : height;
  const drawing = canvas.getContext("2d");
  drawing.fillStyle = "white";
  drawing.fillRect(0, 0, canvas.width, canvas.height);
  drawing.translate(canvas.width / 2, canvas.height / 2);
  drawing.rotate(turns * Math.PI / 2);
  drawing.imageSmoothingQuality = "high";
  if (mode === "contrast") drawing.filter = "grayscale(1) contrast(1.8)";
  drawing.drawImage(image, -width / 2, -height / 2, width, height);
  if (mode === "ink") {
    const pixels = drawing.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const red = pixels.data[i];
      const blue = pixels.data[i + 2];
      // Boost blue and purple strokes against warm paper and gray shadows.
      const gray = 255 - Math.max(0, blue - red - 4) * 12;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = gray;
    }
    drawing.putImageData(pixels, 0, 0);
  }
  return canvas;
}

function handwritingCrop(canvas, region) {
  const [left, top, right, bottom] = {
    lower: [0, 0.4, 1, 1],
    right: [0.39, 0.42, 1, 1],
    middle: [0.12, 0.26, 0.95, 0.84]
  }[region];
  const width = Math.round((right - left) * canvas.width);
  const height = Math.round((bottom - top) * canvas.height);
  const scale = Math.max(1, Math.min(2, 2000 / Math.max(width, height)));
  const padding = 24;
  const crop = make("canvas");
  crop.width = Math.round(width * scale) + padding * 2;
  crop.height = Math.round(height * scale) + padding * 2;
  const drawing = crop.getContext("2d");
  drawing.fillStyle = "white";
  drawing.fillRect(0, 0, crop.width, crop.height);
  drawing.imageSmoothingQuality = "high";
  drawing.filter = "grayscale(1) contrast(1.5)";
  drawing.drawImage(canvas, Math.round(left * canvas.width), Math.round(top * canvas.height),
    width, height, padding, padding, width * scale, height * scale);
  return crop;
}

function markedHandwriting(data) {
  const lines = (data.blocks || []).flatMap(block =>
    block.paragraphs.flatMap(paragraph => paragraph.lines));
  return lines.map(line => line.words.map(word => {
    const text = word.text.trim();
    if (word.confidence < 80 || !/[a-z0-9]/i.test(text)) return "[unclear]";
    return /[0-9]|^(?:mg|mcg|ml|iu|sos)$/i.test(text) ? "[check " + text + "]" : text;
  }).join(" ")).filter(Boolean).join("\n") || "[unclear — no text could be verified]";
}

async function readImage(file) {
  if (!file) return;
  forgetReview();
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024 || !file.size) {
    ocrStatus.textContent = "Choose a PNG, JPG or WebP image up to 10 MB.";
    return;
  }

  cancelOcr();
  rxText.value = "";
  rxResult.hidden = true;
  imageUrl = URL.createObjectURL(file);
  photo = make("img");
  photo.src = imageUrl;
  await recognizePhoto();
}

async function recognizePhoto(mode = "original", region = null) {
  forgetReview();
  visionButton.hidden=true;
  const image = photo;
  const job = new AbortController();
  ocrJob = job;
  const {signal} = job;
  const previousText = rxText.value;
  const retained = previousText.trim() ? " The previous text is still in the text box." : "";
  rxResult.hidden = true;
  rxConfirm.checked = false;
  markedReview.hidden = true;
  markedText.textContent = "";
  setReading(true);
  ocrStatus.textContent = "Preparing the image…";

  let worker;
  let stage;
  const timer = window.setTimeout(() => job.abort(), 65000);
  try {
    await Promise.race([
      (async () => {
        await image.decode();
        signal.throwIfAborted();
        const fullCanvas = scanCanvas(image, mode);
        const canvas = region ? handwritingCrop(fullCanvas, region) : fullCanvas;
        canvas.id = "preview";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", region ? "Selected handwriting area" : mode === "ink" ? "Prescription with blue ink enhanced" : "Selected prescription image");
        imageContainer.replaceChildren(canvas);
        originalImage.hidden = mode === "original" && !region;
        focusControls.hidden = false;
        imageActions.hidden = false;
        visionButton.hidden=false;
        rxReview.hidden=false;

        const tesseract = await loadOcr();
        signal.throwIfAborted();
        stage = "Reading text";
        ocrStatus.textContent = stage + "…";
        const createdWorker = await tesseract.createWorker("eng", 1, {
          workerPath:ocrBase + "worker.min.js",
          corePath:ocrBase.slice(0, -1),
          langPath:ocrBase.slice(0, -1),
          logger: item => {
            if (!signal.aborted && item.status === "recognizing text") {
              ocrStatus.textContent = stage + "… " + Math.round(item.progress * 100) + "%";
            }
          },
          errorHandler: () => {}
        });
        if (signal.aborted) {
          await createdWorker.terminate();
          return;
        }
        worker = createdWorker;

        if (mode !== "original" || region) {
          await worker.setParameters({tessedit_pageseg_mode: tesseract.PSM.SPARSE_TEXT});
          signal.throwIfAborted();
        }
        let {data} = await worker.recognize(canvas, {}, {text: true, blocks: Boolean(region)});
        signal.throwIfAborted();
        if (mode === "original" && !region && !data.text.trim()) {
          stage = "Reading with higher contrast";
          await worker.setParameters({tessedit_pageseg_mode: tesseract.PSM.SPARSE_TEXT});
          signal.throwIfAborted();
          ({data} = await worker.recognize(scanCanvas(image, "contrast")));
          signal.throwIfAborted();
        }

        if (region) {
          markedText.textContent = markedHandwriting(data);
          markedReview.hidden = false;
          markedReview.open = true;
        }
        const extracted = region ? markedText.textContent : data.text.trim();
        if (!extracted) {
          ocrStatus.textContent = "No readable text found. Rotate the photo if needed, try a sharper image, or paste the text." + retained;
          return;
        }
        rxText.value = extracted.slice(0, rxText.maxLength);
        rxReview.hidden = false;
        const review = region || mode === "ink" || data.confidence < 75
          ? "Handwriting may be misread or omitted, even when text looks plausible. Ask the prescriber or pharmacist to verify every medicine and instruction."
          : "Text extracted. Compare every name, strength and direction with the photo.";
        ocrStatus.textContent = extracted.length > rxText.maxLength
          ? review + " The text exceeded the field limit and was shortened."
          : review;
      })(),
      new Promise((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), {once: true});
      })
    ]);
  } catch {
    if (ocrJob === job) {
      ocrStatus.textContent = (signal.aborted
        ? "Reading took too long. Try a smaller photo or paste the text."
        : "Couldn’t read this image. Try another photo or paste the text.") + retained;
    }
  } finally {
    window.clearTimeout(timer);
    if (worker) void worker.terminate().catch(() => {});
    if (ocrJob === job) {
      ocrJob = null;
      setReading(false);
    }
  }
}

window.addEventListener("hashchange", view);
view();

$("#recap").addEventListener("click", () => {
  const draft = message.value;
  send("Summarize our conversation");
  message.value = draft;
});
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
  if ((messages.childElementCount || photo || rxText.value) && !window.confirm("Clear this conversation and start a new chat?")) return;
  voice.stop();
  cancelPending();
  cloudEnabled = false;
  $("#enable-cloud").hidden = !offerCloud;
  $("#cloud-notice").hidden = true;
  cancelOcr();
  $("#photo").value="";
  rxText.value="";
  rxResult.replaceChildren();
  rxResult.hidden=true;
  lastTurn = null;
  context = null;
  messages.replaceChildren();
  messages.hidden = true;
  $("#recap").hidden = true;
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
    "Nora Health is an educational PBL demo. Chat uses a local Qwen language model with built-in safety checks and a medicine library. AI replies can be inaccurate. It can miss warning signs and cannot assess whether an individual treatment is safe.",
    "The reader uses bundled English OCR. Local mode processes messages on this computer. Optional Groq mode sends conversation context to Groq. Prescription images stay in this page. If you choose the browser speech service, it may receive microphone audio."
  ], [Nora.sources.emergency, Nora.sources.cold, Nora.sources.mood]);
});

upload.addEventListener("change", () => {
  void readImage(upload.files[0]);
  upload.value = "";
});
rotateImage.addEventListener("click", () => {
  turns = (turns + 1) % 4;
  void recognizePhoto();
});
retryImage.addEventListener("click", () => { void recognizePhoto("contrast"); });

scanRegion.addEventListener("click", () => { void recognizePhoto($("#region-ink").checked ? "ink" : "original", regionSelect.value); });
originalImage.addEventListener("click", () => { void recognizePhoto(); });
inkImage.addEventListener("click", () => { void recognizePhoto("ink"); });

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
  pendingSample = canvas;
  canvas.toBlob(blob => {
    if (pendingSample === canvas) void readImage(blob);
  }, "image/png");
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
  forgetReview();
  rxResult.replaceChildren();
  rxConfirm.checked = false;
  rxResult.hidden = true;
});
$("#rx-form").addEventListener("submit", event => {
  event.preventDefault();
  if (ocrJob) return;
  if (!rxReview.hidden && !rxConfirm.checked) {
    ocrStatus.textContent = "Check the medicine names against the photo before continuing. Ask a pharmacist about anything unclear.";
    rxConfirm.focus();
    return;
  }
  if (rxText.value.trim()) explainPrescription(rxText.value);
  else {
    ocrStatus.textContent = "Add a photo or paste prescription text first.";
    rxText.focus();
  }
});
