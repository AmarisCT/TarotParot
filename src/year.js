/* ===== Year ahead: the sky for a whole year, and what the slow planets do to your own chart ===== */
// Everything here is computed on the device from the same astronomy data as the chart. Nothing is sent anywhere.
const YEAR_AREA = { Jupiter: "growth and openings", Saturn: "responsibility and structure", Uranus: "change and freedom", Neptune: "dreams and boundaries", Pluto: "deep transformation" };
const YEAR_SLOW = ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
const YEAR_ORB = { conjunction: 3, sextile: 1.5, square: 2.5, trine: 2.5, opposition: 3 };
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function yearSky(year) {
  const start = new Date(Date.UTC(year, 0, 1)), end = new Date(Date.UTC(year + 1, 0, 1));
  const lonAt = (key, d) => norm(bodyLon(key, Astronomy.MakeTime(d)));
  const signAt = (key, d) => Math.floor(lonAt(key, d) / 30);
  // stations: where a planet's daily motion changes direction
  const speed = (key, d) => ((lonAt(key, new Date(d.getTime() + 36e5)) - lonAt(key, d) + 540) % 360) - 180;
  const retros = [], ingresses = [];
  for (const key of ["Mercury", "Venus", "Mars", ...YEAR_SLOW]) {
    const probe = new Date(start.getTime() - 200 * 864e5);
    let prev = speed(key, probe) < 0, open = prev ? { from: null } : null, prevSign = signAt(key, new Date(start.getTime() - 864e5));
    for (let t = probe.getTime() + 864e5; t < end.getTime() + 200 * 864e5; t += 864e5) {
      const d = new Date(t), now = speed(key, d) < 0;
      if (now !== prev) { // refine the station to the hour
        let lo = t - 864e5, hi = t;
        while (hi - lo > 36e5) { const mid = (lo + hi) / 2; ((speed(key, new Date(mid)) < 0) === prev ? lo = mid : hi = mid); }
        const when = new Date(hi);
        if (now) open = { from: when, lon: lonAt(key, when) };
        else if (open) { retros.push({ key, from: open.from, to: when, fromLon: open.lon, toLon: lonAt(key, when) }); open = null; }
        prev = now;
      }
      if (t >= start.getTime() && t < end.getTime()) {
        const s = signAt(key, d);
        if (s !== prevSign) {
          let lo = t - 864e5, hi = t; while (hi - lo > 36e5) { const mid = (lo + hi) / 2; (signAt(key, new Date(mid)) === prevSign ? lo = mid : hi = mid); }
          ingresses.push({ key, when: new Date(hi), sign: s, retro: speed(key, new Date(hi)) < 0 });
        }
      }
      prevSign = signAt(key, d);
    }
    if (open && open.from) retros.push({ key, from: open.from, to: null, fromLon: open.lon, toLon: null });
  }
  const yearRetros = retros.filter(r => r.from && (r.to ? r.to >= start : true) && r.from < end).sort((a, b) => a.from - b.from);
  // Sun changes sign (the seasons)
  const seasons = [];
  for (let s = 0; s < 12; s++) { const t = Astronomy.SearchSunLongitude(s * 30, new Date(start.getTime() - 40 * 864e5), 400); if (t && t.date >= start && t.date < end) seasons.push({ sign: s, when: t.date }); }
  // new and full moons
  const moons = [];
  for (let q of [0, 180]) {
    let t = Astronomy.SearchMoonPhase(q, start, 40);
    while (t && t.date < end) { moons.push({ kind: q ? "full" : "new", when: t.date, sign: Math.floor(norm(Astronomy.EclipticGeoMoon(t).lon) / 30) }); t = Astronomy.SearchMoonPhase(q, new Date(t.date.getTime() + 20 * 864e5), 40); }
  }
  moons.sort((a, b) => a.when - b.when);
  // eclipses
  const eclipses = [];
  let se = Astronomy.SearchGlobalSolarEclipse(start);
  while (se && se.peak.date < end) { eclipses.push({ kind: "solar", detail: se.kind, when: se.peak.date, sign: Math.floor(norm(Astronomy.SunPosition(se.peak).elon) / 30) }); se = Astronomy.NextGlobalSolarEclipse(se.peak); }
  let le = Astronomy.SearchLunarEclipse(start);
  while (le && le.peak.date < end) { eclipses.push({ kind: "lunar", detail: le.kind, when: le.peak.date, sign: Math.floor(norm(Astronomy.EclipticGeoMoon(le.peak).lon) / 30) }); le = Astronomy.NextLunarEclipse(le.peak); }
  eclipses.sort((a, b) => a.when - b.when);
  return { year, retros: yearRetros, ingresses: ingresses.sort((a, b) => a.when - b.when), seasons, moons, eclipses };
}

