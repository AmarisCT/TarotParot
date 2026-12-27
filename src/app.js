/* ===== TarotParrot app ===== */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const fmt = n => Number(n).toLocaleString();
/* phones and tablets shuffle by touch and motion; computers by mouse, scrolling and keys */
const IS_TOUCH = matchMedia("(hover: none) and (pointer: coarse)").matches;
const DEV = IS_TOUCH ? "phone" : "computer";
const COPY = IS_TOUCH ? {
  lede: "Every deck here is shuffled by you: your touch, the way your phone moves, the moon and the minute you ask. No two shuffles are ever the same.",
  instr: "Swirl your finger over the cards. Shake your phone too, if you like. Stop when it feels right.",
  l1: "Touch", l2: "Motion", install: "Add TarotParrot to your home screen"
} : {
  lede: "Every deck here is shuffled by you: the way you move your mouse, the rhythm of your typing, the moon and the minute you ask. No two shuffles are ever the same.",
  instr: "Swirl your mouse over the cards. Scroll over them or tap a few keys too, if you like. Stop when it feels right.",
  l1: "Mouse", l2: "Scroll", install: "Install TarotParrot as an app"
};

/* ---------- the sky right now ---------- */
const MOONS = ["New Moon","Waxing Crescent","First Quarter","Waxing Gibbous","Full Moon","Waning Gibbous","Last Quarter","Waning Crescent"];
const MOON_TEXT = [
  "a time for setting intentions and planting seeds",
  "a time to take the first small steps",
  "a time for decisions and pushing through resistance",
  "a time for refining, and for patience before the peak",
  "a time when things come to light and feelings run high",
  "a time for gratitude and sharing what you have learned",
  "a time for releasing and forgiving",
  "a time for rest before the next cycle begins"
];
function moonInfo(d) {
  const frac = Astronomy.MoonPhase(d) / 360, idx = Math.floor(frac * 8 + .5) % 8;
  return { name: MOONS[idx], idx, frac, illum: (1 - Math.cos(2 * Math.PI * frac)) / 2 };
}
const sunSign = d => SIGN[Math.floor(norm(Astronomy.SunPosition(d).elon) / 30)].name;
const RULERS = ["the Sun","the Moon","Mars","Mercury","Jupiter","Venus","Saturn"];
const weekday = d => d.toLocaleDateString([], { weekday: "long" });
const timeOf = d => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const dateOf = d => d.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });
function tzShort(d) { try { return d.toLocaleTimeString([], { timeZoneName: "short" }).split(" ").pop(); } catch (e) { return ""; } }
const moonName = n => /Moon$/.test(n) ? n : n + " Moon";
function skyLine(d = new Date()) { const m = moonInfo(d); return `${weekday(d)} · ${moonName(m.name)}, ${Math.round(m.illum * 100)}% lit · Sun in ${sunSign(d)}`; }

function birthCard(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d || y < 1000) return null;
  let n = y + m + d;
  while (n > 21) n = String(n).split("").reduce((a, b) => a + Number(b), 0);
  return DECK[n];
}

/* ---------- spreads ---------- */
const SPREADS = {
  single: { name: "Single Pull", positions: [{ t: "Your card", d: "the message you most need right now" }] },
  three: { name: "Past · Present · Future", positions: [{ t: "Past", d: "what shaped this" }, { t: "Present", d: "where you stand now" }, { t: "Future", d: "where this is heading" }] },
  celtic: { name: "Celtic Cross", positions: [
    { t: "The Heart of It", d: "the core of the situation" },
    { t: "The Crossing", d: "what challenges you" },
    { t: "The Root", d: "the foundation beneath it" },
    { t: "The Recent Past", d: "what is passing away" },
    { t: "The Crown", d: "your hope, or the best that could come" },
    { t: "The Near Future", d: "what is approaching" },
    { t: "Yourself", d: "how you are meeting this" },
    { t: "Your Surroundings", d: "other people and outside forces" },
    { t: "Hopes and Fears", d: "what you hope for, or fear" },
    { t: "The Outcome", d: "where this is likely to lead" }
  ] }
};
Object.assign(SPREADS, {
  yesno: { name: "Yes or No", positions: [{ t: "Your answer", d: "a clear yes, no or not yet" }] },
  love: { name: "Love Spread", positions: [
    { t: "You", d: "what you bring to this" }, { t: "Them", d: "what they bring, or the love you're seeking" },
    { t: "The Connection", d: "what flows between you" }, { t: "What's in the Way", d: "the block or the lesson" }, { t: "Where It's Going", d: "where this is heading" }] },
  connection: { name: "Connection Spread", positions: [
    { t: "You", d: "what you bring" }, { t: "Them", d: "what they bring" }, { t: "Between You", d: "what flows between you" }, { t: "What Helps", d: "what to tend so it grows" }] },
  career: { name: "Career Spread", positions: [
    { t: "Where You Stand", d: "your work life right now" }, { t: "Your Strength", d: "what you have going for you" },
    { t: "The Obstacle", d: "what's holding you back" }, { t: "Your Next Step", d: "what to do next" }] },
  decision: { name: "Decision Spread", positions: [
    { t: "Option A", d: "the first path" }, { t: "Option B", d: "the second path" }, { t: "The Tradeoff", d: "what you gain or give up either way" }, { t: "What to Weigh", d: "the deciding factor" }] },
  growth: { name: "Personal Growth", positions: [
    { t: "The Pattern", d: "what keeps repeating" }, { t: "The Obstacle", d: "what holds it in place" }, { t: "The Action", d: "the step that breaks it" }] },
  newmoon: { name: "New Moon Spread", moon: "new", positions: [
    { t: "What to Plant", d: "the intention for this cycle" }, { t: "What to Release", d: "what to clear away first" },
    { t: "What Will Help", d: "your support and resources" }, { t: "What Will Grow", d: "what this cycle can bring" }] },
  fullmoon: { name: "Full Moon Spread", moon: "full", positions: [
    { t: "What's Coming to Light", d: "what the full moon reveals" }, { t: "What's Complete", d: "what has finished" },
    { t: "What to Release", d: "what to let go of" }, { t: "What to Celebrate", d: "what you've achieved" }, { t: "Where to Go Next", d: "the next step forward" }] }
});
const SPREAD_INFO = {
  single: "One card for right now", yesno: "A quick, clear answer", three: "Three cards", love: "Five cards for the heart", connection: "You and one other person",
  career: "Four cards for your work", decision: "Choosing between two paths", growth: "Pattern, obstacle, action", celtic: "Ten cards, the full story", newmoon: "Shown at the new moon", fullmoon: "Shown at the full moon"
};
const LAYOUT = k => ({ single: "single", yesno: "single", three: "three", celtic: "celtic" })[k] || "grid";
function moonSpreadNow() { const i = moonInfo(new Date()).idx; return [0, 1, 7].includes(i) ? "newmoon" : [3, 4, 5].includes(i) ? "fullmoon" : null; }
function renderSpreadOpts(selected) {
  const keys = ["single", "yesno", "three", "love", "connection", "career", "decision", "growth", "celtic"];
  const m = moonSpreadNow(); if (m) keys.splice(1, 0, m);
  if (!keys.includes(selected)) selected = "three";
  $("#spreadOpts").innerHTML = '<legend>Choose a spread</legend>' + keys.map(k => {
    const n = SPREADS[k].positions.length;
    return `<label class="spread-opt${SPREADS[k].moon ? " moon" : ""}"><input type="radio" name="spread" value="${k}"${k === selected ? " checked" : ""}><span><i class="minis${n > 5 ? " many" : ""}">${"<i></i>".repeat(n)}</i><b>${SPREADS[k].name}</b><small>${SPREAD_INFO[k]}</small></span></label>`;
  }).join("");
}
renderSpreadOpts((store.get("tp.prefs", {}) || {}).spread || "three");

// Celtic Cross layout: centers as fractions of the spread's width (the box is 1 wide × 1.24 tall)
const CELTIC = [[.36,.62],[.36,.62],[.36,.93],[.17,.62],[.36,.31],[.55,.62],[.88,1.093],[.88,.778],[.88,.464],[.88,.149]];

/* ---------- state ---------- */
const S = { spread: "three", question: "", bday: "", reversals: true, deck: null, piles: null, picks: [], reading: null, report: null, stream: null, saved: false };

/* ---------- entropy: everything that shapes the shuffle ---------- */
const Ent = {
  nums: [], touch: 0, motion: 0, moves: 0, scroll: 0, keys: 0, lastKey: 0, path: 0, v: 0, motionSeen: false, lastAcc: null, lastOri: null,
  add(...a) { for (const x of a) { const n = +x; if (Number.isFinite(n) && this.nums.length < 90000) this.nums.push(n); } },
  reset() { this.nums = []; this.touch = 0; this.motion = 0; this.moves = 0; this.lastAcc = null; this.lastOri = null; this.scroll = 0; this.keys = 0; this.lastKey = 0; this.path = 0; this.v = 0; this.motionSeen = false; }
};
const TARGET = 240;
// The ring only fills from what you do on the shuffle screen: swirls, real shakes, scrolls and key taps there.
const score = () => Ent.touch + Ent.moves * .5 + Ent.scroll * 2;

const enc = new TextEncoder();
function cat(...arrs) { let len = 0; for (const a of arrs) len += a.length; const out = new Uint8Array(len); let o = 0; for (const a of arrs) { out.set(a, o); o += a.length; } return out; }
function fallbackHash(bytes) {
  const h = new Uint32Array(8);
  for (let i = 0; i < 8; i++) h[i] = (0x9e3779b1 ^ Math.imul(i + 1, 0x85ebca6b)) >>> 0;
  for (let i = 0; i < bytes.length; i++) { const k = i & 7; h[k] = Math.imul(h[k] ^ bytes[i], 0x01000193); h[(k + 1) & 7] ^= h[k] >>> 13; }
  for (let r = 0; r < 6; r++) for (let i = 0; i < 8; i++) { h[i] ^= h[(i + 3) & 7] >>> 16; h[i] = Math.imul(h[i], 0x85ebca6b); h[i] ^= h[i] >>> 13; }
  const rnd = new Uint32Array(8); crypto.getRandomValues(rnd);
  for (let i = 0; i < 8; i++) h[i] ^= rnd[i];
  return new Uint8Array(h.buffer);
}
async function sha256(bytes) {
  if (window.crypto && crypto.subtle) { try { return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)); } catch (e) { /* fall through */ } }
  return fallbackHash(bytes);
}
const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
async function makeStream(seed) {
  const blocks = await Promise.all(Array.from({ length: 64 }, (_, i) => sha256(cat(seed, new Uint8Array([i >> 8, i & 255])))));
  const bytes = cat(...blocks); let p = 0;
  const u32 = () => {
    if (p + 4 > bytes.length) { crypto.getRandomValues(bytes); p = 0; }
    const v = ((bytes[p] << 24) | (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3]) >>> 0; p += 4; return v;
  };
  return { u32, int(n) { const lim = Math.floor(4294967296 / n) * n; let v; do { v = u32(); } while (v >= lim); return v % n; } };
}
async function deviceSignals() {
  const s = { screen: `${screen.width}×${screen.height}`, dpr: devicePixelRatio, lang: navigator.language, cores: navigator.hardwareConcurrency || 0, mem: navigator.deviceMemory || 0, touchPoints: navigator.maxTouchPoints || 0, orient: (screen.orientation && screen.orientation.type) || "", conn: (navigator.connection && navigator.connection.effectiveType) || "" };
  try {
    if (navigator.getBattery) {
      const b = await Promise.race([navigator.getBattery(), new Promise((_, rej) => setTimeout(rej, 500))]);
      s.battery = Math.round(b.level * 100); s.charging = !!b.charging;
    }
  } catch (e) { /* not available */ }
  return s;
}
function timingJitter() {
  const out = [];
  for (let i = 0; i < 48; i++) { const t0 = performance.now(); let x = i; for (let j = 0; j < 1500; j++) x = (x * 1.000001 + Math.sqrt(j + x)) % 997; out.push(performance.now() - t0, x); }
  return out;
}

/* ---------- views ---------- */
/* ---------- sound and buzz: synthesized live, no audio files ---------- */
const Sound = (() => {
  let ctx = null, master = null, noiseBuf = null, on = store.get("tp.sound", true) !== false;
  function ensure() {
    if (!on) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = .8;
        master.connect(ctx.destination);
        const len = Math.floor(ctx.sampleRate * 1.2);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function env(g, t, peak, attack, dur) {
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  }
  function noise(t, dur, f0, f1, q, peak) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); env(g, t, peak, Math.min(.006, dur / 4), dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t, Math.random() * (noiseBuf.duration - dur - .05), dur + .03);
  }
  function tone(t, f0, dur, peak, type = "sine", f1) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); env(g, t, peak, .008, dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
  }
  const play = fn => { const c = ensure(); if (c) { try { fn(c.currentTime + .005); } catch (e) { /* ignore */ } } };
  return {
    get on() { return on; },
    set(v) { on = v; store.set("tp.sound", v); if (v) ensure(); },
    unlock() { if (on) ensure(); },
    // cards brushing past each other as one slides out of the deck
    riffle(n = 6) { play(t => { for (let i = 0; i < n; i++) { noise(t, .02 + Math.random() * .014, 2400 + Math.random() * 2200, 1400, 1.3, .58 + Math.random() * .3); t += .013 + Math.random() * .012; } }); },
    // a card slipping back into the deck
    flick() { play(t => noise(t, .045, 2600, 1100, 1.1, .42)); },
    // the deck landing on the table when you cut it
    thump() { play(t => { tone(t, 130, .16, .56, "sine", 62); noise(t, .07, 1100, 380, .8, .25); }); },
    // drawing one card from the spread
    swish() { play(t => { noise(t, .12, 900, 3600, .9, .85); tone(t + .1, 1900, .05, .26, "sine", 2400); }); },
    // turning a card over: a whoosh, then it lands
    flip() { play(t => { noise(t, .15, 650, 3000, .9, .48); noise(t + .14, .05, 2000, 900, 1, .53); tone(t + .14, 160, .09, .48, "sine", 95); }); },
    // the ring is full / the reading is complete
    chime(soft) { play(t => { const k = soft ? .6 : 1; [[784, 0], [1174.7, .1], [1568, .2]].forEach(([f, d]) => { tone(t + d, f, 1.4, .22 * k); tone(t + d, f * 2.01, .7, .05 * k); tone(t + d, f * 3.98, .35, .02 * k); }); }); },
    // the parrot
    chirp() { play(t => { tone(t, 2500, .07, .38, "sine", 4300); tone(t + .085, 2800, .06, .34, "sine", 4700); tone(t + .16, 3400, .05, .21, "sine", 2900); }); }
  };
})();
const Vibe = { on: store.get("tp.vibe", true) !== false };
const Detail = { on: store.get("tp.detail", true) !== false };
const Haptic = (() => {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let last = 0;
  function iosTap() { // iOS has no vibrate(); toggling a hidden switch control gives a light tap on iOS 18+
    try {
      const l = document.createElement("label"); l.setAttribute("aria-hidden", "true"); l.style.display = "none";
      const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", "");
      l.appendChild(i); document.head.appendChild(l); l.click(); l.remove();
    } catch (e) { /* not supported */ }
  }
  return {
    buzz(pattern, minGap = 0) {
      if (!Vibe.on) return;
      const now = performance.now(); if (now - last < minGap) return; last = now;
      if (navigator.vibrate) { try { navigator.vibrate(pattern); return; } catch (e) { /* blocked */ } }
      if (ios) { iosTap(); if (Array.isArray(pattern) && pattern.length > 2) setTimeout(iosTap, (pattern[0] || 0) + (pattern[1] || 0)); }
    }
  };
})();
const unlockAudio = () => Sound.unlock();
document.addEventListener("pointerdown", unlockAudio, { capture: true });
document.addEventListener("keydown", unlockAudio, { capture: true });
function syncSoundBtn() {
  const b = $("#soundBtn"); if (!b) return;
  b.setAttribute("aria-pressed", String(Sound.on));
  b.setAttribute("aria-label", Sound.on ? "Sound on. Turn off" : "Sound off. Turn on");
  b.classList.toggle("off", !Sound.on);
  const c = $("#setSound"); if (c) c.checked = Sound.on;
}

