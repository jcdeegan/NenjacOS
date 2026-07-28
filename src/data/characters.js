/* ============================================================
   NenjacOS — CHARACTER REGISTRY
   Canonical residents of Nenjac City.
   ------------------------------------------------------------
   Source of truth: "nenjac master doc", "CLASSIC NENJAC NEW NAMES".
   Every character in Nenjac is an OBJECT with a face. This is the
   single most important fact about the universe and it drives the
   entire icon language of this operating system.

   tier: 1 = main cast   2 = recurring   3 = background/minor
   Used to weight how often a character shows up across the OS.
   ============================================================ */
(function (N) {
  'use strict';

  const A = 'assets/characters/';

  const CHARACTERS = {
    /* ================= TIER 1 — MAIN CAST ================= */
    deegs: {
      name: 'Deegs', tier: 1, img: A + 'deegs.png',
      object: 'a cheeseburger',
      handle: 'deegs',
      role: 'Nenjac Theater',
      bio: 'A complete psychopath operating under the ruse of a totally normal personality. Best friends with Starr.',
      traits: ['sleepwalks (badly)', 'knows a lot about serial killers', 'surprisingly good listener'],
      color: '#e8a35c',
      alts: { angry: A + 'facing-backward-deegs.png', meth: A + 'heisenburger.png' }
    },
    starr: {
      name: 'Starr', tier: 1, img: A + 'starr.png',
      object: 'a piece of lined paper',
      handle: 'starrpower',
      role: 'Nenjac Theater',
      bio: 'Always tries to be positive. Gets the lead role every year and will remind you. Extremely normal about Dean McQueen.',
      traits: ['relentlessly upbeat', 'not gay (his words)', 'ragebaits constantly'],
      color: '#dbe6f5',
      alts: { angry: A + 'angry-starr.png', sad: A + 'sad-starr.png', love: A + 'starr-in-love.png',
              cool: A + 'starr-with-sunglasses.png', blue: A + 'bluehair-starr.png' }
    },
    cas: {
      name: 'Cas', tier: 1, img: A + 'cas.png',
      object: 'an electric guitar',
      handle: 'caszz',
      role: 'Nenjac Theater',
      bio: 'An electric guitar who takes guitar lessons. Do with that what you will. Types exclusively in lowercase.',
      traits: ['speedy', 'peak vibes', 'never capitalizes anything'],
      color: '#c9302c',
      lowercase: true,
      alts: { big: A + 'cas-but-big-boned.png', up: A + 'cas-with-eyes-up.png' }
    },
    spencer: {
      name: 'Spencer', tier: 1, img: A + 'spencer.png',
      object: 'a skull',
      handle: 'spencerskull',
      role: 'Nenjac Theater',
      bio: 'Frat boy. Communicates primarily in brainrot. Loves his friends, calls them ballsacks.',
      traits: ['says "real" a lot', 'rattles when nervous', 'genuinely loyal'],
      color: '#e8e8e8',
      alts: { stars: A + 'star-eyed-spencer.png' }
    },
    elea: {
      name: 'Elea', tier: 1, img: A + 'elea.png',
      object: 'an energy drink can',
      handle: 'eleaaa',
      role: 'Nenjac Theater',
      bio: 'Chatty. Will do literally anything for an energy drink. The only one who ever points out how insane everything is.',
      traits: ['observant', 'caffeinated', 'the group’s reality check'],
      color: '#2b45c9'
    },
    warren: {
      name: 'Warren Outt', tier: 1, img: A + 'warren.png',
      object: 'a bottle',
      handle: 'directorwarren',
      role: 'Director, Nenjac Theater',
      bio: 'Worn out, sucks at directing, does not give a single shit what anyone does or says. A genuinely terrible role model.',
      traits: ['tired', 'permitting', 'somehow still employed'],
      color: '#8fae72',
      alts: { back: A + 'warren-backward.png', college: A + 'college-warren.png', full: A + 'warren-outt.png' }
    },
    chief: {
      name: 'The Chief', tier: 1, img: A + 'chief.png',
      object: 'a police badge',
      handle: 'chief',
      role: 'Chief of Police, Nenjac City PD',
      bio: 'Runs the Nenjac City Police Department as a personal hobby. Enthusiastic. Deeply, structurally unwell.',
      traits: ['truncheon-forward policing', 'hosts dinners', 'watches things he should not'],
      color: '#1c4f9c',
      alts: { truncheon: A + 'chief-truncheon.png' }
    },
    dean: {
      name: 'Dean McQueen', tier: 1, img: A + 'dean-mcqueen.png',
      object: 'a dollar bill',
      handle: 'deanmcqueen',
      role: 'Nenjac Theater',
      bio: 'Arrogant, obsessed with himself, manipulative, adored by a rotating flock of girls and by everyone except Deegs.',
      traits: ['effortlessly hot', 'owns a mirror company', 'has never lost anything'],
      color: '#7fbf6f'
    },

    /* ================= TIER 2 — RECURRING ================= */
    neen: {
      name: 'Neen', tier: 2, img: A + 'neen.png',
      object: 'unclear, honestly',
      handle: 'neen',
      role: 'Nenjac Theater',
      bio: 'Communicates entirely through telepathy. Has never spoken out loud. A little bit insane.',
      traits: ['telepathic', 'silent', 'unsettling'],
      color: '#b58fd6', silent: true
    },
    nerd: {
      name: 'Nerd', tier: 2, img: A + 'nerd.png',
      object: 'a graphing calculator',
      handle: 'actually_nerd',
      role: 'Nenjac High School',
      bio: 'Always interjects at the exact wrong moment. Is always told to shut the f--- up. Correct roughly 90% of the time.',
      traits: ['unwanted precision', 'thick skin', 'writes the good software'],
      color: '#3c4a52'
    },
    mccormack: {
      name: 'Deputy McCormack', tier: 2, img: A + 'mccormack.png',
      object: 'a badge',
      handle: 'dep_mccormack',
      role: 'Deputy, Nenjac City PD',
      bio: 'The worst cop in Nenjac City. Tries. Never delivers. Currently going through something.',
      traits: ['grieving', 'reports to the Chief', 'should call somebody'],
      color: '#c8a02e'
    },
    travis: {
      name: 'Travis Corbin', tier: 2, img: A + 'travis.png',
      object: 'a cowboy hat',
      handle: 'travisc_1776',
      role: 'Nenjac Theater',
      bio: 'Country. Right-wing. Close with Starr. Deegs cannot stand him. Owns a shotgun and brings it to the theater.',
      traits: ['acapella enthusiast', 'patriotic', 'brothers with Sean'],
      color: '#b5763a'
    },
    tony: {
      name: 'Don Tony Morelli', tier: 2, img: A + 'tony.png',
      object: 'a pepperoni pizza',
      handle: 'don_morelli',
      role: 'Morelli Family',
      bio: 'Italian mob boss. Runs Nenjac City’s organized crime with what he insists is honor.',
      traits: ['no women, no children', 'very busy man', 'hates cops'],
      color: '#d4402f'
    },
    lorenzo: {
      name: 'Lorenzo', tier: 2, img: A + 'lorenzo.png',
      object: 'a plate of spaghetti',
      handle: 'lorenzo',
      role: 'Morelli Family',
      bio: 'One of Tony’s cronies. Extremely enthusiastic. Frequently answers questions that were not asked of him.',
      traits: ['yells "Yeah!!" a lot', 'eager', 'not the sharpest'],
      color: '#e8b33a'
    },
    rocco: {
      name: 'Rocco', tier: 2, img: A + 'rocco.png',
      object: 'an oregano shaker',
      handle: 'rocco',
      role: 'Morelli Family',
      bio: 'Ripped out his own vocal cords so he could never snitch. Communicates in grunts. Everyone understands him perfectly.',
      traits: ['grunts', 'loyal to a fault', 'excellent at his job'],
      color: '#4a7a3a', silent: true
    },
    monoleg: {
      name: 'Monoleg Molougney', tier: 2, img: A + 'monoleg.png',
      object: 'a man with one leg',
      handle: 'm.molougney',
      role: 'CEO, Molougney Microsystems',
      bio: 'Sarcastic. Perpetually the target of the Chief’s attention. Also, somehow, the wealthiest man in Nenjac City.',
      traits: ['dry as a bone', 'gets brutalized at town meetings', 'signs your OS licence agreement'],
      color: '#6b7f95',
      alts: { young: A + 'monoleg-young.png' }
    },
    gianni: {
      name: 'Gianni', tier: 2, img: A + 'gianni.png',
      object: 'a mafioso',
      handle: 'gianni',
      role: 'Morelli Family',
      bio: 'Always trying to be encouraging. Always failing. One of Lorenzo’s cronies, which is its own kind of tragedy.',
      traits: ['supportive', 'ineffective', 'means well'],
      color: '#8a6a4a'
    },
    valentina: { name: 'Valentina', tier: 2, img: A + 'valentina.png', object: 'a Morelli', handle: 'valentina',
      role: 'Morelli Family', bio: 'Morelli family. Does not suffer fools, which is unfortunate given the company.', color: '#c04a6a' },
    gertrude: { name: 'Gertrude', tier: 2, img: A + 'gertrude.png', object: 'a tumbler', handle: 'gert',
      role: 'Nenjac High School', bio: 'Deegs’s love interest for approximately one and a half episodes. Is a lesbian.', color: '#7ec8c8' },
    principal: { name: 'Principal Schoolman', tier: 2, img: A + 'principal-schoolman.png', object: 'an administrator',
      handle: 'principal_schoolman', role: 'Principal, Nenjac High School',
      bio: 'Runs Nenjac High School. Nobody remembers him. Nobody cares. This has been confirmed on-screen.', color: '#5a6f8a' },
    heisenburger: { name: 'Heisenburger', tier: 2, img: A + 'heisenburger.png', object: 'a cheeseburger, but worse',
      handle: 'heisenburger', role: '[REDACTED]',
      bio: 'Not Deegs. A completely separate individual. Retired.', color: '#3a3a3a' },

    /* ================= TIER 3 — MINOR / BACKGROUND ================= */
    mayor:      { name: 'The Mayor', tier: 3, img: A + 'mayor.png', role: 'Mayor of Nenjac City', handle: 'mayor',
                  bio: 'Technically in charge of Nenjac City. Has never once been in charge of Nenjac City.', color: '#4a6a9c' },
    bananinem:  { name: 'Bananinem', tier: 3, img: A + 'bananinem.png', role: 'Recording artist', handle: 'bananinem',
                  bio: 'Nenjac City’s biggest musical export. Generous with grants. Peels fast.', color: '#e8d13a' },
    drdoctor:   { name: 'Dr. Doctor', tier: 3, img: A + 'dr-doctor.png', role: 'Nenjac General Hospital', handle: 'dr.doctor',
                  bio: 'A doctor named Doctor. Fully credentialed, allegedly.', color: '#d8e8f0' },
    igor:       { name: 'Igor Smith', tier: 3, img: A + 'citizen.png', role: 'Around', handle: 'igor_smith',
                  bio: 'A white van. Hangs around the theater sometimes. Everyone has decided not to think about it.', color: '#dcdcdc' },
    sean:       { name: 'Sean Corbin', tier: 3, img: A + 'the-bad-guy.png', role: 'Nenjac City', handle: 'seancorbin',
                  bio: 'A mannequin in a suit. Dean McQueen’s sworn enemy. Takes all the attention off Dean simply by existing.', color: '#2a2a3a' },
    johnny:     { name: 'Johnny McQueen', tier: 3, img: A + 'johnny-mcqueen.png', role: 'McQueen family', handle: 'johnnymcq',
                  bio: 'A McQueen. Carries the family jaw.', color: '#6fa85f' },
    mia:        { name: 'Mia McQueen', tier: 3, img: A + 'mia-mcqueen.png', role: 'McQueen family', handle: 'miamcqueen',
                  bio: 'A McQueen. Considerably sharper than her relatives.', color: '#8fc87f' },
    walter:     { name: 'Walter Outt', tier: 3, img: A + 'walter-outt.png', role: 'Theater inspector', handle: 'w.outt',
                  bio: 'Inspects the theater. Warren attempts to be normal in his presence. It does not work.', color: '#6f8f5f' },
    chemistry:  { name: 'Mr. Chemistryman', tier: 3, img: A + 'mr-chemistryman.png', role: 'Nenjac High School', handle: 'mr_chemistryman',
                  bio: 'Teaches chemistry. Named Chemistryman. Nenjac High School’s hiring process is not rigorous.', color: '#5fc8a8' },
    spanish:    { name: 'Mr. Spanishman', tier: 3, img: A + 'mr-spanishman.png', role: 'Nenjac High School', handle: 'senor_spanishman',
                  bio: 'Teaches Spanish. See above.', color: '#e8a03a' },
    gym:        { name: 'Mrs. Gymman', tier: 3, img: A + 'mrs-gymman.png', role: 'Nenjac High School', handle: 'mrs_gymman',
                  bio: 'Teaches gym. The pattern is not subtle.', color: '#d85f7f' },
    ciggy:      { name: 'Ciggy', tier: 3, img: A + 'ciggy.png', role: 'Nenjac High School', handle: 'ciggy',
                  bio: 'Knows something about everyone. Has a folder. Do not get on her bad side.', color: '#e8e0d0' },
    cdgirl:     { name: 'CD Girl', tier: 3, img: A + 'cd-girl.png', role: 'McQueen admirer', handle: 'cdgirl',
                  bio: 'Obsessed with Dean. Or Sean. It genuinely does not matter which.', color: '#c0d8e8' },
    bucky:      { name: 'Bucky', tier: 3, img: A + 'bucky.png', role: 'Nenjac City', handle: 'bucky',
                  bio: 'Energetic beyond all reason.', color: '#e8b85f' },
    cosmo:      { name: 'Cosmo', tier: 3, img: A + 'cosmo.png', role: 'Nenjac City', handle: 'cosmo',
                  bio: 'Emo. Committed to the bit for going on nine years.', color: '#4a3a5f' },
    jeff:       { name: 'Jeff', tier: 3, img: A + 'jeff.png', role: 'Nenjac City', handle: 'jeff', bio: 'Jeff.', color: '#8a9aa8' },
    soapy:      { name: 'Soapy', tier: 3, img: A + 'soapy.png', role: 'Nenjac City', handle: 'soapy',
                  bio: 'Clean. Aggressively so.', color: '#a8d8e8' },
    pixel:      { name: 'Pixel', tier: 3, img: A + 'pixel.png', role: 'Nenjac City', handle: 'pixel',
                  bio: 'Low resolution. High confidence.', color: '#5fa8d8' },
    parker:     { name: 'Parker', tier: 3, img: A + 'parker.png', role: 'Nenjac City', handle: 'parker', bio: 'Around.', color: '#9a8ac8' },
    crayg:      { name: 'Crayg', tier: 3, img: A + 'crayg.png', role: 'Nenjac City', handle: 'crayg',
                  bio: 'Spells it that way on purpose.', color: '#c88a5f' },
    gale:       { name: 'Gale', tier: 3, img: A + 'gale.png', role: 'Nenjac City', handle: 'gale', bio: 'Breezy.', color: '#b8d8e8' },
    sina:       { name: 'Sina', tier: 3, img: A + 'sina.png', role: 'Nenjac City', handle: 'sina', bio: 'Keeps to herself.', color: '#d89ab8' },
    lindsay:    { name: 'Lindsay', tier: 3, img: A + 'lindsay.png', role: 'Nenjac City', handle: 'lindsay', bio: 'Present.', color: '#e8b8c8' },
    airjoe:     { name: 'Air Joe', tier: 3, img: A + 'airjoe.png', role: 'Nenjac City', handle: 'airjoe',
                  bio: 'Mostly air.', color: '#c8e8f8' },
    papeman:    { name: 'Jesse Papeman', tier: 3, img: A + 'jesse-papeman.png', role: 'Nenjac City', handle: 'papeman',
                  bio: 'Delivers. Reliably.', color: '#d8c8a8' },
    starrwalker:{ name: 'Luke Starrwalker', tier: 3, img: A + 'luke-starrwalker.png', role: 'A long time ago', handle: 'starrwalker',
                  bio: 'From the Starr Wars episode. Legally distinct.', color: '#e8e8d8' },
    garvin:     { name: 'Garvin Ireland', tier: 3, img: A + 'garvin-ireland.png', role: 'Nenjac City', handle: 'garvin',
                  bio: 'Irish, allegedly.', color: '#5fa85f' },
    wondex:     { name: 'Wondex', tier: 3, img: A + 'wondex.png', role: 'Wondex Corp.', handle: 'wondex',
                  bio: 'The face of the Wondex search portal. Wants to help you find things.', color: '#5f8fd8' },
    citizen:    { name: 'A Citizen', tier: 3, img: A + 'citizen.png', role: 'Nenjac City', handle: 'citizen',
                  bio: 'One of the defenseless citizens the Chief is always addressing.', color: '#b8c8d8' },
    melissa:    { name: 'Melissa & Marissa', tier: 3, img: A + 'melissa-and-marissa.png', role: 'Nenjac Theater',
                  handle: 'thecherries', bio: 'Two halves of a cherry, attached by a stem. Weird. Both of them.', color: '#d8304f' },
    mafioso:    { name: 'A Morelli Man', tier: 3, img: A + 'mafioso.png', role: 'Morelli Family', handle: 'mafioso',
                  bio: 'Interchangeable by design.', color: '#3a3a4a' }
  };

  // ---- index & helpers -------------------------------------------------
  Object.keys(CHARACTERS).forEach(k => { CHARACTERS[k].id = k; });

  const list = () => Object.values(CHARACTERS);

  N.chars = {
    all: CHARACTERS,
    get: id => CHARACTERS[id] || null,
    list,
    /** Characters of a given tier (or tiers). tier(1), tier(1,2) */
    tier: (...t) => list().filter(c => t.includes(c.tier)),
    /** Image path with graceful fallback. */
    img: (id, alt) => {
      const c = CHARACTERS[id];
      if (!c) return A + 'citizen.png';
      if (alt && c.alts && c.alts[alt]) return c.alts[alt];
      return c.img;
    },
    name: id => (CHARACTERS[id] ? CHARACTERS[id].name : 'Unknown'),
    handle: id => (CHARACTERS[id] ? CHARACTERS[id].handle : 'unknown'),
    /** Weighted random pick — mains appear far more often than extras. */
    random(seedable) {
      const pool = [];
      list().forEach(c => {
        const w = c.tier === 1 ? 6 : c.tier === 2 ? 3 : 1;
        for (let i = 0; i < w; i++) pool.push(c);
      });
      const r = typeof seedable === 'number' ? seedable % pool.length
              : Math.floor(Math.random() * pool.length);
      return pool[r];
    }
  };

})(window.N = window.N || {});
