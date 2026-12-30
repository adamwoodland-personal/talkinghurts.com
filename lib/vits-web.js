const u = "https://huggingface.co/diffusionstudio/piper-voices/resolve/main", B = "/lib/", x = "/lib/piper_phonemize", c = {
  "ar_JO-kareem-low": "ar/ar_JO/kareem/low/ar_JO-kareem-low.onnx",
  "ar_JO-kareem-medium": "ar/ar_JO/kareem/medium/ar_JO-kareem-medium.onnx",
  "ca_ES-upc_ona-medium": "ca/ca_ES/upc_ona/medium/ca_ES-upc_ona-medium.onnx",
  "ca_ES-upc_ona-x_low": "ca/ca_ES/upc_ona/x_low/ca_ES-upc_ona-x_low.onnx",
  "ca_ES-upc_pau-x_low": "ca/ca_ES/upc_pau/x_low/ca_ES-upc_pau-x_low.onnx",
  "cs_CZ-jirka-low": "cs/cs_CZ/jirka/low/cs_CZ-jirka-low.onnx",
  "cs_CZ-jirka-medium": "cs/cs_CZ/jirka/medium/cs_CZ-jirka-medium.onnx",
  "da_DK-talesyntese-medium": "da/da_DK/talesyntese/medium/da_DK-talesyntese-medium.onnx",
  "de_DE-eva_k-x_low": "de/de_DE/eva_k/x_low/de_DE-eva_k-x_low.onnx",
  "de_DE-karlsson-low": "de/de_DE/karlsson/low/de_DE-karlsson-low.onnx",
  "de_DE-kerstin-low": "de/de_DE/kerstin/low/de_DE-kerstin-low.onnx",
  "de_DE-mls-medium": "de/de_DE/mls/medium/de_DE-mls-medium.onnx",
  "de_DE-pavoque-low": "de/de_DE/pavoque/low/de_DE-pavoque-low.onnx",
  "de_DE-ramona-low": "de/de_DE/ramona/low/de_DE-ramona-low.onnx",
  "de_DE-thorsten-high": "de/de_DE/thorsten/high/de_DE-thorsten-high.onnx",
  "de_DE-thorsten-low": "de/de_DE/thorsten/low/de_DE-thorsten-low.onnx",
  "de_DE-thorsten-medium": "de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx",
  "de_DE-thorsten_emotional-medium": "de/de_DE/thorsten_emotional/medium/de_DE-thorsten_emotional-medium.onnx",
  "el_GR-rapunzelina-low": "el/el_GR/rapunzelina/low/el_GR-rapunzelina-low.onnx",
  "en_GB-alan-low": "en/en_GB/alan/low/en_GB-alan-low.onnx",
  "en_GB-alan-medium": "en/en_GB/alan/medium/en_GB-alan-medium.onnx",
  "en_GB-alba-medium": "en/en_GB/alba/medium/en_GB-alba-medium.onnx",
  "en_GB-aru-medium": "en/en_GB/aru/medium/en_GB-aru-medium.onnx",
  "en_GB-cori-high": "en/en_GB/cori/high/en_GB-cori-high.onnx",
  "en_GB-cori-medium": "en/en_GB/cori/medium/en_GB-cori-medium.onnx",
  "en_GB-jenny_dioco-medium": "en/en_GB/jenny_dioco/medium/en_GB-jenny_dioco-medium.onnx",
  "en_GB-northern_english_male-medium": "en/en_GB/northern_english_male/medium/en_GB-northern_english_male-medium.onnx",
  "en_GB-semaine-medium": "en/en_GB/semaine/medium/en_GB-semaine-medium.onnx",
  "en_GB-southern_english_female-low": "en/en_GB/southern_english_female/low/en_GB-southern_english_female-low.onnx",
  "en_GB-vctk-medium": "en/en_GB/vctk/medium/en_GB-vctk-medium.onnx",
  "en_US-amy-low": "en/en_US/amy/low/en_US-amy-low.onnx",
  "en_US-amy-medium": "en/en_US/amy/medium/en_US-amy-medium.onnx",
  "en_US-arctic-medium": "en/en_US/arctic/medium/en_US-arctic-medium.onnx",
  "en_US-danny-low": "en/en_US/danny/low/en_US-danny-low.onnx",
  "en_US-hfc_female-medium": "en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx",
  "en_US-hfc_male-medium": "en/en_US/hfc_male/medium/en_US-hfc_male-medium.onnx",
  "en_US-joe-medium": "en/en_US/joe/medium/en_US-joe-medium.onnx",
  "en_US-kathleen-low": "en/en_US/kathleen/low/en_US-kathleen-low.onnx",
  "en_US-kristin-medium": "en/en_US/kristin/medium/en_US-kristin-medium.onnx",
  "en_US-kusal-medium": "en/en_US/kusal/medium/en_US-kusal-medium.onnx",
  "en_US-l2arctic-medium": "en/en_US/l2arctic/medium/en_US-l2arctic-medium.onnx",
  "en_US-lessac-high": "en/en_US/lessac/high/en_US-lessac-high.onnx",
  "en_US-lessac-low": "en/en_US/lessac/low/en_US-lessac-low.onnx",
  "en_US-lessac-medium": "en/en_US/lessac/medium/en_US-lessac-medium.onnx",
  "en_US-libritts-high": "en/en_US/libritts/high/en_US-libritts-high.onnx",
  "en_US-libritts_r-medium": "en/en_US/libritts_r/medium/en_US-libritts_r-medium.onnx",
  "en_US-ljspeech-high": "en/en_US/ljspeech/high/en_US-ljspeech-high.onnx",
  "en_US-ljspeech-medium": "en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx",
  "en_US-ryan-high": "en/en_US/ryan/high/en_US-ryan-high.onnx",
  "en_US-ryan-low": "en/en_US/ryan/low/en_US-ryan-low.onnx",
  "en_US-ryan-medium": "en/en_US/ryan/medium/en_US-ryan-medium.onnx",
  "es_ES-carlfm-x_low": "es/es_ES/carlfm/x_low/es_ES-carlfm-x_low.onnx",
  "es_ES-davefx-medium": "es/es_ES/davefx/medium/es_ES-davefx-medium.onnx",
  "es_ES-mls_10246-low": "es/es_ES/mls_10246/low/es_ES-mls_10246-low.onnx",
  "es_ES-mls_9972-low": "es/es_ES/mls_9972/low/es_ES-mls_9972-low.onnx",
  "es_ES-sharvard-medium": "es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx",
  "es_MX-ald-medium": "es/es_MX/ald/medium/es_MX-ald-medium.onnx",
  "es_MX-claude-high": "es/es_MX/claude/high/es_MX-claude-high.onnx",
  "fa_IR-amir-medium": "fa/fa_IR/amir/medium/fa_IR-amir-medium.onnx",
  "fa_IR-gyro-medium": "fa/fa_IR/gyro/medium/fa_IR-gyro-medium.onnx",
  "fi_FI-harri-low": "fi/fi_FI/harri/low/fi_FI-harri-low.onnx",
  "fi_FI-harri-medium": "fi/fi_FI/harri/medium/fi_FI-harri-medium.onnx",
  "fr_FR-gilles-low": "fr/fr_FR/gilles/low/fr_FR-gilles-low.onnx",
  "fr_FR-mls-medium": "fr/fr_FR/mls/medium/fr_FR-mls-medium.onnx",
  "fr_FR-mls_1840-low": "fr/fr_FR/mls_1840/low/fr_FR-mls_1840-low.onnx",
  "fr_FR-siwis-low": "fr/fr_FR/siwis/low/fr_FR-siwis-low.onnx",
  "fr_FR-siwis-medium": "fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx",
  "fr_FR-tom-medium": "fr/fr_FR/tom/medium/fr_FR-tom-medium.onnx",
  "fr_FR-upmc-medium": "fr/fr_FR/upmc/medium/fr_FR-upmc-medium.onnx",
  "hu_HU-anna-medium": "hu/hu_HU/anna/medium/hu_HU-anna-medium.onnx",
  "hu_HU-berta-medium": "hu/hu_HU/berta/medium/hu_HU-berta-medium.onnx",
  "hu_HU-imre-medium": "hu/hu_HU/imre/medium/hu_HU-imre-medium.onnx",
  "is_IS-bui-medium": "is/is_IS/bui/medium/is_IS-bui-medium.onnx",
  "is_IS-salka-medium": "is/is_IS/salka/medium/is_IS-salka-medium.onnx",
  "is_IS-steinn-medium": "is/is_IS/steinn/medium/is_IS-steinn-medium.onnx",
  "is_IS-ugla-medium": "is/is_IS/ugla/medium/is_IS-ugla-medium.onnx",
  "it_IT-riccardo-x_low": "it/it_IT/riccardo/x_low/it_IT-riccardo-x_low.onnx",
  "ka_GE-natia-medium": "ka/ka_GE/natia/medium/ka_GE-natia-medium.onnx",
  "kk_KZ-iseke-x_low": "kk/kk_KZ/iseke/x_low/kk_KZ-iseke-x_low.onnx",
  "kk_KZ-issai-high": "kk/kk_KZ/issai/high/kk_KZ-issai-high.onnx",
  "kk_KZ-raya-x_low": "kk/kk_KZ/raya/x_low/kk_KZ-raya-x_low.onnx",
  "lb_LU-marylux-medium": "lb/lb_LU/marylux/medium/lb_LU-marylux-medium.onnx",
  "ne_NP-google-medium": "ne/ne_NP/google/medium/ne_NP-google-medium.onnx",
  "ne_NP-google-x_low": "ne/ne_NP/google/x_low/ne_NP-google-x_low.onnx",
  "nl_BE-nathalie-medium": "nl/nl_BE/nathalie/medium/nl_BE-nathalie-medium.onnx",
  "nl_BE-nathalie-x_low": "nl/nl_BE/nathalie/x_low/nl_BE-nathalie-x_low.onnx",
  "nl_BE-rdh-medium": "nl/nl_BE/rdh/medium/nl_BE-rdh-medium.onnx",
  "nl_BE-rdh-x_low": "nl/nl_BE/rdh/x_low/nl_BE-rdh-x_low.onnx",
  "nl_NL-mls-medium": "nl/nl_NL/mls/medium/nl_NL-mls-medium.onnx",
  "nl_NL-mls_5809-low": "nl/nl_NL/mls_5809/low/nl_NL-mls_5809-low.onnx",
  "nl_NL-mls_7432-low": "nl/nl_NL/mls_7432/low/nl_NL-mls_7432-low.onnx",
  "no_NO-talesyntese-medium": "no/no_NO/talesyntese/medium/no_NO-talesyntese-medium.onnx",
  "pl_PL-darkman-medium": "pl/pl_PL/darkman/medium/pl_PL-darkman-medium.onnx",
  "pl_PL-gosia-medium": "pl/pl_PL/gosia/medium/pl_PL-gosia-medium.onnx",
  "pl_PL-mc_speech-medium": "pl/pl_PL/mc_speech/medium/pl_PL-mc_speech-medium.onnx",
  "pl_PL-mls_6892-low": "pl/pl_PL/mls_6892/low/pl_PL-mls_6892-low.onnx",
  "pt_BR-edresson-low": "pt/pt_BR/edresson/low/pt_BR-edresson-low.onnx",
  "pt_BR-faber-medium": "pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx",
  "pt_PT-tugão-medium": "pt/pt_PT/tugão/medium/pt_PT-tugão-medium.onnx",
  "ro_RO-mihai-medium": "ro/ro_RO/mihai/medium/ro_RO-mihai-medium.onnx",
  "ru_RU-denis-medium": "ru/ru_RU/denis/medium/ru_RU-denis-medium.onnx",
  "ru_RU-dmitri-medium": "ru/ru_RU/dmitri/medium/ru_RU-dmitri-medium.onnx",
  "ru_RU-irina-medium": "ru/ru_RU/irina/medium/ru_RU-irina-medium.onnx",
  "ru_RU-ruslan-medium": "ru/ru_RU/ruslan/medium/ru_RU-ruslan-medium.onnx",
  "sk_SK-lili-medium": "sk/sk_SK/lili/medium/sk_SK-lili-medium.onnx",
  "sl_SI-artur-medium": "sl/sl_SI/artur/medium/sl_SI-artur-medium.onnx",
  "sr_RS-serbski_institut-medium": "sr/sr_RS/serbski_institut/medium/sr_RS-serbski_institut-medium.onnx",
  "sv_SE-nst-medium": "sv/sv_SE/nst/medium/sv_SE-nst-medium.onnx",
  "sw_CD-lanfrica-medium": "sw/sw_CD/lanfrica/medium/sw_CD-lanfrica-medium.onnx",
  "tr_TR-dfki-medium": "tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx",
  "tr_TR-fahrettin-medium": "tr/tr_TR/fahrettin/medium/tr_TR-fahrettin-medium.onnx",
  "tr_TR-fettah-medium": "tr/tr_TR/fettah/medium/tr_TR-fettah-medium.onnx",
  "uk_UA-lada-x_low": "uk/uk_UA/lada/x_low/uk_UA-lada-x_low.onnx",
  "uk_UA-ukrainian_tts-medium": "uk/uk_UA/ukrainian_tts/medium/uk_UA-ukrainian_tts-medium.onnx",
  "vi_VN-25hours_single-low": "vi/vi_VN/25hours_single/low/vi_VN-25hours_single-low.onnx",
  "vi_VN-vais1000-medium": "vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx",
  "vi_VN-vivos-x_low": "vi/vi_VN/vivos/x_low/vi_VN-vivos-x_low.onnx",
  "zh_CN-huayan-medium": "zh/zh_CN/huayan/medium/zh_CN-huayan-medium.onnx",
  "zh_CN-huayan-x_low": "zh/zh_CN/huayan/x_low/zh_CN-huayan-x_low.onnx"
};
// ---- From here to the end: rewritten for talkinghurts.com (2026-12-30) ------------------------
// The upstream package (@diffusionstudio/vits-web) saved whatever a download returned, error pages
// included, listed a voice by file name alone, and built a new ONNX session for every sentence, on
// the page's own thread. Now:
//  - a voice counts as stored only when both its files are whole, and a failed download leaves none;
//  - one engine is kept per page (the loaded voice, its session and espeak's data), in a worker, so
//    the page never freezes while a sentence is made. This same file is the worker's script.
// Files live in OPFS, in the folder "piper".