let current = "home";
function setTab(name) {
  const TAB = { home: "home", cosmic: "chart", place: "chart", year: "chart", friends: "friends" }[name] || "tarot";
  $$("#tabbar button").forEach(b => { const on = b.dataset.tab === TAB; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
}
const countView = what => { try { window.umami && window.umami.track(what); } catch (e) {} };
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") countView("left-app"); });
function go(name) {
  if (location.hash.startsWith("#friend-")) history.replaceState(null, "", location.pathname + location.search);
  countView("screen-" + name);
  const prev = current; current = name;
  $$(".view").forEach(v => v.classList.toggle("active", v.id === "v-" + name));
  window.scrollTo(0, 0);
  if (prev === "shuffle" && name !== "shuffle") stopMotion();
  setTab(name);
  ({ home: enterHome, ask: enterAsk, cosmic: enterCosmic, year: enterYear, friends: enterFriends, shuffle: enterShuffle, cut: enterCut, pick: enterPick, journal: enterJournal, library: enterLibrary })[name]?.();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });

/* ---------- 1. ask ---------- */

/* ---------- date and time pickers: plain drop-downs that work the same on every phone ---------- */
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function makeDatePicker(pfx, hidden) {
  const m = $("#" + pfx + "M"), d = $("#" + pfx + "D"), y = $("#" + pfx + "Y"), h = $("#" + hidden), thisYear = new Date().getFullYear();
  m.innerHTML = '<option value="">Month</option>' + MONTHS.map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");
  y.innerHTML = '<option value="">Year</option>' + Array.from({ length: thisYear - 1899 }, (_, i) => thisYear - i).map(v => `<option value="${v}">${v}</option>`).join("");
  const days = () => new Date(2000, +m.value || 1, 0).getDate(); // month only, so Feb 29 is always pickable
  const leapCheck = () => { if (m.value === "2" && d.value === "29" && y.value && new Date(+y.value, 1, 29).getMonth() !== 1) { d.value = ""; toast(`${y.value} wasn't a leap year, so there's no February 29. Pick another day.`); d.focus(); } };
  const fillDays = () => { const keep = d.value, n = days(); d.innerHTML = '<option value="">Day</option>' + Array.from({ length: n }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join(""); d.value = keep && +keep <= n ? keep : ""; };
  const sync = () => { h.value = m.value && d.value && y.value ? `${y.value}-${String(m.value).padStart(2, "0")}-${String(d.value).padStart(2, "0")}` : ""; };
  fillDays();
  m.addEventListener("change", () => { fillDays(); leapCheck(); sync(); }); y.addEventListener("change", () => { leapCheck(); sync(); }); d.addEventListener("change", () => { leapCheck(); sync(); });
  return {
    set(iso) { const [yy, mm, dd] = (iso || "").split("-").map(Number); y.value = yy ? String(yy) : ""; m.value = mm ? String(mm) : ""; fillDays(); d.value = dd ? String(dd) : ""; sync(); },
    get() { sync(); return h.value; },
    focus() { m.focus(); }
  };
}
function makeTimePicker(pfx) {
  const hh = $("#" + pfx + "H"), mi = $("#" + pfx + "Mi"), ap = $("#" + pfx + "AP"), h = $("#" + pfx);
  hh.innerHTML = '<option value="">Hour</option>' + Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  mi.innerHTML = '<option value="">Min</option>' + Array.from({ length: 60 }, (_, i) => `<option value="${i}">${String(i).padStart(2, "0")}</option>`).join("");
  const sync = () => { if (!hh.value || mi.value === "") { h.value = ""; return; } let H = +hh.value % 12; if (ap.value === "PM") H += 12; h.value = `${String(H).padStart(2, "0")}:${String(mi.value).padStart(2, "0")}`; };
  [hh, mi, ap].forEach(x => x.addEventListener("change", sync));
  return {
    set(t) { if (!t) { hh.value = ""; mi.value = ""; ap.value = "AM"; sync(); return; } const [H, M] = t.split(":").map(Number); ap.value = H >= 12 ? "PM" : "AM"; hh.value = String(H % 12 || 12); mi.value = String(M); sync(); },
    get() { sync(); return h.value; },
    disable(v) { [hh, mi, ap].forEach(x => { x.disabled = v; }); }
  };
}
const bdayPick = makeDatePicker("bdayS", "bday"), cDatePick = makeDatePicker("cDateS", "cDate"), cTimePick = makeTimePicker("cTime");
const fDatePick = makeDatePicker("fDateS", "fDate"), fTimePick = makeTimePicker("fTime");

const prefs = store.get("tp.prefs", {});
let savedBday = prefs.bday || "";
if (prefs.reversals === false) $("#rev").checked = false;

function prettyDate(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" }); }
function savePrefs() { store.set("tp.prefs", { bday: savedBday, reversals: $("#rev").checked, spread: ($('input[name="spread"]:checked') || {}).value || "three" }); }
function showBirthday() {
  if (typeof showYearCard === "function") try { showYearCard(); } catch (e) { /* not ready yet */ }
  const c = birthCard(savedBday);
  $("#bdayValue").textContent = savedBday ? prettyDate(savedBday) : "Not added yet";
  $("#birthCard").textContent = c ? `Your birth card is ${c.name}.` : "Add it to find your birth card and weave it into every shuffle.";
  $("#bdayEdit").textContent = savedBday ? "Edit" : "Add your birthday";
  $("#bdayRemove").hidden = !savedBday;
}
function editBirthday(open) {
  $("#bdayView").hidden = open; $("#bdayEditBox").hidden = !open;
  if (open) { bdayPick.set(savedBday); $("#bdayErr").textContent = ""; bdayPick.focus(); }
  else $("#bdayEdit").focus();
}
$("#bdayEdit").addEventListener("click", () => editBirthday(true));
$("#bdayCancel").addEventListener("click", () => editBirthday(false));
$("#bdaySave").addEventListener("click", () => {
  const v = bdayPick.get();
  if (!v || !birthCard(v)) { $("#bdayErr").textContent = "Pick your full birthday: month, day and year."; return; }
  if (new Date(v) > new Date()) { $("#bdayErr").textContent = "That date is in the future. Check the year."; return; }
  savedBday = v; savePrefs(); showBirthday(); editBirthday(false); toast("Birthday saved");
});
$("#bdayRemove").addEventListener("click", () => { savedBday = ""; savePrefs(); showBirthday(); toast("Birthday removed"); });

showBirthday();

function enterHome() {
  renderToday(); renderDaily(); renderMoonToday(); renderSkyNow(); renderYearEntry();
  $("#skyLine").textContent = skyLine().replace(/^[^·]+·\s*/, "");
}
function enterAsk() {
  showYearCard();
  renderSpreadOpts(($('input[name="spread"]:checked') || {}).value || (store.get("tp.prefs", {}) || {}).spread || "three");
  Ent.reset(); S.deck = null; S.picks = []; S.reading = null; S.saved = false;
}
$("#q").addEventListener("keydown", e => {
  const now = performance.now();
  if (Ent.lastKey) Ent.add(now - Ent.lastKey);
  Ent.lastKey = now; Ent.keys++;
});
$("#askForm").addEventListener("submit", e => {
  e.preventDefault();
  S.question = $("#q").value.trim();
  S.spread = ($('input[name="spread"]:checked') || {}).value || "three";
  S.bday = savedBday;
  S.reversals = $("#rev").checked;
  savePrefs();
  go("shuffle");
});

/* ---------- 2. shuffle ---------- */
const zone = $("#deckZone"), deckCards = $$("#deck i"), ring = $("#ringFill");
let lastP = null, raf = 0, meterQueued = false, ringDone = false;
function updateMeters() {
  meterQueued = false;
  $("#mTouch").textContent = fmt(Ent.touch);
  $("#mMotion").textContent = fmt(IS_TOUCH ? Ent.moves : Ent.scroll);
  $("#mKeys").textContent = fmt(Ent.keys);
  const pct = Math.min(1, score() / TARGET);
  ring.style.strokeDashoffset = String(100 - pct * 100);
  const btn = $("#shuffleDone");
  if (btn.dataset.busy) return;
  btn.disabled = pct < 1;
  if (pct >= 1 && !ringDone && current === "shuffle") { ringDone = true; Sound.chime(); Haptic.buzz([18, 50, 18]); }
  btn.textContent = pct < 1 ? `Keep swirling · ${Math.round(pct * 100)}%` : "Seal the shuffle";
}
const queueMeters = () => { if (!meterQueued) { meterQueued = true; requestAnimationFrame(updateMeters); } };
/* The deck really shuffles: cards slide out, then slip back in over or under the others. */
const order = deckCards.map((_, i) => i);            // bottom → top
const st = deckCards.map(() => ({ mv: null }));
let lastDir = { x: 1, y: 0 }, lastLaunch = 0;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeInOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
function restack() { order.forEach((ci, pos) => { deckCards[ci].style.zIndex = String(pos + 1); }); }
restack();
function launch(t) {
  const free = deckCards.map((_, i) => i).filter(i => !st[i].mv);
  if (!free.length) return;
  const ci = free[Math.floor(Math.random() * free.length)];
  const w = $("#deck").offsetWidth || 100;
  const ang = Math.atan2(lastDir.y, lastDir.x) + (Math.random() - .5) * 1.4 + (Math.random() < .35 ? Math.PI : 0);
  const dist = w * (.85 + Math.random() * .55), over = Math.random() < .5;
  st[ci].mv = { t0: t, dur: 480 + Math.random() * 280, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist * .75, rot: (Math.random() - .5) * 46, over, swapped: false };
  Sound.riffle(4 + Math.floor(Math.random() * 4));
  Haptic.buzz(8, 360);
}
function deckLoop(t) {
  if (current !== "shuffle") { raf = 0; return; }
  Ent.v *= .94;
  const inFlight = st.filter(x => x.mv).length;
  const want = reduceMotion ? 0 : Math.min(5, Math.floor(Ent.v / 5));
  if (inFlight < want && t - lastLaunch > 110) { launch(t); lastLaunch = t; }
  const n = deckCards.length;
  deckCards.forEach((el, ci) => {
    const s = st[ci];
    let pos = order.indexOf(ci), x = -pos * .9, y = -pos * .9, a = 0, sc = 1, lift = 0;
    if (s.mv) {
      const m = s.mv, p = Math.min(1, (t - m.t0) / m.dur);
      if (p < .5) {
        const e = easeOut(p / .5);
        x += m.dx * e; y += m.dy * e; a = m.rot * e; lift = e;
      } else {
        if (!m.swapped) {
          m.swapped = true;
          Sound.flick();
          order.splice(order.indexOf(ci), 1);
          const dest = m.over ? order.length : Math.floor(Math.random() * Math.max(1, order.length * .45));
          order.splice(dest, 0, ci);
          restack();
          pos = order.indexOf(ci); x = -pos * .9; y = -pos * .9;
        }
        const e = 1 - easeInOut((p - .5) / .5);
        x += m.dx * e; y += m.dy * e; a = m.rot * e; lift = e;
      }
      sc = 1 + (m.over ? .06 : -.04) * lift;
      if (p >= 1) s.mv = null;
    } else {
      const k = (pos + 1) / n;
      a = Math.sin(t * .006 + ci * 1.9) * Ent.v * .22 * k;
      x += Math.cos(t * .005 + ci * 2.3) * Ent.v * .35 * k;
      y += Math.sin(t * .004 + ci * 1.1) * Ent.v * .22 * k;
    }
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    el.style.boxShadow = lift > .05 ? `0 ${6 + lift * 14}px ${16 + lift * 18}px rgba(10,4,6,${(.45 + lift * .15).toFixed(2)})` : "";
  });
  raf = requestAnimationFrame(deckLoop);
}
zone.addEventListener("pointerdown", e => {
  try { zone.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  lastP = { x: e.clientX, y: e.clientY };
  Ent.add(e.clientX, e.clientY, e.timeStamp, e.pressure || 0);
  Ent.v = Math.min(40, Ent.v + 7);
});
zone.addEventListener("pointermove", e => {
  if (current !== "shuffle") return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const c of (evs.length ? evs : [e])) { Ent.add(c.clientX, c.clientY, c.timeStamp, c.pressure || 0, c.width || 0, c.tiltX || 0); Ent.touch++; }
  if (lastP) {
    const dx = e.clientX - lastP.x, dy = e.clientY - lastP.y, d = Math.hypot(dx, dy);
    Ent.path += d; Ent.v = Math.min(40, Ent.v + d * .15);
    if (d > 1.5) lastDir = { x: dx / d, y: dy / d };
  }
  lastP = { x: e.clientX, y: e.clientY };
  queueMeters();
});
zone.addEventListener("pointerup", () => { lastP = null; });
zone.addEventListener("wheel", e => {
  if (current !== "shuffle") return;
  e.preventDefault();
  Ent.add(e.deltaX, e.deltaY, e.deltaZ, e.deltaMode, e.timeStamp, e.clientX, e.clientY); Ent.scroll++;
  Ent.v = Math.min(40, Ent.v + Math.min(10, 2 + Math.abs(e.deltaY) * .04));
  queueMeters();
}, { passive: false });
document.addEventListener("keydown", e => {
  if (current !== "shuffle" || e.key === "Tab" || e.metaKey || e.ctrlKey) return;
  if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("button")) return;
  e.preventDefault();
  Ent.add(e.timeStamp, e.key.length, e.repeat ? 1 : 0); Ent.touch += 8; Ent.v = Math.min(40, Ent.v + 8);
  queueMeters();
});
function onMotion(e) {
  const a = e.accelerationIncludingGravity || e.acceleration || {}, r = e.rotationRate || {};
  if (a.x == null && r.alpha == null) return;
  Ent.add(a.x, a.y, a.z, r.alpha, r.beta, r.gamma, e.timeStamp); Ent.motion++; Ent.motionSeen = true;
  const acc = e.acceleration;
  let mag;
  if (acc && acc.x != null) mag = Math.hypot(acc.x, acc.y, acc.z);
  else { const L = Ent.lastAcc; mag = L ? Math.hypot((a.x || 0) - L.x, (a.y || 0) - L.y, (a.z || 0) - L.z) : 0; Ent.lastAcc = { x: a.x || 0, y: a.y || 0, z: a.z || 0 }; }
  const spin = Math.hypot(r.alpha || 0, r.beta || 0, r.gamma || 0);
  if (mag > 1.5 || spin > 45) { Ent.moves++; Ent.v = Math.min(40, Ent.v + Math.min(8, mag + spin / 60)); queueMeters(); }
}
function onOrient(e) {
  if (e.alpha == null && e.beta == null) return;
  Ent.add(e.alpha, e.beta, e.gamma, e.timeStamp); Ent.motion++; Ent.motionSeen = true;
  const L = Ent.lastOri, b = e.beta || 0, g = e.gamma || 0;
  if (!L) { Ent.lastOri = { b, g }; return; }
  if (Math.abs(b - L.b) + Math.abs(g - L.g) > 4) { Ent.moves++; Ent.lastOri = { b, g }; queueMeters(); }
}
function startMotion() { window.addEventListener("devicemotion", onMotion); window.addEventListener("deviceorientation", onOrient); }
function stopMotion() { window.removeEventListener("devicemotion", onMotion); window.removeEventListener("deviceorientation", onOrient); }
$("#motionBtn").addEventListener("click", async () => {
  const note = $("#motionNote");
  try {
    const res = await DeviceMotionEvent.requestPermission();
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) { /* motion alone is enough */ }
    if (res === "granted") { startMotion(); $("#motionBtn").hidden = true; note.textContent = "Now shake or tilt your phone."; }
    else note.textContent = "Motion is off. Your touch is plenty.";
  } catch (e) { $("#motionBtn").hidden = true; note.textContent = "Motion isn't available here. Your touch is plenty."; }
});
function enterShuffle() {
  ringDone = false;
  Ent.touch = 0; Ent.motion = 0; Ent.moves = 0; Ent.lastAcc = null; Ent.lastOri = null; Ent.scroll = 0; Ent.path = 0; Ent.v = 6;
  const btn = $("#shuffleDone"); delete btn.dataset.busy;
  ring.style.transition = "none"; ring.style.strokeDashoffset = "100";
  void ring.getBoundingClientRect();
  requestAnimationFrame(() => { ring.style.transition = ""; });
  const needsPerm = IS_TOUCH && typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function";
  $("#motionBtn").hidden = !needsPerm;
  $("#motionNote").textContent = "";
  if (IS_TOUCH && !needsPerm) startMotion();
  if (!IS_TOUCH) { try { zone.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  updateMeters();
  if (!raf) raf = requestAnimationFrame(deckLoop);
}
$("#shuffleDone").addEventListener("click", seal);

async function seal() {
  Sound.riffle(16); Haptic.buzz(30);
  const btn = $("#shuffleDone");
  btn.dataset.busy = "1"; btn.disabled = true; btn.textContent = "Sealing your shuffle…";
  stopMotion();
  Ent.add(...timingJitter());
  const now = new Date(), dev = await deviceSignals(), moon = moonInfo(now);
  const context = { question: S.question, bday: S.bday, spread: S.spread, reversals: S.reversals, when: now.toISOString(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone, moon: moon.frac, sun: sunSign(now), dev };
  const rnd = new Uint8Array(32); crypto.getRandomValues(rnd);
  const seed = await sha256(cat(new Uint8Array(new Float64Array(Ent.nums).buffer), enc.encode(JSON.stringify(context)), rnd));
  const stream = await makeStream(seed);
  const order = Array.from({ length: 78 }, (_, i) => i);
  for (let i = 77; i > 0; i--) { const j = stream.int(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  S.deck = order.map(id => ({ id, rev: S.reversals && stream.int(1000) < 400 }));
  S.stream = stream;
  S.report = {
    kind: DEV, touch: Ent.touch, path: Math.round(Ent.path), motion: Ent.motion, scroll: Ent.scroll, motionSeen: Ent.motionSeen, keys: Ent.keys, samples: Ent.nums.length,
    when: now.toISOString(), tz: tzShort(now), moon: { name: moon.name, illum: moon.illum, idx: moon.idx }, sun: sunSign(now), ruler: RULERS[now.getDay()],
    dev, qLen: S.question.length, bday: !!S.bday, seed: hex(seed)
  };
  go("cut");
}

/* ---------- 3. cut ---------- */
function enterCut() {
  const a = 22 + S.stream.int(10), b = 48 + S.stream.int(10);
  S.piles = [S.deck.slice(0, a), S.deck.slice(a, b), S.deck.slice(b)];
  const names = ["Left", "Middle", "Right"];
  $("#piles").innerHTML = S.piles.map((p, k) => `<button class="pile" type="button" data-k="${k}" aria-label="${names[k]} pile, ${p.length} cards"><span class="stack">${Array.from({ length: Math.min(6, Math.ceil(p.length / 5)) }, (_, i) => `<i style="transform:translate(${-i * 1.6}px,${-i * 1.6}px)"></i>`).join("")}</span><span>${p.length} cards</span></button>`).join("");
}
$("#piles").addEventListener("click", e => {
  const b = e.target.closest(".pile"); if (!b || $("#piles").dataset.locked) return;
  const k = +b.dataset.k;
  $("#piles").dataset.locked = "1";
  $$(".pile").forEach(p => p.classList.add(p === b ? "chosen" : "faded"));
  S.deck = [...S.piles[k], ...S.piles.filter((_, i) => i !== k).flat()];
  S.report.cut = { pile: ["left", "middle", "right"][k], size: S.piles[k].length };
  Sound.thump(); Haptic.buzz(22);
  setTimeout(() => { delete $("#piles").dataset.locked; go("pick"); }, reduceMotion ? 100 : 650);
});

/* ---------- 4. pick ---------- */
const need = () => SPREADS[S.spread].positions.length;
function enterPick() {
  const n = need(); S.picks = [];
  $("#pickInstr").textContent = n === 1 ? "Pick one card. Go with the first one your eye lands on." : `Pick ${["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n]} cards. Go with the ones your eye lands on.`;
  $("#pickSlots").innerHTML = Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join("");
  $("#fan").innerHTML = S.deck.map((c, i) => {
    const t = i / 77, y = Math.sin(t * Math.PI * 4) * 9 - Math.sin(t * Math.PI) * 14, a = Math.cos(t * Math.PI * 4) * 4 + (t - .5) * 10;
    return `<button class="fc" type="button" data-i="${i}" style="--y:${y.toFixed(1)}px;--a:${a.toFixed(1)}deg" aria-label="Face-down card ${i + 1} of 78"></button>`;
  }).join("");
  $("#parrotPick").disabled = false;
  requestAnimationFrame(() => { const w = $("#fanWrap"); w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2; });
}
function takeCard(i) {
  const n = need();
  if (S.picks.length >= n || S.picks.includes(i)) return false;
  S.picks.push(i);
  const btn = $(`.fc[data-i="${i}"]`); if (btn) btn.classList.add("taken");
  Sound.swish(); Haptic.buzz(12);
  const slot = $$("#pickSlots i")[S.picks.length - 1]; if (slot) slot.classList.add("on");
  if (S.picks.length === n) { $("#parrotPick").disabled = true; setTimeout(() => { buildReading(); go("read"); }, reduceMotion ? 150 : 750); }
  return true;
}
$("#fan").addEventListener("click", e => { const b = e.target.closest(".fc"); if (b) takeCard(+b.dataset.i); });
$("#parrotPick").addEventListener("click", () => {
  // The parrot pecks at cards using the same sealed shuffle stream.
  $("#parrotPick").disabled = true;
  const left = () => need() - S.picks.length;
  const step = () => {
    if (left() <= 0) return;
    let i; do { i = S.stream.int(78); } while (S.picks.includes(i));
    const b = $(`.fc[data-i="${i}"]`);
    if (b) { b.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", inline: "center", block: "nearest" }); b.classList.add("peck"); }
    Sound.chirp();
    S.report.parrot = true;
    setTimeout(() => { takeCard(i); if (left() > 0) setTimeout(step, reduceMotion ? 60 : 260); }, reduceMotion ? 60 : 420);
  };
  step();
});

/* ---------- 5. reading ---------- */
function buildReading() {
  const r = { id: Date.now().toString(36), ts: new Date().toISOString(), spread: S.spread, question: S.question, bday: S.bday, reversals: S.reversals, cards: S.picks.map(i => ({ id: S.deck[i].id, rev: S.deck[i].rev })), report: Object.assign({}, S.report, { picks: S.picks.slice() }) };
  S.reading = r; S.saved = false;
  renderReading(r, false);
}
function slotHTML(r, c, i, revealed) {
  const sp = SPREADS[r.spread], pos = sp.positions[i], card = DECK[c.id];
  const label = revealed ? `${pos.t}: ${card.name}${c.rev ? ", reversed" : ""}` : `${pos.t}: face down. Tap to turn.`;
  let style = `--i:${i}`;
  if (r.spread === "celtic") { const [x, y] = CELTIC[i]; style += `;left:${(x * 100).toFixed(2)}%;top:${(y / 1.24 * 100).toFixed(2)}%`; }
  const cls = "slot" + (r.spread === "celtic" && i === 1 ? " cross" : "");
  return `<div class="${cls}" style="${style}"><button class="tcard${revealed ? " flipped" : ""}${c.rev ? " rev" : ""}" type="button" data-i="${i}" aria-label="${esc(label)}">${r.spread === "celtic" ? `<span class="badge">${i + 1}</span>` : ""}<span class="inner"><span class="back"></span><span class="face">${revealed ? ART.face(card) : ""}</span></span></button>${r.spread === "celtic" ? "" : `<span class="pos">${pos.t}</span>`}</div>`;
}
function noteHTML(r, c, i, revealed) {
  const pos = SPREADS[r.spread].positions[i], k = DECK[c.id];
  if (!revealed) return `<article class="panel note veiled" id="note-${i}"><span class="num">${i + 1}</span><div><p class="pos">${pos.t} · ${pos.d}</p><p class="wait">Tap card ${i + 1} to turn it over.</p></div></article>`;
  const A = analyzeQuestion(r.question), lens = lensFor(A.topic, k, c.rev);
  return `<article class="panel note" id="note-${i}"><span class="num">${i + 1}</span><div><p class="pos">${pos.t} · ${pos.d}</p><h3>${k.name}${c.rev ? '<span class="chip">Reversed</span>' : ""}</h3><p class="kw">${c.rev ? k.rv : k.up}</p><p>${c.rev ? k.rvM : k.upM}</p>${lens ? `<p class="lens"><b>For ${A.topic.label}:</b> ${lens}</p>` : ""}</div></article>`;
}
function renderReading(r, revealed) {
  const sp = SPREADS[r.spread], when = new Date(r.ts);
  const A = analyzeQuestion(r.question);
  $("#readMeta").textContent = `${sp.name}${A.topic ? " · " + A.topic.tag : ""} · ${dateOf(when)}`;
  $("#qEcho").textContent = r.question ? `“${r.question}”` : "An open reading";
  const el = $("#spread");
  el.className = "spread " + LAYOUT(r.spread);
  el.innerHTML = r.cards.map((c, i) => slotHTML(r, c, i, revealed)).join("");
  $("#notes").innerHTML = r.cards.map((c, i) => noteHTML(r, c, i, revealed)).join("");
  $("#revealAll").parentElement.hidden = revealed;
  $("#after").hidden = !revealed;
  if (revealed) renderAfter(r);
}
function flip(i) {
  const r = S.reading, b = $(`#spread .tcard[data-i="${i}"]`);
  if (!r || !b || b.dataset.turned) return;
  b.dataset.turned = "1";
  const c = r.cards[i], card = DECK[c.id], pos = SPREADS[r.spread].positions[i];
  b.querySelector(".face").innerHTML = ART.face(card);
  Sound.flip(); Haptic.buzz(18);
  requestAnimationFrame(() => b.classList.add("flipped"));
  b.setAttribute("aria-label", `${pos.t}: ${card.name}${c.rev ? ", reversed" : ""}`);
  $("#note-" + i).outerHTML = noteHTML(r, c, i, true);
  if ($$("#spread .tcard").every(t => t.dataset.turned)) setTimeout(finish, reduceMotion ? 0 : 700);
}
$("#spread").addEventListener("click", e => {
  const b = e.target.closest(".tcard"); if (!b) return;
  const i = +b.dataset.i;
  if (b.dataset.turned || b.classList.contains("flipped")) { openViewer(S.reading.cards.map((c, k) => ({ id: c.id, rev: c.rev, pos: SPREADS[S.reading.spread].positions[k], q: S.reading.question })), i); return; }
  flip(i);
});
$("#revealAll").addEventListener("click", () => {
  const n = S.reading ? S.reading.cards.length : 0;
  for (let i = 0; i < n; i++) setTimeout(() => flip(i), reduceMotion ? 0 : i * 260);
});
function finish() {
  const r = S.reading; if (!r) return;
  $("#revealAll").parentElement.hidden = true;
  $("#after").hidden = false;
  if (!S.saved) { S.saved = true; r.savedOk = saveReading(r); Sound.chime(true); Haptic.buzz([12, 70, 24]); }
  renderAfter(r);
}

const kw2 = s => { const p = s.split(" · "); return p.length > 1 ? `${p[0]} and ${p[1]}` : p[0]; };
function synth(r) {
  const cards = r.cards.map(c => Object.assign({}, DECK[c.id], { rev: c.rev }));
  const sp = SPREADS[r.spread], n = cards.length, out = [];
  const A = analyzeQuestion(r.question);

  const majors = cards.filter(c => c.arcana === "major"), revs = cards.filter(c => c.rev);
  const counts = { wands: 0, cups: 0, swords: 0, pentacles: 0 };
  cards.forEach(c => { if (c.suit) counts[c.suit]++; });
  if (n === 1) {
    const c = cards[0];
    out.push(`${c.name}${c.rev ? ", reversed," : ""} is your card. ${c.rev ? c.rvM : c.upM}`);
    if (c.arcana === "major") out.push("As one of the Major Arcana, it points to a bigger life lesson rather than a passing mood.");
    else out.push(`As a card of ${SUITS[c.suit].name}, it speaks to ${SUITS[c.suit].domain}.${c.rank <= 10 ? ` Its number carries the energy of ${RANK_THEME[c.rank]}.` : " Court cards often stand for a person, or a side of yourself you are being asked to step into."}`);
  } else {
    if (majors.length / n >= .5) out.push(`${majors.length} of your ${n} cards are Major Arcana. This is a significant chapter: bigger forces and life lessons are at work, more than day-to-day choices.`);
    else if (majors.length === 0) out.push("There are no Major Arcana here, so this is about everyday matters that are well within your power to shape.");
    else out.push(`${majors.map(c => c.name).join(" and ")} ${majors.length === 1 ? "marks" : "mark"} where the deeper lesson sits.`);
    const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (ranked[0][1] >= 2 && ranked[0][1] > ranked[1][1]) out.push(`${SUITS[ranked[0][0]].name} lead the spread, so ${SUITS[ranked[0][0]].domain} sit at the center of this.`);
    else if (n >= 10) { const miss = ranked.filter(x => x[1] === 0).map(x => x[0]); if (miss.length === 1) out.push(`No ${SUITS[miss[0]].name} appear, so ${SUITS[miss[0]].domain} are not where the answer lies right now.`); }
    if (revs.length / n > .5) out.push("More than half the cards are reversed. Energy is blocked, delayed or turned inward; the real work may be on the inside before anything shifts outside.");
    else if (revs.length === 0 && n >= 3 && r.reversals !== false) out.push("Every card came up upright, so energy is flowing outward and things can move freely.");
    const ranks = {};
    cards.forEach(c => { if (c.rank) ranks[c.rank] = (ranks[c.rank] || 0) + 1; });
    Object.entries(ranks).filter(([k, v]) => v >= 2 && +k <= 10).forEach(([k]) => out.push(`The ${RANK_PLURAL[k - 1]} repeat, underlining ${RANK_THEME[k]}.`));
    if (cards.filter(c => c.rank > 10).length >= 2) out.push("Several court cards suggest other people, or different sides of you, play a big part here.");
    const last = cards[n - 1], lp = sp.positions[n - 1].t.replace(/^The /, "").toLowerCase();
    out.push(`Your ${lp} card, ${last.name}${last.rev ? " reversed" : ""}, points toward ${kw2(last.rev ? last.rv : last.up)}.`);
  }
  if (A.person) {
    const courts = cards.filter(c => c.rank > 10);
    out.push(courts.length ? `${courts[0].name} may stand for ${A.person}, or for the side of you that is dealing with them.` : `No court cards appeared, so this reading is less about what ${A.person} will do and more about your own part in it.`);
  }
  if (A.topic && A.topic.key === "health") out.push("Tarot is for reflection, so for anything medical, check in with a doctor too.");
  const bc = birthCard(r.bday);
  if (bc && cards.some(c => c.id === bc.id)) out.push(`Your birth card, ${bc.name}, showed up in this reading. That makes its message especially personal.`);
  const m = r.report && r.report.moon;
  if (m) out.push(`You drew these cards under a ${moonName(m.name).toLowerCase()}, ${MOON_TEXT[m.idx]}.`);
  return out;
}
function parrotLine(r) {
  const A = analyzeQuestion(r.question);
  if (A.type === "yesno" || r.spread === "yesno") return `A little birdie told me: ${yesNo(r.cards.map(c => Object.assign({}, DECK[c.id], { rev: c.rev }))).short}.`;
  const c = DECK[r.cards[r.cards.length - 1].id], rev = r.cards[r.cards.length - 1].rev;
  return `A little birdie told me: ${kw2(rev ? c.rv : c.up)}.`;
}
function entropyHTML(rep) {
  const when = new Date(rep.when), d = rep.dev || {}, kind = rep.kind || "phone", isPhone = kind === "phone";
  const phone = [d.screen ? `screen ${d.screen}` : "", d.battery != null ? `battery ${d.battery}%${d.charging ? " and charging" : ""}` : "", d.conn ? `${d.conn} connection` : "", "processor timing jitter"].filter(Boolean).join(", ");
  const rows = [
    [isPhone ? "Your touch" : "Your mouse", rep.touch ? `${fmt(rep.touch)} points along a ${fmt(rep.path)}-pixel swirl` : "Keyboard rhythm in place of a swirl"],
    isPhone ? ["Your phone's motion", rep.motion ? `${fmt(rep.motion)} readings from the motion sensors` : "Not available in this view, so it was left out"]
            : ["Your scrolling", rep.scroll ? `${fmt(rep.scroll)} scroll movements over the deck` : "None this time"],
    ["Your typing", rep.keys ? `The rhythm of ${fmt(rep.keys)} keystrokes` : "No question typed"],
    ["The moment", `${weekday(when)}, ${timeOf(when)} ${rep.tz || ""}, a day ruled by ${rep.ruler}`],
    ["The sky", `${moonName(rep.moon.name)}, ${Math.round(rep.moon.illum * 100)}% lit · Sun in ${rep.sun}`],
    ["Your question", rep.qLen ? `${fmt(rep.qLen)} characters` : "An open reading"],
    ["Your birthday", rep.bday ? "Included" : "Not given"],
    [isPhone ? "Your phone" : "Your computer", phone.charAt(0).toUpperCase() + phone.slice(1)],
    ["Your cut", rep.cut ? `The ${rep.cut.pile} pile of ${rep.cut.size} cards went on top` : "None"],
    ["Who picked", rep.parrot ? "The parrot pecked them from the spread" : "You chose from the spread"],
    ["Sealed with", `256 bits from your ${kind}'s secure random generator, all mixed together with SHA-256`]
  ];
  const fp = (rep.seed || "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  return `<summary>What shaped your shuffle</summary><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl><p class="fp">Shuffle fingerprint <code>${fp}</code></p><p class="hint">All of this stayed on your ${kind}. Nothing was sent anywhere, and the same mix can never happen twice.</p>`;
}
function answerHTML(r) {
  const a = answerReading(r, SPREADS[r.spread].positions);
  return `<p class="eyebrow">${a.question ? "Your answer" : "Your message"}</p>${a.question ? `<p class="ans-q">${esc(a.question)}</p>` : ""}<p class="verdict">${esc(a.verdict)}</p>${a.lines.map((l, i) => `<p${i ? ' class="more"' : ""}>${esc(l)}</p>`).join("")}${a.links.length ? `<div class="links"><p class="vlabel">How the cards work together</p>${a.links.map(l => `<p>${esc(l)}</p>`).join("")}</div>` : ""}<p class="symbolic">Tarot is symbolic. It reflects possibilities to think about, not certainties about people or the future.</p>`;
}
function renderAfter(r) {
  $("#answer").innerHTML = answerHTML(r);
  renderMyNotes(r); renderClarifier(r); renderAI(r);
  $("#summary").innerHTML = `<h2>The bigger picture</h2>${synth(r).map(p => `<p>${esc(p)}</p>`).join("")}<p class="parrot-says">${esc(parrotLine(r))}</p>`;
  $("#entropy").innerHTML = entropyHTML(r.report);
  $("#savedLine").textContent = r.savedOk === false ? "This browser isn't keeping a journal, so this reading won't be saved." : "Saved to your journal on this device.";
}
function readingText(r) {
  const sp = SPREADS[r.spread];
  const lines = [`TarotParrot · ${sp.name} · ${dateOf(new Date(r.ts))}`, r.question ? `Question: ${r.question}` : "An open reading", ""];
  const A = analyzeQuestion(r.question);
  r.cards.forEach((c, i) => { const k = DECK[c.id], lens = lensFor(A.topic, k, c.rev); lines.push(`${i + 1}. ${sp.positions[i].t}: ${k.name}${c.rev ? " (reversed)" : ""}`, `   ${c.rev ? k.rvM : k.upM}`); if (lens) lines.push(`   For ${A.topic.label}: ${lens}`); });
  const a = answerReading(r, SPREADS[r.spread].positions);
  lines.push("", (a.question ? "Answer: " : "Message: ") + a.verdict, ...a.lines);
  if (a.links.length) lines.push("", "How the cards work together:", ...a.links);
  if (r.ai) lines.push("", "AI-written reading:", r.ai);
  lines.push("", ...synth(r), "", parrotLine(r));
  if (r.report && r.report.seed) lines.push("", `Shuffle fingerprint: ${r.report.seed.slice(0, 16)}`);
  return lines.join("\n");
}
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); }
$("#copyBtn").addEventListener("click", async () => {
  if (!S.reading) return;
  try { await navigator.clipboard.writeText(readingText(S.reading)); toast("Reading copied"); }
  catch (e) { toast("Copying isn't allowed here"); }
});

/* ---------- 6. journal ---------- */
const JKEY = "tp.journal.v1";
const journal = () => store.get(JKEY, []);
function saveReading(r) {
  const j = journal().filter(x => x.id !== r.id);
  const copy = Object.assign({}, r); delete copy.savedOk;
  j.unshift(copy); if (j.length > 200) j.length = 200;
  const ok = store.set(JKEY, j); updateJCount(); return ok;
}
function updateJCount() { const n = journal().length; $("#jcount").textContent = n ? String(n) : ""; }
const JF = { q: "", fav: false, tag: "" };
function journalMatches(r) {
  if (JF.fav && !r.fav) return false;
  if (JF.tag && !(r.tags || []).includes(JF.tag)) return false;
  const q = JF.q.trim().toLowerCase(); if (!q) return true;
  return [r.question, r.note, (r.tags || []).join(" "), SPREADS[r.spread] ? SPREADS[r.spread].name : "", ...r.cards.map(c => DECK[c.id].name)].join(" ").toLowerCase().includes(q);
}
function renderJTools(j) {
  const tags = [...new Set(j.flatMap(r => r.tags || []))].sort();
  $("#jtools").hidden = !j.length;
  $("#jfav").setAttribute("aria-pressed", String(JF.fav));
  $("#jtags").innerHTML = tags.map(t => `<button type="button" class="chipbtn" data-tag="${esc(t)}" aria-pressed="${JF.tag === t}">#${esc(t)}</button>`).join("");
}
function enterJournal() {
  const all = journal();
  renderJStats(); renderJTools(all);
  if (!all.length) { $("#jlist").innerHTML = `<li class="panel empty"><p>Your finished readings will gather here, on this device only.</p><button class="btn primary" type="button" data-go="ask">Start a reading</button></li>`; return; }
  const j = all.filter(journalMatches);
  if (!j.length) { $("#jlist").innerHTML = `<li class="panel empty"><p>No readings match. Try a different word, or clear the filters.</p></li>`; return; }
  $("#jlist").innerHTML = j.map(r => `<li class="panel jitem"><button type="button" class="jstar" data-id="${esc(r.id)}" aria-pressed="${!!r.fav}" aria-label="${r.fav ? "Remove from favorites" : "Add to favorites"}">${r.fav ? "★" : "☆"}</button><button class="jopen" type="button" data-id="${esc(r.id)}"><time datetime="${esc(r.ts)}">${esc(dateOf(new Date(r.ts)))} · ${esc(SPREADS[r.spread].name)}</time><b>${esc(r.question || "An open reading")}</b><span class="jcards">${esc(r.cards.map(c => DECK[c.id].name + (c.rev ? " (rev.)" : "")).join(", "))}</span>${r.outcome ? `<span class="jout o-${esc(r.outcome)}">${esc((OUTCOMES.find(o => o[0] === r.outcome) || ["", ""])[1])}</span>` : ""}${r.note ? `<span class="jnote">${esc(r.note.slice(0, 120))}${r.note.length > 120 ? "…" : ""}</span>` : ""}${(r.tags || []).length ? `<span class="jtags">${r.tags.map(t => "#" + esc(t)).join(" ")}</span>` : ""}</button><button class="jdel" type="button" data-id="${esc(r.id)}">Delete</button></li>`).join("");
}
$("#jsearch").addEventListener("input", e => { JF.q = e.target.value; enterJournal(); });
$("#jfav").addEventListener("click", () => { JF.fav = !JF.fav; enterJournal(); });
$("#jtags").addEventListener("click", e => { const b = e.target.closest("[data-tag]"); if (!b) return; JF.tag = JF.tag === b.dataset.tag ? "" : b.dataset.tag; enterJournal(); });
$("#jlist").addEventListener("click", e => {
  const star = e.target.closest(".jstar");
  if (star) { const r = journal().find(x => x.id === star.dataset.id); if (r) { updateEntry(r.id, { fav: !r.fav }); Haptic.buzz(10); enterJournal(); } return; }
  const del = e.target.closest(".jdel");
  if (del) {
    if (!del.classList.contains("armed")) { del.classList.add("armed"); del.textContent = "Tap to delete"; setTimeout(() => { del.classList.remove("armed"); del.textContent = "Delete"; }, 3000); return; }
    store.set(JKEY, journal().filter(x => x.id !== del.dataset.id)); updateJCount(); enterJournal(); return;
  }
  const open = e.target.closest(".jopen");
  if (open) {
    const r = journal().find(x => x.id === open.dataset.id); if (!r) return;
    S.reading = r; S.saved = true; r.savedOk = true;
    $$(".view").forEach(v => v.classList.toggle("active", v.id === "v-read")); current = "read"; window.scrollTo(0, 0);
    renderReading(r, true);
  }
});

/* ---------- card back, logo, sky ---------- */
function rasterize(svg, w, h) {
  return new Promise(res => {
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    const img = new Image();
    img.onload = () => { try { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h); res(c.toDataURL("image/png")); } catch (e) { res(url); } };
    img.onerror = () => res(null);
    img.src = url;
  });
}
rasterize(ART.back(), 360, 624).then(u => { if (u) document.documentElement.style.setProperty("--back", `url("${u}")`); });
$("#mark").innerHTML = ART.mark();
$("#heroArt").innerHTML = ART.hero();

const Sky = { redraw() {}, resume() {} };
const Still = { on: store.get("tp.still", false) === true };
function startSky() {
  const cv = $("#sky");
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;uniform vec2 r;uniform float t;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1.,0.)),f-vec2(1.,0.)),u.x),mix(dot(h2(i+vec2(0.,1.)),f-vec2(0.,1.)),dot(h2(i+vec2(1.,1.)),f-vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r.y;float T=t*.018;
 vec2 q=vec2(fbm(uv*1.1+vec2(0.,T)),fbm(uv*1.1+vec2(5.2,1.3)-vec2(T*.8,0.)));
 vec2 p=uv*1.45+2.4*q+vec2(T*.3,-T*.2);
 vec3 C[9];
 C[0]=vec3(.50,.15,.22);C[1]=vec3(.76,.38,.18);C[2]=vec3(.86,.66,.26);C[3]=vec3(.48,.54,.22);C[4]=vec3(.40,.58,.52);
 C[5]=vec3(.42,.56,.74);C[6]=vec3(.24,.30,.52);C[7]=vec3(.46,.28,.50);C[8]=vec3(.93,.85,.66);
 vec3 acc=vec3(0.);float tw=0.;
 for(int i=0;i<9;i++){
  float fi=float(i);
  float w=fbm(p+vec2(fi*3.17,fi*1.93)+vec2(sin(T+fi),cos(T*.8+fi))*.35);
  w=exp(13.*w-(i==8?2.5:0.));
  acc+=C[i]*w;tw+=w;}
 vec3 c=acc/tw;
 float g=n(uv*9.+q*4.);
 c*=.96+.06*g;
 float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,1.3);
 vec2 v=gl_FragCoord.xy/r-.5;c*=1.-.32*dot(v,v);
 gl_FragColor=vec4(c,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const v = sh(gl.VERTEX_SHADER, vs), fr = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !fr) return;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, fr); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t");
  const offset = Math.random() * 200, t0 = performance.now(), SCALE = .5;
  let last = -1e9;
  function draw(now) {
    const w = Math.max(2, Math.round(innerWidth * SCALE)), h = Math.max(2, Math.round(innerHeight * SCALE));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uR, w, h); gl.uniform1f(uT, offset + (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  let running = false;
  function frame(now) {
    if (Still.on || reduceMotion) { running = false; return; }
    if (!document.hidden && now - last > 33) { last = now; draw(now); }
    requestAnimationFrame(frame);
  }
  Sky.redraw = () => draw(performance.now());
  Sky.resume = () => { if (!running && !Still.on && !reduceMotion) { running = true; requestAnimationFrame(frame); } };
  draw(performance.now());
  addEventListener("resize", () => { if (Still.on || reduceMotion) draw(performance.now()); });
  Sky.resume();
}
startSky();

/* ---------- home screen install ---------- */
let deferredPrompt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; $("#installBtn").hidden = false; });
$("#installBtn").addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  try { await deferredPrompt.userChoice; } catch (e) { /* ignore */ }
  deferredPrompt = null; $("#installBtn").hidden = true;
});
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone && !inFrame) $("#iosHint").hidden = false;
if (!inFrame) { try { if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) { /* not allowed here */ } }

