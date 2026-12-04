/* ===== Placement pages: explore one placement of your birth chart in depth ===== */
const escP = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]);
const PL_DEEP = {
  ASC: { act: "meet the world and start new things", noun: "your first impression", body: "Your rising sign is the sign that was coming up over the eastern horizon at the minute you were born. It is the doorway to your chart: the style you lead with, the way strangers first read you, and the instinctive way you step into anything new. It also sets up all twelve houses, so it shapes where every other planet does its work." },
  Sun: { act: "shine, create and become yourself", noun: "your core self", body: "The Sun is the center of your chart and of you: your sense of purpose, your vitality, and what makes you feel most alive. It is less about who you are on a tired Tuesday and more about who you are becoming. When you live in tune with your Sun sign, you feel lit from the inside." },
  Moon: { act: "feel, need and look after yourself", noun: "your feelings", body: "The Moon is your emotional body: what you need to feel safe, how you react before you have time to think, and how you comfort yourself and others. It often describes your home life and your relationship with care. If your Sun is what you are becoming, your Moon is where you come from." },
  Mercury: { act: "think, talk and learn", noun: "your mind", body: "Mercury is how your mind works: how you take in information, put thoughts into words, make decisions and connect with the people around you. It shows up in the way you text, argue, study and solve problems." },
  Venus: { act: "love, attract and enjoy", noun: "your heart", body: "Venus is what you find beautiful and how you love. It describes your taste, your values, the way you flirt and the kind of closeness that feels good. It also rules money as a form of value: what you are willing to spend on, and what you think you are worth." },
  Mars: { act: "go after what you want", noun: "your drive", body: "Mars is your engine: how you chase goals, handle anger, compete, and stand up for yourself. It also describes desire and physical energy. When Mars is working well you feel brave and motivated; when it is blocked it comes out as frustration." },
  Jupiter: { act: "grow, believe and find luck", noun: "your luck", body: "Jupiter is the planet of growth and generosity. Its sign shows how you expand your world and what gives you faith, and its house shows where life tends to open doors for you. Jupiter can also exaggerate, so it can point to where you overdo things." },
  Saturn: { act: "build, commit and earn lasting results", noun: "your lessons", body: "Saturn is the teacher. It shows where you feel tested, slow or unsure early in life, and where patient effort turns into real mastery later on. Saturn is not a punishment: it is where you get to build something that lasts." },
  Uranus: { act: "break the mold and do it your own way", noun: "your rebel streak", body: "Uranus brings sudden change, originality and freedom. It stays in each sign for about seven years, so its sign describes your whole generation. Its house is more personal: the area of life where you refuse to follow the script." },
  Neptune: { act: "dream, imagine and believe", noun: "your dreams", body: "Neptune is the planet of imagination, spirituality, art and compassion, and also of fog and illusion. It spends about fourteen years in each sign, so the sign speaks to your generation's ideals. The house shows where you are most inspired and where you may see what you want to see." },
  Pluto: { act: "transform and find your power", noun: "your power", body: "Pluto is the slowest planet and works on the deepest level: power, control, loss and rebirth. Its sign is shared by everyone born over many years. Its house shows the part of your life where you go through intense change and come out stronger." }
};
const SIGN_STYLE = {
  Aries: "boldly and directly, first in line and ready to go",
  Taurus: "steadily and sensually, slowly and for keeps",
  Gemini: "with curiosity, wit and plenty of variety",
  Cancer: "protectively and with a lot of heart",
  Leo: "warmly and generously, wanting to be seen",
  Virgo: "carefully and thoughtfully, getting the details right",
  Libra: "gracefully, through partnership, fairness and beauty",
  Scorpio: "intensely and privately, going all the way down",
  Sagittarius: "freely and honestly, always chasing the bigger picture",
  Capricorn: "patiently and with ambition, building toward something real",
  Aquarius: "independently, with original ideas and a cause in mind",
  Pisces: "softly and intuitively, guided by feeling and imagination"
};
const SIGN_GROW = {
  Aries: "Your growth edge is patience: not every door needs to be kicked open.",
  Taurus: "Your growth edge is flexibility: comfort is good, but not when it keeps you stuck.",
  Gemini: "Your growth edge is follow-through: pick one thread and see where it goes.",
  Cancer: "Your growth edge is letting people in without needing to mother them.",
  Leo: "Your growth edge is shining without needing the applause to prove it.",
  Virgo: "Your growth edge is self-kindness: good enough often really is good enough.",
  Libra: "Your growth edge is knowing what you want before you ask what others want.",
  Scorpio: "Your growth edge is trust: not everything has to be tested to be real.",
  Sagittarius: "Your growth edge is staying put long enough to go deep.",
  Capricorn: "Your growth edge is rest: your worth is not only what you produce.",
  Aquarius: "Your growth edge is letting yourself feel, not just think.",
  Pisces: "Your growth edge is boundaries: you can care for others without dissolving."
};
const HOUSE_DEEP = [
  "The 1st house is you: your body, your look, your instincts and the first impression you make. A planet here is hard to miss, because it colors your personality.",
  "The 2nd house is about money, possessions and self-worth: what you earn, what you own and what you value.",
  "The 3rd house rules everyday communication: messages, siblings, neighbors, short trips and the way you learn day to day.",
  "The 4th house is home and roots: family, your private life, where you come from and what makes you feel settled.",
  "The 5th house is joy: romance, play, creativity, children and anything you do purely because you love it.",
  "The 6th house is daily life: your routines, work habits, health and the ways you are useful to others.",
  "The 7th house is partnership: serious relationships, marriage, close collaborators and the people who mirror you.",
  "The 8th house is depth: intimacy, trust, shared money, inheritance, and the big transformations that change you.",
  "The 9th house is the wide world: travel, higher learning, beliefs, publishing and the search for meaning.",
  "The 10th house is your public life: career, reputation, ambition and what you want to be known for.",
  "The 11th house is community: friendships, groups, online circles, causes and your hopes for the future.",
  "The 12th house is the hidden: rest, dreams, solitude, the unconscious, and endings that make room for something new."
];
const PL_RETRO = {
  Mercury: "Your Mercury was retrograde at birth. You tend to think things over twice, revisit ideas and say things in your own time. You often notice what others miss.",
  Venus: "Your Venus was retrograde at birth. You take love and values seriously and look inward before you commit. Old connections can matter a lot to you.",
  Mars: "Your Mars was retrograde at birth. Your drive works best when it's planned. You may hold anger in before it comes out, so physical outlets help.",
  Jupiter: "Your Jupiter was retrograde at birth. Your growth comes from inner understanding more than outside approval. You build your own philosophy.",
  Saturn: "Your Saturn was retrograde at birth. You hold yourself to your own standards, often stricter than anyone else's. Learning to be fair to yourself is part of the lesson.",
  Uranus: "Your Uranus was retrograde at birth, as it is for part of every year. Your independence is more inward: you change on the inside first.",
  Neptune: "Your Neptune was retrograde at birth, as it is for part of every year. Your imagination turns inward, toward rich inner worlds and quiet intuition.",
  Pluto: "Your Pluto was retrograde at birth, as it is for part of every year. Your transformations happen privately, and you tend to process deep change alone."
};
const ASPECT_DEF = [
  { key: "conjunction", angle: 0, orb: 8, verb: "joined with", mean: "These two work as one force. They blend so closely it can be hard to tell where one ends and the other begins." },
  { key: "sextile", angle: 60, orb: 5, verb: "sextile", mean: "These two help each other. It's an opportunity that pays off when you make the effort." },
  { key: "square", angle: 90, orb: 7, verb: "square", mean: "These two push against each other. It creates tension, but also the drive that builds real strength." },
  { key: "trine", angle: 120, orb: 7, verb: "trine", mean: "These two flow together easily. It's a natural gift, so easy you may not notice it." },
  { key: "opposition", angle: 180, orb: 8, verb: "opposite", mean: "These two pull in opposite directions. Life asks you to find the balance, often through other people." }
];
const MODERN_RULER = { Aries: "Mars", Taurus: "Venus", Gemini: "Mercury", Cancer: "Moon", Leo: "Sun", Virgo: "Mercury", Libra: "Venus", Scorpio: "Pluto", Sagittarius: "Jupiter", Capricorn: "Saturn", Aquarius: "Uranus", Pisces: "Neptune" };
const GENERATIONAL = new Set(["Uranus", "Neptune", "Pluto"]);

