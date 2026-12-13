/* ===== Friends: how two birth charts line up. All of it is worked out on this device. ===== */
const SYN_POINTS = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "ASC"];
const SYN_PERSONAL = new Set(["Sun", "Moon", "Mercury", "Venus", "Mars", "ASC"]);
const SYN_WEIGHT = { Sun: 1.4, Moon: 1.5, Mercury: 1.1, Venus: 1.35, Mars: 1.15, Jupiter: .8, Saturn: .9, ASC: 1.1 };
const SYN_ASPECTS = [
  { key: "conjunction", angle: 0, orb: 7, glyph: "☌", word: "sits with" },
  { key: "sextile", angle: 60, orb: 4, glyph: "⚹", word: "gets along with" },
  { key: "square", angle: 90, orb: 6, glyph: "□", word: "bumps against" },
  { key: "trine", angle: 120, orb: 6, glyph: "△", word: "flows with" },
  { key: "opposition", angle: 180, orb: 7, glyph: "☍", word: "faces" }
];
/* one easy and one harder line for every pair of points, written so it reads the same from either side */
const SYN_LINES = {
  "Sun-Sun": ["You recognise something in each other. Being yourselves in the same room tends to come easily.", "You may both want to lead. Taking turns keeps it friendly."],
  "Sun-Moon": ["One of you shines and the other feels at home in that light. This is a classic sign of comfort.", "What one does with confidence can brush the other's feelings. Gentle check-ins help."],
  "Sun-Mercury": ["Talking tends to help you both feel seen. Good questions come naturally.", "You may argue the point when one of you just wants to be heard."],
  "Sun-Venus": ["Warmth and appreciation come easily here. You may simply like who the other one is.", "Affection can turn into wanting the other to change a little. Say what you admire."],
  "Sun-Mars": ["You can get each other moving. Plans turn into action.", "Sparks can become sparring. Point the energy at something you both want."],
  "Sun-Jupiter": ["You may leave each other feeling bigger and more hopeful.", "Together you can overpromise or overdo it. Keep one foot on the ground."],
  "Saturn-Sun": ["There is a steadying quality here. One of you may help the other follow through.", "One of you can feel judged or held back. Kindness with feedback matters."],
  "ASC-Sun": ["There is an easy first pull: one of you likes exactly how the other shows up.", "First impressions can mislead here. Give it a second conversation."],
  "Moon-Moon": ["Your moods understand each other. Comfort looks similar to you both.", "You may soothe yourselves in opposite ways. Ask what helps instead of guessing."],
  "Mercury-Moon": ["Feelings can be put into words between you, which is rare and useful.", "Logic may answer a feeling. Listen first, fix later."],
  "Moon-Venus": ["Tenderness comes naturally. Small kindnesses land well.", "Each may wait for the other to show care first. Say what you need."],
  "Mars-Moon": ["One of you can stir the other into feeling brave and alive.", "Feelings can flare quickly. A pause before replying protects you both."],
  "Jupiter-Moon": ["There is generosity here: it can feel safe to hope out loud.", "Reassurance can run ahead of reality. Be honest about what you can give."],
  "Moon-Saturn": ["This can feel dependable, like someone who stays when it matters.", "One may seem cool when the other needs warmth. Name it rather than pulling away."],
  "ASC-Moon": ["One of you feels instinctively comfortable around the other.", "Moods can be misread from the outside. Ask before assuming."],
  "Mercury-Mercury": ["Conversation flows. You may finish each other's thoughts.", "You process things differently. Slow down and repeat back what you heard."],
  "Mercury-Venus": ["Kind words come easily, and so does shared taste.", "Politeness can cover the real point. Gentle honesty is welcome."],
  "Mars-Mercury": ["Lively talk and quick decisions. You can sharpen each other's ideas.", "Words can come out sharper than meant. Reread before you send."],
  "Jupiter-Mercury": ["Big ideas grow between you. Plans and jokes both get longer.", "It is easy to talk about everything and decide nothing."],
  "Mercury-Saturn": ["Serious talks go well here. Good for planning something real.", "One may feel corrected. Curiosity works better than critique."],
  "ASC-Mercury": ["It is easy to start talking and keep going.", "Tone can be misheard at first. Clarify early."],
  "Venus-Venus": ["You enjoy similar things and show care in similar ways.", "You may value different things. Plan some of each."],
  "Mars-Venus": ["A lively spark. There is a pull between you that keeps things interesting.", "Strong chemistry with some push and pull. Patience helps it stay sweet."],
  "Jupiter-Venus": ["Fun and generosity: good times tend to find you.", "Treats and yeses can pile up. Enjoy it, within reason."],
  "Saturn-Venus": ["Affection with staying power. This can grow slowly and well.", "Care can feel measured or delayed. It helps to say it plainly."],
  "ASC-Venus": ["One of you finds the other easy to be drawn to.", "Charm can hide what you actually want. Be direct."],
  "Mars-Mars": ["You move at a similar pace and can get a lot done together.", "Tempers and timing can clash. Agree on how to disagree."],
  "Jupiter-Mars": ["Bold together. Adventures and new projects suit you.", "You may egg each other on. Check the plan twice."],
  "Mars-Saturn": ["Drive meets discipline, a useful mix for shared goals.", "One pushes while the other brakes. Talk about pace before frustration builds."],
  "ASC-Mars": ["There is energy from the first meeting. You wake each other up.", "It can start with friction. Give each other a little room."],
  "ASC-Jupiter": ["One of you may feel encouraged just by being around the other.", "Expectations can run high. Let each other be ordinary too."],
  "ASC-Saturn": ["A grounding presence: one of you helps the other take things seriously.", "One may feel watched or weighed up. Warmth first."],
  "ASC-ASC": ["Your ways of meeting the world sit comfortably together.", "You approach new things differently, which takes a little translating."]
};
const SYN_AREAS = [
  { key: "feel", label: () => "Feelings", w: { Moon: 1, Sun: .4 } },
  { key: "talk", label: () => "Talking", w: { Mercury: 1, ASC: .25 } },
  { key: "care", label: r => r === "partner" || r === "crush" ? "Affection" : "Warmth", w: { Venus: 1, Jupiter: .3 } },
  { key: "spark", label: r => r === "partner" || r === "crush" ? "Spark" : "Energy", w: { Mars: 1, ASC: .25 } },
  { key: "stay", label: () => "Staying power", w: { Saturn: 1, Sun: .4, Moon: .3 } }
];
const SYN_WORD = { up: "Flows easily", down: "Takes some care", mixed: "Both ease and friction", even: "Gentle give and take", quiet: "Yours to shape" };
const EL_BLEND = {
  same: "same element, so you tend to move at a similar rhythm",
  feeds: "elements that usually feed each other",
  stretch: "different elements, so you may stretch each other",
  contrast: "contrasting elements, which can mean friction or a useful balance"
};
function elementBlend(a, b) {
  if (a === b) return "same";
  const pair = [a, b].sort().join("-");
  if (pair === "Air-Fire" || pair === "Earth-Water") return "feeds";
  if (pair === "Fire-Water" || pair === "Air-Earth") return "contrast";
  return "stretch";
}

