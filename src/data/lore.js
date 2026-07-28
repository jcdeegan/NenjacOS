/* ============================================================
   NenjacOS — SYSTEM LORE
   Companies, version history, legal boilerplate, hardware.
   ------------------------------------------------------------
   Rule for this file: no real-world brands. Every product in
   Nenjac City is made by somebody who lives in Nenjac City,
   and most of them hate each other.
   ============================================================ */
(function (N) {
  'use strict';

  /* ---------- THE OPERATING SYSTEM ITSELF ---------- */
  const SYSTEM = {
    name: 'NenjacOS',
    edition: 'Home Premium',
    version: '7',
    codename: 'Bluefield',
    build: '7.0.2412.19',
    vendor: 'Molougney Microsystems',
    vendorShort: 'Molougney',
    slogan: 'One Step Ahead.™',
    copyright: '© 1978–present Molougney Microsystems, Nenjac City. All rights reserved, aggressively.',
    licensedTo: 'A Valued Nenjac City Resident',
    productKey: 'NJ7-BLUE-FIELD-XXXXX-9F2K1',
    eula: 'By using NenjacOS you agree that Molougney Microsystems is not liable for anything ' +
          'that happens to you, near you, or because of you. This includes but is not limited to ' +
          'data loss, hardware failure, structural fire, and being tagged during Cop Tag.'
  };

  /* ---------- RELEASE HISTORY ----------
     Implied history is most of what makes an OS feel real. */
  const RELEASES = [
    { v: '1.0',  year: 1981, name: 'NenjacOS 1',        note: 'Text only. Shipped on four disks, three of which worked.' },
    { v: '2.5',  year: 1986, name: 'NenjacOS 2.5',      note: 'Added a mouse cursor. Nenjac City was not ready.' },
    { v: '95',   year: 1995, name: 'NenjacOS 95 "Sandbar"', note: 'The beige years. Still the favourite of exactly one demographic.' },
    { v: 'ME',   year: 1999, name: 'NenjacOS ME "Molougney Edition"',
      note: 'Named after the CEO. Widely regarded as the worst thing to ever happen to Nenjac City, ' +
            'a city that has had a quadruple homicide at a dinner table.' },
    { v: '4',    year: 2002, name: 'NenjacOS 4 "Gasoline"', note: 'Fast. Extremely flammable. Recalled in six counties.' },
    { v: '6',    year: 2007, name: 'NenjacOS 6 "Halcyon"',  note: 'The one everybody actually liked. Support ended; the mourning did not.' },
    { v: '7',    year: 2012, name: 'NenjacOS 7 "Bluefield"', note: 'You are here.', current: true }
  ];

  /* ---------- SOFTWARE COMPANIES ----------
     A real ecosystem needs rivals, not one benevolent monopolist. */
  const COMPANIES = {
    molougney: {
      name: 'Molougney Microsystems', short: 'Molougney', founded: 1978,
      hq: 'Molougney Tower, Downtown Nenjac City',
      ceo: 'monoleg',
      slogan: 'One Step Ahead.™',
      about: 'Makes NenjacOS and about forty percent of everything else on this computer. ' +
             'Founded in a garage by the Molougney family and still run by a Molougney, ' +
             'who is regularly assaulted at public town meetings by municipal law enforcement ' +
             'and returns to work the following morning.',
      color: '#1f6fbe'
    },
    papercut: {
      name: 'Papercut Software', short: 'Papercut', founded: 1994,
      hq: 'Suite 2, above a laundromat',
      slogan: 'Put It In Writing.',
      about: 'A small, deeply earnest office-software house. Their word processor is genuinely ' +
             'excellent and their marketing budget is genuinely zero.',
      color: '#4a90c8'
    },
    rainbarrel: {
      name: 'Rainbarrel Interactive', short: 'Rainbarrel', founded: 1999,
      hq: 'Nenjac City Arts District',
      slogan: 'Make A Mess.',
      about: 'Creative tools for people with more enthusiasm than training. Their flagship paint ' +
             'program ships with 4,096 colours and no undo limit, which their support team ' +
             'describes as "a philosophy, not a bug".',
      color: '#8b63e8'
    },
    ampash: {
      name: 'Amp & Ash Audio', short: 'Amp & Ash', founded: 2001,
      hq: 'A converted garage',
      slogan: 'Loud On Purpose.',
      about: 'Founded by two guitarists who could not agree on anything except that existing ' +
             'music software was bad. Still cannot agree on anything else.',
      color: '#c9302c'
    },
    redwing: {
      name: 'Redwing Diagnostics', short: 'Redwing', founded: 2004,
      hq: 'Nenjac City Industrial Park',
      slogan: 'Know Your Machine.',
      about: 'System utilities and monitoring tools. Their entire staff is visibly, medically ' +
             'over-caffeinated and their software reflects this.',
      color: '#2b45c9'
    },
    truncheon: {
      name: 'Truncheon Digital Division', short: 'Truncheon', founded: 2009,
      hq: 'Nenjac City Police Department, sub-basement',
      slogan: 'We Are Already Inside.',
      about: 'The NCPD’s software arm. Publishes the system’s security suite. Their threat-response ' +
             'philosophy has been described by independent auditors as "not proportionate" and by ' +
             'the Chief as "a good start".',
      color: '#b3141c'
    },
    oregano: {
      name: 'Oregano Networks', short: 'Oregano', founded: 2003,
      hq: 'A restaurant. Just a restaurant. Nothing else.',
      slogan: 'Family Owned. Family Operated.',
      about: 'Distributes free software of uncertain provenance. Legally distinct from the Morelli ' +
             'family. Legally.',
      color: '#4a7a3a'
    },
    outt: {
      name: 'Outt Media Group', short: 'Outt', founded: 1988,
      hq: 'Nenjac Theater, back office',
      slogan: 'It’s Fine. It’s Fine.',
      about: 'Video and playback software maintained by a man who has not slept properly since 1996. ' +
             'Updates ship whenever he remembers.',
      color: '#8fae72'
    },
    quotient: {
      name: 'Quotient Labs', short: 'Quotient', founded: 2006,
      hq: 'Nenjac High School, room 114, after hours',
      slogan: 'Correct, Regardless.',
      about: 'One-person operation. Ships mathematically flawless software with the worst release ' +
             'notes in the industry. Nobody has ever found a bug. Everybody tells him to shut up.',
      color: '#3c4a52'
    },
    mcqueen: {
      name: 'McQueen Media', short: 'McQueen', founded: 2010,
      hq: 'The nicest building in Nenjac City',
      slogan: 'Be Seen.',
      about: 'Social platforms and lifestyle software. Founded by, run by, and largely about ' +
             'the McQueen family.',
      color: '#7fbf6f'
    },
    wondexcorp: {
      name: 'Wondex Corporation', short: 'Wondex', founded: 1998,
      hq: 'Nenjac City',
      slogan: 'What Do You Wonder?',
      about: 'Operates the Wondex portal, which indexes all eleven websites on the Nenjac internet ' +
             'and has done since 1998.',
      color: '#5f8fd8'
    },
    sizzle: {
      name: 'Sizzle Interactive', short: 'Sizzle', founded: 2000,
      hq: 'Unknown. Mail goes to a PO box.',
      slogan: 'Well Done.',
      about: 'A games studio whose founder has never been photographed, never given an interview, ' +
             'and never missed a ship date. Industry rumour holds that he is very normal.',
      color: '#e8a35c'
    }
  };

  /* ---------- HARDWARE ----------
     Shown in Vitals + About. Fake hardware sells the illusion cheaply. */
  const HARDWARE = {
    model: 'Molougney Aerodesk 4400-XL',
    cpu: 'Molougney CORTEX-9 @ 2.66 GHz (Quad)',
    gpu: 'Rainbarrel VividStream 512',
    ram: 8192,
    disk: { label: 'BLUEFIELD', total: 512, free: 337 },
    disk2: { label: 'ARCHIVE (D:)', total: 256, free: 12 },
    net: 'Nenjac Municipal Broadband — 40 Mbit (advertised)',
    bios: 'MOLOUGNEY BIOS v4.71 — © Molougney Microsystems',
    serial: 'MLG-4400-NJC-00171',
    drivers: [
      { name: 'Molougney CORTEX Chipset Driver', v: '9.1.4', ok: true },
      { name: 'Rainbarrel VividStream Display Driver', v: '512.09', ok: true },
      { name: 'Amp & Ash HD Audio Codec', v: '3.3.0', ok: true },
      { name: 'Nenjac Municipal Broadband Adapter', v: '2.0.1', ok: true },
      { name: 'Truncheon Kernel Watchdog', v: '1.0.0', ok: true, note: 'Cannot be disabled.' },
      { name: 'Generic Pointing Device', v: '1.2', ok: true },
      { name: 'Unknown Device', v: '—', ok: false, note: 'Present since factory. Do not remove.' }
    ]
  };

  /* ---------- PLACES ---------- */
  const PLACES = [
    { id: 'theater',  name: 'Nenjac Theater',        bg: 'assets/backgrounds/nenjac-theater-exterior.jpg' },
    { id: 'school',   name: 'Nenjac High School',    bg: 'assets/backgrounds/nenjac-high-school.jpg' },
    { id: 'downtown', name: 'Downtown Nenjac City',  bg: 'assets/backgrounds/downtown.jpg' },
    { id: 'dusk',     name: 'Downtown at Sunset',    bg: 'assets/backgrounds/downtown-sunset.jpg' },
    { id: 'alley',    name: 'The Alley',             bg: 'assets/backgrounds/alley.jpg' },
    { id: 'gym',      name: 'The Gymnasium',         bg: 'assets/backgrounds/gym.jpg' },
    { id: 'vault',    name: 'The Vault',             bg: 'assets/backgrounds/vault.jpg' },
    { id: 'lobby',    name: 'Theater Lobby',         bg: 'assets/backgrounds/theater-lobby.jpg' }
  ];

  /* ---------- WALLPAPERS ----------
     Real backgrounds from the show + generated Frutiger Aero gradients. */
  const WALLPAPERS = [
    { id: 'bluefield', name: 'Bluefield (Default)', type: 'css', theme: 'bluefield',
      css: 'radial-gradient(130% 100% at 50% -10%, #bfe8ff 0%, #6fbdf0 34%, #2c86cc 64%, #0d4f8b 100%)' },
    { id: 'meadow', name: 'Meadowlark', type: 'css', theme: 'meadowlark',
      css: 'linear-gradient(180deg, #a8ddff 0%, #cdeeff 42%, #9fd85f 43%, #4f9c1c 100%)' },
    { id: 'sundown', name: 'Sundowner', type: 'css', theme: 'sundowner',
      css: 'linear-gradient(180deg, #2a3f6b 0%, #7a5a9c 28%, #e07a4a 62%, #ffc043 88%, #ffe9a8 100%)' },
    { id: 'bubbles', name: 'Aeration', type: 'css', theme: 'bluefield',
      css: 'radial-gradient(circle at 18% 78%, rgba(255,255,255,.55) 0 3%, transparent 4%),' +
           'radial-gradient(circle at 72% 34%, rgba(255,255,255,.45) 0 5%, transparent 6%),' +
           'radial-gradient(circle at 44% 62%, rgba(255,255,255,.35) 0 2%, transparent 3%),' +
           'radial-gradient(circle at 88% 71%, rgba(255,255,255,.4) 0 4%, transparent 5%),' +
           'linear-gradient(165deg, #66d8f0 0%, #2c86cc 48%, #0d4f8b 100%)' },
    { id: 'grid', name: 'Molougney Corporate', type: 'css', theme: 'graphite',
      css: 'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px) 0 0/44px 44px,' +
           'linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px) 0 0/44px 44px,' +
           'linear-gradient(160deg, #6c8296 0%, #3c5064 40%, #1b2c3d 100%)' },
    { id: 'theater',  name: 'Nenjac Theater',      type: 'img', src: 'assets/backgrounds/nenjac-theater-exterior.jpg' },
    { id: 'school',   name: 'Nenjac High School',  type: 'img', src: 'assets/backgrounds/nenjac-high-school.jpg' },
    { id: 'downtown', name: 'Downtown',            type: 'img', src: 'assets/backgrounds/downtown.jpg' },
    { id: 'dusk',     name: 'Downtown at Sunset',  type: 'img', src: 'assets/backgrounds/downtown-sunset.jpg' },
    { id: 'gym',      name: 'The Gymnasium',       type: 'img', src: 'assets/backgrounds/gym.jpg' },
    { id: 'rainbow',  name: 'Sunshine And Rainbows', type: 'img', src: 'assets/backgrounds/sunshine-and-rainbows.jpg' },
    { id: 'lobby',    name: 'Theater Lobby',       type: 'img', src: 'assets/backgrounds/theater-lobby.jpg' },
    { id: 'vault',    name: 'The Vault',           type: 'img', src: 'assets/backgrounds/vault.jpg' },
    /* hidden — unlocked by easter egg */
    { id: 'redroom',  name: 'Red Room', type: 'css', theme: 'redroom', hidden: true,
      css: 'radial-gradient(120% 100% at 50% 30%, #6b0d12 0%, #2e0407 60%, #0a0000 100%)' }
  ];

  /* ---------- BOOT SEQUENCE TEXT ---------- */
  const POST = [
    { t: 'MOLOUGNEY BIOS v4.71 — © Molougney Microsystems, Nenjac City', c: '' },
    { t: 'Aerodesk 4400-XL Mainboard', c: 'dim' },
    { t: '', c: '' },
    { t: 'CORTEX-9 Quad @ 2.66 GHz ................ DETECTED', c: 'ok' },
    { t: 'Memory Test: 8192 MB .................... OK', c: 'ok' },
    { t: 'Rainbarrel VividStream 512 ............. OK', c: 'ok' },
    { t: 'Primary Disk: BLUEFIELD 512 GB ......... OK', c: 'ok' },
    { t: 'Secondary Disk: ARCHIVE 256 GB ......... OK', c: 'ok' },
    { t: 'Municipal Broadband Adapter ............ LINK UP', c: 'ok' },
    { t: 'Truncheon Kernel Watchdog .............. ALREADY RUNNING', c: 'warn' },
    { t: 'Unknown Device (bus 0, slot 7) ......... PRESENT', c: 'warn' },
    { t: '', c: '' },
    { t: 'Starting NenjacOS 7 "Bluefield"...', c: '' }
  ];

  /* ---------- LEGAL / FLAVOUR STRINGS ---------- */
  const STRINGS = {
    crashTitle: 'NenjacOS has encountered a problem and would rather not discuss it.',
    genericError: 'Something went wrong. Molougney Microsystems has been notified and does not care.',
    tips: [
      'Tip: Press F2 at any time to take a screenshot. It saves to Pictures.',
      'Tip: Drag a window to the edge of the screen to snap it there.',
      'Tip: Right-click almost anything. Most of it does something.',
      'Tip: Hold the Start orb for a moment. Nothing happens. But hold it.',
      'Tip: Molougney Microsystems does not offer telephone support.',
      'Tip: The Recycle Bin is emptied automatically when it feels like it.',
      'Tip: Backtalk accepts more commands than are documented.',
      'Tip: If the Chief calls, you do not have to pick up.',
      'Tip: Press Ctrl+Alt+Delete to open Redwing Vitals.',
      'Tip: Your files are stored locally and survive a restart.'
    ]
  };

  N.lore = { SYSTEM, RELEASES, COMPANIES, HARDWARE, PLACES, WALLPAPERS, POST, STRINGS,
             company: id => COMPANIES[id] || COMPANIES.molougney };

})(window.N = window.N || {});
