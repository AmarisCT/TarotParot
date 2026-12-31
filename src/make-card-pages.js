// Builds one static, search-friendly page per card, an index of all 78, and a sitemap.
// Run: node src/make-card-pages.js <outputDir>   (outputDir defaults to the folder above src/)
const fs = require("fs"), path = require("path");
const SRC = __dirname, OUT = path.resolve(process.argv[2] || path.join(SRC, ".."));
const SITE = "https://amarisct.github.io/TarotParot/";
const code = ["deck.js", "question.js", "art.js"].map(f => fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");
const { DECK, SUITS, RANKS, RANK_THEME, LENS, ART, MAJOR_EL } = new Function(code + "; return { DECK, SUITS, RANKS, RANK_THEME, LENS, ART, MAJOR_EL };")();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = k => k.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const kw = s => s.split(" · ");
const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const TOPIC_LABEL = { love: "Love & relationships", career: "Work & career", money: "Money", health: "Health & energy", self: "Your path" };
const el = k => k.arcana === "major" ? MAJOR_EL[k.num] : SUITS[k.suit].element;
const about = k => k.arcana === "major"
  ? `${k.name} is card ${ART.ROMAN[k.num]} of the Major Arcana, the 22 cards that mark big life lessons and turning points. It is linked to the element of ${el(k)}.`
  : `The ${k.name} is ${k.rank <= 10 ? `the ${ORD[k.rank]} card` : `the ${RANKS[k.rank - 1]}`} in the suit of ${SUITS[k.suit].name}, the ${SUITS[k.suit].element.toLowerCase()} suit of ${SUITS[k.suit].domain}.${k.rank <= 10 ? ` Its number carries the energy of ${RANK_THEME[k.rank]}.` : " Court cards often stand for a person, or a side of yourself you are being asked to step into."}`;
const lens = (k, key) => { const L = LENS[key][k.arcana === "major" ? "major" : k.suit]; return L; };

const CSS = `:root{--wine:#4a2330;--parch:#f3e8cf;--gold:#d9b45e;--gold-hi:#f6e0a0;--glass:rgba(44,20,30,.62);--line:rgba(236,204,124,.36);--display:"IM Fell English",Georgia,serif;--sc:"IM Fell English SC",Georgia,serif;--body:"EB Garamond",Georgia,serif;color-scheme:dark}
*{box-sizing:border-box}html,body{margin:0}
body{font-family:var(--body);font-size:19px;line-height:1.55;color:var(--parch);background:#5a2f38;background-image:radial-gradient(60% 40% at 15% 10%,#b8603a 0,transparent 70%),radial-gradient(55% 40% at 90% 30%,#6f8db0 0,transparent 70%),radial-gradient(60% 45% at 20% 75%,#7f8a3c 0,transparent 70%),radial-gradient(55% 45% at 85% 90%,#7a2a35 0,transparent 70%),radial-gradient(40% 30% at 55% 50%,#75497e 0,transparent 70%);background-attachment:fixed;min-height:100vh}
main{max-width:860px;margin:0 auto;padding:18px max(16px,env(safe-area-inset-right)) 40px max(16px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:20px}
a{color:var(--gold-hi)}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.brand{font-family:var(--display);font-size:26px;color:var(--gold-hi);text-decoration:none}
.crumbs{font-family:var(--sc);font-size:15px;letter-spacing:.04em}
h1,h2{font-family:var(--display);font-weight:400;margin:0;text-wrap:balance;text-shadow:0 2px 16px rgba(30,10,15,.7)}
h1{font-size:clamp(34px,7vw,52px);line-height:1.08}h2{font-size:28px;margin-bottom:8px}
.lede{margin:0;max-width:36em;text-shadow:0 1px 10px rgba(30,10,15,.8)}
.hero{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:26px;align-items:start}
.card{border-radius:12px;overflow:hidden;box-shadow:0 16px 40px rgba(10,4,6,.5)}.card svg{display:block;width:100%;height:auto}
.panel{background:var(--glass);border:1px solid var(--line);border-radius:16px;padding:20px;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.panel p{margin:0 0 10px;max-width:38em}.panel p:last-child{margin-bottom:0}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;padding:0;list-style:none}
.chips li{font-family:var(--sc);font-size:15px;letter-spacing:.03em;border:1px solid var(--line);border-radius:999px;padding:3px 12px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:10px 8px;border-top:1px solid var(--line)}
th{font-family:var(--sc);font-weight:400;color:var(--gold-hi);font-size:16px;letter-spacing:.03em;width:24%}
thead th{border-top:0}
.cta{display:inline-block;font-family:var(--sc);font-size:18px;letter-spacing:.06em;text-decoration:none;color:#2a1712;background:linear-gradient(180deg,#f6dc94,#cf9f48 55%,#a87a32);border-radius:999px;padding:13px 24px;box-shadow:0 6px 22px rgba(160,110,40,.35)}
.nav{display:flex;justify-content:space-between;gap:12px;font-family:var(--sc);letter-spacing:.04em}
.grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:18px 12px}
.grid a{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:var(--parch);text-align:center;font-family:var(--sc);font-size:15px}
.grid .card{border-radius:7px;box-shadow:0 6px 16px rgba(10,4,6,.45)}
.foot{text-align:center;font-family:var(--sc);font-size:14px;letter-spacing:.05em}
:focus-visible{outline:2px solid var(--gold-hi);outline-offset:3px}
@media(max-width:620px){.hero{grid-template-columns:1fr}.hero .card{max-width:230px;margin:0 auto}.two{grid-template-columns:1fr}
thead{display:none}table,tbody,tr,th,td{display:block;width:100%}tr{padding:12px 0;border-top:1px solid var(--line)}tr:first-child{border-top:0}th,td{border:0;padding:4px 0}th{font-size:18px}
td::before{content:attr(data-label);display:block;font-family:var(--sc);font-size:14px;letter-spacing:.04em;color:var(--gold-hi);opacity:.85}}`;

const head = (title, desc, url, extra = "") => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta name="theme-color" content="#4a2330"><link rel="icon" type="image/png" href="${SITE}icons/icon-192.png">
<meta property="og:type" content="article"><meta property="og:site_name" content="TarotParrot"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}og-image.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;600&family=IM+Fell+English&family=IM+Fell+English+SC&display=swap" rel="stylesheet">
<style>${CSS}</style>
<script defer src="https://cloud.umami.is/script.js" data-website-id="8f2c6503-a3b6-4358-bc12-5c25381f39a4" data-domains="amarisct.github.io" data-exclude-search="true" data-exclude-hash="true"></script>
${extra}</head><body><main>`;
const foot = rel => `<footer class="foot"><a href="${rel}">TarotParrot</a> · A little birdie told me. · an <a href="https://amarisct.github.io/Amaris/">amaris ct</a> project · <a href="${rel}privacy.html">Privacy</a></footer></main></body></html>\n`;

fs.mkdirSync(path.join(OUT, "cards"), { recursive: true });
const urls = [SITE, SITE + "cards/", SITE + "compatibility.html", SITE + "privacy.html"];
DECK.forEach((k, i) => {
  const s = slug(k), url = `${SITE}cards/${s}/`, prev = DECK[(i + 77) % 78], next = DECK[(i + 1) % 78];
  const base = `${k.name} Tarot Meaning: Upright & Reversed`;
  const title = base.length <= 50 ? `${base} | TarotParrot` : base;
  const desc = `${k.name} tarot meaning, upright (${kw(k.up).slice(0, 2).join(", ")}) and reversed (${kw(k.rv).slice(0, 2).join(", ")}), for love, work and money.`;
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["TarotParrot", SITE], ["Tarot card meanings", SITE + "cards/"], [k.name, url]].map(([name, item], n) => ({ "@type": "ListItem", position: n + 1, name, item })) };
  const kin = DECK.filter(c => c !== k && (k.arcana === "major" ? c.arcana === "major" : c.suit === k.suit));
  const group = k.arcana === "major" ? "Major Arcana" : SUITS[k.suit].name;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: `${k.name} tarot card meaning`, description: desc, url, image: `${SITE}og-image.jpg`, publisher: { "@type": "Organization", name: "TarotParrot" }, about: { "@type": "Thing", name: `${k.name} (tarot card)` } };
  const u = kw(k.up), r = kw(k.rv);
  const FOCUS = { love: ["in how you love and connect", "in how you love and connect"], career: ["at work", "at work"], money: ["with money", "with money"], health: ["in your body and energy", "in your body and energy"], self: ["on your path", "on your path"] };
  const rows = ["love", "career", "money", "health", "self"].map((t, n) => { const L = lens(k, t), a = u[n % u.length], b = r[n % r.length];
    return `<tr><th scope="row">${TOPIC_LABEL[t]}</th><td data-label="Upright">${esc(L[0])} ${esc(k.name)} brings ${esc(a)} ${FOCUS[t][0]}.</td><td data-label="Reversed">${esc(L[1])} Reversed, watch for ${esc(b)} ${FOCUS[t][1]}.</td></tr>`; }).join("");
  const html = head(title, desc, url, `<script type="application/ld+json">${JSON.stringify(ld)}</script><script type="application/ld+json">${JSON.stringify(crumbs)}</script>`) + `
