/* ===== Today: daily horoscope from today's sky against your own birth chart ===== */
const ASPECTS = [
  { key: "conjunction", angle: 0, orb: 6, glyph: "☌", verb: "meets", tone: 0 },
  { key: "sextile", angle: 60, orb: 3, glyph: "⚹", verb: "opens a door for", tone: 1 },
  { key: "square", angle: 90, orb: 4.5, glyph: "□", verb: "squares", tone: -1 },
  { key: "trine", angle: 120, orb: 4.5, glyph: "△", verb: "flows with", tone: 1 },
  { key: "opposition", angle: 180, orb: 5, glyph: "☍", verb: "opposes", tone: -1 }
];
// a conjunction feels like the planet that arrives: gentle planets soothe, hard ones press
const CONJ_TONE = { Sun: 1, Moon: 0, Mercury: 0, Venus: 1, Mars: -1, Jupiter: 1, Saturn: -1, Uranus: -1, Neptune: 0, Pluto: -1 };
const T_WEIGHT = { Moon: 1.6, Sun: 1.2, Mercury: 1.15, Venus: 1.25, Mars: 1.35, Jupiter: 1.7, Saturn: 2, Uranus: 1.8, Neptune: 1.6, Pluto: 1.9 };
const FAST = new Set(["Moon", "Sun", "Mercury", "Venus", "Mars"]);
const N_WEIGHT = { Sun: 1.5, Moon: 1.4, ASC: 1.4, MC: 1.2, Venus: 1.25, Mars: 1.1, Mercury: 1.1, Jupiter: .75, Saturn: .85, Uranus: .55, Neptune: .55, Pluto: .55 };
const T_ENERGY = {
  Sun: "The spotlight", Moon: "Today's mood", Mercury: "A busy mind", Venus: "Sweetness", Mars: "A rush of heat",
  Jupiter: "A lucky streak", Saturn: "A test of patience", Uranus: "Sudden change", Neptune: "A dreamy haze", Pluto: "Deep change"
};
const N_TARGET = {
  Sun: "your sense of self", Moon: "your feelings", Mercury: "the way you think and talk", Venus: "your love life and pleasures",
  Mars: "your drive and temper", Jupiter: "your optimism", Saturn: "your sense of duty", Uranus: "your need for freedom",
  Neptune: "your imagination", Pluto: "your inner power", ASC: "how you come across", MC: "your work and reputation"
};
const N_LABEL = { ASC: "rising sign", MC: "career point" };
const ADVICE = {
  Sun: [["Step forward and let yourself be seen.", "Take the lead on something small."], ["Don't fight for the spotlight; earn it quietly.", "Let someone else have the last word."]],
  Moon: [["Trust your gut and honor what you need.", "Do one thing purely because it comforts you."], ["Feelings run high. Let them pass before you act on them.", "Name the feeling before you act on it."]],
  Mercury: [["Say the thing, send the message, sign up.", "Write your ideas down while they're fresh."], ["Reread before you hit send.", "Ask a clarifying question before you assume."]],
  Venus: [["Make plans that feel good. Yes to dessert.", "Tell someone what you appreciate about them."], ["Watch for mixed signals and impulse buys.", "Pause before buying or promising anything."]],
  Mars: [["Use the fire: start, move, push.", "Put the energy into your body: walk, lift, dance."], ["Count to ten before you reply.", "Don't rush; speed costs you today."]],
  Jupiter: [["Think bigger than usual. Doors are open.", "Say yes to the generous offer."], ["Easy on the overpromising.", "Trim the plan to what you can actually do."]],
  Saturn: [["Steady effort now pays off for a long time.", "Finish one thing properly."], ["Delays are information, not rejection.", "Be patient with yourself; this is a slow lesson."]],
  Uranus: [["Try the unusual option.", "Change one small routine and see what happens."], ["Expect plans to change, and keep some slack.", "Don't make big changes just to escape boredom."]],
  Neptune: [["Make art, rest, daydream.", "Trust a hunch, then gently check it."], ["Double-check facts. Not everything is as it looks.", "Keep your boundaries clear and kind."]],
  Pluto: [["Let go of what you have outgrown.", "Have the deeper conversation."], ["Notice where you are trying to control things.", "Loosen your grip, especially on outcomes."]]
};
// short, punchy lines for the top of the day, by the part of you being touched
const HEADLINES = {
  Sun: { easy: ["Main character energy, but make it kind.", "You're easier to say yes to today.", "Let yourself be the reason something good happens."], hard: ["Not every room needs your energy.", "Ego check: do you want to be right, or happy?", "You don't have to prove anything today."] },
  Moon: { easy: ["Your heart is a reliable narrator today.", "Soft is a strength.", "Feed the part of you that's been patient."], hard: ["Your feelings are valid. Your conclusions might not be.", "Sleep on it before you text it.", "Not every mood needs an audience."] },
  Mercury: { easy: ["Your words land exactly where you aim them.", "Ask the question. The answer is kinder than you think.", "Write it down; it's a good idea."], hard: ["Read it twice. Send it once.", "Say less, mean more.", "Miscommunication is likely. Clarify early."] },
  Venus: { easy: ["Be a little easier to love today.", "Romance is in the small things.", "Pretty things, good people, slow mornings."], hard: ["Not everyone deserves your softest self.", "Want and need are not the same today.", "Keep your wallet and your heart in your own pocket."] },
  Mars: { easy: ["Go first.", "Your energy is contagious. Aim it well.", "Do the hard thing before lunch."], hard: ["Pick your battles. Then skip most of them.", "Rushing costs more than waiting today.", "Anger is information, not instructions."] },
  Jupiter: { easy: ["Say yes to the bigger version.", "Luck likes people who show up.", "Generosity comes back today."], hard: ["Big plans need small steps.", "More isn't always better.", "Don't promise what tomorrow-you has to deliver."] },
  Saturn: { easy: ["Discipline feels like freedom today.", "Build something boring and lasting.", "Your patience is about to pay rent."], hard: ["Slow is not the same as stuck.", "Responsibility is heavy. Put some of it down.", "A no today protects a yes later."] },
  Uranus: { easy: ["Break a routine on purpose.", "The weird idea is the right one.", "Freedom looks good on you."], hard: ["Expect the unexpected and wear comfortable shoes.", "Restless isn't the same as ready.", "Don't burn it down just to feel something new."] },
  Neptune: { easy: ["Dream out loud.", "Your intuition is unusually clear.", "Make something beautiful and impractical."], hard: ["Wear your rose-colored glasses with caution.", "Escaping is resting with the lights off.", "Get the facts before you get attached."] },
  Pluto: { easy: ["You are quietly becoming someone new.", "Power doesn't have to be loud.", "Let something end gracefully."], hard: ["Control is the opposite of trust.", "What you're holding onto is holding onto you.", "Intensity is not intimacy."] },
  ASC: { easy: ["First impressions go your way.", "You look like someone who knows what they're doing.", "Show up as yourself; it's working."], hard: ["People may misread you. Say what you mean.", "Your face is saying more than your words.", "Let others go first today."] },
  MC: { easy: ["Someone important is noticing your work.", "Ambition is in the air. Breathe it in.", "Ask for the opportunity."], hard: ["Work wants more from you than it gives back. Set the line.", "Reputation over reaction.", "Not today, boss."] }
};
const DO_DONT = {
  Sun: [["visibility", "leadership", "a fresh haircut", "saying yes"], ["showing off", "comparison", "people-pleasing", "overcommitting"]],
  Moon: [["comfort food", "calling home", "journaling", "an early night"], ["mood texting", "old grudges", "skipping meals", "doom scrolling"]],
  Mercury: [["the hard conversation", "emails", "learning something", "making lists"], ["gossip", "assumptions", "signing in a rush", "group chats"]],
  Venus: [["flirting", "flowers", "a date", "getting dressed up"], ["impulse buys", "mixed signals", "exes", "settling"]],
  Mars: [["working out", "starting the project", "asking directly", "cleaning out a closet"], ["arguments", "speeding", "ultimatums", "picking fights"]],
  Jupiter: [["applying", "travel plans", "generosity", "thinking big"], ["overpromising", "seconds and thirds", "preaching", "overspending"]],
  Saturn: [["budgets", "routines", "keeping promises", "finishing things"], ["harsh self-talk", "shortcuts", "skipping rest", "guilt"]],
  Uranus: [["trying something new", "rearranging furniture", "a solo adventure", "honesty"], ["quitting on impulse", "rebelling for fun", "chaos", "ghosting"]],
  Neptune: [["music", "art", "naps", "meditation"], ["wishful thinking", "vague plans", "rescuing people", "late nights"]],
  Pluto: [["deep cleaning", "therapy", "letting go", "honest talks"], ["jealousy", "power struggles", "secrets", "obsessing"]],
  ASC: [["a new look", "introductions", "being first", "good posture"], ["bad first impressions", "hiding", "sarcasm", "oversharing"]],
  MC: [["pitching", "networking", "updating your résumé", "asking for a raise"], ["office drama", "burnout", "unpaid favors", "missing deadlines"]]
};
const AREAS = [
  { key: "love", label: "Love", targets: { Venus: 1, Moon: .7, ASC: .3 } },
  { key: "work", label: "Work", targets: { MC: 1, Saturn: .8, Sun: .5, Mars: .3 } },
  { key: "mind", label: "Mind", targets: { Mercury: 1, Moon: .4, Uranus: .3 } },
  { key: "energy", label: "Energy", targets: { Mars: 1, Sun: .7, ASC: .5 } }
];
const AREA_WORD = {
  love: { up: "Warm and open", down: "Tender, so go gently", even: "Steady" },
  work: { up: "Momentum is on your side", down: "Pressure is up; pace yourself", even: "Business as usual" },
  mind: { up: "Clear and quick", down: "Busy and a little scattered", even: "Calm" },
  energy: { up: "Strong and motivated", down: "Running hot or low; rest counts", even: "Even" }
};

function dayHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const pickBy = (arr, seed) => arr[((seed >>> 11) ^ (seed >>> 3)) % arr.length];
const sepAngle = (a, b) => { const d = Math.abs(norm(a) - norm(b)) % 360; return d > 180 ? 360 - d : d; };

function skyAt(date) {
  const t = Astronomy.MakeTime(date), t2 = Astronomy.MakeTime(new Date(date.getTime() + 864e5));
  return PLANETS.map(pl => {
    const lon = norm(bodyLon(pl.key, t)), next = norm(bodyLon(pl.key, t2));
    const retro = pl.key !== "Sun" && pl.key !== "Moon" && ((next - lon + 540) % 360 - 180) < 0;
    return { ...pl, lon, next, sign: Math.floor(lon / 30), deg: lon % 30, retro };
  });
}

function dailyHoroscope(profile, now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const dayKeyStr = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
  const natal = computeChart(profile), sky = skyAt(day);
  const points = natal.placements.map(p => ({ key: p.key, label: p.label, lon: p.lon, glyph: p.glyph }));
  if (natal.asc != null) points.push({ key: "ASC", label: "rising sign", lon: natal.asc, glyph: "↑" }, { key: "MC", label: "career point", lon: natal.mc, glyph: "MC" });
  const hits = [];
  for (const t of sky) for (const n of points) {
    const sep = sepAngle(t.lon, n.lon);
    for (const a of ASPECTS) {
      const orb = Math.abs(sep - a.angle), maxOrb = t.key === "Moon" ? a.orb + 1 : a.orb;
      if (orb > maxOrb) continue;
      const tone = a.key === "conjunction" ? CONJ_TONE[t.key] : a.tone;
      const nextOrb = Math.abs(sepAngle(t.next, n.lon) - a.angle);
      const strength = (1 - orb / maxOrb * .85) * T_WEIGHT[t.key] * N_WEIGHT[n.key];
      hits.push({ t, n, a, orb, tone, strength, building: nextOrb < orb });
    }
  }
  hits.sort((x, y) => y.strength - x.strength);
  const daily = hits.filter(h => FAST.has(h.t.key)), themes = hits.filter(h => !FAST.has(h.t.key));
  const seed = dayHash(dayKeyStr + profile.date + (profile.time || ""));
  // the Moon changes every day, so its strongest contact leads the headline when it's close in strength
  const moonHit = daily.find(h => h.t.key === "Moon");
  const top = moonHit && daily[0] && moonHit.strength >= daily[0].strength * .55 ? moonHit : (daily[0] || hits[0]);
  const nTitle = n => n.key === "ASC" || n.key === "MC" ? `your ${N_LABEL[n.key]}` : `your ${n.label}`;
  const headline = top ? pickBy(HEADLINES[top.n.key][top.tone >= 0 ? "easy" : "hard"], seed) : "A quiet sky. Make your own weather.";
  // do / don't: easy contacts feed the do list, tense ones the don't list
  const take = (list, idx, n, used) => { const out = []; for (const h of list) { const pool = DO_DONT[h.n.key][idx]; const w = pool[(seed + out.length + h.t.key.length) % pool.length]; if (!used.has(w)) { used.add(w); out.push(w); } if (out.length >= n) break; } return out; };
  const used = new Set();
  let dos = take(daily.filter(h => h.tone > 0).concat(themes.filter(h => h.tone > 0)), 0, 3, used), donts = take(daily.filter(h => h.tone < 0).concat(themes.filter(h => h.tone < 0)), 1, 3, used);
  const fill = (arr, idx) => { const keys = ["Moon", "Venus", "Mercury", "Sun", "Mars", "Saturn"]; let k = seed; while (arr.length < 3) { const pool = DO_DONT[keys[k % keys.length]][idx]; const w = pool[(k >> 3) % pool.length]; if (!used.has(w)) { used.add(w); arr.push(w); } k++; } return arr; };
  dos = fill(dos, 0); donts = fill(donts, 1);
  const areas = AREAS.map(ar => {
    let score = 0, pos = 0, neg = 0;
    hits.forEach(h => { const w = ar.targets[h.n.key]; if (!w) return; const v = h.tone * h.strength * w * (FAST.has(h.t.key) ? 1 : .5); score += v; if (v > 0) pos += v; if (v < 0) neg -= v; });
    const state = score > .55 ? "up" : score < -.55 ? "down" : "even";
    return { ...ar, score, state, word: AREA_WORD[ar.key][state], mixed: pos > .5 && neg > .5 };
  });
  const adviceUsed = {};
  const adviceFor = h => { const k = h.t.key + (h.tone >= 0 ? 0 : 1), i = adviceUsed[k] = (adviceUsed[k] || 0) + 1; return i <= 2 ? ADVICE[h.t.key][h.tone >= 0 ? 0 : 1][i - 1] : ""; };
  const describe = h => ({
    nkey: h.n.key, tlabel: h.t.label, verb: h.a.verb, title: `${h.t.label} ${h.a.verb} ${nTitle(h.n)}`, glyph: `${h.t.glyph} ${h.a.glyph} ${h.n.glyph}`, tone: h.tone, building: h.building,
    text: `${T_ENERGY[h.t.key]} ${h.tone > 0 ? "supports" : h.tone < 0 ? "stirs up" : "lights up"} ${N_TARGET[h.n.key]}.${(a => a ? " " + a : "")(adviceFor(h))}`,
    detail: `${h.t.label} in ${SIGN[h.t.sign].name}${h.t.retro ? " (retrograde)" : ""} · ${h.a.key} · ${h.orb.toFixed(1)}° from exact, ${h.building ? "building" : "easing"}`
  });
  const transits = daily.slice(0, 5).map(describe), longThemes = themes.slice(0, 3).map(describe);
  const moon = sky[1], retros = sky.filter(p => p.retro);
  return { day, headline, dos, donts, areas, transits, themes: longThemes, moonSign: SIGN[moon.sign].name, retros, sky, natal };
}

// for everyone, with or without a chart
function skyToday(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const sky = skyAt(day);
  return { sky, retros: sky.filter(p => p.retro), mercuryRx: sky[2].retro };
}