// a small deterministic shuffle so the same person gets the same month cards each time they open the year
function yearRand(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

function yearAhead(profile, year) {
  const natal = computeChart(profile), sky = yearSky(year);
  const points = natal.placements.map(p => ({ key: p.key, label: p.label, lon: p.lon, glyph: p.glyph }));
  if (natal.asc != null) points.push({ key: "ASC", label: "rising sign", lon: natal.asc, glyph: "↑" }, { key: "MC", label: "career point", lon: natal.mc, glyph: "MC" });
  // slow planets touching your chart: scan the year every two days, group the days that are close enough into one window
  const themes = [];
  const days = []; for (let t = Date.UTC(year, 0, 1, 12); t < Date.UTC(year + 1, 0, 1); t += 2 * 864e5) days.push(new Date(t));
  for (const key of YEAR_SLOW) {
    const lons = days.map(d => norm(bodyLon(key, Astronomy.MakeTime(d))));
    for (const n of points) for (const a of ASPECTS) {
      const maxOrb = YEAR_ORB[a.key]; let cur = null;
      lons.forEach((lon, i) => {
        const orb = Math.abs(sepAngle(lon, n.lon) - a.angle);
        if (orb <= maxOrb) { if (!cur) cur = { from: days[i], to: days[i], best: orb, exact: days[i] }; cur.to = days[i]; if (orb < cur.best) { cur.best = orb; cur.exact = days[i]; } }
        else if (cur) { themes.push({ key, n, a, ...cur, maxOrb }); cur = null; }
      });
      if (cur) themes.push({ key, n, a, ...cur, maxOrb });
    }
  }
  const PLN = Object.fromEntries(PLANETS.map(p => [p.key, p]));
  const ranked = themes.map(h => {
    const tone = h.a.key === "conjunction" ? CONJ_TONE[h.key] : h.a.tone;
    const strength = (1 - h.best / h.maxOrb * .6) * T_WEIGHT[h.key] * N_WEIGHT[h.n.key] * (h.a.key === "sextile" ? .6 : 1) * Math.min(1.4, .6 + (h.to - h.from) / (60 * 864e5));
    return { ...h, tone, strength };
  }).sort((x, y) => y.strength - x.strength);
  // keep a spread of planets rather than five Pluto stories
  const picked = [], perPlanet = {};
  for (const h of ranked) { if ((perPlanet[h.key] || 0) >= 2 || picked.length >= 6) continue; perPlanet[h.key] = (perPlanet[h.key] || 0) + 1; picked.push(h); }
  picked.sort((a, b) => a.exact - b.exact);
  const big = picked.map(h => ({
    key: h.key, nkey: h.n.key, from: h.from, to: h.to, exact: h.exact, tone: h.tone,
    glyph: `${PLN[h.key].glyph} ${h.a.glyph} ${h.n.glyph}`,
    title: `${h.key} ${h.a.verb} your ${h.n.key === "ASC" || h.n.key === "MC" ? N_LABEL[h.n.key] : h.n.label}`,
    text: `${T_ENERGY[h.key]} ${h.tone > 0 ? "supports" : h.tone < 0 ? "stirs up" : "lights up"} ${N_TARGET[h.n.key]}, a slow theme around ${YEAR_AREA[h.key]}. ${ADVICE[h.key][h.tone >= 0 ? 0 : 1][0]}`
  }));
  // twelve month cards, no repeats, the same every time for the same person and year
  const rand = yearRand(dayHash(`${profile.date}|${profile.time || ""}|${year}`));
  const order = DECK.map((k, i) => [rand(), i]).sort((a, b) => a[0] - b[0]).slice(0, 12).map(x => x[1]);
  const months = order.map((id, m) => {
    const lo = new Date(Date.UTC(year, m, 1)), hi = new Date(Date.UTC(year, m + 1, 1));
    const inM = d => d >= lo && d < hi;
    const rev = rand() < .22; // now and then a card shows up reversed, as a gentler lens
    return {
      m, name: MONTH_NAMES[m], card: id, reversed: rev,
      moons: sky.moons.filter(x => inM(x.when)), eclipses: sky.eclipses.filter(x => inM(x.when)),
      retro: sky.retros.filter(r => r.from < hi && (!r.to || r.to >= lo)).map(r => r.key),
      themes: big.filter(b => b.from < hi && b.to >= lo).map(b => b.title)
    };
  });
  return { year, natal, sky, big, months };
}

/* The personal year number from the birthday (numerology): month + day + the year, reduced to 1-9 */
function personalYearNumber(iso, year) {
  const [, m, d] = iso.split("-").map(Number);
  let n = m + d + year; while (n > 9) n = String(n).split("").reduce((a, b) => a + Number(b), 0);
  return n;
}
const PYEAR = {
  1: ["A year to begin", "New starts, bold choices and planting seeds. What you begin now sets the tone for the next nine years."],
  2: ["A year to deepen", "Patience, partnership and listening. Things grow quietly, and cooperation counts for more than speed."],
  3: ["A year to express", "Creativity, friendship and joy. Say it, make it, share it."],
  4: ["A year to build", "Foundations, routines and steady work. Not glamorous, but it lasts."],
  5: ["A year to change", "Movement, freedom and surprises. Stay flexible and say yes to the right adventure."],
  6: ["A year to tend", "Home, family and love. Caring for people, and for yourself, takes center stage."],
  7: ["A year to look within", "Rest, study and reflection. Answers arrive when you slow down."],
  8: ["A year to harvest", "Work, money and recognition. Effort made earlier can start to pay off."],
  9: ["A year to release", "Endings, clearing out and forgiveness. Make room for the next chapter."]
};
