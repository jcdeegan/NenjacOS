# NenjacOS Canon

Everything invented for NenjacOS that is **not** in the show scripts.
Read this before adding anything, so future work stays consistent.
Show canon always outranks this document.

---

## The core conceit

Every Nenjac character is an **object with a face** — Deegs is a cheeseburger,
Starr is a piece of lined paper, Cas is an electric guitar, the Chief is a
police badge. That is the single most important fact about this universe, and
it drives the entire icon language: NenjacOS is a skeuomorphic OS made of
glossy objects, in a world made of objects.

The characters are drawn flat with bold black features. The OS chrome is
glossy and dimensional. **Do not restyle the characters to match the chrome** —
the contrast is the look. Flat stickers inside a wet, glassy machine.

---

## Design language: Aquagloss

Defined in `src/css/tokens.css`. Do not invent a parallel system.

A NenjacOS surface is always five layers:

1. a base gradient
2. a top highlight (the `--gloss-top` recipe)
3. bottom bounce-light
4. a 1px inner white rim
5. an outer shadow

Light comes from above. Nothing is muddy. Nothing is flat except the
characters.

**Themes** — Bluefield (default), Meadowlark, Sundowner, Graphite,
Sandbar 95 (square corners, no gloss, beige — the NenjacOS 95 look), and
Red Room (hidden; unlocked by an easter egg).

**Sound** — bright, wet, major-key. Synthesised in WebAudio, no audio files.
The system should sound happy to see you. Composed in 2011, never changed,
"on the grounds that it is correct."

---

## The operating system

**NenjacOS 7 "Bluefield"**, Home Premium, build 7.0.2412.19, by
**Molougney Microsystems**. Slogan: *One Step Ahead.*™

### Release history

| Release | Year | Note |
|---|---|---|
| NenjacOS 1 | 1981 | Text only. Four disks, three worked. |
| NenjacOS 2.5 | 1986 | Added a cursor. The city was not ready. |
| NenjacOS 95 "Sandbar" | 1995 | The beige years. |
| NenjacOS ME "Molougney Edition" | 1999 | Named after the CEO. A catastrophe. |
| NenjacOS 4 "Gasoline" | 2002 | Fast. Flammable. Recalled in six counties. |
| NenjacOS 6 "Halcyon" | 2007 | The one everybody liked. |
| NenjacOS 7 "Bluefield" | 2012 | Current. |

**NenjacOS ME is a permanent running joke.** Molougney does not comment on it,
has never commented on it, and "would like to move forward." Their QA
department has been vacant since 1999 — the year ME shipped. These two facts
are stated separately throughout the OS and are never connected out loud.
Keep it that way.

---

## Software companies

Never name anything "Nenjac [App]". Different companies make different
software, and they do not like each other.

| Company | Founded | Makes | Character |
|---|---|---|---|
| **Molougney Microsystems** | 1978 | NenjacOS, Portfolio, Bezel, Backtalk, Skylark, Jotter, Snip, Almanac, The Depot, Blabber | Corporate, amnesiac, run by Monoleg Molougney |
| **Papercut Software** | 1994 | Foolscap, Marquee, Postmark | Small, earnest, excellent, no marketing budget |
| **Rainbarrel Interactive** | 1999 | Smudge, Chroma Deluxe | Enthusiasm over training. "Make A Mess." |
| **Amp & Ash Audio** | 2001 | Sixstring, Loudmouth | Two guitarists who agree on nothing |
| **Redwing Diagnostics** | 2004 | Vitals | Medically over-caffeinated |
| **Truncheon Digital Division** | 2009 | Truncheon Guard, Cop Tag | The NCPD's software arm. Cannot be removed. |
| **Oregano Networks** | 2003 | Strongbox | The Morelli family. "Legally distinct. Legally." |
| **Outt Media Group** | 1988 | Reel | Warren. Updates ship when he remembers. |
| **Quotient Labs** | 2006 | Abacus, Clippings | Nerd. Correct. Insufferable. |
| **McQueen Media** | 2010 | Nenjigram, Shoort | The McQueens. 41 employees, all named McQueen. |
| **Wondex Corporation** | 1998 | wondex.nj | Indexes all 11 websites |
| **Sizzle Interactive** | 2000 | Minefield, Solitude, Burger Run | Founder never photographed. "Very normal." |

**Monoleg Molougney is the CEO of the company that makes the OS.** He is also
the man the Chief beats at town meetings roughly weekly. He is the wealthiest
person in Nenjac City. He has declined to comment forty-one times. This is
the best joke in the project — protect it.