<header class="top"><a class="brand" href="../../">TarotParrot</a><nav class="crumbs" aria-label="Breadcrumb"><a href="../">All 78 cards</a> › ${esc(k.name)}</nav></header>
<section class="hero"><div class="card">${ART.face(k)}</div><div style="display:flex;flex-direction:column;gap:14px">
<p class="crumbs" style="margin:0;color:var(--gold-hi)">${k.arcana === "major" ? `Major Arcana · ${ART.ROMAN[k.num]}` : `${SUITS[k.suit].name} · ${SUITS[k.suit].element}`}</p>
<h1>${esc(k.name)} tarot card meaning</h1>
<p class="lede">${esc(about(k))}</p>
<p style="margin:0"><a class="cta" href="../../">Ask TarotParrot a question</a></p></div></section>
<div class="two">
<section class="panel"><h2>Upright</h2><ul class="chips">${kw(k.up).map(x => `<li>${esc(x)}</li>`).join("")}</ul><p>${esc(k.upM)}</p></section>
<section class="panel"><h2>Reversed</h2><ul class="chips">${kw(k.rv).map(x => `<li>${esc(x)}</li>`).join("")}</ul><p>${esc(k.rvM)}</p></section>
</div>
<section class="panel"><h2>${esc(k.name)} in a reading about…</h2><table><thead><tr><th scope="col"></th><th scope="col">Upright</th><th scope="col">Reversed</th></tr></thead><tbody>${rows}</tbody></table></section>
<section class="panel"><h2>Draw it for yourself</h2><p>TarotParrot shuffles the deck with your own touch, the way your phone moves and the moment you ask, then answers your question in plain words. It's free, and your question never leaves your device unless you choose to send it.</p><p><a class="cta" href="../../">Start a reading</a></p></section>
<section class="panel"><h2>More from the ${esc(group)}</h2><p>${kin.map(c => `<a href="../${slug(c)}/">${esc(c.name)}</a>`).join(" · ")}</p></section>
<nav class="nav" aria-label="More cards"><a href="../${slug(prev)}/">‹ ${esc(prev.name)}</a><a href="../">All cards</a><a href="../${slug(next)}/">${esc(next.name)} ›</a></nav>
` + foot("../../");
  fs.mkdirSync(path.join(OUT, "cards", s), { recursive: true });
  fs.writeFileSync(path.join(OUT, "cards", s, "index.html"), html);
  urls.push(url);
});
const groups = [["Major Arcana", DECK.filter(k => k.arcana === "major")], ...["wands", "cups", "swords", "pentacles"].map(s => [SUITS[s].name, DECK.filter(k => k.suit === s)])];
fs.writeFileSync(path.join(OUT, "cards", "index.html"), head("Tarot Card Meanings: All 78 Cards | TarotParrot", "Every tarot card's meaning, upright and reversed, with what it means for love, work and money. Original watercolor cards from TarotParrot.", SITE + "cards/", `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", name: "Tarot card meanings", url: SITE + "cards/", mainEntity: { "@type": "ItemList", numberOfItems: DECK.length, itemListElement: DECK.map((k, n) => ({ "@type": "ListItem", position: n + 1, name: k.name, url: `${SITE}cards/${slug(k)}/` })) } })}</script>`) + `
<header class="top"><a class="brand" href="../">TarotParrot</a><p class="crumbs" style="margin:0">A little birdie told me.</p></header>
<h1>Tarot card meanings</h1><p class="lede">All 78 cards, upright and reversed, with what each means for love, work, money and more. Tap a card to read it in full, or <a href="../">ask TarotParrot a question</a>. Curious about two people instead? See <a href="../compatibility.html">birth chart compatibility</a>, browse the <a href="../signs/">12 zodiac signs</a>, or see the <a href="../year-ahead-2027.html">2027 astrology calendar</a>.</p>
${groups.map(([g, ks]) => `<section class="panel"><h2>${g}</h2><ul class="grid">${ks.map(k => `<li><a href="${slug(k)}/"><span class="card">${ART.face(k)}</span>${esc(k.name)}</a></li>`).join("")}</ul></section>`).join("")}
` + foot("../"));
/* a plain guide to what the Friends tab compares */
{
  const url = SITE + "compatibility.html", title = "Birth Chart Compatibility: How to Compare Two Charts | TarotParrot",
    desc = "How birth chart compatibility works: what the Sun, Moon, Venus and Mars show between two people, what the aspects mean, and how elements blend.";
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: "Birth chart compatibility: how to compare two charts", description: desc, url, image: `${SITE}og-image.jpg`, publisher: { "@type": "Organization", name: "TarotParrot" } };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["TarotParrot", SITE], ["Birth chart compatibility", url]].map(([name, item], n) => ({ "@type": "ListItem", position: n + 1, name, item })) };
  const table = (heads, rows) => `<table><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-label="${heads[i + 1]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const html = head(title, desc, url, `<script type="application/ld+json">${JSON.stringify(ld)}</script><script type="application/ld+json">${JSON.stringify(crumbs)}</script>`) + `