const model = (id) => c[id].split("/").at(-1);              // the voice's file name; its settings are in <name>.json
const fault = (kind, message, more) => Object.assign(new Error(message), { kind, ...more });

async function folder() {
  return (await navigator.storage.getDirectory()).getDirectoryHandle("piper", { create: !0 });
}
async function readFile(name) {
  try {
    return await (await (await folder()).getFileHandle(name)).getFile();
  } catch {
    return;
  }
}
async function removeFile(name) {
  try {
    await (await folder()).removeEntry(name);                // not handle.remove(), which only Chromium has
  } catch (e) {
    if (e.name !== "NotFoundError") throw e;
  }
}
async function writeFile(name, blob) {
  let out;
  try {
    out = await (await (await folder()).getFileHandle(name, { create: !0 })).createWritable();
    await out.write(blob);
    await out.close();
    const kept = await readFile(name);
    if (!kept || kept.size !== blob.size) throw new Error("the file was not kept whole");
  } catch (e) {
    try { await out?.abort(); } catch { /* already closed */ }
    try { await removeFile(name); } catch { /* wholeModel() will refuse what is left */ }
    throw fault(e.name === "QuotaExceededError" ? "full" : "storage", `Couldn't store ${name}: ${e.message}`);
  }
}

// Is this model file whole? An ONNX file is a protobuf whose outer fields each start with their
// length, one of them (field 7) being the network itself, so in a whole file the last field ends
// exactly where the file does. An empty file, an error page and a model cut short all fail,
// without having to know how big each voice should be.
async function wholeModel(file) {
  let at = 0, network = !1;
  for (let fields = 0; at < file.size; fields++) {
    const bytes = new Uint8Array(await file.slice(at, at + 24).arrayBuffer());
    let i = 0;
    const number = () => {
      let v = 0, m = 1, x;
      do {
        if (i >= bytes.length) return NaN;
        x = bytes[i++], v += (x & 127) * m, m *= 128;
      } while (x & 128);
      return v;
    };
    const tag = number(), type = tag % 8;
    let length = 0;
    if (type === 0) number();
    else if (type === 2) length = number();
    else return !1;
    if (tag === 58) network = !0;                            // field 7, with a length
    at += i + length;
    if (!Number.isFinite(at) || fields > 500) return !1;
  }
  return network && at === file.size;
}
async function readSettings(file) {
  try {
    const s = JSON.parse(await file.text());
    return s.audio.sample_rate && s.espeak.voice && s.inference ? s : null;
  } catch {
    return null;
  }
}

