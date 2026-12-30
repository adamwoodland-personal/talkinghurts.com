/* ============================== seed phrases ============================== */

const SEEDS = {
  general: [
    "Sorry, I've lost my voice, I'm using this to talk",
    "Thank you", "Thank you very much", "Yes please", "No thank you",
    "Could you help me please", "Sorry", "Excuse me",
    "How much is this", "How much is that", "How are you",
    "Where is the toilet please", "Can I pay by card",
    "Have a good day", "One moment please",
  ],
  home: [
    "What's for dinner", "Can you make me a cup of tea please",
    "I'm going to bed", "Can you turn the volume down please",
    "I love you", "Can you get the door please",
    "I'm feeling a bit better today", "My throat still hurts",
  ],
  shop: [
    "How much is this", "Do you have this in a different size",
    "Can I pay by card", "Just looking, thanks",
    "Could I get a bag please", "Do you have any more of these in stock",
    "Where can I find the milk", "Could I get a receipt please",
  ],
  cafe: [
    "Could I get a flat white please", "Could I get a black coffee please",
    "A table for two please", "Could I see the menu please",
    "Could we get the bill please", "Could I get some water please",
    "That was lovely, thank you", "To take away please",
  ],
  medical: [
    "I have laryngitis so I can't speak",
    "I need to collect a prescription", "I have an appointment",
    "It hurts here", "Could I book an appointment please",
    "It started about a week ago",
  ],
  help: [
    "Help",
    "I need help",
    "Need medical help here",
    "Call an ambulance please",
    "I can't breathe properly",
    "This is an emergency",
    "I'm okay now, thank you",
  ],
};

// Personalised seeds from Settings: a name introduces itself in Medical and Out,
// and the local emergency number joins Help. Stored phrases are unaffected.
function personalSeeds(context) {
  const out = [];
  if (settings.name) {
    if (context === "medical" || context === "general") out.push(`My name is ${settings.name}`);
  }
  if (settings.emergency && context === "help") out.push(`Call ${settings.emergency} please`);
  return out;
}

const CONTEXTS = [
  { id: "help",    label: "🆘 Help" },
  { id: "general", label: "🌍 Out" },
  { id: "home",    label: "🏠 Home" },
  { id: "shop",    label: "🛒 Shop" },
  { id: "cafe",    label: "☕ Café" },
  { id: "medical", label: "⚕️ Medical" },
];

// User-defined contexts (Settings): no seed phrases of their own - they start from the
// general blend and grow purely from what gets said in them.
function allContexts() {
  return [...CONTEXTS, ...customCtx.map((c) => ({ id: c.id, label: `${c.emoji || "⭐"} ${c.name}` }))];
}
function contextLabel(id) {
  const c = allContexts().find((x) => x.id === id);
  return c ? c.label : id;
}

// Piper voices (~25–75 MB each, downloaded once and kept in browser storage)
// Default is the OpenSLR 83 voice (CC-BY-SA, the cleanest licence of the four);
// "Jenny (Dioco)" naming is a condition of that voice's licence.
const VOICES = [
  { id: "en_GB-northern_english_male-medium", label: "Male, Northern English" },
  { id: "en_GB-alan-medium",                  label: "Alan — male, English" },
  { id: "en_GB-jenny_dioco-medium",           label: "Jenny (Dioco) — female" },
  { id: "en_GB-alba-medium",                  label: "Alba — female, Scottish" },
  { id: "en_US-amy-medium",                   label: "Amy — female, American" },
  { id: "en_US-ryan-medium",                  label: "Ryan — male, American" },
];
const voiceLabel = (id) => (VOICES.find((v) => v.id === id) || { label: id }).label;

/* ============================== state ============================== */

// Everything kept between visits (phrase model, history, settings, places, custom tabs) is
// ONE localStorage record: a single setItem lands whole or not at all, so no save - an
// import included - can leave some parts new and others old. Before 2026-11-19 each part
// had its own key; those still load, and the first save that works removes them.
const LS_STATE = "th-state-v2";
const LS_V1 = { model: "th-model-v1", hist: "th-hist-v1", settings: "th-settings-v1", places: "th-places-v1", customCtx: "th-cctx-v1" };
const LS_CTX = "th-ctx-v1";
const LS_VOICE = "th-voice-v1";