/* a chart for someone whose birth city may not be known: planets only, at noon */
const friendChart = f => computeChart(f.place && !f.unknownTime ? f : { date: f.date, time: f.time, unknownTime: true, place: f.place || { tz: "UTC", lat: 0, lon: 0 } });

function synPoints(ch) {
  const pts = ch.placements.filter(p => SYN_POINTS.includes(p.key)).map(p => ({ key: p.key, lon: p.lon, glyph: p.glyph }));
  if (ch.asc != null) pts.push({ key: "ASC", lon: ch.asc, glyph: "↑" });
  return pts;
}
function synConjTone(a, b) {
  const has = k => a === k || b === k;
  if (has("Saturn")) return -1;
  if (has("Mars") && !has("Venus") && !has("Jupiter")) return -1;
  return 1;
}

function synastry(mine, theirs, meUnknown, themUnknown) {
  const contacts = [];
  for (const a of synPoints(mine)) for (const b of synPoints(theirs)) {
    if (!SYN_PERSONAL.has(a.key) && !SYN_PERSONAL.has(b.key)) continue;
    const sep = sepAngle(a.lon, b.lon);
    for (const asp of SYN_ASPECTS) {
      const orb = Math.abs(sep - asp.angle);
      if (orb > asp.orb) continue;
      const tone = asp.key === "conjunction" ? synConjTone(a.key, b.key) : asp.key === "square" || asp.key === "opposition" ? -1 : 1;
      let strength = (1 - orb / asp.orb * .75) * SYN_WEIGHT[a.key] * SYN_WEIGHT[b.key];
      // with no birth time the Moon could be up to about 6° either way, so it counts for less
      if ((a.key === "Moon" && meUnknown) || (b.key === "Moon" && themUnknown)) strength *= .6;
      const id = [a.key, b.key].sort().join("-"), line = SYN_LINES[id];
      if (line) contacts.push({ a, b, asp, orb, tone, strength, text: line[tone > 0 ? 0 : 1] });
    }
  }
  contacts.sort((x, y) => y.strength - x.strength);
  const areas = SYN_AREAS.map(ar => {
    let pos = 0, neg = 0;
    contacts.forEach(c => { const w = Math.max(ar.w[c.a.key] || 0, ar.w[c.b.key] || 0); if (!w) return; const v = c.strength * w; if (c.tone > 0) pos += v; else neg += v; });
    const total = pos + neg;
    const state = total < .35 ? "quiet" : pos > neg * 1.8 ? "up" : neg > pos * 1.8 ? "down" : pos > .9 && neg > .9 ? "mixed" : "even";
    return { key: ar.key, label: ar.label, state, word: SYN_WORD[state] };
  });
  const sum = t => contacts.filter(c => c.tone === t).slice(0, 8).reduce((s, c) => s + c.strength, 0);
  const easy = sum(1), hard = sum(-1), share = easy + hard ? easy / (easy + hard) : null;
  const headline = share == null ? "A quiet sky between you: this one is yours to shape."
    : share >= .63 ? "Mostly easy going, with plenty to enjoy."
    : share >= .4 ? "Real spark, with a few things worth talking through."
    : "A bond that asks for patience and plain talk.";
  return { contacts, easy: contacts.filter(c => c.tone > 0).slice(0, 4), hard: contacts.filter(c => c.tone < 0).slice(0, 4), areas, headline };
}

/* the card between you: the decan card at the midpoint of the two Suns (the same whichever way round) */
function betweenCard(mine, theirs) {
  const a = mine.placements[0].lon, b = theirs.placements[0].lon, d = norm(b - a);
  const mid = d <= 180 ? norm(a + d / 2) : norm(b + (360 - d) / 2);
  return { card: decanCard(mid), lon: mid };
}