// Why a voice can't be kept in this browser, or "" if it can. "old": no way to write the file
// (Safari before 26) or to run the engine (no WebAssembly SIMD). "blocked": the browser refuses
// storage (some private modes). Found by really writing a small file. A full disk isn't a reason:
// that can be put right, so the download is offered and says so.
const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
async function cantStore() {
  if (!globalThis.FileSystemFileHandle?.prototype.createWritable || !WebAssembly.validate(SIMD)) return "old";
  const probe = `probe-${Math.random()}`;                    // its own name: two checks at once (or two tabs) mustn't share a file
  try {
    await writeFile(probe, new Blob(["ok"]));
    await removeFile(probe);
    return "";
  } catch (e) {
    return e.kind === "full" ? "" : "blocked";
  }
}

async function fetchFile(url, progress) {
  let res;
  try {
    res = await fetch(url);
  } catch (e) {
    throw fault("network", e.message);
  }
  if (!res.ok) throw fault("http", `${url} answered ${res.status}`, { status: res.status });
  const total = +(res.headers.get("Content-Length") ?? 0), parts = [];
  let loaded = 0;
  try {
    for (const reader = res.body.getReader(); ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value), loaded += value.length;
      progress?.({ url, total, loaded });
    }
  } catch (e) {
    throw fault("cut", e.message);
  }
  if (loaded < total) throw fault("cut", `${url} stopped at ${loaded} of ${total} bytes`);
  return new Blob(parts, { type: res.headers.get("Content-Type") ?? void 0 });
}