// Storage can be full, switched off (private modes, blocked site data) or throw on any
// access. None of that may stop Speak or Show: everything lives in memory first, a read
// that fails starts empty, and a write that fails only means this session isn't kept -
// which the person is told once (and again only after every failed save has since worked).
function readRaw(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
const unsaved = new Set(); // keys whose latest save failed
function store(key, value, quiet = false) {
  try {
    localStorage.setItem(key, value);
    unsaved.delete(key);
    return true;
  } catch (e) {
    console.warn(`Couldn't save ${key}:`, e);
    if (!quiet) {
      if (!unsaved.size) toast("Couldn't save on this device - new phrases and changes will be lost when the app closes.", true);
      unsaved.add(key);
    }
    return false;
  }
}
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const asList = (v) => (Array.isArray(v) ? v.filter(isObj) : []);
// Own entries only: a context id or phrase such as "constructor" must not find Object's.
const own = (o, k) => (isObj(o) && Object.hasOwn(o, k) ? o[k] : undefined);
const BUILTIN_IDS = new Set(CONTEXTS.map((c) => c.id));

const savedState = loadJSON(LS_STATE);
const part = (name) => (isObj(savedState) ? savedState[name] : loadJSON(LS_V1[name]));
let model = part("model");
if (!isObj(model) || !isObj(model.contexts)) model = { contexts: {} };
let hist = asList(part("hist")); // [{text, t}] newest first
const savedSettings = part("settings");
let settings = { name: "", emergency: "", onlineVoices: false, ...(isObj(savedSettings) ? savedSettings : {}) };
let places = asList(part("places")); // [{id, name, ctx, lat, lon, radius}]
let customCtx = asList(part("customCtx")).filter((c) => typeof c.id === "string" && c.id && !BUILTIN_IDS.has(c.id)); // [{id, name, emoji}]

let legacyCleared = false;
function saveState(quiet = false) {
  if (!store(LS_STATE, JSON.stringify({ model, hist, settings, places, customCtx }), quiet)) return false;
  if (!legacyCleared) {
    legacyCleared = true; // the old per-part keys are now stale copies (forgotten phrases too)
    for (const k of Object.values(LS_V1)) { try { localStorage.removeItem(k); } catch {} }
  }
  return true;
}
let ctx = readRaw(LS_CTX) || "general";
if (![...CONTEXTS, ...customCtx.map((c) => ({ id: c.id }))].some((c) => c.id === ctx)) ctx = "general";
let voiceId = readRaw(LS_VOICE) || VOICES[0].id;
if (!VOICES.some((v) => v.id === voiceId)) voiceId = VOICES[0].id;
let words = [];    // current sentence under construction
let lastText = ""; // last spoken sentence, for "say again"

const $ = (id) => document.getElementById(id);

/* ============================== model / prediction ============================== */

function loadJSON(key) {
  try { return JSON.parse(readRaw(key)); } catch { return null; }
}
const saveModel = () => saveState();

// A learned phrase's record, or undefined (own entries only, see own()).
const learnedRec = (context, text) => own(own(model.contexts, context)?.sentences, text);

// All candidate sentences for a context: seeds (weight 1) merged with
// learned sentences (weight = times spoken), general seeds as fallback pool.
function sentencesFor(context) {
  const out = new Map(); // text -> weight
  for (const s of own(SEEDS, context) || []) out.set(s, 1);
  for (const s of personalSeeds(context)) out.set(s, 1.2); // personal lines float up a little
  // Blend in general phrases everywhere except Help, which stays urgent-only.
  if (context !== "general" && context !== "help")
    for (const s of SEEDS.general) out.set(s, out.get(s) || 0.5);
  const learned = own(model.contexts, context)?.sentences;
  for (const [text, rec] of Object.entries(isObj(learned) ? learned : {})) {
    if (Number.isFinite(rec?.c)) out.set(text, (out.get(text) || 0) + rec.c);
  }
  return out;
}

function predict() {
  const prefix = words.join(" ").toLowerCase();
  const pool = sentencesFor(ctx);

  const nextWords = new Map();   // word -> weight
  const completions = [];        // { text, weight }

  for (const [text, weight] of pool) {
    const lower = text.toLowerCase();
    if (prefix) {
      if (!lower.startsWith(prefix)) continue;
      if (lower.length === prefix.length) continue;      // sentence fully typed
      if (lower[prefix.length] !== " ") continue;        // word-boundary match only
    }
    completions.push({ text, weight });
    const rest = text.slice(prefix ? prefix.length + 1 : 0);
    const next = rest.split(/\s+/)[0];
    if (next) nextWords.set(next, (nextWords.get(next) || 0) + weight);
  }

  // Bigram fallback: nothing matches the whole prefix, so predict from the
  // last word alone using every sentence we know about (custom contexts included).
  if (nextWords.size === 0 && words.length > 0) {
    const last = words[words.length - 1].toLowerCase();
    for (const context of new Set([...Object.keys(SEEDS), ...Object.keys(model.contexts)])) {
      for (const [text, weight] of sentencesFor(context)) {
        const toks = text.split(/\s+/);
        for (let i = 0; i < toks.length - 1; i++) {
          if (toks[i].toLowerCase() === last) {
            const w = toks[i + 1];
            nextWords.set(w, (nextWords.get(w) || 0) + weight);
          }
        }
      }
    }
  }

  completions.sort((a, b) => b.weight - a.weight);
  const wordList = [...nextWords.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w)
    .slice(0, 8);

  // Help with an empty bar: every urgent phrase, always there and always in the same order,
  // whatever has been said. Phrases learned in Help come after them.
  if (ctx === "help" && !prefix) {
    const urgent = [...personalSeeds("help"), ...SEEDS.help];
    const learned = completions.filter((c) => !urgent.includes(c.text)).slice(0, 4);
    return { completions: [...urgent.map((text) => ({ text })), ...learned], wordList };
  }
  return { completions: completions.slice(0, 4), wordList };
}

function learn(text) {
  const c = own(model.contexts, ctx) || (model.contexts[ctx] = { sentences: {} });
  if (!isObj(c.sentences)) c.sentences = {};
  const rec = own(c.sentences, text) || (c.sentences[text] = { c: 0, t: 0 });
  rec.c += 1;
  rec.t = Date.now();
  forgottenNow.delete(text.toLowerCase()); // said again: its audio may be cached again
  saveModel();
}

function pushHistory(text) {
  hist = [{ text, t: Date.now() }, ...hist.filter((h) => h.text !== text)].slice(0, 30);
  saveState();
}

/* ============================== rendering ============================== */

// Remembers which button has the keyboard's focus, by its place in its list, because the lists are
// rebuilt on every change. Calling the result puts the focus back there (on the button now in that
// place), so building a sentence by keyboard or switch doesn't start again from the top each time.
function focusSpot() {
  const el = document.activeElement;
  const box = el?.closest("#contexts, #sentenceBar, #completions, #words");
  const i = box ? [...box.querySelectorAll("button")].indexOf(el) : -1;
  return () => {
    const now = box && !el.isConnected ? [...box.querySelectorAll("button")] : [];
    (el?.isConnected ? el : now[Math.min(i, now.length - 1)])?.focus({ preventScroll: true });
  };
}

function renderContexts() {
  const refocus = focusSpot();
  $("contexts").innerHTML = "";
  for (const c of allContexts()) {
    const b = document.createElement("button");
    b.className = "ctx" + (c.id === ctx ? " active" : "") + (c.id === "help" ? " help" : "");
    b.textContent = c.label;
    b.onclick = () => {
      ctx = c.id;
      manualCtx = true; // a deliberate choice beats the geofence for this session
      store(LS_CTX, ctx);
      renderContexts();
      renderSuggestions();
    };
    $("contexts").appendChild(b);
  }
  refocus();
}

function renderSentence() {
  const bar = $("sentenceBar");
  bar.innerHTML = "";
  if (words.length === 0) {
    const p = document.createElement("span");
    p.className = "placeholder";
    p.textContent = "Tap words below to build a sentence…";
    bar.appendChild(p);
  } else {
    words.forEach((w, i) => {
      const t = document.createElement("button");
      t.className = "token";
      t.textContent = w;
      t.title = "Remove this word and everything after it";
      t.onclick = () => { words = words.slice(0, i); refresh(); };
      bar.appendChild(t);
    });
  }
  const btns = document.createElement("span");
  btns.id = "barBtns";
  const back = document.createElement("button");
  back.textContent = "⌫";
  back.title = "Remove the last word";
  back.setAttribute("aria-label", back.title);
  back.onclick = () => { words.pop(); refresh(); };
  const clear = document.createElement("button");
  clear.textContent = "✕";
  clear.title = "Clear the sentence";
  clear.setAttribute("aria-label", clear.title);
  clear.onclick = () => { words = []; refresh(); };
  btns.append(back, clear);
  bar.appendChild(btns);
}

function renderSuggestions() {
  const { completions, wordList } = predict();
  const refocus = focusSpot();

  const compEl = $("completions");
  compEl.innerHTML = "";
  $("completionsHead").textContent = words.length ? "Finish the sentence" : "Say it in one tap";
  for (const c of completions) {
    // A chip is two buttons side by side (one can't hold the other): say it, or lift it.
    // The first one's click is handled on the chip.
    const b = document.createElement("div");
    b.className = "chip completion";
    const say = document.createElement("button");
    say.className = "say";
    const label = document.createElement("span");
    label.textContent = c.text;
    say.appendChild(label);
    b.appendChild(say);
    const lift = document.createElement("button");
    lift.className = "lift";
    lift.setAttribute("aria-label", `Add more words to "${c.text}"`);
    // SVG rather than a "↑" glyph: arrow characters have lopsided font
    // metrics and refuse to centre vertically in the pill.
    lift.innerHTML =
      '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">' +
      '<path d="M6 10.5V2M2.5 5 6 1.5 9.5 5" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    lift.title = "Put in the sentence bar to add more words";
    lift.onclick = (e) => {
      e.stopPropagation();
      words = c.text.split(/\s+/);
      refresh();
    };
    b.appendChild(lift);
    b.onclick = () => { if (b.dataset.held) { delete b.dataset.held; return; } words = c.text.split(/\s+/); speak(); };
    attachLongPressForget(b, c.text);
    compEl.appendChild(b);
  }
  if (completions.length === 0) {
    compEl.innerHTML = '<div class="empty">No saved sentence matches — keep going, it will learn this one.</div>';
  }

  const wordsEl = $("words");
  wordsEl.innerHTML = "";
  for (const w of wordList) {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = w;
    b.onclick = () => { words.push(w); refresh(); };
    wordsEl.appendChild(b);
  }
  if (wordList.length === 0) {
    wordsEl.innerHTML = '<div class="empty">Type the next word below.</div>';
  }
  refocus();
}

function refresh() {
  const refocus = focusSpot();
  renderSentence();
  renderSuggestions();
  refocus();
}

// Long-press a suggestion to forget it (learned phrases only - a typo'd sentence would
// otherwise haunt the suggestions forever). The chip flips to an inline confirm. (By keyboard:
// Settings > Learned phrases.)
function attachLongPressForget(chip, text) {
  let timer = 0, x0 = 0, y0 = 0;
  chip.addEventListener("pointerdown", (e) => {
    x0 = e.clientX; y0 = e.clientY;
    timer = setTimeout(() => {
      timer = 0;
      chip.dataset.held = "1";           // swallow the click that follows the release
      const learned = !!learnedRec(ctx, text);
      chip.innerHTML = "";
      chip.classList.add("confirming");
      const q = document.createElement("span");
      q.textContent = learned ? "Forget this phrase?" : "Built-in phrase - it can't be removed.";
      chip.appendChild(q);
      if (learned) {
        const yes = document.createElement("button");
        yes.className = "lift danger";
        yes.textContent = "Forget";
        yes.onclick = (ev) => { ev.stopPropagation(); forgotToast(forgetPhrase(text)); renderSuggestions(); };
        chip.appendChild(yes);
      }
      const no = document.createElement("button");
      no.className = "lift";
      no.textContent = learned ? "Keep" : "OK";
      no.onclick = (ev) => { ev.stopPropagation(); renderSuggestions(); };
      chip.appendChild(no);
      // Goes away by itself, but not while someone has a button of it in focus.
      const lapse = () => {
        if (!chip.isConnected) return;
        if (chip.contains(document.activeElement)) setTimeout(lapse, 5000); else renderSuggestions();
      };
      setTimeout(lapse, 5000);
    }, 600);
  });
  const cancel = (e) => {
    if (timer && e && e.type === "pointermove" && Math.hypot(e.clientX - x0, e.clientY - y0) < 10) return;
    if (timer) { clearTimeout(timer); timer = 0; }
  };
  chip.addEventListener("pointermove", cancel);
  chip.addEventListener("pointerup", () => { if (timer) { clearTimeout(timer); timer = 0; } });
  chip.addEventListener("pointercancel", cancel);
  chip.addEventListener("pointerleave", cancel);
  chip.addEventListener("contextmenu", (e) => e.preventDefault()); // long-press must not open the menu
}

/* ============================== composer ============================== */

function addTyped() {
  const raw = $("freeText").value.trim();
  if (!raw) return;
  words.push(...raw.split(/\s+/));
  $("freeText").value = "";
  refresh();
}
$("addBtn").onclick = addTyped;
$("freeText").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); addTyped(); }
});

