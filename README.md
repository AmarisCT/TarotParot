# TarotParrot

*A little birdie told me.*

TarotParrot is a tarot reading app that installs to your home screen. Every shuffle is shaped by the person asking: touch or mouse swirls, scrolling, typing rhythm, phone motion, the moment they ask (moon phase and sun sign), their question, and their birthday if they add it. All of that is mixed with the device's secure random generator and never leaves the device.

An [amaris ct](https://amarisct.github.io/Amaris/) project.

## Features

- **Four tabs:** Today, Tarot, Chart and Friends.
- **Compatibility (Friends tab):** add a friend's or partner's birth details and see how the two charts line up: where you click, where you may rub, element blends, the card between you and a connection spread. Saved on the device only. "Share our match" makes a story-sized image (their name stays off unless you choose it), and "Invite" shares a plain link that carries no names or birth details.
- **Year Ahead (Chart and Today tabs):** twelve month cards, the big slow-planet themes touching your chart, your personal year number and the year's key dates (eclipses, retrogrades, moons). Worked out on the device; `src/year.js` is built so a future chart report can reuse it. A public version is `year-ahead-2027.html`.
- **Daily horoscope (Today tab):** each day TarotParrot compares the current sky with your own birth chart (aspects with orbs, fast planets for the day, slow planets as big themes) and turns it into a headline, Do and Don't lists, a love/work/mind/energy glance, and plain-language explanations. Plus card of the day, the moon today and where every planet is, with Mercury retrograde alerts.

- **Readings that answer the question,** in softer, symbolic language ("the cards suggest…"), never claiming certainty about other people or the future.
- **Cards read together:** each reading explains how key cards support, pull against, or echo each other, using their elements, positions and reversals.
- **Question types:** The app reads the topic (love, work, money, health, family, friends, home, studies, creative work, life path) and the kind of question: yes-or-no, when, how, why, how someone feels, how something will turn out, or a choice between two options. Each reading opens with a direct answer, then explains it through the cards' positions.
- **Spreads:** Single Pull, Yes or No, Past · Present · Future, Love, Connection, Career, Decision, Personal Growth, Celtic Cross, plus New Moon and Full Moon spreads that appear during those phases.
- **Clarifier cards** to add detail to one position without redrawing.
- **Card of the day** with a streak counter, plus birth and personal year cards from your birthday.
- **Learn the cards:** browse and search all 78 original watercolor-and-gold cards, upright and reversed.
- **Tap any card** to see it full-screen with its meaning.
- **Journal** on the device, with notes, tags, favorites, search, "did it come true?", stats on your most-drawn cards, and backup/restore.
- **Settings:** separate sound and vibration switches, short or detailed readings, and a still background.
- **Optional AI-written readings** (off until set up): see `ai-worker/README.md`. People always see exactly what will be sent before anything leaves their device.
- **Share as image:** a story-sized picture of the reading, with the question hidden unless you choose to show it.
- **Sound and vibration** synthesized live.
- **Visit counting** with Umami (no cookies): pages, screens, time and approximate location, never questions or birth details. See `privacy.html`.
- **Link previews** (`og-image.jpg`) and promo loops in `promo/`.

## Files

- `index.html`: the whole app, built from `src/`
- `manifest.webmanifest`, `sw.js`, `icons/`: home-screen install and offline support
- `year-ahead-2027.html`: the 2027 sky calendar, built by `src/make-card-pages.js` from `src/year.js`
- `compatibility.html`: a plain guide to chart comparison, for people searching for it
- `signs/`: a page for each of the 12 zodiac signs, plus an index, built by `src/make-card-pages.js`
- `cards/`: one page per card (78), plus `cards/index.html`, for people searching card meanings; `sitemap.xml` lists every page for Google
- `src/`: `friends.js` chart comparison, `year.js` year-ahead sky and themes, `deck.js` meanings, `question.js` question reading and answers, `art.js` card art, `app.js` app logic, `style.css`, `index.template.html`

To change the app, edit files in `src/`, then run `python3 build.py` to rebuild `index.html`, and `node src/make-card-pages.js` to rebuild the card pages and sitemap.