// Downloads and stores a voice, or throws an error whose `kind` says why: "http" (with `status`),
// "network", "cut" (not a whole file), "full" or "storage". Settings first: they are small, so a
// service that is down, or storage that fails, is found before the 60 MB.
async function download(id, progress) {
  const name = model(id), url = `${u}/${c[id]}`;
  const settings = await readFile(`${name}.json`);
  if (!settings || !await readSettings(settings)) {
    const blob = await fetchFile(`${url}.json`);
    if (!await readSettings(blob)) throw fault("cut", `${name}.json is not a voice's settings`);
    await writeFile(`${name}.json`, blob);
  }
  const kept = await readFile(name);
  if (!kept || !await wholeModel(kept)) {
    const blob = await fetchFile(url, progress);
    if (!await wholeModel(blob)) throw fault("cut", `${name} is not a whole model`);
    await writeFile(name, blob);
  }
}

// The voices that are really here. What a failed download left behind is deleted, once it is a
// minute old (another tab may be writing it now).
async function stored() {
  const dir = await folder(), names = [], found = [];
  for await (const name of dir.keys()) names.push(name);
  for (const id of Object.keys(c)) {
    const name = model(id);
    if (!names.includes(name) && !names.includes(`${name}.json`)) continue;
    const file = await readFile(name), settings = await readFile(`${name}.json`);
    const good = [!!file && await wholeModel(file), !!settings && !!await readSettings(settings)];
    if (good[0] && good[1]) found.push(id);
    for (const [i, f] of [file, settings].entries()) {
      if (f && !good[i] && Date.now() - f.lastModified > 6e4) await removeFile(f.name).catch(() => {});
    }
  }
  return found;
}
async function remove(id) {
  await Promise.all([removeFile(model(id)), removeFile(`${model(id)}.json`)]);
  // Only then: a sentence cut off while the files were still there would load the voice again.
  if (inWorker === id) stopWorker(fault("missing", "This voice was removed"));
  if (engine?.id === id) await inTurn(unload);
}