/* ============================== audio: cache + piper + fallback ============================== */

// Tiny silent WAV: played synchronously inside the tap gesture so iOS lets us
// swap in the real (async-generated) audio afterwards.
const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const player = $("player");

if ("audioSession" in navigator) {
  try { navigator.audioSession.type = "playback"; } catch {}
}

// --- IndexedDB blob cache -------------------------------------------------
// Each clip is stored under its voice and a SHA-256 of the sentence (lower-cased), never the
// sentence itself, so the list of keys doesn't read as a list of what was said. Before
// 2026-12-14 the keys were "voice|sentence" in a database called th-audio: boot deletes it.
function openDB() {
  return new Promise((res, rej) => {
    // Some WebKit versions never answer indexedDB.open: speech must not wait on the cache.
    setTimeout(() => rej(new Error("audio cache did not open")), 2000);
    const req = indexedDB.open("th-clips", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("clips");
    req.onsuccess = () => { req.result.onversionchange = () => req.result.close(); res(req.result); };
    req.onerror = () => rej(req.error);
  });
}
async function textHash(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text.toLowerCase()));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function cacheGet(voice, text) {
  try {
    const key = voice + "|" + await textHash(text);
    const db = await openDB();
    return await new Promise((res) => {
      const req = db.transaction("clips").objectStore("clips").get(key);
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => res(null);
    });
  } catch { return null; }
}
// Sentences (lower-cased) forgotten this session. A synthesis can take seconds on a phone, so
// one still running when its sentence is forgotten must not store the clip afterwards.
// Saying the sentence again (learn()) takes it off the list.
const forgottenNow = new Set();
async function cachePut(voice, text, blob) {
  try {
    const key = voice + "|" + await textHash(text);
    const db = await openDB();
    // Checked last, with no wait before the put: a forget either is seen here or creates its
    // delete after this put, and IndexedDB runs the two in that order.
    if (forgottenNow.has(text.toLowerCase())) return;
    db.transaction("clips", "readwrite").objectStore("clips").put(blob, key);
  } catch {}
}
// Deletes the clips of these sentences for every voice (used when phrases are forgotten).
// The Help pre-cache phrases keep theirs: every device with a voice holds them whether or
// not they were ever said, and the Help tab must never wait on synthesis.
async function cacheForget(texts) {
  const help = new Set([...SEEDS.help, ...personalSeeds("help")].map((t) => t.toLowerCase()));
  texts = texts.filter((t) => !help.has(t.toLowerCase()));
  for (const t of texts) forgottenNow.add(t.toLowerCase());
  if (!texts.length) return;
  try {
    const hashes = await Promise.all(texts.map(textHash));
    const db = await openDB();
    const clips = db.transaction("clips", "readwrite").objectStore("clips");
    for (const h of hashes) for (const v of VOICES) clips.delete(v.id + "|" + h);
  } catch (e) { console.warn("Couldn't delete saved audio:", e); }
}