/* ---------- big card viewer ---------- */
let VIEW = { list: [], i: 0, lastFocus: null };
function viewerBody(item) {
  const k = DECK[item.id], rev = !!item.rev, both = item.both;
  const A = item.q != null ? analyzeQuestion(item.q) : {}, lens = A.topic ? lensFor(A.topic, k, rev) : "";
  const meta = k.arcana === "major" ? `Major Arcana · ${ART.ROMAN[k.num]}` : `${SUITS[k.suit].name} · ${SUITS[k.suit].element}`;
  let h = `<p class="eyebrow">${item.pos ? esc(item.pos.t) + " · " + esc(item.pos.d) : meta}</p><h2>${esc(k.name)}${rev ? ' <span class="chip">Reversed</span>' : ""}</h2>`;
  if (both) {
    h += `<p class="vlabel">Upright</p><p class="kw">${k.up}</p><p>${k.upM}</p><p class="vlabel">Reversed</p><p class="kw">${k.rv}</p><p>${k.rvM}</p>`;
    if (k.suit) h += `<p class="hint">${SUITS[k.suit].name} are the suit of ${SUITS[k.suit].element.toLowerCase()}: ${SUITS[k.suit].domain}.${k.rank <= 10 ? ` As a ${RANKS[k.rank - 1].toLowerCase()}, it carries the energy of ${RANK_THEME[k.rank]}.` : ""}</p>`;
    else h += `<p class="hint">The Major Arcana mark big life lessons and turning points, more than day-to-day events.</p>`;
    h += `<p><a class="pagelink" href="cards/${k.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}/">Read the full ${esc(k.name)} page ›</a></p>`;
  } else {
    h += `<p class="kw">${rev ? k.rv : k.up}</p><p>${rev ? k.rvM : k.upM}</p>${lens ? `<p class="lens"><b>For ${A.topic.label}:</b> ${lens}</p>` : ""}`;
  }
  return h;
}
function showViewer() {
  const item = VIEW.list[VIEW.i], v = $("#viewer");
  $("#vCard").className = "vcard" + (item.rev ? " rev" : "");
  $("#vCard").innerHTML = ART.face(DECK[item.id]);
  $("#vText").innerHTML = viewerBody(item);
  $("#vPrev").hidden = $("#vNext").hidden = VIEW.list.length < 2;
  $("#vCount").textContent = VIEW.list.length > 1 ? `${VIEW.i + 1} of ${VIEW.list.length}` : "";
  v.querySelector(".vscroll").scrollTop = 0;
}
function openViewer(list, i) {
  VIEW = { list, i, lastFocus: document.activeElement };
  showViewer(); $("#viewer").hidden = false; document.body.classList.add("modal-open");
  $("#vClose").focus();
}
function closeViewer() { $("#viewer").hidden = true; document.body.classList.remove("modal-open"); if (VIEW.lastFocus && VIEW.lastFocus.focus) VIEW.lastFocus.focus(); }
function stepViewer(d) { if (VIEW.list.length < 2) return; VIEW.i = (VIEW.i + d + VIEW.list.length) % VIEW.list.length; Sound.flick(); showViewer(); }
$("#vClose").addEventListener("click", closeViewer);
$("#vPrev").addEventListener("click", () => stepViewer(-1));
$("#vNext").addEventListener("click", () => stepViewer(1));
$("#viewer").addEventListener("click", e => { if (e.target.id === "viewer") closeViewer(); });
document.addEventListener("keydown", e => {
  if (!$("#viewer").hidden) { if (e.key === "Escape") closeViewer(); if (e.key === "ArrowRight") stepViewer(1); if (e.key === "ArrowLeft") stepViewer(-1); }
  else if (!$("#shareView").hidden && e.key === "Escape") closeShare();
});
let swipeX = null;
$("#viewer").addEventListener("touchstart", e => { swipeX = e.touches[0].clientX; }, { passive: true });
$("#viewer").addEventListener("touchend", e => { if (swipeX == null) return; const dx = e.changedTouches[0].clientX - swipeX; if (Math.abs(dx) > 60) stepViewer(dx < 0 ? 1 : -1); swipeX = null; });