/* ---- the engine: runs in the worker, or in the page if the worker can't ---- */

let engine = null, parts = null;     // the loaded voice; espeak's code and data, the same for every voice

// One job at a time: a session can't run two sentences at once.
let line = Promise.resolve();
const inTurn = (job) => line = line.then(job, job);

async function binary(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.arrayBuffer();
}
async function unload() {
  const old = engine;
  engine = null;
  await old?.session.release();
}
async function load(id) {
  if (engine?.id === id) return engine;
  await unload();                                            // first, so a phone never holds two voices
  if (!parts) {
    const [piper, ort, data, wasm] = await Promise.all([
      import("./piper-DeOu3H9E.js"), import("./ort.min.js"), binary(`${x}.data`), binary(`${x}.wasm`)
    ]);
    ort.env.wasm.numThreads = 1;                             // more needs cross-origin isolation, which the site doesn't have
    ort.env.wasm.wasmPaths = B;
    parts = { piper, ort, data, wasm };
  }
  const file = await readFile(model(id)), settings = await readFile(`${model(id)}.json`);
  if (!file || !settings) throw fault("missing", `${id} is not on this device`);
  const session = await parts.ort.InferenceSession.create(await file.arrayBuffer());
  return engine = { id, session, settings: await readSettings(settings) };
}