// --- Piper (vits-web) ------------------------------------------------------
let tts = null;              // module, once loaded
let piperReady = false;
let noStore = "";            // why this browser can't keep a voice ("old" or "blocked"), or ""

function setVoiceStatus(html) { $("voiceStatus").innerHTML = html; }
// The line under the header, for what a toast is too brief for (why a voice isn't there). It goes
// when the next sentence is said.
function voiceNote(text) {
  $("voiceNote").textContent = text;
  $("voiceNote").hidden = !text;
}

async function initPiper() {
  try {
    // Self-hosted vits-web (patched: ONNX runtime and phonemizer WASM load from /lib/,
    // voice models still come from Hugging Face and live in OPFS; the engine runs in a worker).
    tts = await import("./lib/vits-web.js");
    await refreshVoiceStatus();
  } catch (e) {
    setVoiceStatus('<span class="status-warn">device voice</span>');
    console.warn("Piper unavailable, falling back to Web Speech:", e);
  }
}

// Makes a sentence's clip and puts it in the cache. One being made already is shared, so saying a
// sentence again while it is on its way doesn't make it twice.
const making = new Map(); // "voice|sentence" -> promise of the clip
let misses = 0;           // failures in a row
function makeClip(voice, text) {
  const key = voice + "|" + text;
  if (!making.has(key)) {
    making.set(key, tts.predict({ text, voiceId: voice }).then((blob) => {
      misses = 0;
      cachePut(voice, text, blob);
      return blob;
    }, (e) => {
      if (e.kind === "missing") refreshVoiceStatus();                 // its files have gone: offer them again
      else if (e.kind !== "text" && ++misses >= 2) voiceBroken();     // "text": nothing in it to say, such as "…"
      throw e;
    }).finally(() => making.delete(key)));
  }
  return making.get(key);
}
// The engine has failed twice running (it already starts itself again once each time): stop saying
// the voice is ready, and go straight to the device voice from here on.
function voiceBroken() {
  piperReady = false;
  setVoiceStatus('<span class="status-warn">device voice</span>');
  voiceNote("The downloaded voice couldn't start, so this device's own voice is used instead. To try it again, close Talking Hurts and open it again.");
}

// The Help tab must never wait on synthesis: as soon as a voice is ready, quietly
// synthesise every Help phrase into the audio cache in the background.
let precaching = false;
async function precacheHelpAudio() {
  if (precaching || !piperReady) return;
  precaching = true;
  try {
    const phrases = [...SEEDS.help, ...personalSeeds("help")];
    for (const text of phrases) {
      const voice = voiceId;
      if (!piperReady) break;                       // voice switched away mid-run
      if (await cacheGet(voice, text)) continue;
      // Checked again after the wait: predicting with a voice that isn't downloaded would
      // download it from Hugging Face without the person asking.
      if (!piperReady || voiceId !== voice) break;
      await makeClip(voice, text);
      await new Promise((r) => setTimeout(r, 250)); // let a sentence being said go first
    }
  } catch (e) {
    console.warn("Help pre-cache stopped:", e);
  } finally {
    precaching = false;
  }
}

// Re-evaluate whether the currently selected voice is downloaded.
let voiceCheck = 0;
async function refreshVoiceStatus() {
  if (!tts) return;
  const check = ++voiceCheck;
  piperReady = false;
  const voice = voiceId;
  if (downloading === voice) { setVoiceStatus("downloading…"); return; }
  let stored = [];
  noStore = "";
  try { stored = await tts.stored(); } catch (e) { noStore = "blocked"; console.warn("Voice storage unavailable:", e); }
  // Only offer a download this browser can keep: 60 MB is a lot to fetch for nothing.
  if (!stored.includes(voice) && !noStore) noStore = (await tts.cantStore?.()) || "";
  if (check !== voiceCheck) return; // something changed meanwhile: that change's own check sets the status
  if (stored.includes(voice)) {
    piperReady = true;
    setVoiceStatus('<span class="status-ok">● ready</span>');
    // Then have the engine loaded and waiting before the first sentence.
    precacheHelpAudio().then(() => { if (piperReady && voice === voiceId) tts.warm?.(voice); });
  } else if (noStore) {
    setVoiceStatus('<span class="status-warn">device voice</span>');
  } else {
    setVoiceStatus('<button id="dlVoice">Download (~60 MB)</button>');
    $("dlVoice").onclick = downloadVoice;
  }
}

function downloadProblem(e) {
  if (e.kind === "http") {
    return e.status === 429 || e.status >= 500
      ? `the site that keeps the voices is busy or down (error ${e.status}). Try again in a few minutes.`
      : `the site that keeps the voices refused it (error ${e.status}). Try again later, or pick another voice.`;
  }
  if (e.kind === "network") {
    return navigator.onLine === false ? "this device is offline. Try again when it has a connection."
      : "the connection failed. Check it, then try again.";
  }
  if (e.kind === "cut") return "it didn't all arrive. Try again, on Wi-Fi if you can.";
  if (e.kind === "full") return "there isn't enough free space on this device. It needs about 60 MB: make some room, then try again.";
  return "this browser wouldn't store it. Private browsing can cause that.";
}

let downloading = ""; // the voice being downloaded, one at a time
async function downloadVoice() {
  if (!tts) return;
  if (downloading) { voiceNote(`${voiceLabel(downloading)} is still downloading. Try this one when it has finished.`); return; }
  const wanted = downloading = voiceId;
  voiceNote("");
  setVoiceStatus("downloading… 0%");
  try {
    await tts.download(wanted, (p) => {
      if (voiceId !== wanted) return;
      // The HF CDN sometimes streams without a content-length; fall back to MB counted.
      setVoiceStatus(p.total
        ? `downloading… ${Math.round((p.loaded / p.total) * 100)}%`
        : `downloading… ${Math.round(p.loaded / 1048576)} MB`);
    });
  } catch (e) {
    console.warn("Voice download failed:", e);
    voiceNote(`${voiceLabel(wanted)} didn't download: ${downloadProblem(e)}`);
  }
  downloading = "";
  await refreshVoiceStatus(); // "ready" only if it is really there; otherwise Download again
}

function renderVoices() {
  const sel = $("voiceSel");
  sel.innerHTML = "";
  for (const v of VOICES) {
    const o = document.createElement("option");
    o.value = v.id;
    o.textContent = v.label;
    o.selected = v.id === voiceId;
    sel.appendChild(o);
  }
  sel.onchange = () => {
    voiceId = sel.value;
    store(LS_VOICE, voiceId);
    voiceNote("");
    misses = 0;
    refreshVoiceStatus();
  };
}