/* ---------- card of the day ---------- */
const DKEY = "tp.daily.v1";
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const cardSlug = k => k.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Golden Dawn attributions for the Major Arcana: [astrology, element]
const MAJ_ASTRO = [["Air and Uranus","Air"],["Mercury","Air"],["the Moon","Water"],["Venus","Earth"],["Aries","Fire"],["Taurus","Earth"],["Gemini","Air"],["Cancer","Water"],["Leo","Fire"],["Virgo","Earth"],["Jupiter","Fire"],["Libra","Air"],["Water and Neptune","Water"],["Scorpio","Water"],["Sagittarius","Fire"],["Capricorn","Earth"],["Mars","Fire"],["Aquarius","Air"],["Pisces","Water"],["the Sun","Fire"],["Fire and Pluto","Fire"],["Saturn","Earth"]];
function cardAstro(k) {
  if (k.arcana === "major") { const [a, el] = MAJ_ASTRO[k.num]; return { label: a, sign: SIGN.find(z => z.name === a) || null, element: el }; }
  const el = SUITS[k.suit].element;
  if (k.rank >= 2 && k.rank <= 10) {
    const mode = k.rank <= 4 ? "Cardinal" : k.rank <= 7 ? "Fixed" : "Mutable", z = SIGN.find(x => x.element === el && x.mode === mode), d = (k.rank - 2) % 3;
    return { label: `the ${["first", "second", "third"][d]} ten days of ${z.name}`, sign: z, element: el };
  }
  return { label: k.rank === 1 ? `the pure root of ${el}` : `the element of ${el}`, sign: null, element: el };
}
const EL_PAIR = (a, b) => a === b ? "same" : ((a === "Fire" && b === "Air") || (a === "Air" && b === "Fire") || (a === "Earth" && b === "Water") || (a === "Water" && b === "Earth")) ? "kin" : "cross";
const RULER_MEAN = { "the Sun": "a day for being seen and doing what makes you feel most like yourself", "the Moon": "a day for feelings, home and listening to your gut", "Mars": "a day for courage, effort and saying what you want", "Mercury": "a day for conversations, messages and clever ideas", "Jupiter": "a day for growth, luck and thinking bigger", "Venus": "a day for love, beauty and treating yourself kindly", "Saturn": "a day for finishing, structure and the long game" };
const DAYPART = { dawn: ["at first light", "Cards drawn at the start of the day set its intention. Let this one be the note you start on."], morning: ["in the morning", "Cards drawn as the day opens set its intention. Let this one be the note you start on."], afternoon: ["in the afternoon", "Cards drawn in the middle of the day speak to what you are already in the thick of."], dusk: ["as the sun went down", "Cards drawn at dusk reflect on the day that is closing. Look back at today through this card."], night: ["after dark", "Cards drawn at night speak to what is moving under the surface, and what you take into tomorrow."] };
const EL_DO = { Fire: "Start the thing you have been circling. Five minutes counts.", Water: "Reach out to one person and say the honest, warm thing.", Air: "Write it down. Get the loop out of your head and onto paper.", Earth: "Do one practical thing for your body, your money or your home." };
const ASKS = ["Where in your life is {kw} asking for more room today?", "What would change if you trusted {kw} a little more this week?", "Who or what comes to mind when you think of {kw}? Start there.", "What is one small way to practice {kw} before the day is out?"];
const ASKS_RV = ["Where might {kw} be quietly running the show right now?", "What would it take to loosen the grip of {kw}?", "When did {kw} last show up for you, and what set it off?", "What is {kw} trying to protect you from?"];
function myPlace() {
  const p = cosmicProfile();
  if (p && p.place && p.place.label) return { name: p.place.label.split(",")[0], lat: p.place.lat, lon: p.place.lon };
  try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; return { name: tz.split("/").pop().replace(/_/g, " "), lat: null, lon: null }; } catch (e) { return { name: "", lat: null, lon: null }; }
}
function sunPart(d, pl) {
  if (pl.lat != null && typeof Astronomy !== "undefined") {
    try {
      const obs = new Astronomy.Observer(pl.lat, pl.lon, 0), alt = t => { const tt = Astronomy.MakeTime(t), eq = Astronomy.Equator("Sun", tt, obs, true, true); return Astronomy.Horizon(tt, obs, eq.ra, eq.dec, "normal").altitude; };
      const a = alt(d), rising = alt(new Date(d.getTime() + 6e5)) > a;
      return a < -6 ? "night" : a < 8 ? (rising ? "dawn" : "dusk") : rising ? "morning" : "afternoon";
    } catch (e) {}
  }
  const h = d.getHours();
  return h < 5 || h >= 21 ? "night" : h < 8 ? "dawn" : h < 12 ? "morning" : h < 18 ? "afternoon" : "dusk";
}
function dailyWhy(now, tapped) {
  const pl = myPlace(); let moonSign = null;
  try { moonSign = SIGN[skyToday(now).sky[1].sign].name; } catch (e) {}
  return { place: pl.name, part: sunPart(tapped || now, pl), moon: moonInfo(now).name, moonSign, sun: savedBday ? sunSign(new Date(savedBday + "T12:00")) : (cosmicProfile() ? sunSign(new Date(cosmicProfile().date + "T12:00")) : null), ruler: RULERS[now.getDay()], tap: tapped ? tapped.getTime() : null };
}
function dailyDeep(k, rev, why, open) {
  const a = cardAstro(k), moonZ = why.moonSign ? SIGN.find(z => z.name === why.moonSign) : null, kws = (rev ? k.rv : k.up).split(" · ");
  const seed = (k.id * 7 + (why.tap || 0) / 1000) | 0, pick = arr => arr[Math.abs(seed) % arr.length];
  const ingredients = [`<li><b>The date</b> ${esc(new Date().toLocaleDateString([], { month: "long", day: "numeric" }))}</li>`,
    why.place ? `<li><b>Your place</b> ${esc(why.place)}, ${DAYPART[why.part][0]}</li>` : "",
    `<li><b>The Moon</b> ${esc(moonName(why.moon))}${why.moonSign ? " in " + esc(why.moonSign) : ""}</li>`,
    why.sun ? `<li><b>Your Sun</b> ${esc(why.sun)}</li>` : "",
    `<li><b>Today's planet</b> ${esc(why.ruler.replace(/^the /, ""))}</li>`,
    why.tap ? `<li><b>Your touch</b> the exact moment you tapped, ${esc(timeOf(new Date(why.tap)))}</li>` : ""].join("");
  let sky = `Tradition links ${esc(k.name)} to ${esc(a.label)}, a${a.element === "Air" || a.element === "Earth" ? "n" : ""} ${a.element.toLowerCase()} card.`;
  if (moonZ) {
    const rel = EL_PAIR(a.element, moonZ.element);
    sky += a.sign && a.sign.name === moonZ.name ? ` And the Moon is in ${esc(moonZ.name)} right now, so this card is speaking with today's sky, not just about it.`
      : rel === "same" ? ` Today's Moon in ${esc(moonZ.name)} is ${moonZ.element.toLowerCase()} too, which turns the volume up on this card's message.`
      : rel === "kin" ? ` Today's Moon in ${esc(moonZ.name)} (${moonZ.element.toLowerCase()}) feeds this card, so its message should land easily.`
      : ` Today's Moon in ${esc(moonZ.name)} (${moonZ.element.toLowerCase()}) pulls the other way, so expect to work a little to bring this card's energy in.`;
  }
  if (a.sign && why.sun && a.sign.name === why.sun) sky += ` It also belongs to your own Sun sign, ${esc(why.sun)}. Pay extra attention.`;
  let mine = "";
  try { const pr = cosmicProfile(); if (pr) { const ch = computeChart(pr), hit = [...ch.placements.map(pl => [pl.label, decanCard(pl.lon)]), ...(ch.asc != null ? [["Rising sign", decanCard(ch.asc)]] : [])].find(x => x[1].id === k.id); if (hit) mine = ` This card is also in your cosmic deck, the cards from your birth chart (it's your ${esc(hit[0])} card). When a birth card shows up as the card of the day, it's a strong nudge.`; } } catch (e) {}
  sky += mine;
  const q = pick(rev ? ASKS_RV : ASKS).replace("{kw}", `<em>${esc(kws[0])}</em>`);
  const slug = cardSlug(k);
  return `<div class="daily-deep${open ? " open" : ""}" id="dailyDeep">
<button class="deep-toggle" type="button" id="deepToggle" aria-expanded="${open}" aria-controls="deepBody"><span><b>Dig deeper</b><small>Why ${esc(k.name)} found you today, what the sky adds, and a question to carry</small></span><span class="chev" aria-hidden="true">›</span></button>
<div class="deep-body" id="deepBody"${open ? "" : " hidden"}>
<h4>What drew this card</h4><p class="deep-note">Your card isn't random noise. It was shuffled from these ingredients, so no one else gets quite the same draw.</p><ul class="why">${ingredients}</ul>
<h4>The message for you</h4><p>${esc(DAYPART[why.part][1])} ${esc(rev ? k.rvM : k.upM)} It is ${esc(weekday(new Date()))}, ${esc(why.ruler)}'s day: ${esc(RULER_MEAN[why.ruler])}.</p>
<h4>What the sky adds</h4><p>${sky}</p>
<h4>A question to carry</h4><p class="ask-q">${q}</p>
<h4>One thing to do today</h4><p>${esc(EL_DO[a.element])}</p>
<div class="row left"><a class="btn ghost" href="cards/${slug}/">Read the full ${esc(k.name)} page</a><button class="btn primary" type="button" id="deepAsk">Ask the cards about it</button></div>
</div></div>`;
}
function renderDaily() {
  const now = new Date(), today = dayKey(now), y = new Date(now); y.setDate(y.getDate() - 1);
  const st = store.get(DKEY, {}), drawn = st.date === today, m = moonInfo(now);
  const alive = st.date === today || st.date === dayKey(y), streak = alive ? (st.streak || 0) : 0;
  const k = drawn ? DECK[st.id] : null, open = $("#dailyDeep") ? $("#dailyDeep").classList.contains("open") : false;
  $("#daily").innerHTML = `<div class="daily-card"><button class="tcard dcard${drawn ? " flipped" : ""}${drawn && st.rev ? " rev" : ""}" type="button" id="dailyCard" aria-label="${drawn ? esc(k.name + (st.rev ? ", reversed" : "") + ". Tap to see it big") : "Draw today's card"}"><span class="inner"><span class="back"></span><span class="face">${drawn ? ART.face(k) : ""}</span></span></button></div>
<div class="daily-text"><p class="eyebrow">Card of the day · ${esc(now.toLocaleDateString([], { month: "long", day: "numeric" }))}</p>
${drawn ? `<h3>${esc(k.name)}${st.rev ? ' <span class="chip">Reversed</span>' : ""}</h3><p class="kw">${st.rev ? k.rv : k.up}</p><p>${esc(st.rev ? k.rvM : k.upM)}</p>`
  : `<h3>Today's card is waiting</h3><p>Tap the card to draw it. It's shuffled from today's sky, where you are and the moment you touch it, and it stays yours until tomorrow.</p>`}
<p class="daily-meta"><span>${moonName(m.name)}</span>${streak ? `<span class="streak">${streak}-day streak</span>` : ""}</p></div>
${drawn ? dailyDeep(k, st.rev, st.why || dailyWhy(now, null), open) : ""}`;
}
async function drawDaily() {
  const now = new Date(), today = dayKey(now), y = new Date(now); y.setDate(y.getDate() - 1);
  const st = store.get(DKEY, {});
  if (st.date === today) { openViewer([{ id: st.id, rev: st.rev, pos: { t: "Card of the day", d: now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) } }], 0); return; }
  const why = dailyWhy(now, now);
  const r = new Uint32Array(2); crypto.getRandomValues(r);
  const seed = await sha256(cat(enc.encode(JSON.stringify({ today, why, bday: savedBday, t: performance.now(), m: moonInfo(now).frac })), new Uint8Array(r.buffer)));
  const id = ((seed[0] << 8) | seed[1]) % 78, rev = $("#rev").checked && seed[2] % 10 < 4;
  const streak = st.date === dayKey(y) ? (st.streak || 0) + 1 : 1;
  store.set(DKEY, { date: today, id, rev, streak, why });
  const b = $("#dailyCard"); b.querySelector(".face").innerHTML = ART.face(DECK[id]); if (rev) b.classList.add("rev");
  Sound.flip(); Haptic.buzz(18);
  requestAnimationFrame(() => b.classList.add("flipped"));
  setTimeout(() => { renderDaily(); if (streak > 1) { Sound.chime(true); toast(`${streak} days in a row`); } }, reduceMotion ? 0 : 900);
}
$("#daily").addEventListener("click", e => {
  if (e.target.closest("#deepToggle")) {
    const box = $("#dailyDeep"), open = !box.classList.contains("open");
    box.classList.toggle("open", open); $("#deepBody").hidden = !open; $("#deepToggle").setAttribute("aria-expanded", open);
    if (open) { Sound.tap?.(); setTimeout(() => box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" }), 60); }
    return;
  }
  if (e.target.closest("#deepAsk")) { const st = store.get(DKEY, {}); go("ask"); $("#q").value = `What is ${DECK[st.id].name} trying to tell me today?`; $("#q").focus(); return; }
});
$("#daily").addEventListener("click", e => { if (e.target.closest("#dailyCard")) drawDaily(); });

/* ---------- personal year card ---------- */
function yearCard(iso, year) {
  if (!iso) return null;
  const [, m, d] = iso.split("-").map(Number);
  let n = year + m + d; while (n > 21) n = String(n).split("").reduce((a, b) => a + Number(b), 0);
  return DECK[n];
}
function showYearCard() {
  const yr = new Date().getFullYear(), c = yearCard(savedBday, yr);
  $("#yearCard").textContent = c ? `Your year card for ${yr} is ${c.name}: ${kw2(c.up)}.` : "";
}

/* ---------- card library ---------- */
let LIB = { filter: "major", q: "" };
const libObs = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { const el = en.target; el.innerHTML = ART.face(DECK[+el.dataset.id]); libObs.unobserve(el); }
}), { rootMargin: "300px" }) : null;
function libCards() {
  const q = LIB.q.trim().toLowerCase();
  return DECK.filter(k => (LIB.filter === "all" || (LIB.filter === "major" ? k.arcana === "major" : k.suit === LIB.filter))
    && (!q || (k.name + " " + k.up + " " + k.rv).toLowerCase().includes(q)));
}
function renderLibrary() {
  $$("#libFilters button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === LIB.filter)));
  const list = libCards();
  $("#libCount").textContent = `${list.length} card${list.length === 1 ? "" : "s"}`;
  $("#libGrid").innerHTML = list.length ? list.map(k => `<li><button class="libcard" type="button" data-id="${k.id}" aria-label="${esc(k.name)}"><span class="libface" data-id="${k.id}"></span><span class="libname">${esc(k.name)}</span><span class="libkw">${esc(k.up.split(" · ").slice(0, 2).join(" · "))}</span></button></li>`).join("")
    : `<li class="empty">No cards match “${esc(LIB.q)}”.</li>`;
  $$("#libGrid .libface").forEach(el => { if (libObs) libObs.observe(el); else el.innerHTML = ART.face(DECK[+el.dataset.id]); });
}
function enterLibrary() { renderLibrary(); }
$("#libFilters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; LIB.filter = b.dataset.f; renderLibrary(); });
$("#libSearch").addEventListener("input", e => { LIB.q = e.target.value; if (LIB.q && LIB.filter !== "all") LIB.filter = "all"; renderLibrary(); });
$("#libGrid").addEventListener("click", e => {
  const b = e.target.closest(".libcard"); if (!b) return;
  const list = libCards(); openViewer(list.map(k => ({ id: k.id, both: true })), list.findIndex(k => k.id === +b.dataset.id));
});

/* ---------- my notes on a reading ---------- */
const OUTCOMES = [["yes", "Came true"], ["partly", "Partly"], ["no", "Didn't"], ["waiting", "Still waiting"]];
function updateEntry(id, patch) {
  const j = journal(), e = j.find(x => x.id === id); if (!e) return false;
  Object.assign(e, patch); store.set(JKEY, j); if (S.reading && S.reading.id === id) Object.assign(S.reading, patch); return true;
}
function renderClarifier(r) {
  const el = $("#clarifier"); if (!el) return;
  if (r.clarifier) {
    const k = DECK[r.clarifier.id], rev = r.clarifier.rev, pos = SPREADS[r.spread].positions[r.clarifier.for];
    el.innerHTML = `<p class="eyebrow">Clarifier · not a new reading</p><div class="clar"><button class="tcard flipped${rev ? " rev" : ""}" type="button" id="clarCard" aria-label="${esc(k.name)}. Tap to see it big"><span class="inner"><span class="back"></span><span class="face">${ART.face(k)}</span></span></button><div><h3>${esc(k.name)}${rev ? ' <span class="chip">Reversed</span>' : ""}</h3><p class="hint">Adds detail to card ${r.clarifier.for + 1}, ${esc(pos.t)}.</p><p class="kw">${rev ? k.rv : k.up}</p><p>${esc(rev ? k.rvM : k.upM)}</p></div></div>`;
    return;
  }
  const canDraw = S.deck && S.stream && S.reading && S.reading.id === r.id;
  el.innerHTML = canDraw ? `<p class="eyebrow">Want more detail?</p><p>Pull one extra card from the same shuffled deck to clarify part of this reading. Your spread stays as it is.</p><div class="row left"><label class="sr" for="clarFor">Card to clarify</label><select id="clarFor">${r.cards.map((c, i) => `<option value="${i}"${i === r.cards.length - 1 ? " selected" : ""}>Card ${i + 1}: ${esc(SPREADS[r.spread].positions[i].t)}</option>`).join("")}</select><button class="btn ghost small" type="button" id="clarBtn">Pull a clarifier</button></div>` : "";
  el.hidden = !canDraw;
}
$("#clarifier").addEventListener("click", e => {
  if (e.target.closest("#clarCard")) { const cl = S.reading.clarifier; openViewer([{ id: cl.id, rev: cl.rev, pos: { t: "Clarifier", d: "for " + SPREADS[S.reading.spread].positions[cl.for].t }, q: S.reading.question }], 0); return; }
  if (!e.target.closest("#clarBtn") || !S.reading || S.reading.clarifier) return;
  const used = new Set(S.reading.cards.map(c => c.id)), left = S.deck.filter(c => !used.has(c.id));
  const pick = left[S.stream.int(left.length)], forI = +$("#clarFor").value;
  S.reading.clarifier = { id: pick.id, rev: pick.rev, for: forI };
  updateEntry(S.reading.id, { clarifier: S.reading.clarifier });
  Sound.flip(); Haptic.buzz(18); renderClarifier(S.reading);
});
/* ---------- optional AI-written reading ----------
   Switched off until AI_ENDPOINT points at your own server (see ai-worker/README.md).
   Nothing is ever sent unless the person taps the button after reading what will be sent. */
const AI_ENDPOINT = "";
function renderAI(r) {
  const el = $("#aiPanel"); if (!el) return;
  if (!AI_ENDPOINT) { el.hidden = true; return; }
  el.hidden = false;
  if (r.ai) { el.innerHTML = `<p class="eyebrow">AI-written reading</p>${r.ai.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join("")}<p class="hint">Written by Claude, an AI, from your question and these exact cards. The cards were not changed. It's a symbolic interpretation, not a prediction.</p>`; return; }
  el.innerHTML = `<p class="eyebrow">Want it in words?</p><p>An AI can write one flowing reading that ties your question and these cards together. The cards stay exactly as drawn.</p><p class="hint"><b>What gets sent:</b> ${r.question ? "your question, " : ""}the spread and the cards you drew go to an AI service (Claude, by Anthropic) through TarotParrot's server. Your birthday, notes and journal are never sent.</p><div class="row left"><button class="btn ghost small" type="button" id="aiBtn">Write my reading with AI</button></div><p class="hint" id="aiStatus" role="status"></p>`;
}
$("#aiPanel").addEventListener("click", async e => {
  if (!e.target.closest("#aiBtn") || !S.reading) return;
  const r = S.reading, btn = $("#aiBtn"); btn.disabled = true; $("#aiStatus").textContent = "Writing your reading…";
  try {
    const body = { question: r.question || "", spread: SPREADS[r.spread].name, cards: r.cards.map((c, i) => ({ position: SPREADS[r.spread].positions[i].t, meaning: SPREADS[r.spread].positions[i].d, card: DECK[c.id].name, reversed: !!c.rev })) };
    const res = await fetch(AI_ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.text) throw new Error(data.error || "The AI service didn't answer.");
    r.ai = String(data.text).slice(0, 4000); updateEntry(r.id, { ai: r.ai }); renderAI(r); Sound.chime(true);
  } catch (err) { btn.disabled = false; $("#aiStatus").textContent = "Couldn't reach the AI right now. Your reading above is unchanged. Try again in a minute."; }
});
function renderMyNotes(r) {
  $("#myNotes").innerHTML = `<div class="notes-head"><h2>Your notes</h2><button type="button" class="favbtn" id="favBtn" aria-pressed="${!!r.fav}" aria-label="${r.fav ? "Remove from favorites" : "Add to favorites"}">${r.fav ? "★" : "☆"} <span>${r.fav ? "Favorite" : "Favorite"}</span></button></div><label class="sr" for="noteText">Notes on this reading</label><textarea id="noteText" rows="3" placeholder="What stood out? What happened next?">${esc(r.note || "")}</textarea>
<p class="vlabel">Did it come true?</p><div class="outcomes" role="group" aria-label="Did it come true?">${OUTCOMES.map(([k, t]) => `<button type="button" class="chipbtn" data-o="${k}" aria-pressed="${r.outcome === k}">${t}</button>`).join("")}</div><label class="vlabel" for="tagText">Tags</label><input type="text" id="tagText" placeholder="love, work, full moon…" value="${esc((r.tags || []).join(", "))}" autocomplete="off"><p class="hint" id="noteSaved">Notes and tags save automatically to your journal.</p>`;
}
let noteTimer = 0, tagTimer = 0;
const parseTags = v => [...new Set(v.split(",").map(t => t.trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean))].slice(0, 12);
$("#myNotes").addEventListener("input", e => {
  if (e.target.id !== "tagText" || !S.reading) return;
  clearTimeout(tagTimer); const id = S.reading.id, v = e.target.value;
  tagTimer = setTimeout(() => { if (updateEntry(id, { tags: parseTags(v) })) $("#noteSaved").textContent = "Saved."; }, 500);
});
$("#myNotes").addEventListener("input", e => {
  if (e.target.id !== "noteText" || !S.reading) return;
  clearTimeout(noteTimer); const id = S.reading.id, v = e.target.value;
  noteTimer = setTimeout(() => { if (updateEntry(id, { note: v })) $("#noteSaved").textContent = "Saved."; }, 400);
});
$("#myNotes").addEventListener("click", e => {
  const f = e.target.closest("#favBtn");
  if (f && S.reading) { const v = !S.reading.fav; updateEntry(S.reading.id, { fav: v }); f.setAttribute("aria-pressed", String(v)); f.firstChild.textContent = v ? "★ " : "☆ "; f.setAttribute("aria-label", v ? "Remove from favorites" : "Add to favorites"); Haptic.buzz(10); toast(v ? "Added to favorites" : "Removed from favorites"); return; }
  const b = e.target.closest(".chipbtn"); if (!b || !S.reading) return;
  const o = S.reading.outcome === b.dataset.o ? "" : b.dataset.o;
  updateEntry(S.reading.id, { outcome: o });
  $$("#myNotes .chipbtn").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.o === o)));
  Haptic.buzz(10);
});