function chartPoints(ch) {
  const pts = [];
  if (ch.asc != null) pts.push({ key: "ASC", label: "Rising", glyph: "↑", lon: ch.asc, sign: ch.ascSign, deg: ch.asc % 30, house: 0, retro: false, rules: "how you meet the world" });
  ch.placements.forEach(pl => pts.push(pl));
  return pts;
}
function natalAspects(pt, pts) {
  const out = [];
  pts.forEach(o => {
    if (o.key === pt.key) return;
    const sep = Math.abs(((o.lon - pt.lon + 540) % 360) - 180);
    for (const a of ASPECT_DEF) {
      const lum = pt.key === "Sun" || pt.key === "Moon" || o.key === "Sun" || o.key === "Moon";
      const orb = Math.abs(sep - a.angle);
      if (orb <= a.orb + (lum ? 2 : 0)) { out.push({ o, a, orb }); break; }
    }
  });
  return out.sort((x, y) => x.orb - y.orb);
}
const placeSlug = k => k.toLowerCase();
function placementHTML(p, key) {
  const ch = computeChart(p), pts = chartPoints(ch), i = pts.findIndex(x => x.key === key);
  if (i < 0) return "";
  const pt = pts[i], d = PL_DEEP[pt.key], z = SIGN[pt.sign], name = pt.key === "ASC" ? `Rising in ${z.name}` : `${pt.label} in ${z.name}`;
  const card = decanCard(pt.lon), decan = Math.floor(pt.deg / 10), whole = Math.floor(pt.deg);
  const prev = pts[(i - 1 + pts.length) % pts.length], next = pts[(i + 1) % pts.length];
  const facts = [`${fmtDeg(pt.deg)} ${z.name}`, pt.house != null && !p.unknownTime ? `${ORDINAL[pt.house]} house` : "", z.element, z.mode, pt.retro ? "Retrograde" : ""].filter(Boolean);
  let degNote = `At ${whole}°, it sits in the ${["first", "second", "third"][decan]} decan, the ${["first", "middle", "last"][decan]} ten degrees of ${z.name}.`;
  if (whole === 0) degNote += ` A planet at 0° has just arrived in its sign, so it shows up fresh and eager, sometimes still learning the ropes.`;
  if (whole === 29) degNote += ` 29° is the very last degree of a sign. Astrologers call it a critical degree: there's a sense of urgency, of mastering this sign before moving on.`;
  // ruler / dispositor
  const rk = MODERN_RULER[z.name], rp = pts.find(x => x.key === rk);
  const ruler = rk === pt.key ? `${pt.label} rules ${z.name}, so it's at home here. It acts with extra confidence and very little interference.`
    : rp ? `${z.name} is ruled by ${rk === "Sun" || rk === "Moon" ? "the " + rk : rk}, and your ${rk} is in ${SIGN[rp.sign].name}${rp.house != null && !p.unknownTime ? ` in the ${ORDINAL[rp.house]} house` : ""}. So this placement takes some of its cues from there.` : "";
  const asp = natalAspects(pt, pts);
  let lit = ""; try { const t = dailyHoroscope(p, new Date()).transits.find(t => t.nkey === pt.key); if (t) lit = `<section class="panel plc-today"><p class="eyebrow">Active today</p><h3>${escP(t.title)}</h3><p>${escP(t.text)}</p><p class="hint">${escP(t.detail)}</p></section>`; } catch (e) {}
  const link = x => `<a class="plc-link" href="#placement-${placeSlug(x.key)}" data-place="${x.key}">${x.glyph} ${x.key === "ASC" ? "Rising" : x.label}</a>`;
  return `
<nav class="plc-top"><a class="plc-back" href="#chart" data-back="1">‹ Your chart</a><span class="plc-steps">${link(prev)}<span aria-hidden="true">·</span>${link(next)}</span></nav>
<header class="plc-hero panel">
  <div class="plc-glyphs" aria-hidden="true"><span>${pt.glyph}</span><span>${z.glyph}</span></div>
  <div><p class="eyebrow">${escP(p.name ? p.name + "'s" : "Your")} placement</p><h2 id="h-place">${escP(name)}</h2>
  <p class="plc-facts">${facts.map(f => `<span>${escP(f)}</span>`).join("")}</p>
  <p class="plc-lede">In ${z.name}, you ${d.act} ${SIGN_STYLE[z.name]}.</p></div>
</header>
${lit}
<section class="panel plc-sec"><h3>${pt.key === "ASC" ? "What your rising sign is" : `What ${pt.label} means`}</h3><p>${d.body}</p></section>
<section class="panel plc-sec"><h3>In ${z.name}</h3><p>${z.name} is a ${z.mode.toLowerCase()} ${z.element.toLowerCase()} sign, ruled by ${z.ruler}. At its best it's ${z.core}. It needs ${z.need}, and it comes across as ${z.mask}.</p>
<p>Put together, ${d.noun} works ${SIGN_STYLE[z.name]}. ${SIGN_GROW[z.name]}</p>
${GENERATIONAL.has(pt.key) ? `<p class="hint">${pt.label} stays in one sign for years, so everyone born around the same time shares this sign. The house below is the more personal part.</p>` : ""}</section>
${pt.house != null && !p.unknownTime ? `<section class="panel plc-sec"><h3>In your ${ORDINAL[pt.house]} house</h3><p>${HOUSE_DEEP[pt.house]}</p><p>${pt.key === "ASC" ? "Your rising sign always marks the start of the 1st house." : `With ${pt.label} here, this is the part of life where you most ${d.act}.`}</p></section>`
  : pt.key !== "ASC" ? `<section class="panel plc-sec"><h3>Your house</h3><p>Add your birth time to see which house ${pt.label} falls in, meaning which area of your life it works through.</p><button class="btn ghost small" type="button" id="plcAddTime">Add my birth time</button></section>` : ""}
${pt.retro && PL_RETRO[pt.key] ? `<section class="panel plc-sec"><h3>Retrograde</h3><p>${PL_RETRO[pt.key]}</p></section>` : ""}
<section class="panel plc-sec"><h3>Its degree</h3><p>${degNote}</p>${ruler ? `<p>${ruler}</p>` : ""}${rp && rk !== pt.key ? `<p>${link(rp)}</p>` : ""}</section>
<section class="panel plc-sec"><h3>How it talks to the rest of your chart</h3>${asp.length ? `<ul class="plc-asp">${asp.slice(0, 6).map(x => `<li><a href="#placement-${placeSlug(x.o.key)}" data-place="${x.o.key}"><b>${escP(pt.key === "ASC" ? "Rising" : pt.label)} ${x.a.verb} ${escP(x.o.key === "ASC" ? "Rising" : x.o.label)}</b><span class="plc-orb">${x.orb.toFixed(1)}°</span></a><p>${x.a.mean} Here that links ${d.noun} with ${PL_DEEP[x.o.key].noun}.</p></li>`).join("")}</ul>`
  : `<p>${pt.label === "Rising" ? "Your rising sign" : pt.label} doesn't form any close aspects to the rest of your chart, so it does its own thing.</p>`}</section>
<section class="panel plc-sec plc-card"><button type="button" class="cdcard" data-card="${card.id}"><span class="libface" data-id="${card.id}"></span></button>
<div><h3>Its tarot card: ${escP(card.name)}</h3><p>The Golden Dawn tradition gives every ten degrees of the zodiac its own card. ${escP(name)} at ${whole}° falls on the ${escP(card.name)}: <em>${escP(card.up)}</em>.</p><p>${escP(card.upM)}</p><p class="hint">A birth card isn't a prediction. It's a theme you carry and keep working with, at its hardest and at its best.</p><button class="btn ghost small" type="button" data-card="${card.id}">See the card</button></div></section>
<div class="row"><button class="btn ghost" type="button" data-back="1">Back to your chart</button><button class="btn primary" type="button" id="plcAsk">Ask the cards about my ${escP(pt.key === "ASC" ? "rising sign" : pt.label)}</button></div>`;
}