// A ~5 s pre-rendered sample per voice, so nobody commits to a 60 MB download blind.
$("voicePlay").onclick = async () => {
  player.src = `samples/${voiceId}.wav`;
  try { await player.play(); } catch { toast("No preview available for this voice.", true); }
};

// --- speak -----------------------------------------------------------------
// A browser's own voices can be online ones (Chrome's "Google" voices, Edge's "Online"
// voices send the text to a server to be spoken). Nothing is meant to leave the device,
// so only voices that report SpeechSynthesisVoice.localService are used unless online
// voices are switched on in Settings. With no usable voice the sentence is still on the
// big-text screen, and a note there says why it wasn't spoken.
let voicesWaited = false;
function deviceVoices() {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve([]);
  const now = synth.getVoices();
  if (now.length || voicesWaited) return Promise.resolve(now);
  voicesWaited = true; // Chrome fills the list asynchronously: wait for it once
  return new Promise((res) => {
    const done = () => { clearTimeout(timer); synth.removeEventListener?.("voiceschanged", done); res(synth.getVoices()); };
    const timer = setTimeout(done, 1500);
    synth.addEventListener?.("voiceschanged", done);
  });
}

function notSpoken(reason) {
  const synth = !!window.speechSynthesis, online = settings.onlineVoices === true;
  const why = reason || (!synth ? "this browser has no built-in voice"
    : online ? "the device voice isn't working" : "this device has no voice that works offline");
  const fixes = [];
  if (tts && !piperReady && !noStore) fixes.push("download a voice at the top of the app");
  if (synth && !online) fixes.push("allow online voices in Settings");
  $("overlayNote").textContent = `Not spoken: ${why}.` + (fixes.length ? ` To hear it, ${fixes.join(" or ")}.` : "");
  $("overlayNote").hidden = false;
}

async function webSpeech(text, late) {
  try {
    const online = settings.onlineVoices === true;
    const all = await deviceVoices();
    if (late()) return;
    const pool = online ? all : all.filter((v) => v.localService);
    const v = pool.find((v) => v.lang.startsWith("en-GB")) || pool.find((v) => v.lang.startsWith("en"))
           || (online ? null : pool.find((v) => v.default) || pool[0]);
    if (!v && !online) { notSpoken(); return; }
    const u = new SpeechSynthesisUtterance(text);
    if (v) u.voice = v; // online allowed and no English voice: the browser's default
    u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled" && !late()) notSpoken("the device voice failed"); };
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {
    console.warn("Device voice failed:", e);
    notSpoken();
  }
}

// Every sentence said or shown takes the next number. A clip can take seconds to make on a phone,
// so when it is ready it is played only if its number is still the latest: an old sentence must
// never speak over a newer one. Closing the big text doesn't stop what was asked for, but a sentence
// that still hasn't started a few seconds later is dropped rather than spoken out of nowhere (its
// clip is kept, so saying it again is instant).
let turn = 0;
let closedAt = 0; // when the big text was closed; 0 while it is open
const LATE_MS = 3000;

function hush() {
  player.pause();
  const synth = window.speechSynthesis;
  if (synth?.speaking || synth?.pending) synth.cancel();
}

// Audio pipeline only — no learning; the one UI it touches is the not-spoken note. Reused by "say again".
async function speakText(text) {
  const mine = ++turn;
  const late = () => mine !== turn || (closedAt > 0 && Date.now() - closedAt > LATE_MS);
  $("overlayNote").hidden = true;
  hush();
  // Unlock the audio element inside the tap gesture (iOS requirement).
  player.src = SILENT_WAV;
  player.play().catch(() => {});

  try {
    let blob = await cacheGet(voiceId, text);
    if (!blob && piperReady) blob = await makeClip(voiceId, text);
    if (late()) return;
    if (blob) {
      player.src = URL.createObjectURL(blob);
      await player.play();
    } else {
      await webSpeech(text, late); // model not downloaded / unavailable
    }
  } catch (e) {
    if (late()) return; // a newer sentence cutting this one's play() short lands here too
    console.warn("Neural speak failed, using device voice:", e);
    await webSpeech(text, late);
  }
}

// Take the composed sentence: show it, learn it, and clear the bar so the app is
// immediately ready for the next sentence (speak() then says it). Showing comes first and
// nothing after it can stop it or the speech: learning and history are extras, and stay
// in memory for the session if storage won't save them.
function takeSentence() {
  const typed = $("freeText").value.trim();
  if (typed) { words.push(...typed.split(/\s+/)); $("freeText").value = ""; }
  const text = words.join(" ");
  if (!text) return null;
  lastText = text;
  words = [];
  voiceNote(""); // read by now, and the phrases need the room
  showOverlay(text);
  try { learn(text); pushHistory(text); } catch (e) { console.warn("Couldn't learn this sentence:", e); }
  try { refresh(); } catch (e) { console.warn("Couldn't refresh suggestions:", e); }
  return text;
}

let speaking = 0;
async function speak() {
  const text = takeSentence();
  if (!text) return;
  const btn = $("speakBtn");
  btn.classList.add("busy");
  speaking++;
  try { await speakText(text); } finally { if (!--speaking) btn.classList.remove("busy"); }
}

$("speakBtn").onclick = speak;
$("againBtn").onclick = (e) => {
  e.stopPropagation(); // keep the overlay open
  if (lastText) speakText(lastText);
};

/* ============================== opening and closing ============================== */

// The big text, History and Settings: one at a time, each over the app. While one is open the app
// behind it is inert, so Tab, a switch or a screen reader stays in it; closing it puts the focus
// back where it was.
const SHEETS = ["overlay", "histPanel", "setPanel"];
const isOpen = (id) => $(id).classList.contains("show");
let refocusApp = null;

function openSheet(id, first) {
  if (!SHEETS.some(isOpen)) {
    // Not back into a text box: that would bring a phone's keyboard up over the app.
    refocusApp = document.activeElement?.matches("input, select") ? null : focusSpot();
  }
  $(id).classList.add("show");
  $("appview").inert = true;
  $(first).focus({ preventScroll: true });
}
function closeSheet(id) {
  if (!isOpen(id)) return;
  $("appview").inert = false;
  refocusApp?.(); // before it is hidden, so a box being typed in there saves as usual
  if ($(id).contains(document.activeElement) || document.activeElement === document.body) $("speakBtn").focus({ preventScroll: true });
  $(id).classList.remove("show");
  if (id === "overlay") closedAt = Date.now();
}
document.addEventListener("keydown", (e) => {
  const id = SHEETS.find(isOpen);
  if (!id) return;
  if (e.key === "Escape" && !e.isComposing) { e.preventDefault(); closeSheet(id); }
  // Enter held down on Speak must not go on to press Close.
  else if (id === "overlay" && e.repeat && e.key === "Enter") e.preventDefault();
});

/* ============================== big-text overlay ============================== */

function showOverlay(text) {
  turn++; // whatever was being said or made is over
  hush();
  closedAt = 0;
  $("overlayText").textContent = text;
  $("overlayNote").hidden = true;
  openSheet("overlay", "overlayClose");
}
$("overlay").onclick = () => closeSheet("overlay"); // Close is inside it, so it needs nothing more
$("showBtn").onclick = () => takeSentence();

/* ============================== history sheet ============================== */

function timeAgo(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  if (m < 60 * 24) return Math.round(m / 60) + " hr ago";
  return new Date(t).toLocaleDateString();
}

function renderHistory() {
  const list = $("histList");
  list.innerHTML = "";
  if (hist.length === 0) {
    list.innerHTML = '<div class="empty">Nothing said yet.</div>';
    return;
  }
  for (const h of hist) {
    const b = document.createElement("button");
    b.className = "histItem";
    b.textContent = h.text;
    const when = document.createElement("span");
    when.className = "when";
    when.textContent = timeAgo(h.t);
    b.appendChild(when);
    b.onclick = () => {
      closeSheet("histPanel");
      lastText = h.text;
      showOverlay(h.text);
      speakText(h.text); // no learn(): repeating isn't a new use
    };
    list.appendChild(b);
  }
}

$("histBtn").onclick = () => { renderHistory(); openSheet("histPanel", "histClose"); };
$("histClose").onclick = () => closeSheet("histPanel");
$("histPanel").onclick = (e) => {
  if (e.target.id === "histPanel") closeSheet("histPanel");
};

/* ============================== toast ============================== */

let toastTimer = 0;
function toast(msg, isError = false) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.toggle("error", isError);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), isError ? 4000 : 2600);
}