// espeak's program ends after one run, so each sentence gets a new copy of it (made in
// milliseconds from the kept code and data).
async function phonemes(text, voice) {
  let out, problem;
  const piper = await parts.piper.createPiperPhonemize({
    print: (l) => { out ??= l; },
    printErr: (l) => { problem = l; },
    getPreloadedPackage: () => parts.data,
    wasmBinary: parts.wasm,
    locateFile: (l) => l.endsWith(".wasm") ? `${x}.wasm` : l.endsWith(".data") ? `${x}.data` : l
  });
  piper.callMain(["-l", voice, "--input", JSON.stringify([{ text: text.trim() }]), "--espeak_data", "/espeak-ng-data"]);
  if (!out) throw fault("text", problem || "nothing to say");
  return JSON.parse(out).phoneme_ids;
}
async function synth(id, text) {
  const { session, settings: s } = await load(id), { Tensor } = parts.ort;
  const ids = await phonemes(text, s.espeak.voice);
  const feeds = {
    input: new Tensor("int64", ids, [1, ids.length]),
    input_lengths: new Tensor("int64", [ids.length]),
    scales: new Tensor("float32", [s.inference.noise_scale, s.inference.length_scale, s.inference.noise_w])
  };
  if (Object.keys(s.speaker_id_map ?? {}).length) feeds.sid = new Tensor("int64", [0]);
  const { output } = await session.run(feeds);
  return new Blob([b(output.data, 1, s.audio.sample_rate)], { type: "audio/x-wav" });
}
function b(e, m, n) {
  const o = e.length, a = 44, i = new DataView(new ArrayBuffer(o * m * 2 + a));
  i.setUint32(0, 1179011410, !0), i.setUint32(4, i.buffer.byteLength - 8, !0), i.setUint32(8, 1163280727, !0), i.setUint32(12, 544501094, !0), i.setUint32(16, 16, !0), i.setUint16(20, 1, !0), i.setUint16(22, m, !0), i.setUint32(24, n, !0), i.setUint32(28, m * 2 * n, !0), i.setUint16(32, m * 2, !0), i.setUint16(34, 16, !0), i.setUint32(36, 1635017060, !0), i.setUint32(40, 2 * o, !0);
  let t = a;
  for (let r = 0; r < o; r++) {
    const s = e[r];
    s >= 1 ? i.setInt16(t, 32767, !0) : s <= -1 ? i.setInt16(t, -32768, !0) : i.setInt16(t, s * 32768 | 0, !0), t += 2;
  }
  return i.buffer;
}