---

## Hardware

**Molougney Aerodesk 4400-XL** — CORTEX-9 Quad @ 2.66 GHz, Rainbarrel
VividStream 512, 8 GB, disks BLUEFIELD (C:) and ARCHIVE (D:).

### Two permanent mysteries

Both appear in multiple places and are **never explained anywhere**. Do not
resolve them.

**1. `truncheon.sys`** — the kernel watchdog. Started before POST. Cannot be
disabled, cannot be removed. The boot log says this "is normal" and to "stop
asking." Five different subsystems refuse to remove it, each in a different
voice, all meaning "No."

**2. Unknown Device (bus 0, slot 7)** — no driver, no vendor ID, no function.
Present since the factory on every unit ever shipped. Appears in the process
list using 0% CPU and 0 MB; you cannot end it because there is nothing to end.
Reports a temperature despite having no temperature sensor. Redwing has filed
tickets since 2004; Molougney closes them as "working as intended."

---

## The Nenjac internet

Eleven websites plus the search engine. Wondex indexes all of them and has
since 1998. That number is a joke — **if you add a site, update the joke**
(it appears in `web.js` in three places and in Skylark's reviews).

`wondex.nj` · `nenjacwiki.nj` · `ncpd.nj` · `nenjactheater.nj` ·
`molougney.nj` · `nenjacnews.nj` (The Nenjac City Herald, est. 1902,
*"All The News We Are Allowed To Print"*) · `mcqueen.nj` · `oregano.nj` ·
`starrpower.nj` (Starr's terrible 2019 homepage, visitor count 41) ·
`thetruth.nj` (conspiracy site; every claim it makes is verifiable elsewhere
in the OS) · `nenjacboards.nj` · `nenjacweather.nj`

---

## The 1996 thread

Invented, load-bearing, and deliberately unresolved.

Nenjac Theater has staged the same production — *"A Night To Remember"* —
every year since 1996. The 1996 season was performed once, then cancelled;
the theater closed for repairs. Warren Outt has directed every season since
and has declined to discuss 1996 every time.

Warren is canonically never angry. The OS adds: he has not been angry
**since 1996**.

Three separate sources reference this (the archived file on D:, the Wiki, and
thetruth.nj). None of them explain it. **Do not explain it.** If you extend
it, add another source that also fails to explain it.

---

## Comedy rules

- Normal, believable software alongside ridiculous details is funnier than
  constant chaos. Most of Portfolio, Foolscap and Abacus are just good
  software. That is what makes Truncheon Guard land.
- Do not make every UI element a joke.
- The darkest material (the Chief's dinner, McCormack's family) is delivered
  **flat and understated**, never with a wink.
- Characters must behave consistently:
  - **Starr** — relentless positivity, total denial, obsessed with Dean
  - **Deegs** — normal on the surface, thin ruse, deflects when startled
  - **Cas** — lowercase always, chill, "yooo", "peak"
  - **Spencer** — brainrot, "real", calls everyone ballsacks, actually loyal
  - **Elea** — chatty, caffeinated, the only one who notices anything
  - **Warren** — exhausted, permissive, decides not to say
  - **Chief** — enthusiastic municipal violence, genuinely cheerful
  - **Nerd** — correct, unwanted, interrupts at the wrong moment
  - **Neen** — never speaks; everyone understands anyway
  - **Rocco** — grunts; Lorenzo translates at length

---

## Character tiers

Tier 1 (main, appear constantly): Deegs, Starr, Cas, Spencer, Elea, Warren,
Chief, Dean.
Tier 2 (recurring): Neen, Nerd, McCormack, Travis, Tony, Lorenzo, Rocco,
Monoleg, Gianni, Valentina, Gertrude, Principal Schoolman, Heisenburger.
Tier 3 (background, appear occasionally): everyone else — 31 of them.

`N.chars.random()` weights this 6:3:1. Use tiers rather than picking by hand,
so minor characters keep surfacing without crowding the mains.

---

## Rules for future work

1. Do not rename established apps, companies or concepts between sessions.
2. Do not resolve `truncheon.sys`, Unknown Device, or 1996.
3. Every new easter egg gets a full entry in `EASTER_EGGS.txt`.
4. New apps need a plausible publisher — reuse an existing company where it
   fits, invent one only when the rivalry is worth it.
5. Preserve the flat-character / glossy-chrome contrast.
6. Run the smoke test before calling anything done.