/* ============================== settings sheet ============================== */

const saveSettings = () => saveState();
const savePlaces = () => saveState();

const EMERGENCY_NUMBERS = ["", "000", "999", "911", "112", "111"];

function renderSettings() {
  $("setName").value = settings.name;
  $("setOnlineVoices").checked = settings.onlineVoices === true;
  const sel = $("setEmergency");
  sel.innerHTML = "";
  for (const n of EMERGENCY_NUMBERS) {
    const o = document.createElement("option");
    o.value = n;
    o.textContent = n === "" ? "None - no number in phrases" : n;
    o.selected = n === settings.emergency;
    sel.appendChild(o);
  }
  const list = $("placesList");
  list.innerHTML = "";
  if (places.length === 0) {
    list.innerHTML = '<div class="empty">No saved places. Add one and the matching context opens by itself when you arrive.</div>';
  }
  for (const p of places) {
    const row = document.createElement("div");
    row.className = "placeRow";
    const label = document.createElement("span");
    label.textContent = `${p.name} → ${contextLabel(p.ctx)} (${p.radius} m)`;
    const del = document.createElement("button");
    del.textContent = "✕";
    del.title = "Remove this place";
    del.onclick = () => { places = places.filter((x) => x !== p); savePlaces(); renderSettings(); };
    row.append(label, del);
    list.appendChild(row);
  }
  renderCustomCtxList();
  renderPhraseManager();
  renderVoiceStore();
}

/* ---- custom contexts ---- */

const saveCustomCtx = () => saveState();

function renderCustomCtxList() {
  const list = $("ctxList");
  list.innerHTML = "";
  if (customCtx.length === 0) {
    list.innerHTML = '<div class="empty">No extra tabs yet. Add one (say, Work or School run) and it learns its own phrases.</div>';
  }
  for (const c of customCtx) {
    const row = document.createElement("div");
    row.className = "placeRow";
    const label = document.createElement("span");
    const n = Object.keys(own(model.contexts, c.id)?.sentences || {}).length;
    label.textContent = `${c.emoji || "⭐"} ${c.name}${n ? ` (${n} learned phrase${n === 1 ? "" : "s"})` : ""}`;
    const del = document.createElement("button");
    del.textContent = "✕";
    del.title = "Remove this tab";
    del.onclick = () => {
      const n2 = Object.keys(own(model.contexts, c.id)?.sentences || {}).length;
      if (!confirm(`Remove the "${c.name}" tab${n2 ? ` and its ${n2} learned phrase${n2 === 1 ? "" : "s"}` : ""}?`)) return;
      const learned = Object.keys(own(model.contexts, c.id)?.sentences || {});
      customCtx = customCtx.filter((x) => x !== c);
      delete model.contexts[c.id];
      places = places.filter((p) => p.ctx !== c.id);   // geofences pointing at it go too
      dropCopies(learned.filter((t) => !learnedAnywhere(t))); // its phrases leave History and the audio cache, unless another tab knows them
      saveState();                                      // all the changes in one write
      if (ctx === c.id) { ctx = "general"; store(LS_CTX, ctx); }
      renderContexts();
      renderSuggestions();
      renderSettings();
    };
    row.append(label, del);
    list.appendChild(row);
  }
}

$("addCtxBtn").onclick = () => {
  const name = $("ctxName").value.trim();
  if (!name) { $("ctxName").focus(); return; }
  const emoji = $("ctxEmoji").value.trim().slice(0, 4);
  customCtx.push({ id: "c-" + crypto.randomUUID(), name, emoji });
  saveCustomCtx();
  $("ctxName").value = "";
  $("ctxEmoji").value = "";
  renderContexts();
  renderSettings();
  toast(`Added "${name}"`);
};

/* ---- learned-phrase manager ---- */

// Forgetting a phrase removes every copy the app keeps: its learned record in every tab,
// its History entry and its saved audio for every voice (bar the Help pre-cache, see
// cacheForget). Only a backup file exported earlier still has it. Returns whether the
// change was saved.
const learnedAnywhere = (text) => Object.keys(model.contexts).some((id) => !!learnedRec(id, text));
function dropCopies(texts) {
  const gone = new Set(texts);
  hist = hist.filter((h) => !gone.has(h.text));
  cacheForget(texts);
}
function forgetPhrase(text) {
  for (const id of Object.keys(model.contexts)) {
    if (learnedRec(id, text)) delete model.contexts[id].sentences[text];
  }
  dropCopies([text]);
  return saveState();
}
function forgotToast(saved) {
  if (saved) toast("Forgotten");
  else toast("Forgotten for now, but this device couldn't save that - the phrase will be back when the app reopens.", true);
}

