/* ============================================================
   NenjacOS — AMBIENT LIFE
   Nenjac City keeps happening whether or not you are looking.
   Periodic in-character notifications that make the machine feel
   connected to a world.
   ------------------------------------------------------------
   Deliberately restrained: one event every few minutes, never
   during Do Not Disturb, never two in a row from the same source.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  const EVENTS = [
    /* ---- Blabber: the theater group chat ---- */
    { src: 'Blabber', app: 'blabber', who: 'starr',
      msg: 'ok so hypothetically if someone deleted the entire rehearsal schedule' },
    { src: 'Blabber', app: 'blabber', who: 'starr',
      msg: 'hypothetically. asking for a friend. the friend is me' },
    { src: 'Blabber', app: 'blabber', who: 'cas',
      msg: 'yooo who left an amp on overnight. it is warm. it is so warm' },
    { src: 'Blabber', app: 'blabber', who: 'spencer',
      msg: 'gm ballsacks' },
    { src: 'Blabber', app: 'blabber', who: 'elea',
      msg: 'does anyone have a fridge in their car. answer quickly' },
    { src: 'Blabber', app: 'blabber', who: 'deegs',
      msg: 'hey has anyone seen my hoodie. the dark one. it is fine either way. totally fine' },
    { src: 'Blabber', app: 'blabber', who: 'warren',
      msg: 'Rehearsal is cancelled. Do not ask why. Do not come to the theater.' },
    { src: 'Blabber', app: 'blabber', who: 'travis',
      msg: 'boys i got the truck running again 🇺🇸' },
    { src: 'Blabber', app: 'blabber', who: 'nerd',
      msg: 'Actually the schedule says Thursday, not Wednesday. I have attached a corrected version.' },
    { src: 'Blabber', app: 'blabber', who: 'spencer',
      msg: 'SHUT THE FUCK UP NERD' },
    { src: 'Blabber', app: 'blabber', who: 'neen',
      msg: '…' },

    /* ---- Nenjigram ---- */
    { src: 'Nenjigram', app: 'nenjigram', who: 'dean',
      msg: '@deanmcqueen posted a photo. It is of him. There are 40 more in the album.' },
    { src: 'Nenjigram', app: 'nenjigram', who: 'cdgirl',
      msg: '@cdgirl and 12 others liked a photo of Dean McQueen.' },
    { src: 'Nenjigram', app: 'nenjigram', who: 'elea',
      msg: '@eleaaa tagged you in "the crew (minus the one who is being weird)".' },
    { src: 'Nenjigram', app: 'nenjigram', who: 'bananinem',
      msg: '@bananinem is live from Downtown Nenjac City.' },

    /* ---- Municipal / Chief ---- */
    { src: 'Nenjac City Alerts', app: 'skylark', who: 'chief', force: false,
      msg: 'ATTENTION CITIZENS: A mandatory town square meeting has been scheduled. ' +
           'Attendance is mandatory. Survival is encouraged.' },
    { src: 'Nenjac City Alerts', app: 'skylark', who: 'chief',
      msg: 'ATTENTION CITIZENS: Cop Tag will be played this afternoon. You are not "it".' },
    { src: 'Nenjac City Alerts', app: 'skylark', who: 'mccormack',
      msg: 'Deputy McCormack has filed another request for time off. It has been denied. ' +
           'This is the eleventh notice.' },
    { src: 'Nenjac City Alerts', app: 'skylark', who: 'mayor',
      msg: 'The Mayor would like to remind residents that he is, technically, the Mayor.' },

    /* ---- System / corporate ---- */
    { src: 'Truncheon Guard', app: 'truncheonguard', icon: 'truncheonguard',
      msg: 'Real-time protection is active. 0 threats found. 4 threats created.' },
    { src: 'Truncheon Guard', app: 'truncheonguard', icon: 'truncheonguard',
      msg: 'A scheduled scan finished early. It did not find anything. It looked very hard.' },
    { src: 'Molougney Update', app: 'bezel', icon: 'bezel',
      msg: 'Your system is up to date. Molougney Microsystems has no further plans.' },
    { src: 'Molougney Update', app: 'bezel', icon: 'bezel',
      msg: 'An update is available for a program you do not have installed. ' +
           'Molougney recommends installing the program, then the update.' },
    { src: 'Redwing Vitals', app: 'vitals', icon: 'vitals',
      msg: 'Unknown Device (bus 0, slot 7) reported a temperature. It has no temperature sensor.' },
    { src: 'The Depot', app: 'depot', icon: 'depot',
      msg: 'New in The Depot this week. Somebody has to look at it.' },
    { src: 'Oregano Networks', app: 'depot', icon: 'strongbox',
      msg: 'Thank you for being a valued user. We have not forgotten you. We never forget.' },

    /* ---- Reel / Loudmouth ---- */
    { src: 'Reel', app: 'reel', icon: 'reel',
      msg: 'Nenjac Theater uploaded "rehearsal (raw, unedited, 4 hours)".' },
    { src: 'Loudmouth', app: 'loudmouth', icon: 'loudmouth',
      msg: 'Bananinem released a new single. It is about bananas. It is not a metaphor.' }
  ];

  let timer = null;
  let lastSrc = null;
  let fired = 0;

  function fire() {
    if (N.settings.get('doNotDisturb')) return schedule();
    // avoid repeating the same source back to back
    let e, guard = 0;
    do { e = U.pick(EVENTS); guard++; } while (e.src === lastSrc && guard < 12);
    lastSrc = e.src;
    fired++;

    const icon = e.icon && N.apps.get(e.icon) ? (N.apps.get(e.icon).icon) : null;
    N.ui.notify({
      title: e.who ? N.chars.name(e.who) : e.src,
      message: e.msg,
      source: e.src,
      character: e.who || null,
      icon: e.who ? null : icon,
      timeout: 10000,
      onClick: e.app ? () => N.apps.launch(e.app) : null
    });
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    // first one lands sooner so the world feels alive early on
    const delay = fired === 0 ? 45000 : (95000 + Math.random() * 130000);
    timer = setTimeout(fire, delay);
  }

  N.ambient = {
    start() { if (!timer) schedule(); },
    stop() { clearTimeout(timer); timer = null; },
    /** Fire one immediately — used by a Backtalk command. */
    poke: fire
  };

})(window.N = window.N || {});