/* ---- the page's side of the worker ---- */

const isWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (isWorker) {
  // { n, id, text } → { n, blob } or { n, kind, error }; no text: only get the voice loaded
  self.onmessage = ({ data: { n, id, text } }) => inTurn(() => text == null ? load(id).then(() => null) : synth(id, text)).then(
    (blob) => postMessage({ n, blob }),
    (e) => postMessage({ n, kind: e?.kind, error: String(e?.message ?? e) })
  );
}

let worker = null, inWorker = "";     // the worker, and the voice it was last given
let inPage = typeof Worker === "undefined";
let count = 0, watch = 0;
const jobs = new Map();               // n -> { resolve, reject, text }

function stopWorker(why) {
  worker?.terminate();                // also hands its memory back
  worker = null, inWorker = "";
  clearTimeout(watch);
  const waiting = [...jobs.values()];
  jobs.clear();
  for (const j of waiting) j.reject(why);
}
// A worker that says nothing for this long is stuck (or waiting on a dead connection for the engine's
// 28 MB): stop it, so the sentences behind it aren't silent too. The next one starts another.
function rewatch() {
  clearTimeout(watch);
  const longest = Math.max(0, ...[...jobs.values()].map((j) => j.text.length));
  if (jobs.size) watch = setTimeout(() => stopWorker(fault("slow", "The voice took too long")), 12e4 + 500 * longest);
}
function ask(id, text) {
  if (!worker) {
    worker = new Worker(import.meta.url, { type: "module" });
    worker.onmessage = ({ data: { n, blob, kind, error } }) => {
      const j = jobs.get(n);
      jobs.delete(n), rewatch();
      error == null ? j?.resolve(blob) : j?.reject(fault(kind, error));
    };
    worker.onerror = (e) => stopWorker(fault("worker", e.message || "The voice worker failed"));
  }
  inWorker = id;
  return new Promise((resolve, reject) => {
    jobs.set(++count, { resolve, reject, text: text ?? "" });
    rewatch();
    worker.postMessage({ n: count, id, text });
  });
}

// Loads a stored voice ahead of the first sentence. Only in the worker: in the page it would freeze it.
async function warm(id) {
  if (!inPage) await ask(id).catch((e) => console.warn("Voice not loaded early:", e));
}
// Makes a sentence's audio (a WAV) with a voice that is stored: nothing is downloaded from here. If
// the worker fails, the engine is rebuilt once, in the page, and stays there until the app is next
// opened. If that fails as well this throws, and the app uses the device's voice.
async function predict({ text, voiceId: id }) {
  if (!inPage) {
    try {
      return await ask(id, text);
    } catch (e) {
      if (["missing", "text", "slow"].includes(e.kind)) throw e;   // a new engine wouldn't help
      console.warn("Voice worker failed, using the page instead:", e);
      inPage = !0;
      stopWorker(e);
    }
  }
  try {
    return await inTurn(() => synth(id, text));
  } catch (e) {
    await inTurn(unload).catch(() => {});                      // start afresh next time
    throw e;
  }
}
export {
  u as HF_BASE,
  B as ONNX_BASE,
  c as PATH_MAP,
  x as WASM_BASE,
  cantStore,
  download,
  predict,
  remove,
  stored,
  warm
};