function renderPhraseManager() {
  const sel = $("phraseCtx");
  const prev = sel.value;
  sel.innerHTML = "";
  for (const c of allContexts()) {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.label;
    sel.appendChild(o);
  }
  sel.value = allContexts().some((c) => c.id === prev) ? prev : ctx;
  const list = $("phraseList");
  list.innerHTML = "";
  const learned = Object.entries(own(model.contexts, sel.value)?.sentences || {}).sort((a, b) => b[1].c - a[1].c);
  if (learned.length === 0) {
    list.innerHTML = '<div class="empty">Nothing learned in this tab yet. Everything you speak lands here, most-used first.</div>';
    return;
  }
  for (const [text, rec] of learned) {
    const row = document.createElement("div");
    row.className = "placeRow";
    const label = document.createElement("span");
    label.textContent = `${text} `;
    const count = document.createElement("small");
    count.className = "when";
    count.textContent = `×${rec.c}`;
    label.appendChild(count);
    const del = document.createElement("button");
    del.textContent = "✕";
    del.title = "Forget this phrase";
    del.onclick = () => { if (!forgetPhrase(text)) forgotToast(false); renderPhraseManager(); renderSuggestions(); };
    row.append(label, del);
    list.appendChild(row);
  }
}
$("phraseCtx").addEventListener("change", renderPhraseManager);

/* ---- downloaded-voice manager ---- */

async function renderVoiceStore() {
  const list = $("voiceStore");
  list.innerHTML = "";
  if (!tts) {
    list.innerHTML = '<div class="empty">Neural voices are unavailable on this device - its built-in voice is used instead, if it has one that works offline (or online voices are allowed below).</div>';
    return;
  }
  let stored = [];
  try { stored = await tts.stored(); } catch { /* leave empty */ }
  if (stored.length === 0) {
    const why = { old: "This browser can't keep a downloaded voice, so this device's own voice is used. On an iPhone or iPad, downloaded voices need iOS 26 or later.",
      blocked: "This browser isn't letting the app store a voice (private browsing often does this), so this device's own voice is used." };
    const none = document.createElement("div");
    none.className = "empty";
    none.textContent = why[noStore] || "No voices downloaded yet - pick one at the top and tap Download.";
    list.appendChild(none);
  }
  for (const id of stored) {
    const row = document.createElement("div");
    row.className = "placeRow";
    const label = document.createElement("span");
    label.textContent = voiceLabel(id) + (id === voiceId ? " · in use" : "");
    const del = document.createElement("button");
    del.textContent = "✕";
    del.title = "Remove this voice from the device";
    del.onclick = async () => {
      if (!confirm(`Remove "${voiceLabel(id)}" (~60 MB)? It can be downloaded again any time.`)) return;
      try { await tts.remove(id); } catch (e) { toast(`Couldn't remove: ${e.message}`, true); return; }
      await refreshVoiceStatus();
      renderVoiceStore();
    };
    row.append(label, del);
    list.appendChild(row);
  }
  if (navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      const note = document.createElement("div");
      note.className = "empty";
      note.textContent = `This site is using about ${Math.max(1, Math.round((est.usage || 0) / 1048576))} MB of browser storage in total.`;
      list.appendChild(note);
    } catch { /* fine without */ }
  }
}

$("setName").addEventListener("change", () => {
  settings.name = $("setName").value.trim();
  saveSettings();
  renderSuggestions();
});
$("setEmergency").addEventListener("change", () => {
  settings.emergency = $("setEmergency").value;
  saveSettings();
  renderSuggestions();
});
$("setOnlineVoices").addEventListener("change", () => {
  settings.onlineVoices = $("setOnlineVoices").checked;
  saveSettings();
});

// An iPhone Home Screen app follows Location Services > System Services > In-App Web Browsing
// (not Safari Websites), and only reads it when the app starts (found on whatsacross.com
// 2026-10-10). A toast is too brief for that, so it goes under the Save button.
const IOS_APP = (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1))
  && (navigator.standalone === true || matchMedia("(display-mode: standalone)").matches);

$("addPlaceBtn").onclick = () => {
  if (!navigator.geolocation) { toast("This device can't give a location.", true); return; }
  const name = $("placeName").value.trim();
  if (!name) { $("placeName").focus(); return; }
  const b = $("addPlaceBtn");
  b.disabled = true;
  b.textContent = "Locating…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      places.push({
        id: crypto.randomUUID(),
        name,
        ctx: $("placeCtx").value,
        lat: +pos.coords.latitude.toFixed(6),
        lon: +pos.coords.longitude.toFixed(6),
        radius: parseInt($("placeRadius").value, 10),
      });
      savePlaces();
      $("placeName").value = "";
      renderSettings();
      b.disabled = false;
      b.textContent = "📍 Save this location";
      $("placeHelp").hidden = true;
      toast(`Saved "${name}"`);
    },
    (err) => {
      b.disabled = false;
      b.textContent = "📍 Save this location";
      toast("Couldn't get a location - check permission.", true);
      if (IOS_APP && err && (err.code === 1 || err.code === 2)) {
        const device = /iPad|Macintosh/.test(navigator.userAgent) ? "iPad" : "iPhone";
        $("placeHelp").textContent = `Location is blocked. On ${device}, an app added to the Home Screen needs Settings › Privacy & Security › Location Services › System Services › In-App Web Browsing switched on - then close Talking Hurts fully (swipe it away in the app switcher) and open it again.`;
        $("placeHelp").hidden = false;
      }
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
  );
};

$("setBtn").onclick = () => {
  // Rebuild the place-context picker each open: custom tabs may have changed.
  const pc = $("placeCtx");
  const prev = pc.value;
  pc.innerHTML = "";
  for (const c of allContexts()) {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.label;
    o.selected = prev ? c.id === prev : c.id === "home";
    pc.appendChild(o);
  }
  renderSettings();
  openSheet("setPanel", "setClose");
};
$("setClose").onclick = () => closeSheet("setPanel");
$("setPanel").onclick = (e) => {
  if (e.target.id === "setPanel") closeSheet("setPanel");
};

/* ============================== export / import ============================== */