/* ---------- journal stats + backup ---------- */
function renderJStats() {
  const j = journal();
  if (!j.length) { $("#jstats").innerHTML = ""; return; }
  const counts = {}, suits = { wands: 0, cups: 0, swords: 0, pentacles: 0 }; let majors = 0, total = 0;
  j.forEach(r => r.cards.forEach(c => { counts[c.id] = (counts[c.id] || 0) + 1; total++; const k = DECK[c.id]; if (k.suit) suits[k.suit]++; else majors++; }));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(x => x[1] > 1);
  const marked = j.filter(r => r.outcome && r.outcome !== "waiting"), hits = marked.filter(r => r.outcome === "yes" || r.outcome === "partly").length;
  const lead = Object.entries(suits).sort((a, b) => b[1] - a[1])[0];
  $("#jstats").innerHTML = `<div class="stats">
<div><b>${fmt(j.length)}</b><span>reading${j.length === 1 ? "" : "s"}</span></div>
<div><b>${fmt(total)}</b><span>cards drawn</span></div>
<div><b>${marked.length ? Math.round(hits / marked.length * 100) + "%" : "–"}</b><span>${marked.length ? `came true (of ${marked.length} marked)` : "mark readings to track"}</span></div></div>
<p>${top.length ? `Your most-drawn ${top.length === 1 ? "card is" : "cards are"} ${top.map(([id, n]) => `<button type="button" class="link" data-card="${id}">${esc(DECK[id].name)}</button> (${n}×)`).join(", ")}.` : "Draw a few more readings to see which cards keep finding you."}
${total ? ` ${majors / total > .3 ? "The Major Arcana show up often for you: big life lessons are in play." : `${SUITS[lead[0]].name} appear most, pointing to ${SUITS[lead[0]].domain}.`}` : ""}</p>`;
}
$("#jstats").addEventListener("click", e => { const b = e.target.closest("[data-card]"); if (b) openViewer([{ id: +b.dataset.card, both: true }], 0); });
$("#backupBtn").addEventListener("click", () => {
  const data = JSON.stringify({ app: "TarotParrot", version: 1, exported: new Date().toISOString(), journal: journal(), daily: store.get(DKEY, {}), prefs: store.get("tp.prefs", {}) }, null, 1);
  try {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    a.download = `tarotparrot-journal-${dayKey(new Date())}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast("Backup downloaded");
  } catch (e) { toast("Downloads aren't allowed here"); }
  if (inFrame) $("#backupNote").textContent = "Downloads may be blocked in this preview. They work on the live site.";
});
$("#restoreFile").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!d || !["TarotParrot", "TarotParot"].includes(d.app) || !Array.isArray(d.journal)) throw new Error("bad");
    const have = journal(), ids = new Set(have.map(x => x.id));
    const merged = have.concat(d.journal.filter(x => x && x.id && Array.isArray(x.cards) && !ids.has(x.id))).sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 500);
    store.set(JKEY, merged); updateJCount(); enterJournal();
    toast(`Restored ${merged.length - have.length} reading${merged.length - have.length === 1 ? "" : "s"}`);
  } catch (err) { toast("That file isn't a TarotParrot backup"); }
  e.target.value = "";
});

/* ---------- shareable reading image ---------- */
function wrapText(c, text, x, y, maxW, lh, maxLines = 99) {
  const words = String(text).split(/\s+/); let line = "", lines = [];
  for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
  lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return y + lines.length * lh;
}
async function shareImage(r, withQ) {
  const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  try { await Promise.all(["48px 'IM Fell English'", "italic 48px 'IM Fell English'", "48px 'IM Fell English SC'", "36px 'EB Garamond'"].map(f => document.fonts.load(f))); } catch (e) { /* fallback fonts */ }
  c.fillStyle = "#4a2330"; c.fillRect(0, 0, W, H);
  const cols = ["#7f2638", "#c2602e", "#d9a843", "#7a8a38", "#6f93ae", "#3d4c84", "#75497e", "#e08c70", "#66947f"];
  let sd = (parseInt((r.report && r.report.seed || "1f2e").slice(0, 6), 16) || 7) % 2147483647 || 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  c.filter = "blur(70px)";
  for (let i = 0; i < 30; i++) { c.globalAlpha = .5 + rnd() * .4; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 180 + rnd() * 260, 160 + rnd() * 240, rnd() * 3, 0, 7); c.fill(); }
  c.filter = "none"; c.globalAlpha = 1;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(25,8,14,.25)"); g.addColorStop(.5, "rgba(25,8,14,.45)"); g.addColorStop(1, "rgba(25,8,14,.7)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.textAlign = "center"; c.shadowColor = "rgba(20,6,10,.7)"; c.shadowBlur = 18;
  c.fillStyle = "#f6e0a0"; c.font = "92px 'IM Fell English', Georgia, serif"; c.fillText("TarotParrot", W / 2, 170);
  c.fillStyle = "#f3e8cf"; c.font = "italic 44px 'IM Fell English', Georgia, serif"; c.fillText("A little birdie told me.", W / 2, 236);
  c.font = "italic 52px 'IM Fell English', Georgia, serif"; c.fillStyle = "#fbf3e2";
  let y = wrapText(c, withQ && r.question ? `“${r.question}”` : SPREADS[r.spread].name, W / 2, 360, 900, 64, 3);
  // cards
  const n = Math.min(r.cards.length, 5), gap = 26, cw = n === 1 ? 420 : Math.min(300, (W - 120 - gap * (n - 1)) / n), ch = cw * 520 / 300, top = y + 40;
  const imgs = await Promise.all(r.cards.slice(0, n).map(cd => rasterize(ART.face(DECK[cd.id]), 300 * 2, 520 * 2).then(u => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = u; }))));
  const x0 = (W - (n * cw + (n - 1) * gap)) / 2;
  imgs.forEach((im, i) => {
    const x = x0 + i * (cw + gap); c.save(); c.shadowBlur = 30; c.shadowOffsetY = 12;
    if (r.cards[i].rev) { c.translate(x + cw / 2, top + ch / 2); c.rotate(Math.PI); c.translate(-(x + cw / 2), -(top + ch / 2)); }
    if (im) c.drawImage(im, x, top, cw, ch); else { c.fillStyle = "#efe2c2"; c.fillRect(x, top, cw, ch); }
    c.restore();
    c.fillStyle = "#f6e0a0"; c.font = `${n > 3 ? 26 : 32}px 'IM Fell English SC', Georgia, serif`;
    wrapText(c, SPREADS[r.spread].positions[i].t, x + cw / 2, top + ch + 46, cw + 10, 32, 2);
  });
  if (r.cards.length > n) { c.fillStyle = "#f3e8cf"; c.font = "italic 34px 'EB Garamond', Georgia, serif"; c.fillText(`+ ${r.cards.length - n} more cards`, W / 2, top + ch + 120); }
  y = top + ch + (r.cards.length > n ? 190 : 150);
  const a = answerReading(r, SPREADS[r.spread].positions);
  const verdict = withQ || !r.question ? a.verdict : a.verdict.replace(/^(His|Her|Their|Your [a-z]+'s) feelings:/, "The feelings:");
  c.fillStyle = "#f6e0a0"; c.font = "64px 'IM Fell English', Georgia, serif"; y = wrapText(c, verdict, W / 2, y + 30, 920, 74, 3);
  c.fillStyle = "#f3e8cf"; c.font = "38px 'EB Garamond', Georgia, serif";
  for (const line of a.lines) { const room = Math.floor((H - 190 - (y + 40)) / 52); if (room < 2) break; y = wrapText(c, line, W / 2, y + 40, 900, 52, room); }
  c.fillStyle = "#f6e0a0"; c.font = "italic 44px 'IM Fell English', Georgia, serif"; if (H - 200 - y > 90) c.fillText(parrotLine(r).replace(/^A little birdie told me: /, "The birdie says: "), W / 2, Math.min(y + 110, H - 190));
  c.fillStyle = "#f6e0a0"; c.font = "34px 'IM Fell English SC', Georgia, serif"; c.fillText("amarisct.github.io/TarotParot", W / 2, H - 90);
  return new Promise(res => cv.toBlob(res, "image/png"));
}
async function matchImage(f, withName) {
  const me = cosmicProfile(), mine = computeChart(me), theirs = friendChart(f);
  const s = synastry(mine, theirs, me.unknownTime, f.unknownTime), k = betweenCard(mine, theirs).card;
  const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  try { await Promise.all(["48px 'IM Fell English'", "italic 48px 'IM Fell English'", "48px 'IM Fell English SC'", "36px 'EB Garamond'"].map(x => document.fonts.load(x))); } catch (e) { /* fallback fonts */ }
  c.fillStyle = "#4a2330"; c.fillRect(0, 0, W, H);
  const cols = ["#7f2638", "#c2602e", "#d9a843", "#7a8a38", "#6f93ae", "#3d4c84", "#75497e", "#e08c70", "#66947f"];
  let sd = 4721; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  c.filter = "blur(70px)";
  for (let i = 0; i < 30; i++) { c.globalAlpha = .5 + rnd() * .4; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 180 + rnd() * 260, 160 + rnd() * 240, rnd() * 3, 0, 7); c.fill(); }
  c.filter = "none"; c.globalAlpha = 1; c.fillStyle = "rgba(25,8,14,.5)"; c.fillRect(0, 0, W, H);
  c.textAlign = "center"; c.shadowColor = "rgba(20,6,10,.7)"; c.shadowBlur = 18;
  c.fillStyle = "#f6e0a0"; c.font = "92px 'IM Fell English', Georgia, serif"; c.fillText("TarotParrot", W / 2, 170);
  c.fillStyle = "#fbf3e2"; c.font = "68px 'IM Fell English', Georgia, serif";
  let y = wrapText(c, withName ? `Me and ${f.name}` : "Me and my person", W / 2, 310, 920, 76, 2);
  c.font = "italic 46px 'IM Fell English', Georgia, serif"; y = wrapText(c, s.headline, W / 2, y + 20, 880, 58, 3);
  y += 30;
  for (const ar of s.areas) {
    c.font = "38px 'IM Fell English SC', Georgia, serif"; c.fillStyle = "#f6e0a0"; c.textAlign = "left"; c.fillText(ar.label(f.rel), 110, y);
    c.font = "38px 'EB Garamond', Georgia, serif"; c.fillStyle = "#f3e8cf"; c.textAlign = "right"; c.fillText(ar.word, W - 110, y);
    y += 68;
  }
  c.textAlign = "center";
  c.fillStyle = "#f6e0a0"; c.font = "40px 'IM Fell English SC', Georgia, serif"; c.fillText("The card between us", W / 2, y + 45);
  const top = y + 80, ch = Math.min(620, H - 270 - top), cw = ch * 300 / 520;
  const u = await rasterize(ART.face(k), 600, 1040);
  const im = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
  if (im) c.drawImage(im, (W - cw) / 2, top, cw, ch);
  c.fillStyle = "#fbf3e2"; c.font = "52px 'IM Fell English', Georgia, serif"; c.fillText(k.name, W / 2, top + ch + 70);
  c.fillStyle = "#f6e0a0"; c.font = "34px 'IM Fell English SC', Georgia, serif"; c.fillText("amarisct.github.io/TarotParot", W / 2, H - 70);
  return new Promise(res => cv.toBlob(res, "image/png"));
}
let shareBlob = null, shareURL = "", shareFriend = null;
async function openShare() {
  if (!shareFriend && !S.reading) return;
  $("#shareImg").removeAttribute("src"); $("#shareStatus").textContent = shareFriend ? "Painting your match…" : "Painting your reading…";
  $("#shareView").hidden = false; document.body.classList.add("modal-open");
  shareBlob = shareFriend ? await matchImage(shareFriend, $("#shareQ").checked) : await shareImage(S.reading, $("#shareQ").checked);
  if (shareURL) URL.revokeObjectURL(shareURL);
  shareURL = URL.createObjectURL(shareBlob); $("#shareImg").src = shareURL;
  const file = new File([shareBlob], "tarotparrot-reading.png", { type: "image/png" });
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  $("#shareNative").hidden = !canShare;
  $("#shareStatus").textContent = canShare ? "Share it straight to Instagram Stories, or save it." : "Press and hold the image to save it, or download it.";
  Sound.chime(true);
}
function closeShare() { $("#shareView").hidden = true; document.body.classList.remove("modal-open"); }
function shareLabels(text) {
  $("#shareQRow").lastChild.textContent = shareFriend ? " Show their name on the image" : " Show my question on the image";
  $("#shareView .vcount").textContent = text; $("#shareView").setAttribute("aria-label", text);
}
function openMatchShare(f) {
  shareFriend = f; $("#shareQ").checked = false; $("#shareQRow").hidden = false;
  shareLabels("Share your match"); countView("compatibility-shared"); openShare();
}
async function inviteFriend() {
  const url = "https://amarisct.github.io/TarotParot/#invite";
  countView("invite-sent");
  try {
    if (navigator.share) { await navigator.share({ title: "TarotParrot", text: "See how our birth charts line up 🦜", url }); return; }
    await navigator.clipboard.writeText(url); toast("Invite link copied");
  } catch (e) { if (!e || e.name !== "AbortError") toast(url); }
}
$("#shareBtn").addEventListener("click", () => { shareFriend = null; shareLabels("Share your reading"); $("#shareQ").checked = false; $("#shareQRow").hidden = !S.reading.question; openShare(); });
$("#shareQ").addEventListener("change", openShare);
$("#shareClose").addEventListener("click", closeShare);
$("#shareView").addEventListener("click", e => { if (e.target.id === "shareView") closeShare(); });
$("#shareNative").addEventListener("click", async () => {
  try { await navigator.share({ files: [new File([shareBlob], "tarotparrot-reading.png", { type: "image/png" })], title: "My TarotParrot reading" }); }
  catch (e) { if (e && e.name !== "AbortError") toast("Sharing isn't available here"); }
});
$("#shareDownload").addEventListener("click", () => {
  try { const a = document.createElement("a"); a.href = shareURL; a.download = "tarotparrot-reading.png"; document.body.appendChild(a); a.click(); a.remove(); }
  catch (e) { toast("Downloads aren't allowed here"); }
});

/* ---------- battery saver switch ---------- */
$("#still").checked = Still.on;
function applyStill() { document.body.classList.toggle("still", Still.on); if (Still.on) Sky.redraw(); else Sky.resume(); }
$("#still").addEventListener("change", e => { Still.on = e.target.checked; store.set("tp.still", Still.on); applyStill(); toast(Still.on ? "Background paused to save battery" : "Background moving again"); });
applyStill();

function setSound(v) { Sound.set(v); syncSoundBtn(); if (v) Sound.chirp(); toast(v ? "Sound on" : "Sound off"); }


/* ---------- one placement, explored ---------- */
let placeKey = null, placeFromChart = false;
function openPlacement(key, fromHash) {
  const p = cosmicProfile(); if (!p) return;
  const html = placementHTML(p, key); if (!html) return;
  placeFromChart = current === "cosmic" || current === "place";
  placeKey = key; $("#placeBody").innerHTML = html;
  $$("#placeBody .libface").forEach(el => { el.innerHTML = ART.face(DECK[+el.dataset.id]); });
  if (!fromHash && location.hash !== "#placement-" + key.toLowerCase()) history.pushState(null, "", "#placement-" + key.toLowerCase());
  go("place"); Sound.tap?.();
}
function closePlacement() { if (location.hash.startsWith("#placement-")) history.replaceState(null, "", location.pathname + location.search); go("cosmic"); }
$("#placeBody").addEventListener("click", e => {
  const pl = e.target.closest("[data-place]"); if (pl) { e.preventDefault(); openPlacement(pl.dataset.place); return; }
  if (e.target.closest("[data-back]")) { e.preventDefault(); closePlacement(); return; }
  const k = e.target.closest("[data-card]"); if (k) { openViewer([{ id: +k.dataset.card, both: true }], 0); return; }
  if (e.target.closest("#plcAddTime")) { cosmicEditing = true; closePlacement(); enterCosmic(); setTimeout(() => { $("#cTimeH").scrollIntoView({ block: "center" }); $("#cTimeH").focus(); }, 250); return; }
  if (e.target.closest("#plcAsk")) { const pt = placeKey === "ASC" ? "rising sign" : placeKey; go("ask"); $("#q").value = `What is my ${pt} asking of me right now?`; $("#q").focus(); }
});
function placeFromHash() {
  const m = location.hash.match(/^#placement-([a-z]+)$/);
  if (m) { const key = m[1] === "asc" ? "ASC" : m[1][0].toUpperCase() + m[1].slice(1); if (cosmicProfile()) openPlacement(key, true); }
  else if (current === "place") go("cosmic");
}
window.addEventListener("popstate", placeFromHash);

/* ---------- Friends: saved on this device only ---------- */
const FKEY = "tp.friends.v1";
const friends = () => { const l = store.get(FKEY, []); return Array.isArray(l) ? l : []; };
const RELATIONS = { friend: "Friend", partner: "Partner", crush: "Crush", family: "Family", work: "Coworker", other: "Someone else" };
let friendOpen = null, friendEditing = null, friendAdding = false;
const signTag = i => `${SIGN[i].glyph} ${SIGN[i].name}`;

function enterFriends() { friendOpen = null; friendEditing = null; friendAdding = false; renderFriends(); }
function showFriendForm(f) {
  friendEditing = f || null; friendAdding = true; friendOpen = null;
  renderFriends();
  $("#fName").value = f ? f.name : ""; $("#fRel").value = f ? f.rel : "friend";
  fDatePick.set(f ? f.date : ""); fTimePick.set(f && !f.unknownTime ? f.time : "");
  $("#fNoTime").checked = !!(f && f.unknownTime); fTimePick.disable($("#fNoTime").checked);
  $("#fPlace").value = f && f.place ? f.place.label : ""; $("#fErr").textContent = "";
  $("#friendForm").scrollIntoView({ block: "start" }); $("#fName").focus();
}
function renderFriends() {
  const list = friends(), me = cosmicProfile(), f = friendOpen && list.find(x => x.id === friendOpen);
  const formOpen = !f && (friendAdding || !list.length);
  $("#friendsHero").hidden = !!f;
  $("#friendForm").hidden = !formOpen;
  $("#fCancel").hidden = !list.length;
  $("#friendDetail").hidden = !f;
  $("#friendList").hidden = !!f || formOpen;
  if (f) { renderFriendDetail(f, me); return; }
  $("#friendDetail").innerHTML = "";
  let mine = null; if (me) try { mine = computeChart(me); } catch (e) { /* bad saved data */ }
  const setup = me ? "" : `<div class="panel setup"><h3>Start with your chart</h3><p>Compatibility compares two charts, so add your own birth details first. It takes about a minute and stays on this device.</p><div class="row left"><button class="btn primary small" type="button" data-go="cosmic">Set up my chart</button></div></div>`;
  $("#friendList").innerHTML = setup + `<ul class="friends">${list.map(x => {
    let sub = "", line = "";
    try { const ch = friendChart(x); sub = `${signTag(ch.placements[0].sign)} sun`; if (mine) line = synastry(mine, ch, me.unknownTime, x.unknownTime).headline; } catch (e) { /* bad saved data */ }
    return `<li><button type="button" class="panel friend" data-friend="${esc(x.id)}"><span class="fname">${esc(x.name)}</span><span class="fmeta">${RELATIONS[x.rel] || "Friend"} · ${sub}</span>${line ? `<span class="fline">${esc(line)}</span>` : ""}<span class="fgo" aria-hidden="true">›</span></button></li>`;
  }).join("")}</ul><div class="row left"><button class="btn primary small" type="button" id="fAdd">Add someone</button></div><p class="hint">Saved on this device only. Clearing your browser removes them.</p>`;
}
function renderFriendDetail(f, me) {
  const el = $("#friendDetail"), name = esc(f.name), back = `<div class="row left"><button class="btn ghost small" type="button" data-fback>‹ All friends</button></div>`;
  const actions = `<div class="row"><button class="btn ghost small" type="button" id="fEdit">Edit details</button><button class="btn ghost small" type="button" id="fDelete">Remove ${name}</button></div>`;
  let theirs, mine;
  try { theirs = friendChart(f); mine = me ? computeChart(me) : null; } catch (e) { el.innerHTML = back + `<p class="panel">Those birth details couldn't be read. Edit and save them again.</p>` + actions; return; }
  const big = (ch, who, unknown) => {
    const P = ch.placements, moon = P[1];
    return `<div class="panel pair"><p class="vlabel">${who}</p><p>☉︎ ${signTag(P[0].sign)}</p><p>☽︎ ${signTag(moon.sign)}${moon.uncertain ? " (or " + SIGN[moon.uncertain.find(s => s !== moon.sign)].name + ")" : ""}</p><p>${ch.asc != null ? "↑ " + signTag(ch.ascSign) : `<span class="hint">${unknown ? "Rising sign needs a birth time" : "Rising sign needs a birth city"}</span>`}</p></div>`;
  };
  if (!mine) {
    el.innerHTML = back + `<h2>You and ${name}</h2><div class="panel setup"><h3>Add your chart to compare</h3><p>${name} is saved. Add your own birth details to see how the two of you line up.</p><div class="row left"><button class="btn primary small" type="button" data-go="cosmic">Set up my chart</button></div></div><div class="pairs">${big(theirs, name, f.unknownTime)}</div>` + actions;
    return;
  }
  const s = synastry(mine, theirs, me.unknownTime, f.unknownTime), between = betweenCard(mine, theirs);
  const blend = [["Sun", 0, "Core selves"], ["Moon", 1, "Emotional needs"], ["Venus", 3, "Ways of caring"], ["Mars", 4, "Drive and temper"]].map(([k, i, what]) => {
    const a = SIGN[mine.placements[i].sign], b = SIGN[theirs.placements[i].sign];
    return `<li><b>${what}</b><span>You: ${a.name} ${k} · ${name}: ${b.name} ${k}</span><span class="hint">${a.element} and ${b.element}: ${EL_BLEND[elementBlend(a.element, b.element)]}.</span></li>`;
  }).join("");
  const item = c => `<article class="transit t-${c.tone > 0 ? "easy" : "hard"}"><p class="tglyph" aria-hidden="true">${c.a.glyph} ${c.asp.glyph} ${c.b.glyph}</p><div><h3>Your ${c.a.key === "ASC" ? "rising sign" : c.a.key} ${c.asp.word} ${name}'s ${c.b.key === "ASC" ? "rising sign" : c.b.key}</h3><p>${esc(c.text)}</p><p class="hint">${c.asp.key}, ${c.orb.toFixed(1)}° from exact</p></div></article>`;
  const rough = me.unknownTime || f.unknownTime;
  el.innerHTML = `${back}
<div><p class="eyebrow">${RELATIONS[f.rel] || "Friend"} · two charts side by side</p><h2>You and ${name}</h2></div>
<p class="friend-head">${esc(s.headline)}</p>
<div class="pairs">${big(mine, "You", me.unknownTime)}${big(theirs, name, f.unknownTime)}</div>
<div class="panel areas syn"><p class="vlabel">At a glance</p>${s.areas.map(a => `<div class="area"><span class="area-k">${a.label(f.rel)}</span><span class="meter m-${a.state === "up" ? "up" : a.state === "down" ? "down" : "even"}" aria-hidden="true"><i></i><i></i><i></i></span><span class="area-w">${a.word}</span></div>`).join("")}</div>
${s.easy.length ? `<div class="panel transits"><p class="vlabel">Where you click</p>${s.easy.map(item).join("")}</div>` : ""}
${s.hard.length ? `<div class="panel transits"><p class="vlabel">Where you may rub</p>${s.hard.map(item).join("")}</div>` : ""}
<div class="panel"><p class="vlabel">How your signs blend</p><ul class="blend">${blend}</ul></div>
<div class="panel between"><button type="button" class="between-card" id="fCard" aria-label="Open ${esc(between.card.name)}"><span class="libface">${ART.face(between.card)}</span></button><div><p class="vlabel">The card between you</p><h3>${esc(between.card.name)}</h3><p>${esc(between.card.upM)}</p><p class="hint">Drawn from the point halfway between your two Suns, so it stays the same for the two of you.</p></div></div>
<div class="row"><button class="btn primary" type="button" id="fSpread">Pull a connection spread</button><button class="btn ghost" type="button" id="fShare">Share our match</button><button class="btn ghost" type="button" id="fInvite">Invite ${name}</button></div>
<p class="symbolic">${rough ? "A birth time is missing, so read the Moon and rising sign loosely. " : ""}No chart can say whether two people will work. Use this to reflect and to start a conversation.</p>
<p class="hint center-t"><a href="compatibility.html">How compatibility is read</a></p>
${actions}`;
  $("#fShare").addEventListener("click", () => openMatchShare(f));
  $("#fInvite").addEventListener("click", inviteFriend);
  $("#fCard").addEventListener("click", () => openViewer([{ id: between.card.id, both: true }], 0));
}
function openFriend(id) {
  friendOpen = id; friendAdding = false;
  if (location.hash !== "#friend-" + id) history.pushState(null, "", "#friend-" + id);
  renderFriends(); window.scrollTo(0, 0); countView("compatibility-viewed");
}
function closeFriend() { if (location.hash.startsWith("#friend-")) history.replaceState(null, "", location.pathname + location.search); friendOpen = null; renderFriends(); window.scrollTo(0, 0); }
// back and forward move between the list and each comparison
window.addEventListener("popstate", () => {
  if (current !== "friends") return;
  friendOpen = location.hash.startsWith("#friend-") ? location.hash.slice(8) : null; friendAdding = false; friendEditing = null;
  renderFriends(); window.scrollTo(0, 0);
});
$("#fNoTime").addEventListener("change", e => fTimePick.disable(e.target.checked));
$("#fCancel").addEventListener("click", () => { friendAdding = false; friendEditing = null; renderFriends(); window.scrollTo(0, 0); });
$("#friendForm").addEventListener("submit", e => {
  e.preventDefault();
  const err = m => { $("#fErr").textContent = m; };
  const name = $("#fName").value.trim(), date = fDatePick.get(), unknownTime = $("#fNoTime").checked, time = fTimePick.get(), text = $("#fPlace").value.trim();
  if (!name) { $("#fName").focus(); return err("Add their name or a nickname."); }
  if (!date) return err("Add their birth date.");
  if (new Date(date) > new Date()) return err("That birth date is in the future. Check the year.");
  if (+date.slice(0, 4) < 1900) return err("Charts here work for birth dates from 1900 onward.");
  if (!unknownTime && !time) return err("Add their birth time, or tick “I don't know their birth time”.");
  const c = text ? findCity(text) : null;
  if (text && !c) return err("That city isn't on the list. Pick the nearest big city, or leave it blank.");
  if (!c && !unknownTime) return err("Add their birth city so the time can be placed, or tick “I don't know their birth time”.");
  const entry = { id: friendEditing ? friendEditing.id : Date.now().toString(36), name, rel: $("#fRel").value, date, time: unknownTime ? "" : time, unknownTime, place: c ? { label: c.label, lat: c.lat, lon: c.lon, tz: c.tz } : null };
  const list = friends(), at = list.findIndex(x => x.id === entry.id);
  if (at >= 0) list[at] = entry; else list.push(entry);
  if (!store.set(FKEY, list)) return err("This browser wouldn't save that. Check that private browsing is off.");
  if (at < 0) countView("friend-added");
  friendEditing = null; friendAdding = false; err("");
  Sound.chime(true); Haptic.buzz([12, 50, 18]);
  openFriend(entry.id);
});
$("#v-friends").addEventListener("click", e => {
  const b = e.target.closest("[data-friend]"); if (b) { openFriend(b.dataset.friend); return; }
  if (e.target.closest("[data-fback]")) { closeFriend(); return; }
  if (e.target.closest("#fAdd")) { showFriendForm(null); return; }
  const f = friendOpen && friends().find(x => x.id === friendOpen);
  if (!f) return;
  if (e.target.closest("#fEdit")) { showFriendForm(f); return; }
  if (e.target.closest("#fSpread")) { go("ask"); renderSpreadOpts("connection"); $("#q").value = `What helps my connection with ${f.name}?`; $("#q").focus(); return; }
  const d = e.target.closest("#fDelete");
  if (d) {
    if (!d.classList.contains("armed")) { d.classList.add("armed"); d.textContent = "Tap again to remove"; setTimeout(() => { d.classList.remove("armed"); d.textContent = "Remove " + f.name; }, 3000); return; }
    store.set(FKEY, friends().filter(x => x.id !== f.id)); toast("Removed"); closeFriend();
  }
});

/* ---------- Today: your daily horoscope ---------- */
function renderToday() {
  const now = new Date(), p = cosmicProfile(), el = $("#horoscope");
  $("#todayDate").textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  if (!p) {
    $("#h-home").textContent = "A little birdie told me.";
    el.innerHTML = `<div class="panel setup"><p class="eyebrow">Your daily horoscope</p><h3>Let the birdie read your chart</h3><p>Add your birth date, time and city once. Every day after, TarotParrot compares the sky to your own chart and tells you what it means for you, with a card to match.</p><div class="row left"><button class="btn primary" type="button" data-go="cosmic">Set up my chart</button><button class="btn ghost" type="button" data-go="ask">Ask the cards instead</button></div><p class="hint">Takes about a minute. Your birth details stay on this device.</p></div>`;
    return;
  }
  let h; try { h = dailyHoroscope(p, now); } catch (e) { el.innerHTML = ""; return; }
  const P = h.natal.placements, name = p.name ? esc(p.name) : "";
  $("#h-home").textContent = h.headline;
  const big = `${SIGN[P[0].sign].glyph} ${SIGN[P[0].sign].name} sun · ${SIGN[P[1].sign].glyph} ${SIGN[P[1].sign].name} moon${h.natal.asc != null ? ` · ${SIGN[h.natal.ascSign].glyph} ${SIGN[h.natal.ascSign].name} rising` : ""}`;
  el.innerHTML = `
<p class="for-you">${name ? `For ${name} · ` : ""}${big}</p>
<div class="dodont"><div class="panel"><p class="vlabel">Do</p><ul>${h.dos.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div><div class="panel"><p class="vlabel">Don't</p><ul>${h.donts.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div></div>
<div class="panel areas"><p class="vlabel">Your day at a glance</p>${h.areas.map(a => `<div class="area"><span class="area-k">${a.label}</span><span class="meter m-${a.state}" aria-hidden="true"><i></i><i></i><i></i></span><span class="area-w">${esc(a.word)}${a.mixed ? " · mixed" : ""}</span></div>`).join("")}</div>
${h.transits.length ? `<div class="panel transits"><p class="vlabel">What's happening in your chart today</p>${h.transits.map(t => `<article class="transit t-${t.tone > 0 ? "easy" : t.tone < 0 ? "hard" : "neutral"}"><p class="tglyph" aria-hidden="true">${t.glyph}</p><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><p class="hint">${esc(t.detail)}</p></div></article>`).join("")}</div>` : ""}
${h.themes.length ? `<details class="panel themes"><summary>Big themes right now</summary><p class="hint">Slow-moving planets shape the background of your weeks and months.</p>${h.themes.map(t => `<article class="transit t-${t.tone > 0 ? "easy" : t.tone < 0 ? "hard" : "neutral"}"><p class="tglyph" aria-hidden="true">${t.glyph}</p><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><p class="hint">${esc(t.detail)}</p></div></article>`).join("")}</details>` : ""}
<p class="symbolic">Astrology is symbolic: use it to reflect, not to decide for you.</p>`;
}
function renderSkyNow() {
  let s; try { s = skyToday(); } catch (e) { $("#skyNow").innerHTML = ""; return; }
  $("#skyNow").innerHTML = `<p class="eyebrow">The sky today</p>${s.mercuryRx ? `<p class="alert">Mercury is retrograde. Back up your files, reread messages, and give plans extra room.</p>` : ""}<ul class="skylist">${s.sky.map(pl => `<li><span class="pg">${pl.glyph}</span><b>${pl.label}</b><span>${SIGN[pl.sign].glyph} ${SIGN[pl.sign].name} ${Math.floor(pl.deg)}°${pl.retro ? ' <abbr title="retrograde">℞</abbr>' : ""}</span></li>`).join("")}</ul>${s.retros.length ? `<p class="hint">Retrograde now: ${s.retros.map(r => r.label).join(", ")}. Retrogrades are times to review and redo rather than start fresh.</p>` : ""}`;
}


/* ---------- Year ahead ---------- */
const yearToShow = (now = new Date()) => now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();
const fmtDay = d => d.toLocaleDateString([], { month: "short", day: "numeric" });
const fmtRange = (a, b) => `${fmtDay(a)} to ${fmtDay(b)}`;
const PLANET_GLYPH = Object.fromEntries(PLANETS.map(p => [p.key, p.glyph]));
const monthLong = (m, y) => new Date(y, m, 15).toLocaleDateString([], { month: "long" });
function renderYearEntry() {
  const yr = yearToShow(), el = $("#yearEntry"); if (!el) return;
  el.innerHTML = `<p class="eyebrow">New · ${yr}</p><h3>Your year ahead</h3><p>${cosmicProfile() ? "Twelve cards, the big themes your chart may meet, and the dates to know." : "Eclipses, Mercury retrograde, new and full moons, plus your own twelve month cards when you add your chart."}</p><div class="row left"><button class="btn ghost small" type="button" data-go="year">Open ${yr}</button></div>`;
}
function enterYear() { renderYear(); }
function renderYear() {
  const yr = yearToShow(), p = cosmicProfile(); let sky, mine = null;
  $("#h-year").textContent = `Your ${yr}`;
  try { sky = yearSky(yr); if (p) mine = yearAhead(p, yr); } catch (e) { $("#yearBody").innerHTML = `<p class="hint">The sky could not be worked out on this device.</p>`; return; }
  const sg = i => `${SIGN[i].glyph} ${SIGN[i].name}`;
  const rx = sky.retros.filter(r => ["Mercury", "Venus", "Mars"].includes(r.key) && r.to);
  const keyDates = [
    ...sky.eclipses.map(e => ({ when: e.when, glyph: e.kind === "solar" ? "☉" : "☽", text: `${e.kind === "solar" ? "Solar" : "Lunar"} eclipse (${e.detail}) in ${sg(e.sign)}` })),
    ...rx.map(r => ({ when: r.from, glyph: PLANET_GLYPH[r.key] + " ℞", text: `${r.key} retrograde, ${fmtRange(r.from, r.to)}` })),
    ...sky.ingresses.filter(i => ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"].includes(i.key)).map(i => ({ when: i.when, glyph: PLANET_GLYPH[i.key], text: `${i.key} moves into ${sg(i.sign)}${i.retro ? " (backing into it)" : ""}` }))
  ].sort((a, b) => a.when - b.when);
  const py = p && p.date ? personalYearNumber(p.date, yr) : null;
  let html = "";
  if (!p) html += `<div class="panel setup"><p class="eyebrow">Make it yours</p><h3>Add your chart for twelve personal cards</h3><p>The calendar below is the same for everyone. Add your birth date, time and city once and TarotParrot also draws a card for each month and shows which slow planets may touch your own chart.</p><div class="row left"><button class="btn primary small" type="button" data-go="cosmic">Add my birth details</button></div></div>`;
  if (mine) {
    const yc = yearCard(p.date, yr);
    html += `<div class="panel yr-head"><p class="eyebrow">${p.name ? esc(p.name) + "'s" : "Your"} ${yr}</p><h3>${esc(PYEAR[py][0])}</h3><p>${esc(PYEAR[py][1])}</p><p class="hint">Personal year ${py}, from your birthday and the year.${yc ? ` Your year card is ${esc(yc.name)}.` : ""}</p></div>`;
    if (mine.big.length) html += `<div class="panel transits"><p class="vlabel">Big themes in your chart</p><p class="hint">Slow planets move for months, so these are weather, not events. Dates show when the contact is close.</p>${mine.big.map(t => `<article class="transit t-${t.tone > 0 ? "easy" : t.tone < 0 ? "hard" : "neutral"}"><p class="tglyph" aria-hidden="true">${t.glyph}</p><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><p class="hint">Closest around ${fmtDay(t.exact)} · in range ${fmtRange(t.from, t.to)}</p></div></article>`).join("")}</div>`;
    html += `<div class="panel yr-months"><p class="vlabel">A card for each month</p><p class="hint">Drawn from your birth details and the year, so they stay the same each time you look. Tap one to read it.</p><ul class="yr-grid">${mine.months.map(m => `<li><button type="button" class="yr-card" data-i="${m.m}"><span class="yr-face libface" style="${m.reversed ? "transform:rotate(180deg)" : ""}" data-id="${m.card}"></span><b>${monthLong(m.m, yr)}</b><small>${esc(DECK[m.card].name)}${m.reversed ? " ⟲" : ""}</small></button></li>`).join("")}</ul></div>`;
  }
  html += `<div class="panel yr-dates"><p class="vlabel">Dates worth knowing</p><ul class="yr-list">${keyDates.map(k => `<li><span class="pg" aria-hidden="true">${k.glyph}</span><span><b>${fmtDay(k.when)}</b> ${esc(k.text)}</span></li>`).join("")}</ul><p class="hint">Times follow your device's clock. A retrograde is an optical effect of the planets' orbits; in astrology it is read as a time to review, revise and slow down.</p></div>`;
  const byMonth = Array.from({ length: 12 }, (_, m) => sky.moons.filter(x => x.when.getFullYear() === yr && x.when.getMonth() === m));
  html += `<details class="panel"><summary>New and full moons</summary><ul class="yr-list">${sky.moons.map(m => `<li><span class="pg" aria-hidden="true">${m.kind === "new" ? "●" : "○"}</span><span><b>${fmtDay(m.when)}</b> ${m.kind === "new" ? "New" : "Full"} Moon in ${sg(m.sign)}</span></li>`).join("")}</ul><p class="hint">New moons suit beginnings and intentions; full moons suit noticing what has come to light.</p></details>`;
  html += `<p class="symbolic">Astrology is symbolic: use it to reflect, not to decide for you. ${yr === 2027 ? ` <a href="year-ahead-2027.html">Read the 2027 sky calendar as a page</a>.` : ""}</p>`;
  $("#yearBody").innerHTML = html;
  if (mine) {
    YEAR_DECK = mine.months.map(m => ({ id: m.card, pos: { t: `${monthLong(m.m, yr)} ${yr}`, d: m.reversed ? "Shown reversed: a gentler lens on this card, where its lesson asks for patience." : "The card for your month." }, rev: m.reversed }));
    $$("#yearBody .libface").forEach(el => { el.innerHTML = ART.face(DECK[+el.dataset.id]); });
  }
}
let YEAR_DECK = [];
$("#yearBody").addEventListener("click", e => {
  const c = e.target.closest(".yr-card"); if (c && YEAR_DECK.length) openViewer(YEAR_DECK, +c.dataset.i);
});

/* ---------- cosmic profile ---------- */
const CKEY = "tp.cosmic.v1";
const cosmicProfile = () => store.get(CKEY, null);
let cosmicEditing = false;
$("#cityList").innerHTML = CITIES.map(c => `<option value="${esc(c.label)}"></option>`).join("");
try { let zones = []; try { zones = Intl.supportedValuesOf("timeZone"); } catch (e) { /* older browsers */ } zones = [...new Set(zones.concat(CITIES.map(c => c.tz)))].sort(); $("#cTz").innerHTML = zones.map(z => `<option value="${esc(z)}">${esc(z.replace(/_/g, " "))}</option>`).join(""); } catch (e) { /* ignore */ }
try { $("#cTz").value = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
$("#cManualBtn").addEventListener("click", () => { $("#cManual").hidden = false; $("#cLat").focus(); });
$("#cNoTime").addEventListener("change", e => { cTimePick.disable(e.target.checked); });
function findCity(text) {
  const q = text.trim().toLowerCase(); if (!q) return null;
  return CITIES.find(c => c.label.toLowerCase() === q) || CITIES.find(c => c.name.toLowerCase() === q) || CITIES.find(c => c.label.toLowerCase().startsWith(q)) || null;
}
function enterCosmic() {
  const p = cosmicProfile();
  if (!p || cosmicEditing) {
    $("#cosmicForm").hidden = false; $("#cosmicResult").hidden = true; $("#cosmicIntro").hidden = false; $("#v-cosmic > .hero").hidden = false;
    $("#cCancel").hidden = !p;
    if (p) {
      $("#cName").value = p.name || ""; cDatePick.set(p.date); cTimePick.set(p.time || ""); $("#cNoTime").checked = !!p.unknownTime; cTimePick.disable(!!p.unknownTime);
      if (p.place.manual) { $("#cManual").hidden = false; $("#cPlace").value = ""; $("#cLat").value = p.place.lat; $("#cLon").value = p.place.lon; $("#cTz").value = p.place.tz; }
      else $("#cPlace").value = p.place.label;
    } else if (savedBday) cDatePick.set(savedBday);
    return;
  }
  $("#cosmicForm").hidden = true; $("#cosmicIntro").hidden = true; $("#cosmicResult").hidden = false; $("#v-cosmic > .hero").hidden = true;
  renderCosmic(p);
}
$("#cCancel").addEventListener("click", () => { cosmicEditing = false; enterCosmic(); });
$("#cosmicForm").addEventListener("submit", e => {
  e.preventDefault();
  const err = m => { $("#cErr").textContent = m; };
  const date = cDatePick.get(), unknownTime = $("#cNoTime").checked, time = cTimePick.get();
  if (!$("#cName").value.trim()) { $("#cName").focus(); return err("Add your name."); }
  if (!date) return err("Add your birth date.");
  if (new Date(date) > new Date()) return err("That birth date is in the future. Check the year.");
  if (+date.slice(0, 4) < 1900) return err("Charts here work for birth dates from 1900 onward.");
  if (!unknownTime && !time) return err("Add your birth time, or tick “I don't know my birth time”.");
  let place = null;
  if (!$("#cManual").hidden && $("#cLat").value !== "" && $("#cLon").value !== "") {
    const lat = +$("#cLat").value, lon = +$("#cLon").value;
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return err("Latitude must be between -90 and 90, and longitude between -180 and 180.");
    place = { label: `${lat.toFixed(2)}, ${lon.toFixed(2)}`, lat, lon, tz: $("#cTz").value, manual: true };
  } else {
    const c = findCity($("#cPlace").value);
    if (!c) return err($("#cPlace").value.trim() ? "That city isn't on the list. Pick the nearest big city, or enter it yourself." : "Add the city you were born in.");
    place = { label: c.label, lat: c.lat, lon: c.lon, tz: c.tz };
  }
  err("");
  const p = { name: $("#cName").value.trim(), date, time: unknownTime ? "" : time, unknownTime, place };
  store.set(CKEY, p);
  if (!savedBday) { savedBday = date; savePrefs(); showBirthday(); }
  cosmicEditing = false; Sound.chime(); Haptic.buzz([15, 50, 20]);
  enterCosmic(); window.scrollTo(0, 0); toast("Your chart is ready. Your daily horoscope is on Today.");
});
function chartWheel(ch) {
  const C = 170, R1 = 160, R2 = 128, R3 = 92, base = ch.asc != null ? ch.asc : 0;
  // longitude → screen angle: the rising degree sits at 9 o'clock, the zodiac runs counter-clockwise
  const xy = (lon, r) => { const a = Math.PI - (lon - base) * Math.PI / 180; return [C + r * Math.cos(a), C - r * Math.sin(a)]; };
  const ELC = { Fire: "rgba(201,96,46,.30)", Earth: "rgba(122,138,56,.30)", Air: "rgba(111,147,174,.30)", Water: "rgba(117,73,126,.32)" };
  let s = `<svg class="wheel" viewBox="0 0 340 340" role="img" aria-label="Birth chart wheel"><circle cx="${C}" cy="${C}" r="${R1}" fill="rgba(30,12,20,.55)" stroke="#d9b45e" stroke-width="1.5"/>`;
  for (let i = 0; i < 12; i++) {
    const a0 = i * 30, a1 = a0 + 30, [x0, y0] = xy(a0, R1), [x1, y1] = xy(a1, R1), [x2, y2] = xy(a1, R2), [x3, y3] = xy(a0, R2);
    s += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${R1} ${R1} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${R2} ${R2} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}Z" fill="${ELC[SIGN[i].element]}" stroke="rgba(217,180,94,.55)" stroke-width=".8"/>`;
    const [gx, gy] = xy(a0 + 15, (R1 + R2) / 2);
    s += `<text x="${gx.toFixed(1)}" y="${(gy + 6).toFixed(1)}" text-anchor="middle" font-size="17" fill="#f6e0a0">${SIGN[i].glyph}</text>`;
  }
  s += `<circle cx="${C}" cy="${C}" r="${R2}" fill="none" stroke="#d9b45e" stroke-width="1"/><circle cx="${C}" cy="${C}" r="${R3 - 26}" fill="none" stroke="rgba(217,180,94,.45)" stroke-width=".8"/>`;
  if (ch.asc != null) {
    const [ax, ay] = xy(ch.asc, R1 + 2), [dx, dy] = xy(ch.asc + 180, R1 + 2);
    s += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke="#f6e0a0" stroke-width="1.2"/><text x="${(ax + 2).toFixed(1)}" y="${(ay - 6).toFixed(1)}" font-size="11" fill="#f6e0a0" font-family="IM Fell English SC, Georgia, serif">ASC</text>`;
    const [mx, my] = xy(ch.mc, R1 + 2), [ix, iy] = xy(ch.mc + 180, R1 + 2);
    s += `<line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${ix.toFixed(1)}" y2="${iy.toFixed(1)}" stroke="rgba(246,224,160,.55)" stroke-width="1" stroke-dasharray="3 3"/>`;
  }
  // planets, nudged apart when they sit close together
  const pts = ch.placements.map(p => ({ p, lon: p.lon })).sort((a, b) => a.lon - b.lon);
  pts.forEach((o, i) => { o.r = R3; if (i && Math.abs(o.lon - pts[i - 1].lon) < 9) o.r = pts[i - 1].r === R3 ? R3 - 20 : R3; });
  pts.forEach(o => {
    const [px, py] = xy(o.lon, o.r), [tx, ty] = xy(o.lon, R2);
    s += `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${xy(o.lon, R2 - 7)[0].toFixed(1)}" y2="${xy(o.lon, R2 - 7)[1].toFixed(1)}" stroke="#f6e0a0" stroke-width="1.2"/>`;
    s += `<text x="${px.toFixed(1)}" y="${(py + 6).toFixed(1)}" text-anchor="middle" font-size="17" fill="#fbf3e2"><title>${o.p.label} in ${SIGN[o.p.sign].name}</title>${o.p.glyph}</text>`;
  });
  return s + `<text x="${C}" y="${C + 5}" text-anchor="middle" font-size="12" fill="#e6d6b2" font-family="IM Fell English SC, Georgia, serif">${ch.asc != null ? "" : "noon chart"}</text></svg>`;
}
let COSMIC_DECK = [];
function renderCosmic(p) {
  const ch = computeChart(p), P = ch.placements, sun = P[0], moon = P[1];
  const who = p.name ? `${esc(p.name)}'s` : "Your";
  const born = new Date(p.date + "T12:00:00").toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" });
  const big = [
    { k: "Sun", glyph: sun.glyph, sign: SIGN[sun.sign], line: `At your core you are ${SIGN[sun.sign].core}.`, card: DECK[SIGN[sun.sign].card] },
    { k: "Moon", glyph: moon.glyph, sign: SIGN[moon.sign], line: moon.uncertain ? `Your moon was moving from ${SIGN[moon.uncertain[0]].name} into ${SIGN[moon.uncertain[1]].name} on the day you were born, so it depends on your birth time. In ${SIGN[moon.sign].name}, you'd need ${SIGN[moon.sign].need}.` : `Emotionally, you need ${SIGN[moon.sign].need}.`, card: DECK[SIGN[moon.sign].card] },
    ch.asc != null ? { k: "Rising", glyph: "↑", sign: SIGN[ch.ascSign], line: `People first meet you as ${SIGN[ch.ascSign].mask}.`, card: DECK[SIGN[ch.ascSign].card] } : null
  ].filter(Boolean);
  const els = ["Fire", "Earth", "Air", "Water"], modes = ["Cardinal", "Fixed", "Mutable"];
  const topEl = els.slice().sort((a, b) => (ch.elements[b] || 0) - (ch.elements[a] || 0))[0];
  const EL_LINE = { Fire: "Fire leads your chart: you run on passion, courage and momentum.", Earth: "Earth leads your chart: you're grounded, practical and steady.", Air: "Air leads your chart: you live in ideas, words and connection.", Water: "Water leads your chart: you feel deeply and trust your intuition." };
  COSMIC_DECK = [];
  if (ch.asc != null) COSMIC_DECK.push({ key: "ASC", id: decanCard(ch.asc).id, pos: { t: `Rising in ${SIGN[ch.ascSign].name}`, d: `${fmtDeg(ch.asc % 30)}, how you meet the world` } });
  P.forEach(pl => COSMIC_DECK.push({ key: pl.key, id: decanCard(pl.lon).id, pos: { t: `${pl.label} in ${SIGN[pl.sign].name}`, d: `${fmtDeg(pl.deg)}${pl.retro ? ", retrograde" : ""}: ${pl.rules}` } }));
  // which of your lifelong cards today's sky is touching
  const lit = {}; try { dailyHoroscope(p, new Date()).transits.slice(0, 3).forEach(t => { if (!lit[t.nkey]) lit[t.nkey] = `${t.tlabel} ${t.verb} it today`; }); } catch (e) {}
  COSMIC_DECK.forEach(c => { if (lit[c.key]) { c.today = lit[c.key]; c.pos = { ...c.pos, d: c.pos.d + ` · Active today: ${lit[c.key]}.` }; } });
  const litN = COSMIC_DECK.filter(c => c.today).length;
  $("#cosmicResult").innerHTML = `
<div class="cosmic-head"><p class="eyebrow">${esc(born)}${p.unknownTime ? "" : " · " + esc(p.time)} · ${esc(p.place.label)}</p><h2>${who} cosmic profile</h2></div>
<div class="bigthree">${big.map(b => `<article class="panel big"><p class="big-k">${b.glyph} ${b.k}</p><h3>${b.sign.glyph} ${b.sign.name}</h3><p>${esc(b.line)}</p><p><a class="plc-link" href="#placement-${b.k === "Rising" ? "asc" : b.k.toLowerCase()}" data-place="${b.k === "Rising" ? "ASC" : b.k}">Explore your ${b.k === "Rising" ? "rising sign" : b.k} ›</a></p><p class="hint">${b.sign.element} · ${b.sign.mode} · ruled by ${b.sign.ruler} · tarot: <button type="button" class="link" data-card="${b.card.id}">${b.card.name}</button></p></article>`).join("")}</div>
${p.unknownTime ? `<p class="hint center-t">Add your birth time to see your rising sign and houses.</p>` : ""}
<section class="panel wheel-panel"><div class="wheel-wrap">${chartWheel(ch)}</div>
<div class="balance"><p class="vlabel">Your elements</p>${els.map(e => `<div class="bar"><span>${e}</span><i style="--w:${((ch.elements[e] || 0) / 7 * 100).toFixed(0)}%"></i><b>${ch.elements[e] || 0}</b></div>`).join("")}
<p class="vlabel">Your modes</p>${modes.map(m => `<div class="bar"><span>${m}</span><i style="--w:${((ch.modes[m] || 0) / 7 * 100).toFixed(0)}%"></i><b>${ch.modes[m] || 0}</b></div>`).join("")}
<p class="hint">${EL_LINE[topEl]} Counted from the Sun through Saturn.</p></div></section>
<section class="panel"><h2>Your placements</h2><p class="hint">Tap any placement to explore what it means for you.</p><div class="ptable" role="table" aria-label="Planet placements">
${ch.asc != null ? `<a class="prow plink" role="row" href="#placement-asc" data-place="ASC"><span role="cell" class="pg">↑</span><span role="cell"><b>Rising</b></span><span role="cell">${SIGN[ch.ascSign].glyph} ${SIGN[ch.ascSign].name} ${fmtDeg(ch.asc % 30)}</span><span role="cell" class="ph">1st house</span><span role="cell" class="pmean">You meet the world ${SIGN_STYLE[SIGN[ch.ascSign].name]}.<span class="pmore">Explore ›</span></span></a>` : ""}
${P.map(pl => `<a class="prow plink" role="row" href="#placement-${pl.key.toLowerCase()}" data-place="${pl.key}"><span role="cell" class="pg">${pl.glyph}</span><span role="cell"><b>${pl.label}</b>${pl.retro ? ' <abbr title="retrograde">℞</abbr>' : ""}</span><span role="cell">${SIGN[pl.sign].glyph} ${SIGN[pl.sign].name} ${fmtDeg(pl.deg)}</span><span role="cell" class="ph">${pl.house != null ? ORDINAL[pl.house] + " house" : ""}</span><span role="cell" class="pmean">${esc(pl.label)} shapes ${pl.rules}. In ${SIGN[pl.sign].name}, that looks ${SIGN[pl.sign].mask}${pl.house != null ? `, focused on ${HOUSES[pl.house]}` : ""}.<span class="pmore">Explore ›</span></span></a>`).join("")}
</div><p class="hint">Houses use the whole-sign system, counted from your rising sign.</p></section>
<section class="panel"><div class="cdeck-head"><h2>Your cosmic deck</h2><span class="chip life">Yours for life</span></div>
<p>These are the cards written into your birth chart. Each planet sat in a 10° slice of the zodiac when you were born, and the classic Golden Dawn tradition pairs every slice with a tarot card. Because they come from the moment you were born, these cards never change. Think of them as the deck you were born holding.</p>
<div class="deck-kinds"><p><b>Cosmic deck</b><span>Your birth cards. The same every day, for life.</span></p><p><b>Card of the day</b><span>New every day, drawn from today's sky, where you are and your touch.</span></p><p><b>Readings</b><span>Shuffled fresh each time you ask a question.</span></p></div>
${litN ? `<p class="lit-note"><span class="dot" aria-hidden="true"></span>So it isn't today's deck, but today's sky is touching ${litN === 1 ? "one of these cards" : litN + " of these cards"}. ${litN === 1 ? "It glows" : "They glow"} below. Those are the parts of you that are most switched on today.</p>` : `<p class="lit-note">So it isn't today's deck. Today's sky is quiet around your birth cards. Check back tomorrow, or <button type="button" class="link" data-go="home">see today's card</button>.</p>`}
<ul class="cdeck">${COSMIC_DECK.map((c, i) => `<li><button type="button" class="cdcard${c.today ? " lit" : ""}" data-i="${i}"${c.today ? ` aria-label="${esc(c.pos.t + ", " + DECK[c.id].name + ". Active today: " + c.today)}"` : ""}><span class="libface" data-id="${c.id}"></span>${c.today ? `<span class="todaytag">Today</span>` : ""}<span class="libname">${esc(c.pos.t)}</span><span class="libkw">${esc(DECK[c.id].name)}</span></button></li>`).join("")}</ul>
<div class="row left"><button class="btn ghost small" type="button" data-go="home">See today's card of the day</button></div></section>
<section class="panel"><p class="eyebrow">New</p><h2>Your year ahead</h2><p>Twelve cards, the big themes your chart may meet and the dates to know.</p><div class="row left"><button class="btn ghost small" type="button" data-go="year">Open your year ahead</button></div></section>
<div class="row"><button class="btn ghost" type="button" id="cEdit">Edit birth details</button><button class="btn ghost" type="button" id="cDelete">Delete profile</button><button class="btn primary" type="button" data-go="ask">Ask the cards</button></div>
<p class="hint center-t">Your birth details and chart stay on this device and are never sent anywhere.</p>`;
  $$("#cosmicResult .libface").forEach(el => { if (libObs) libObs.observe(el); else el.innerHTML = ART.face(DECK[+el.dataset.id]); });
}
$("#cosmicResult").addEventListener("click", e => {
  const pl = e.target.closest("[data-place]"); if (pl) { e.preventDefault(); openPlacement(pl.dataset.place); return; }
  const c = e.target.closest(".cdcard"); if (c) { openViewer(COSMIC_DECK, +c.dataset.i); return; }
  const k = e.target.closest("[data-card]"); if (k) { openViewer([{ id: +k.dataset.card, both: true }], 0); return; }
  if (e.target.closest("#cEdit")) { cosmicEditing = true; enterCosmic(); window.scrollTo(0, 0); return; }
  const d = e.target.closest("#cDelete");
  if (d) {
    if (!d.classList.contains("armed")) { d.classList.add("armed"); d.textContent = "Tap again to delete"; setTimeout(() => { d.classList.remove("armed"); d.textContent = "Delete profile"; }, 3000); return; }
    try { localStorage.removeItem(CKEY); } catch (err) { /* ignore */ }
    toast("Cosmic profile deleted"); cosmicEditing = false; enterCosmic();
  }
});
function renderCosmicSummary() {
  const p = cosmicProfile(), el = $("#cosmicSummary");
  if (!p) { el.innerHTML = `<p class="eyebrow">New · Astrology</p><h3>Meet your cosmic profile</h3><p>Add your birth date, time and city to see your sun, moon and rising signs, your birth chart and the tarot card behind every planet.</p><div class="row left"><button class="btn ghost small" type="button" data-go="cosmic">Create my cosmic profile</button></div>`; return; }
  let ch; try { ch = computeChart(p); } catch (e) { el.innerHTML = ""; return; }
  const P = ch.placements;
  el.innerHTML = `<p class="eyebrow">${p.name ? esc(p.name) + "'s" : "Your"} big three</p><div class="b3">
<span><small>☉︎ Sun</small>${SIGN[P[0].sign].glyph} ${SIGN[P[0].sign].name}</span><span><small>☽︎ Moon</small>${SIGN[P[1].sign].glyph} ${SIGN[P[1].sign].name}</span>${ch.asc != null ? `<span><small>↑ Rising</small>${SIGN[ch.ascSign].glyph} ${SIGN[ch.ascSign].name}</span>` : ""}</div>
<div class="row left"><button class="btn ghost small" type="button" data-go="cosmic">See your chart and cosmic deck</button></div>`;
}
function renderMoonToday() {
  const now = new Date(), m = moonInfo(now);
  let msign = "";
  try { msign = SIGN[Math.floor(norm(Astronomy.EclipticGeoMoon(Astronomy.MakeTime(now)).lon) / 30)].name; } catch (e) { /* ignore */ }
  const ms = moonSpreadNow();
  $("#moonToday").innerHTML = `<p class="eyebrow">The moon today</p><h3>${moonName(m.name)}${msign ? ` in ${msign}` : ""}</h3><p>${Math.round(m.illum * 100)}% lit. ${MOON_TEXT[m.idx].charAt(0).toUpperCase() + MOON_TEXT[m.idx].slice(1)}.</p>${ms ? `<div class="row left"><button class="btn ghost small" type="button" id="moonSpreadBtn" data-spread="${ms}">Try the ${SPREADS[ms].name}</button></div>` : ""}`;
}
$("#moonToday").addEventListener("click", e => {
  const b = e.target.closest("#moonSpreadBtn"); if (!b) return;
  go("ask"); renderSpreadOpts(b.dataset.spread);
});

$("#soundBtn").addEventListener("click", () => setSound(!Sound.on));
$("#setSound").addEventListener("change", e => setSound(e.target.checked));
$("#setVibe").checked = Vibe.on;
$("#setVibe").addEventListener("change", e => { Vibe.on = e.target.checked; store.set("tp.vibe", Vibe.on); if (Vibe.on) Haptic.buzz([15, 40, 15]); toast(Vibe.on ? "Vibration on" : "Vibration off"); });
function applyDetail() { document.body.classList.toggle("short", !Detail.on); $$('input[name="detail"]').forEach(x => { x.checked = (x.value === "detailed") === Detail.on; }); }
$$('input[name="detail"]').forEach(x => x.addEventListener("change", () => { Detail.on = x.value === "detailed"; store.set("tp.detail", Detail.on); applyDetail(); }));
applyDetail();
syncSoundBtn();
$("#lede").textContent = COPY.lede;
$("#shuffleInstr").textContent = COPY.instr;
$("#lTouch").textContent = COPY.l1;
$("#lMotion").textContent = COPY.l2;
$("#installBtn").textContent = COPY.install;
updateJCount();
setTab("home");
enterHome();
// links from the website can open a tab directly
if (location.hash === "#invite") {
  history.replaceState(null, "", location.pathname + location.search);
  go("friends"); showFriendForm(null); $("#inviteNote").hidden = false; countView("invite-opened");
}
else if (location.hash === "#friends") go("friends"); else if (location.hash === "#year") go("year"); else if (location.hash === "#chart") go("cosmic"); else if (location.hash.startsWith("#friend-")) history.replaceState(null, "", location.pathname + location.search);
if (location.hash.startsWith("#placement-")) placeFromHash();
})();
