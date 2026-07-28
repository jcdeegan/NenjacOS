/* ============================================================
   NenjacOS — APPLICATION REGISTRY & SETTINGS
   The catalogue of every program that exists in this universe,
   whether or not it is currently installed.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  /* ================= SETTINGS ================= */
  const DEFAULTS = {
    theme: 'bluefield',
    wallpaper: 'bluefield',
    wallpaperFit: 'cover',
    volume: 70,
    muted: false,
    doNotDisturb: false,
    user: 'you',
    clock24: false,
    showSeconds: false,
    animations: true,
    desktopIcons: true,
    screensaverMins: 0,
    unlocked: {},                 // easter-egg unlocks
    firstRun: true
  };

  let SET = Object.assign({}, DEFAULTS, N.store.get('settings', {}));

  N.settings = {
    get(k, fallback) { return SET[k] !== undefined ? SET[k] : (fallback !== undefined ? fallback : DEFAULTS[k]); },
    set(k, v) {
      SET[k] = v;
      N.store.set('settings', SET);
      N.emit('settings:changed', { key: k, value: v });
      return v;
    },
    all() { return Object.assign({}, SET); },
    reset() { SET = Object.assign({}, DEFAULTS); N.store.set('settings', SET); N.emit('settings:changed', { key: '*' }); },
    /** Easter-egg unlock tracking. */
    unlock(id) {
      const u = Object.assign({}, SET.unlocked);
      if (u[id]) return false;
      u[id] = Date.now();
      this.set('unlocked', u);
      N.emit('unlock', id);
      return true;
    },
    isUnlocked(id) { return !!(SET.unlocked && SET.unlocked[id]); }
  };

  /* ================= ICON PALETTE ================= */
  const I = N.icon;
  const g = {
    blue:   ['#8ed0f5', '#1f6fbe'],
    deep:   ['#5fa8e8', '#0d4f8b'],
    green:  ['#bdf07a', '#3c8a15'],
    teal:   ['#8fe8dd', '#12867a'],
    amber:  ['#ffd97a', '#c56f06'],
    orange: ['#ffb36a', '#d2560a'],
    red:    ['#ff8a80', '#b3141c'],
    pink:   ['#ffa8c8', '#c01e5c'],
    violet: ['#c9b0ff', '#593aa8'],
    indigo: ['#9aa8f5', '#2b3a9c'],
    slate:  ['#c3d4e4', '#5c7085'],
    dark:   ['#7d8fa3', '#243447'],
    cream:  ['#fff0c4', '#d0a63a'],
    lime:   ['#dcf88a', '#6f9c0e'],
    steel:  ['#dbe6f0', '#8fa4b8']
  };
  const path = (d, fill, extra) =>
    '<path d="' + d + '" fill="' + (fill || '#fff') + '" ' + (extra || '') + '/>';

  /* ================= THE CATALOGUE =================
     preinstalled:true  → ships with NenjacOS
     Everything else must be installed from The Depot.
     ============================================================ */
  const APPS = {

    /* ---------- MOLOUGNEY SYSTEM SOFTWARE ---------- */
    portfolio: {
      name: 'Portfolio', tagline: 'File browser',
      company: 'molougney', version: '7.0.2412', category: 'system',
      preinstalled: true, pinned: true, desktop: true,
      icon: I.make(
        path('M10 20h17l5 6h22a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z', 'rgba(255,255,255,.95)') +
        path('M8 32h48v20a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z', 'rgba(255,255,255,.55)'), g.amber),
      desc: 'Browse, organise and mangle the contents of your machine. Portfolio has shipped with every ' +
            'release of NenjacOS since 1995 and has never once been described as "exciting".'
    },
    bezel: {
      name: 'Bezel', tagline: 'Control Panel',
      company: 'molougney', version: '7.0.2412', category: 'system',
      preinstalled: true, pinned: true,
      icon: I.make(
        '<g fill="rgba(255,255,255,.95)"><circle cx="32" cy="32" r="9"/>' +
        '<path d="M32 8l4 8h-8zM32 56l-4-8h8zM8 32l8-4v8zM56 32l-8 4v-8z' +
        'M15 15l8.5 2.5-6 6zM49 49l-8.5-2.5 6-6zM49 15l-2.5 8.5-6-6zM15 49l2.5-8.5 6 6z"/></g>', g.slate),
      desc: 'Every setting NenjacOS is willing to admit exists. Themes, wallpaper, sound, accounts, ' +
            'and one tab that Molougney Legal has asked us to stop calling "Advanced".'
    },
    backtalk: {
      name: 'Backtalk', tagline: 'Command shell',
      company: 'molougney', version: '4.4.1', category: 'system',
      preinstalled: true,
      icon: I.make(
        '<g fill="none" stroke="#7dffb0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M16 22l10 10-10 10"/><path d="M34 44h16"/></g>', g.dark),
      desc: 'A command shell that answers back. Named by an engineer who has since left the company ' +
            'and asked not to be contacted.'
    },
    vitals: {
      name: 'Vitals', tagline: 'System monitor',
      company: 'redwing', version: '5.2.0', category: 'system',
      preinstalled: true,
      icon: I.make(
        '<path d="M8 40h9l5-14 7 26 6-20 5 8h16" fill="none" stroke="#fff" stroke-width="4" ' +
        'stroke-linecap="round" stroke-linejoin="round"/>', g.indigo),
      desc: 'Watch your computer struggle in real time. Redwing Diagnostics builds monitoring tools ' +
            'with the unwavering focus of a company whose staff have not slept since 2004.'
    },
    depot: {
      name: 'The Depot', tagline: 'Software store',
      company: 'molougney', version: '7.1.0', category: 'system',
      preinstalled: true, pinned: true, desktop: true,
      icon: I.make(
        path('M14 26h36l4 10v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V36z', 'rgba(255,255,255,.95)') +
        path('M22 26a10 10 0 0 1 20 0', 'none', 'stroke="rgba(255,255,255,.95)" stroke-width="4.5"') +
        path('M10 36h44', 'none', 'stroke="rgba(30,90,150,.35)" stroke-width="2.5"'), g.green),
      desc: 'The official NenjacOS software store. Every program on this list, plus a few that ' +
            'Molougney Legal is currently in discussions about.'
    },
    truncheonguard: {
      name: 'Truncheon Guard', tagline: 'Security suite',
      company: 'truncheon', version: '1.0.0', category: 'system',
      preinstalled: true,
      icon: I.make(
        path('M32 8l20 7v17c0 13-8.5 21-20 25-11.5-4-20-12-20-25V15z', 'rgba(255,255,255,.95)') +
        path('M32 20v18M32 43v3', 'none', 'stroke="#b3141c" stroke-width="5" stroke-linecap="round"'), g.red),
      desc: 'Real-time protection for your machine, provided by the Nenjac City Police Department. ' +
            'Cannot be uninstalled. Cannot be disabled. Has already scanned this description.',
      locked: true
    },

    /* ---------- PRODUCTIVITY ---------- */
    foolscap: {
      name: 'Foolscap', tagline: 'Word processor',
      company: 'papercut', version: '11.2', category: 'productivity',
      preinstalled: true, pinned: true, desktop: true,
      icon: I.make(
        path('M16 8h22l12 12v36a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z', 'rgba(255,255,255,.96)') +
        path('M38 8v12h12', 'rgba(180,215,240,.9)') +
        '<g stroke="#4a90c8" stroke-width="3" stroke-linecap="round">' +
        '<path d="M20 32h24M20 40h24M20 48h15"/></g>', g.blue),
      desc: 'A word processor that respects your time and your margins. Papercut Software has shipped ' +
            'Foolscap for eleven versions without once adding a feature nobody asked for, which in this ' +
            'industry constitutes a moral stance.'
    },
    jotter: {
      name: 'Jotter', tagline: 'Plain text notes',
      company: 'molougney', version: '3.0', category: 'productivity',
      preinstalled: true,
      icon: I.make(
        path('M14 10h36v44H14z', 'rgba(255,255,255,.96)') +
        '<g stroke="#c8a02e" stroke-width="2.5"><path d="M20 22h24M20 30h24M20 38h24M20 46h14"/></g>' +
        path('M14 10h36v5H14z', 'rgba(255,220,140,.9)'), g.cream),
      desc: 'It opens instantly and it saves what you typed. Jotter has had three versions in thirty ' +
            'years and two of them were bug fixes.'
    },
    marquee: {
      name: 'Marquee', tagline: 'Presentations',
      company: 'papercut', version: '6.0', category: 'productivity',
      icon: I.make(
        path('M8 12h48v32H8z', 'rgba(255,255,255,.96)') +
        path('M28 44h8v8h-8z', 'rgba(255,255,255,.8)') +
        path('M18 52h28', 'none', 'stroke="rgba(255,255,255,.9)" stroke-width="4" stroke-linecap="round"') +
        '<g fill="#e0392f"><circle cx="22" cy="26" r="5"/></g>' +
        path('M32 34l8-10 10 20H32z', '#4a90c8'), g.orange),
      desc: 'Build a slideshow. Present it. Marquee was written by the same three people who wrote ' +
            'Foolscap, in the same office, during the same decade, and it shows in the best way.'
    },
    abacus: {
      name: 'Abacus', tagline: 'Calculator',
      company: 'quotient', version: '9.0.0', category: 'productivity',
      preinstalled: true,
      icon: I.make(
        path('M16 8h32a4 4 0 0 1 4 4v40a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z', 'rgba(255,255,255,.95)') +
        path('M18 14h28v10H18z', '#243447') +
        '<g fill="#3c4a52"><circle cx="23" cy="32" r="3.2"/><circle cx="32" cy="32" r="3.2"/><circle cx="41" cy="32" r="3.2"/>' +
        '<circle cx="23" cy="41" r="3.2"/><circle cx="32" cy="41" r="3.2"/><circle cx="41" cy="41" r="3.2"/>' +
        '<circle cx="23" cy="50" r="3.2"/><circle cx="32" cy="50" r="3.2"/><circle cx="41" cy="50" r="3.2"/></g>', g.dark),
      desc: 'Nine major versions. Zero reported defects. The release notes for version 9.0.0 read, in ' +
            'their entirety: "It was already correct. I made it correct differently."'
    },

    /* ---------- CREATIVE ---------- */
    smudge: {
      name: 'Smudge', tagline: 'Paint program',
      company: 'rainbarrel', version: '5.5', category: 'creative',
      preinstalled: true, pinned: true, desktop: true,
      icon: I.make(
        path('M32 10c-13 0-22 8-22 19 0 8 6 11 11 11h4c3 0 5 2 5 4 0 1-1 2-1 4 0 3 2 6 6 6 11 0 19-10 19-23S45 10 32 10z',
             'rgba(255,255,255,.96)') +
        '<circle cx="21" cy="26" r="4" fill="#e0392f"/><circle cx="31" cy="20" r="4" fill="#f5a623"/>' +
        '<circle cx="42" cy="24" r="4" fill="#3c8a15"/><circle cx="46" cy="35" r="4" fill="#1f6fbe"/>', g.violet),
      desc: 'Draw things. Rainbarrel Interactive ships Smudge with 4,096 colours and an unlimited undo ' +
            'stack, which their documentation describes as "a philosophy, not a feature".'
    },
    chroma: {
      name: 'Chroma Deluxe', tagline: 'Image editor',
      company: 'rainbarrel', version: '8.1', category: 'creative',
      icon: I.make(
        '<g opacity=".92"><circle cx="26" cy="26" r="15" fill="#e0392f"/>' +
        '<circle cx="40" cy="30" r="15" fill="#3c8a15" opacity=".8"/>' +
        '<circle cx="32" cy="41" r="15" fill="#1f6fbe" opacity=".75"/></g>', g.indigo),
      desc: 'The professional tier. Layers, filters, and a colour picker with more precision than any ' +
            'human eye can resolve, which Rainbarrel considers the entire point.'
    },
    sixstring: {
      name: 'Sixstring', tagline: 'Music workstation',
      company: 'ampash', version: '4.0', category: 'creative',
      icon: I.make(
        '<g fill="rgba(255,255,255,.95)"><rect x="10" y="26" width="6" height="12" rx="2"/>' +
        '<rect x="20" y="18" width="6" height="28" rx="2"/><rect x="30" y="10" width="6" height="44" rx="2"/>' +
        '<rect x="40" y="20" width="6" height="24" rx="2"/><rect x="50" y="28" width="6" height="8" rx="2"/></g>', g.red),
      desc: 'A full music workstation built by two guitarists who could not agree on anything except ' +
            'that everything else was worse. Ships with a step sequencer and a long-running argument.'
    },

    /* ---------- INTERNET & SOCIAL ---------- */
    skylark: {
      name: 'Skylark', tagline: 'Web browser',
      company: 'molougney', version: '7.4', category: 'internet',
      preinstalled: true, pinned: true, desktop: true,
      icon: I.make(
        '<circle cx="32" cy="32" r="23" fill="none" stroke="rgba(255,255,255,.96)" stroke-width="4"/>' +
        '<ellipse cx="32" cy="32" rx="10" ry="23" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="3"/>' +
        '<path d="M11 24h42M11 40h42" stroke="rgba(255,255,255,.9)" stroke-width="3"/>', g.teal),
      desc: 'Browse all eleven websites on the Nenjac internet. Skylark is fast, standards-compliant, ' +
            'and bundled with the operating system in a manner that is currently the subject of a ' +
            'municipal inquiry.'
    },
    nenjigram: {
      name: 'Nenjigram', tagline: 'Photo sharing',
      company: 'mcqueen', version: '12.4', category: 'social',
      preinstalled: true, desktop: true,
      icon: I.make(
        '<rect x="15" y="15" width="34" height="34" rx="10" fill="none" stroke="rgba(255,255,255,.96)" stroke-width="4.5"/>' +
        '<circle cx="32" cy="32" r="8.5" fill="none" stroke="rgba(255,255,255,.96)" stroke-width="4.5"/>' +
        '<circle cx="42.5" cy="21.5" r="2.8" fill="rgba(255,255,255,.96)"/>', g.pink),
      desc: 'Nenjac City’s photo network. Owned by McQueen Media, which is owned by the McQueens, ' +
            'which is why the recommended feed is the way that it is.'
    },
    shoort: {
      name: 'Shoort', tagline: 'Short video',
      company: 'mcqueen', version: '5.9', category: 'social',
      preinstalled: true,
      icon: I.make(
        path('M25 19l22 13-22 13z', 'rgba(255,255,255,.96)'), g.dark),
      desc: 'Vertical videos, forever. Shoort’s recommendation engine has been formally classified by ' +
            'Nenjac City as "a public health matter" and by McQueen Media as "engagement".'
    },
    blabber: {
      name: 'Blabber', tagline: 'Group chat',
      company: 'molougney', version: '2.8', category: 'social',
      preinstalled: true,
      icon: I.make(
        path('M12 16h40a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H30l-12 10v-10h-6a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4z',
             'rgba(255,255,255,.96)') +
        '<g fill="#593aa8"><circle cx="24" cy="30" r="3.2"/><circle cx="32" cy="30" r="3.2"/><circle cx="40" cy="30" r="3.2"/></g>',
        g.violet),
      desc: 'Where the theater kids talk. Blabber has no moderation tools because Molougney has never ' +
            'read a single message sent through it and intends to keep it that way.'
    },
    postmark: {
      name: 'Postmark', tagline: 'Email client',
      company: 'papercut', version: '9.0', category: 'internet',
      preinstalled: true,
      icon: I.make(
        path('M10 18h44a2 2 0 0 1 2 2v24a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V20a2 2 0 0 1 2-2z', 'rgba(255,255,255,.96)') +
        path('M9 20l23 16 23-16', 'none', 'stroke="#4a90c8" stroke-width="4" stroke-linejoin="round"'), g.steel),
      desc: 'Read your mail. Postmark supports every protocol Nenjac Municipal Broadband implements, ' +
            'which is one protocol, badly.'
    },
    loudmouth: {
      name: 'Loudmouth', tagline: 'Music streaming',
      company: 'ampash', version: '7.2', category: 'media',
      icon: I.make(
        '<circle cx="32" cy="32" r="22" fill="rgba(255,255,255,.9)"/>' +
        '<circle cx="32" cy="32" r="7" fill="#c9302c"/>' +
        '<circle cx="32" cy="32" r="2.4" fill="rgba(255,255,255,.95)"/>' +
        '<circle cx="32" cy="32" r="14.5" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="1.6"/>' +
        '<circle cx="32" cy="32" r="18.5" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="1.6"/>', g.dark),
      desc: 'Streaming music from Nenjac City and beyond. Amp & Ash pay artists a rate they describe ' +
            'as "competitive" and Bananinem describes as "a joke, and I say that as the guy who won".'
    },
    reel: {
      name: 'Reel', tagline: 'Video platform',
      company: 'outt', version: '3.1', category: 'media',
      icon: I.make(
        path('M8 20h48a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V23a3 3 0 0 1 3-3z', 'rgba(255,255,255,.96)') +
        path('M27 25l14 7-14 7z', '#8fae72'), g.green),
      desc: 'Upload a video, wait, and see. Maintained by Warren Outt, who has described the platform ' +
            'as "fine" in every quarterly statement since 1998.'
    },

    /* ---------- UTILITIES ---------- */
    snip: {
      name: 'Snip', tagline: 'Screen capture',
      company: 'molougney', version: '2.1', category: 'utilities',
      preinstalled: true,
      icon: I.make(
        path('M14 22h8l4-6h12l4 6h8a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V25a3 3 0 0 1 3-3z',
             'rgba(255,255,255,.96)') +
        '<circle cx="32" cy="36" r="10" fill="none" stroke="#5c7085" stroke-width="4"/>', g.slate),
      desc: 'Capture the screen. Press F2 anywhere in NenjacOS and the image lands in your Pictures ' +
            'folder, whether or not this program is open.'
    },
    almanac: {
      name: 'Almanac', tagline: 'Calendar & clock',
      company: 'molougney', version: '7.0', category: 'utilities',
      preinstalled: true,
      icon: I.make(
        path('M10 16h44a3 3 0 0 1 3 3v34a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3z', 'rgba(255,255,255,.96)') +
        path('M7 27h50v5H7z', '#e0392f') +
        '<g fill="#5c7085"><rect x="15" y="38" width="7" height="6" rx="1.5"/><rect x="28" y="38" width="7" height="6" rx="1.5"/>' +
        '<rect x="41" y="38" width="7" height="6" rx="1.5"/><rect x="15" y="47" width="7" height="6" rx="1.5"/>' +
        '<rect x="28" y="47" width="7" height="6" rx="1.5"/></g>' +
        '<g fill="rgba(255,255,255,.9)"><rect x="17" y="10" width="5" height="11" rx="2.5"/>' +
        '<rect x="42" y="10" width="5" height="11" rx="2.5"/></g>', g.blue),
      desc: 'A calendar, a clock, and the Nenjac City municipal event feed, which you cannot turn off.'
    },
    strongbox: {
      name: 'Strongbox', tagline: 'Archive utility',
      company: 'oregano', version: '1.4', category: 'utilities',
      icon: I.make(
        path('M12 18h40a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3z', 'rgba(255,255,255,.96)') +
        '<circle cx="32" cy="35" r="9" fill="none" stroke="#4a7a3a" stroke-width="4"/>' +
        '<circle cx="32" cy="35" r="2.5" fill="#4a7a3a"/>' +
        path('M32 26v-4M32 48v-4M23 35h-4M45 35h-4', 'none', 'stroke="#4a7a3a" stroke-width="3" stroke-linecap="round"'),
        g.lime),
      desc: 'Compress files into a single archive. Distributed free by Oregano Networks, who ask for ' +
            'nothing in return and would like that noted somewhere.'
    },

    /* ---------- GAMES ---------- */
    minefield: {
      name: 'Minefield', tagline: 'Logic puzzle',
      company: 'sizzle', version: '2.0', category: 'games',
      preinstalled: true,
      icon: I.make(
        '<circle cx="32" cy="34" r="15" fill="rgba(30,30,30,.9)"/>' +
        path('M32 19v-7M43 23l5-5', 'none', 'stroke="rgba(255,255,255,.9)" stroke-width="3.5" stroke-linecap="round"') +
        '<circle cx="26" cy="28" r="4" fill="rgba(255,255,255,.55)"/>' +
        '<circle cx="49" cy="17" r="4" fill="#f5a623"/>', g.steel),
      desc: 'Find the mines without stepping on them. Sizzle Interactive’s first release and still ' +
            'their most requested. The founder has never explained the theme.'
    },
    solitude: {
      name: 'Solitude', tagline: 'Card game',
      company: 'sizzle', version: '2.0', category: 'games',
      preinstalled: true,
      icon: I.make(
        '<g><rect x="12" y="16" width="24" height="34" rx="3" fill="rgba(255,255,255,.92)" transform="rotate(-9 24 33)"/>' +
        '<rect x="26" y="14" width="24" height="34" rx="3" fill="rgba(255,255,255,.98)" transform="rotate(7 38 31)"/>' +
        path('M38 22l6 8-6 8-6-8z', '#e0392f') + '</g>', g.green),
      desc: 'One player. One deck. Sizzle Interactive included Solitude in every NenjacOS bundle as ' +
            'a way of teaching people to use a mouse, and it worked.'
    },
    burgerrun: {
      name: 'Burger Run', tagline: 'Arcade',
      company: 'sizzle', version: '1.2', category: 'games',
      icon: I.make('', g.orange, { bare: false }),
      iconChar: 'deegs',
      desc: 'Run. Jump. Do not get caught. Sizzle Interactive’s only licensed title, starring a local ' +
            'cheeseburger who the marketing materials describe as "normal".'
    },
    coptag: {
      name: 'Cop Tag', tagline: 'Arcade',
      company: 'truncheon', version: '1.0', category: 'games',
      icon: I.make('', g.blue),
      iconChar: 'chief',
      desc: 'A friendly game of tag. You are not "it". Published by the Truncheon Digital Division as ' +
            'part of a community outreach initiative that no member of the community requested.'
    },

    /* ---------- LEGACY / ODDITIES ---------- */
    sandbarpaint: {
      name: 'Sandbar Paint 95', tagline: 'Legacy paint',
      company: 'molougney', version: '1.0', category: 'legacy',
      icon: I.make(
        path('M14 14h36v36H14z', '#e8e5da') +
        path('M14 14h36v6H14z', '#2a5b9c') +
        '<g fill="#b8b3a2"><rect x="19" y="26" width="8" height="8"/><rect x="30" y="26" width="8" height="8"/>' +
        '<rect x="19" y="37" width="8" height="8"/></g>', g.steel, { radius: 2 }),
      desc: 'The original paint program from NenjacOS 95 "Sandbar". Preserved exactly as it shipped, ' +
            'including the bug where it will not let you pick the colour green. Molougney has ' +
            'declined to fix this on the grounds that "it is history now".'
    },
    clippings: {
      name: 'Clippings', tagline: 'Clipboard history',
      company: 'quotient', version: '2.0', category: 'utilities',
      icon: I.make(
        path('M22 12h20v8H22z', 'rgba(255,255,255,.9)') +
        path('M16 16h32a3 3 0 0 1 3 3v33a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3z', 'rgba(255,255,255,.96)') +
        '<g stroke="#3c4a52" stroke-width="2.5"><path d="M21 30h22M21 38h22M21 46h14"/></g>', g.teal),
      desc: 'Remembers what you copied. Written in one evening by someone who was told to shut up and ' +
            'went home and wrote this instead.'
    }
  };

  /* ---- fill in derived fields ---- */
  Object.keys(APPS).forEach(id => {
    const a = APPS[id];
    a.id = id;
    a.company = a.company || 'molougney';
    a.companyName = (N.lore.COMPANIES[a.company] || {}).name || 'Unknown Developer';
    if (a.iconChar) {
      // character-fronted app icon: glossy tile + the character's art on top
      a.characterIcon = N.chars.img(a.iconChar);
    }
  });

  /* ================= INSTALL STATE ================= */
  function defaultInstalled() {
    const s = {};
    Object.keys(APPS).forEach(id => { if (APPS[id].preinstalled) s[id] = { at: Date.now(), version: APPS[id].version }; });
    return s;
  }
  let INSTALLED = N.store.get('installed', null) || defaultInstalled();
  if (!N.store.get('installed', null)) N.store.set('installed', INSTALLED);

  const registry = {
    all: APPS,
    get: id => APPS[id] || null,
    list: () => Object.values(APPS),
    byCategory(cat) { return Object.values(APPS).filter(a => a.category === cat); },
    categories() {
      const seen = [];
      Object.values(APPS).forEach(a => { if (seen.indexOf(a.category) < 0) seen.push(a.category); });
      return seen;
    },

    isInstalled: id => !!INSTALLED[id],
    installed: () => Object.keys(INSTALLED).map(id => APPS[id]).filter(Boolean),

    install(id) {
      if (!APPS[id] || INSTALLED[id]) return false;
      INSTALLED[id] = { at: Date.now(), version: APPS[id].version };
      N.store.set('installed', INSTALLED);
      N.emit('app:installed', APPS[id]);
      return true;
    },
    uninstall(id) {
      const a = APPS[id];
      if (!a || !INSTALLED[id]) return false;
      if (a.preinstalled && a.locked) return false;
      delete INSTALLED[id];
      N.store.set('installed', INSTALLED);
      N.wm.byApp(id).forEach(w => w.close());
      N.emit('app:uninstalled', a);
      return true;
    },
    installedAt: id => (INSTALLED[id] ? INSTALLED[id].at : null),

    /* ---- launching ---- */
    handlers: Object.create(null),
    /** Apps register their launcher: N.apps.register('jotter', function(win, args){...}) */
    register(id, fn) { this.handlers[id] = fn; },

    launch(id, args) {
      const app = APPS[id];
      if (!app) { N.ui.alert('There is no program by that name on this computer.', 'Not Found', 'error'); return null; }
      if (!this.isInstalled(id)) {
        N.ui.confirm(app.name + ' is not installed on this computer.\n\nOpen The Depot to install it?', 'Not Installed')
          .then(ok => { if (ok) registry.launch('depot', { focus: id }); });
        return null;
      }
      const fn = this.handlers[id];
      if (!fn) {
        N.ui.alert(app.name + ' could not start.\n\n' + app.companyName + ' has been notified and does not care.',
          app.name, 'error');
        return null;
      }
      // singleton apps focus their existing window
      const existing = N.wm.byApp(id);
      if (existing.length && app.singleton !== false && SINGLETON[id]) { existing[0].focus(); return existing[0]; }

      const win = N.wm.open({
        title: app.name,
        icon: app.characterIcon || app.icon,
        appId: id,
        width: (app.win && app.win.w) || 720,
        height: (app.win && app.win.h) || 500,
        minWidth: (app.win && app.win.minW) || 300,
        minHeight: (app.win && app.win.minH) || 200
      });
      N.sound.play('open');
      try { fn(win, args || {}); }
      catch (e) {
        console.error('[nenjac] ' + id + ' crashed on launch', e);
        win.content.innerHTML = '';
        win.content.appendChild(U.el('div.nj-empty', {}, [
          U.el('h4', { text: app.name + ' has stopped working' }),
          U.el('p', { text: String(e && e.message || e) }),
          U.el('p', { text: app.companyName + ' has been notified and does not care.' })
        ]));
        N.sound.play('error');
      }
      N.log('info', 'launch', app.name);
      return win;
    }
  };

  // apps that should only ever have one window
  const SINGLETON = { bezel: 1, vitals: 1, depot: 1, truncheonguard: 1, almanac: 1, clippings: 1 };

  N.apps = registry;
  N.log('info', 'registry', Object.keys(APPS).length + ' programs catalogued, ' +
    Object.keys(INSTALLED).length + ' installed');

})(window.N = window.N || {});