<header class="top"><a class="brand" href="./">TarotParrot</a><nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> › Compatibility</nav></header>
<h1>Birth chart compatibility</h1>
<p class="lede">Sun signs alone say little about two people. A chart comparison looks at where each person's planets sit in relation to the other's. Here is how to read one. It is a symbolic language for reflection, not a verdict on anyone.</p>
<p style="margin:0"><a class="cta" href="./#friends">Compare two charts</a></p>
<section class="panel"><h2>Start with four placements</h2>${table(["Placement", "What it speaks to", "A question to ask"], [
  ["Sun", "Who you each are at the core", "Can we both be ourselves here?"],
  ["Moon", "What each of you needs to feel safe", "Do we comfort each other the way the other wants?"],
  ["Venus", "How you show care and what you enjoy", "Does my affection arrive the way I mean it?"],
  ["Mars", "Drive, desire and temper", "What happens when we disagree?"]])}
<p>Mercury adds how you talk, Saturn how things hold up over time, and the rising sign how you first come across. The rising sign needs a birth time and city.</p></section>
<section class="panel"><h2>Aspects: the angles between planets</h2><p>An aspect is a particular angle between one person's planet and the other's. The closer it is to exact, the more weight it usually gets.</p>${table(["Aspect", "Angle", "How it tends to feel"], [
  ["Conjunction ☌", "0°", "Strong and merged. Gentle planets feel warm; Mars or Saturn can feel heavy or heated."],
  ["Sextile ⚹", "60°", "Friendly, with a little effort."],
  ["Square □", "90°", "Friction that asks for adjustment."],
  ["Trine △", "120°", "Ease and natural flow."],
  ["Opposition ☍", "180°", "Attraction and tug of war: two sides of one theme."]])}