$("exportBtn").onclick = async () => {
  const payload = {
    app: "talkinghurts.com",
    schema: 1,
    exported: new Date().toISOString(),
    model, hist, settings, places, customCtx,
  };
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File([JSON.stringify(payload, null, 1)], `talking-hurts-${stamp}.json`, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Talking Hurts backup" }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

// Build the merged state from a backup without touching the live state: every section is
// checked and merged into copies first, so a damaged file changes nothing at all.
function mergeBackup(d) {
  if (!isObj(d) || d.app !== "talkinghurts.com" || d.schema !== 1) throw new Error("not a Talking Hurts backup");
  const section = (name, ok) => {
    if (d[name] == null) return null;
    if (!ok(d[name])) throw new Error(`the ${name} part of the file is damaged`);
    return d[name];
  };
  const inModel = section("model", (m) => isObj(m) && (m.contexts == null || isObj(m.contexts)));
  const inHist = section("hist", Array.isArray);
  const inSettings = section("settings", isObj);
  const inCtx = section("customCtx", Array.isArray);
  const inPlaces = section("places", Array.isArray);
  const str = (x) => typeof x === "string" && x.trim() !== "";
  const next = {
    model: JSON.parse(JSON.stringify(model)),
    hist: [...hist], settings: { ...settings }, customCtx: [...customCtx], places: [...places],
  };
  // Tabs first, so every phrase and place below can be checked against the merged set.
  // Tab ids are always "c-" + a UUID. A tab with the same name as one here is the same tab
  // (each device made its own id), so its phrases and places join this device's tab.
  const remap = new Map(), byName = new Map(next.customCtx.map((c) => [c.name, c.id]));
  for (const c of inCtx || []) {
    if (!isObj(c) || typeof c.id !== "string" || !/^c-[0-9a-f-]{8,64}$/i.test(c.id) || !str(c.name)) continue;
    if (byName.has(c.name)) { if (byName.get(c.name) !== c.id) remap.set(c.id, byName.get(c.name)); continue; }
    if (next.customCtx.some((x) => x.id === c.id)) continue;
    next.customCtx.push({ id: c.id, name: c.name, emoji: typeof c.emoji === "string" ? c.emoji.slice(0, 4) : "" });
    byName.set(c.name, c.id);
  }
  const known = new Set([...BUILTIN_IDS, ...next.customCtx.map((c) => c.id)]);
  const tabOf = (id) => { const t = remap.get(id) || id; return known.has(t) ? t : null; };
  let phrases = 0, dropped = 0;
  // Merge, never overwrite: counts add up, so phone + PC learning combine.
  for (const [cid, c] of Object.entries(inModel?.contexts || {})) {
    if (!isObj(c) || !isObj(c.sentences)) continue;
    const tab = tabOf(cid);
    if (!tab) { dropped += Object.keys(c.sentences).length; continue; } // no such tab, here or in the file
    const mine = own(next.model.contexts, tab) || (next.model.contexts[tab] = { sentences: {} });
    if (!isObj(mine.sentences)) mine.sentences = {};
    for (const [text, rec] of Object.entries(c.sentences)) {
      if (text === "__proto__" || !text.trim() || !isObj(rec) || !Number.isFinite(rec.c) || rec.c <= 0) continue;
      const r = own(mine.sentences, text) || (mine.sentences[text] = { c: 0, t: 0 });
      r.c += rec.c;
      r.t = Math.max(r.t, Number.isFinite(rec.t) ? rec.t : 0);
      phrases++;
    }
  }
  const seen = new Set(next.hist.map((h) => h.text));
  for (const h of inHist || []) {
    if (isObj(h) && str(h.text) && !seen.has(h.text)) { next.hist.push({ text: h.text, t: Number.isFinite(h.t) ? h.t : 0 }); seen.add(h.text); }
  }
  next.hist.sort((a, b) => b.t - a.t);
  next.hist = next.hist.slice(0, 30);
  // Fill gaps in the name and number only: an imported file never switches online voices on.
  if (inSettings) {
    if (!next.settings.name && str(inSettings.name)) next.settings.name = inSettings.name;
    if (!next.settings.emergency && str(inSettings.emergency)) next.settings.emergency = inSettings.emergency;
  }
  const names = new Set(next.places.map((p) => p.name));
  for (const p of inPlaces || []) {
    const tab = isObj(p) ? tabOf(p.ctx) : null;
    if (!tab) { if (isObj(p)) dropped++; continue; }
    if (str(p.name) && !names.has(p.name) && Number.isFinite(p.lat) && Number.isFinite(p.lon)
        && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180) {
      next.places.push({ id: str(p.id) ? p.id : crypto.randomUUID(), name: p.name, ctx: tab,
        lat: p.lat, lon: p.lon, radius: Number.isFinite(p.radius) && p.radius > 0 ? p.radius : 150 });
      names.add(p.name);
    }
  }
  return { next, phrases, dropped };
}

$("importBtn").onclick = () => $("importFile").click();
$("importFile").addEventListener("change", async () => {
  const f = $("importFile").files[0];
  $("importFile").value = "";
  if (!f) return;
  let merged;
  try {
    merged = mergeBackup(JSON.parse(await f.text()));
  } catch (e) {
    toast(`Import failed: ${e.message}. Nothing was changed.`, true);
    return;
  }
  // The whole merge is swapped in at once and saved as the one record, so it is on the
  // device entirely or not at all. If this device won't save, it is still used for this
  // session (like everything else when storage fails).
  ({ model, hist, settings, customCtx, places } = merged.next);
  const saved = saveState(true);
  renderContexts();
  renderSettings();
  renderSuggestions();
  const n = `${merged.phrases} learned phrase${merged.phrases === 1 ? "" : "s"}`
    + (merged.dropped ? ` (${merged.dropped} for tabs that don't exist left out)` : "");
  if (saved) toast(`Imported ${n}`);
  else toast(`Imported ${n} for now, but this device couldn't save them - they will be lost when the app closes.`, true);
});

/* ============================== geofencing (foreground only) ============================== */

let manualCtx = false;
let lastGeoCheck = 0;

function distM(aLat, aLon, bLat, bLon) {
  const R = 6371000, d = Math.PI / 180;
  const x = (bLon - aLon) * d * Math.cos(((aLat + bLat) / 2) * d);
  const y = (bLat - aLat) * d;
  return Math.hypot(x, y) * R;
}

// On open (and when the tab comes back into view) quietly ask where we are; if a saved
// place matches, switch to its context. A manual context choice wins for the session.
// No saved places = no location request at all.
function geoCheck() {
  if (!places.length || manualCtx || !navigator.geolocation) return;
  if (Date.now() - lastGeoCheck < 60000) return;
  lastGeoCheck = Date.now();
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      // Only places whose tab still exists take part: an orphaned place nearer by must
      // not hide a usable one.
      const tabs = new Set(allContexts().map((c) => c.id));
      let best = null, bestD = Infinity;
      for (const p of places) {
        if (!tabs.has(p.ctx)) continue;
        const dd = distM(pos.coords.latitude, pos.coords.longitude, p.lat, p.lon);
        if (dd <= p.radius && dd < bestD) { best = p; bestD = dd; }
      }
      if (best && best.ctx !== ctx) {
        ctx = best.ctx;
        store(LS_CTX, ctx, true); // background switch: no storage warning over its own toast
        renderContexts();
        renderSuggestions();
        toast(`📍 ${best.name}`);
      }
    },
    () => {}, // denied or unavailable: stay quiet
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 },
  );
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) geoCheck(); });

/* ============================== boot ============================== */

// iOS loads voices asynchronously; poke the list early so the fallback works.
window.speechSynthesis?.getVoices(); // a bare speechSynthesis would throw where it is missing

// The audio cache before 2026-12-14, keyed by the sentences themselves (see openDB). Deleting
// a database that isn't there does nothing; one an older open tab still uses goes when it closes.
try { indexedDB.deleteDatabase("th-audio"); } catch {}

renderContexts();
renderVoices();
refresh();
initPiper();
geoCheck();

// Ask the browser to protect our storage from eviction (iOS clears "unused" site data
// after 7 days without this; installed PWAs plus persist() keep the learned model safe).
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});

// Offline shell + installability.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