<p>A comparison with only easy aspects is not automatically better. Friction can be where people learn the most, and ease can be taken for granted.</p></section>
<section class="panel"><h2>How the elements blend</h2>${table(["Elements", "Signs", "Common pattern"], [
  ["Same element", "Such as Aries and Leo", "A similar rhythm. Easy to understand, sometimes too alike."],
  ["Fire with Air", "Aries, Leo, Sagittarius with Gemini, Libra, Aquarius", "Ideas and action feed each other."],
  ["Earth with Water", "Taurus, Virgo, Capricorn with Cancer, Scorpio, Pisces", "Steadiness and feeling support each other."],
  ["Fire with Water, Earth with Air", "Such as Leo and Scorpio", "Contrast: friction, or a useful balance."],
  ["Fire with Earth, Air with Water", "Such as Aries and Taurus", "Different speeds. Each may stretch the other."]])}</section>
<section class="panel"><h2>Without a birth time</h2><p>You can still compare the Sun and most planets. The Moon moves about 13 degrees a day, so it may be uncertain, and the rising sign is left out.</p></section>
<section class="panel"><h2>Keep it kind</h2><p>No chart can tell you whether someone loves you or whether a relationship will last. Use what you read to start a conversation. In TarotParrot's Friends tab, the birth details you add are saved on your device and are not sent anywhere.</p><p><a class="cta" href="./#friends">Add a friend</a></p></section>
<p>Want a second angle? <a href="cards/">Read the tarot card meanings</a>, including <a href="cards/the-lovers/">The Lovers</a> and <a href="cards/two-of-cups/">Two of Cups</a>.</p>
` + foot("./");
  fs.writeFileSync(path.join(OUT, "compatibility.html"), html);
}

/* the sky calendar for the year ahead: worked out with the same astronomy data as the app */
{
  const YEAR = 2027;
  const SKYCODE = ["vendor/astronomy.browser.min.js", "deck.js", "question.js", "cosmic.js", "today.js", "year.js"].map(f => fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");
  const { yearSky, SIGN, MONTH_NAMES, PLANETS } = new Function(SKYCODE + "; return { yearSky, SIGN, MONTH_NAMES, PLANETS };")();
  const sky = yearSky(YEAR), G = Object.fromEntries(PLANETS.map(p => [p.key, p.glyph]));
  const day = d => d.toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric" });
  const dshort = d => d.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
  const sg = i => `${SIGN[i].glyph} ${SIGN[i].name}`;
  const url = SITE + `year-ahead-${YEAR}.html`;
  const title = `${YEAR} Astrology Calendar: Eclipses, Mercury Retrograde and Moons | TarotParrot`;
  const retro = sky.retros.filter(r => r.key === "Mercury" && r.to);
  const mars = sky.retros.find(r => r.key === "Mars" && r.to);
  const desc = `The ${YEAR} sky in one place: ${retro.length} Mercury retrogrades (${retro.map(r => dshort(r.from) + " to " + dshort(r.to)).join(", ")}), ${sky.eclipses.length} eclipses and every new and full moon, with what each tends to mean.`;
  const EC = { annular: "annular", total: "total", penumbral: "penumbral", partial: "partial", hybrid: "hybrid" };
  const ecWords = e => e.kind === "solar" ? `${EC[e.detail] || e.detail} solar eclipse` : `${EC[e.detail] || e.detail} lunar eclipse`;
  const mercMeaning = [
    "A time to review: re-read, back up, confirm plans and finish old business before starting new things.",
    "Messages and travel plans may need extra room. Old contacts and unfinished projects often resurface.",
    "A chance to revise before the year closes: tidy loose ends and choose what you carry forward."
  ];
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: `${YEAR} astrology calendar: eclipses, Mercury retrograde and moons`, description: desc, url, image: `${SITE}og-image.jpg`, datePublished: "2026-12-27", publisher: { "@type": "Organization", name: "TarotParrot" } };
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["TarotParrot", SITE], [`${YEAR} astrology calendar`, url]].map(([name, item], n) => ({ "@type": "ListItem", position: n + 1, name, item })) };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [
    [`When is Mercury retrograde in ${YEAR}?`, `In ${YEAR} Mercury is retrograde ${retro.map(r => `from ${day(r.from)} to ${day(r.to)}`).join(", ")} (UTC dates).`],
    [`When are the eclipses in ${YEAR}?`, sky.eclipses.map(e => `${day(e.when)}: ${ecWords(e)} in ${SIGN[e.sign].name}`).join("; ") + " (UTC dates)."],
    [`Is astrology a prediction?`, "TarotParrot treats astrology as a symbolic language for reflection. It can't tell you what will happen."]
  ].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const rows = (heads, list) => `<table><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${list.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-label="${heads[i + 1]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const slow = sky.ingresses.filter(i => ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"].includes(i.key));
  const moonRows = MONTH_NAMES.map((m, i) => { const ms = sky.moons.filter(x => x.when.getUTCMonth() === i), n = ms.filter(x => x.kind === "new"), f = ms.filter(x => x.kind === "full"); const cell = l => l.length ? l.map(x => `${dshort(x.when)}, ${sg(x.sign)}`).join("<br>") : "none"; return [m, cell(n), cell(f)]; });
  const html = head(title, desc, url, `<script type="application/ld+json">${JSON.stringify(ld)}</script><script type="application/ld+json">${JSON.stringify(crumbs)}</script><script type="application/ld+json">${JSON.stringify(faq)}</script>`) + `
<header class="top"><a class="brand" href="./">TarotParrot</a><nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> › ${YEAR} astrology calendar</nav></header>
<h1>${YEAR} astrology calendar</h1>
<p class="lede">The year's sky in one place: ${sky.eclipses.length} eclipses, ${retro.length} Mercury retrogrades, the slow planets changing signs, and every new and full moon. Dates are worked out from astronomical data, in UTC, so a few may fall a day earlier or later where you live. Astrology is a symbolic language for reflection, not a forecast.</p>
<p style="margin:0"><a class="cta" href="./#year">See my own ${YEAR}</a></p>
<section class="panel" id="mercury"><h2>Mercury retrograde ${YEAR}</h2><p>Mercury seems to move backward three times this year. In astrology that is read as a time to slow down around communication, travel and technology. It is an optical effect of the planets' orbits, not a cause of bad luck.</p>${rows(["Begins", "Ends", "Signs", "A gentle way to use it"], retro.map((r, i) => [day(r.from), day(r.to), `${sg(Math.floor(r.fromLon / 30))}${Math.floor(r.fromLon / 30) !== Math.floor(r.toLon / 30) ? " to " + sg(Math.floor(r.toLon / 30)) : ""}`, mercMeaning[i % 3]]))}<p class="hint">Dates are the turning points of Mercury's motion; many people also watch the week before and after.</p></section>
<section class="panel" id="eclipses"><h2>Eclipses in ${YEAR}</h2><p>Eclipses are read as turning points: new chapters, endings and things coming to light. They are felt most by people with planets near the eclipse degree, and the effect is usually described as unfolding over weeks or months.</p>${rows(["Date", "Eclipse", "Sign"], sky.eclipses.map(e => [day(e.when), ecWords(e), sg(e.sign)]))}</section>
<section class="panel" id="planets"><h2>The slow planets</h2><p>Jupiter, Saturn, Uranus, Neptune and Pluto set the background of whole years.</p>${slow.length ? `<p>Sign changes this year: ${slow.map(i => `${G[i.key]} ${i.key} enters ${sg(i.sign)} on ${day(i.when)}`).join("; ")}.</p>` : `<p>None of them change sign this year.</p>`}${rows(["Planet", "Retrograde", "Moves backward from"], sky.retros.filter(r => ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Mars"].includes(r.key)).map(r => [`${G[r.key]} ${r.key}`, r.to ? `${dshort(r.from)} to ${dshort(r.to)}` : `from ${dshort(r.from)}`, sg(Math.floor(r.fromLon / 30))]))}<p class="hint">Some periods began before ${YEAR} or end after it.</p></section>
<section class="panel" id="moons"><h2>New moons and full moons ${YEAR}</h2><p>New moons are read as a time for beginnings and intentions. Full moons as a time to notice what has come to light and to let something go.</p>${rows(["Month", "New moon", "Full moon"], moonRows)}</section>
<section class="panel" id="seasons"><h2>When the Sun changes sign</h2><p>The "seasons" begin when the Sun enters each sign.</p>${rows(["Sign", "Begins"], sky.seasons.sort((a, b) => a.when - b.when).map(x => [sg(x.sign), day(x.when)]))}<p>Read about each sign on the <a href="signs/">zodiac signs page</a>, or <a href="compatibility.html">compare two charts</a>.</p></section>
<section class="panel"><h2>Make it personal</h2><p>This calendar is the same for everyone. In the app, add your birth date, time and city and TarotParrot draws a card for each month of ${YEAR} and shows which slow planets may touch your own chart. It runs on your device and your details are not sent anywhere.</p><p><a class="cta" href="./#year">Open my ${YEAR}</a> <a href="cards/">Browse the 78 card meanings</a></p></section>
` + foot("./");
  fs.writeFileSync(path.join(OUT, `year-ahead-${YEAR}.html`), html);
  urls.push(url);
}
/* one page per sign */
{
  const { ZODIAC } = new Function(fs.readFileSync(path.join(SRC, "cosmic.js"), "utf8") + "; return { ZODIAC };")();
  const DATES = ["March 21 to April 19","April 20 to May 20","May 21 to June 20","June 21 to July 22","July 23 to August 22","August 23 to September 22","September 23 to October 22","October 23 to November 21","November 22 to December 21","December 22 to January 19","January 20 to February 18","February 19 to March 20"];
  const dir = path.join(OUT, "signs"); fs.mkdirSync(dir, { recursive: true });
  const top = here => `<header class="top"><a class="brand" href="${here ? "../../" : "../"}">TarotParrot</a><nav class="crumbs" aria-label="Breadcrumb">${here ? `<a href="../">All 12 signs</a> › ${here}` : "A little birdie told me."}</nav></header>`;
  urls.push(SITE + "signs/");
  ZODIAC.forEach((z, i) => {
    const [name, glyph, element, modality, ruler, core, need, seen, major] = z, s = name.toLowerCase(), url = `${SITE}signs/${s}/`;
    const k = DECK.find(c => c.arcana === "major" && c.num === major);
    const same = ZODIAC.filter(o => o !== z && o[2] === element).map(o => `<a href="../${o[0].toLowerCase()}/">${o[0]}</a>`).join(" and ");
    fs.mkdirSync(path.join(dir, s), { recursive: true });
    fs.writeFileSync(path.join(dir, s, "index.html"), head(`${name} Sign: Dates, Traits and Tarot Card | TarotParrot`, `${name} (${DATES[i]}): a ${element.toLowerCase()} sign ruled by ${ruler}. Personality, emotional needs, first impressions and its tarot card, ${k.name}.`, url) + `
${top(name)}
<section class="hero"><div class="card">${ART.face(k)}</div><div style="display:flex;flex-direction:column;gap:14px">
<p class="crumbs" style="margin:0;color:var(--gold-hi)">${DATES[i]}</p><h1>${name} ${glyph}&#xFE0E;</h1>
<ul class="chips"><li>${element}</li><li>${modality}</li><li>Ruled by ${esc(ruler)}</li></ul>
<p class="lede">Dates can shift by a day depending on the year. TarotParrot works yours out from your birth date.</p>
<p style="margin:0"><a class="cta" href="../../#chart">See your whole chart</a></p></div></section>
<section class="panel"><h2>${name} Sun: who you are</h2><p>With the Sun in ${name}, you may be ${esc(core)}.</p></section>
<section class="panel"><h2>${name} Moon: what you need</h2><p>With the Moon in ${name}, what helps you feel like yourself is ${esc(need)}.</p></section>
<section class="panel"><h2>${name} rising: how you come across</h2><p>With ${name} rising, people may first find you ${esc(seen)}.</p></section>
<section class="panel"><h2>The ${name} tarot card: ${esc(k.name)}</h2><p>${esc(k.upM)}</p><p><a href="../../cards/${slug(k)}/">Read the full meaning of ${esc(k.name)}</a></p></section>
<section class="panel"><h2>${name} and other signs</h2><p>${name} shares the element of ${element} with ${same}. A Sun sign is only one piece, so to compare two people properly, <a href="../../#friends">put your charts side by side</a> or read <a href="../../compatibility.html">how compatibility works</a>.</p></section>
` + foot("../../"));
    urls.push(url);
  });
  fs.writeFileSync(path.join(dir, "index.html"), head("The 12 Zodiac Signs: Dates, Traits and Tarot Cards | TarotParrot", "All 12 zodiac signs with dates, elements, ruling planets, personality and the tarot card linked to each.", SITE + "signs/") + `
${top()}
<h1>The 12 zodiac signs</h1><p class="lede">Dates, traits and the tarot card that goes with each one. Looking ahead? See the <a href="../year-ahead-2027.html">2027 astrology calendar</a>.</p>
<section class="panel"><table><tbody>${ZODIAC.map((z, i) => `<tr><th scope="row"><a href="${z[0].toLowerCase()}/">${z[0]}</a></th><td>${DATES[i]}</td><td>${z[2]}</td></tr>`).join("")}</tbody></table></section>
` + foot("../"));
}
/* for people searching for an astrology app like Co-Star: only claims about TarotParrot */
{
  const url = SITE + "co-star-alternative.html";
  const title = "A Free Co-Star Alternative with Tarot | TarotParrot";
  const desc = "Looking for an app like Co-Star? TarotParrot has a free daily horoscope from your birth chart, compatibility and tarot readings. No account needed.";
  fs.writeFileSync(path.join(OUT, "co-star-alternative.html"), head(title, desc, url) + `
<header class="top"><a class="brand" href="./">TarotParrot</a><nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> › Co-Star alternative</nav></header>
<h1>Looking for a Co-Star alternative?</h1>
<p class="lede">TarotParrot is a free astrology and tarot app that runs in your browser and can be added to your home screen.</p>
<p style="margin:0"><a class="cta" href="./#chart">See your birth chart</a></p>
<section class="panel"><h2>What you get</h2><ul>
<li>A daily horoscope that compares today's sky with your own birth chart</li>
<li><a href="compatibility.html">Birth chart compatibility</a> with friends and partners</li>
<li>A <a href="year-ahead-2027.html">2027 astrology calendar</a> and a page for each of the <a href="signs/">12 zodiac signs</a></li>
<li>Tarot readings you shuffle yourself, with <a href="cards/">all 78 card meanings</a></li></ul></section>
<section class="panel"><h2>Your details</h2><p>No account is needed, and your birth details are kept in your browser. See the <a href="privacy.html">privacy page</a>.</p></section>
<p>TarotParrot is an independent project and is not affiliated with or endorsed by Co-Star.</p>
` + foot("./"));
  urls.push(url);
}
/* lastmod is only as useful as it is true: the day a page last changed, not the day of the build */
const { execFileSync } = require("child_process");
const git = args => { try { return execFileSync("git", args, { cwd: OUT, encoding: "utf8" }).trim(); } catch (e) { return ""; } };
const today = new Date().toISOString().slice(0, 10);
const lastmod = u => { let f = u.slice(SITE.length); if (!f || f.endsWith("/")) f += "index.html"; return git(["status", "--porcelain", "--", f]) ? today : git(["log", "-1", "--format=%cs", "--", f]) || today; };
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${lastmod(u)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
console.log(`wrote ${DECK.length} card pages, cards/index.html and sitemap.xml (${urls.length} URLs) to ${OUT}`);
