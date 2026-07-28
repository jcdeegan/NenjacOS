/* ============================================================
   NenjacOS — EASTER EGG ENGINE
   Global secrets: key sequences, click counts, clock triggers.
   ------------------------------------------------------------
   EVERY egg registered here (and those living inside apps) must
   be documented in EASTER_EGGS.txt in the project root.
   That file is developer documentation and is deliberately NOT
   reachable from inside NenjacOS.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  /* ---------- 1. KEY SEQUENCE: the Nenjac Code ---------- */
  const SEQUENCES = [
    {
      id: 'nenjac_code',
      keys: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
             'ArrowLeft', 'ArrowRight', 'b', 'a'],
      fire() {
        if (!N.settings.unlock('nenjac_code')) {
          N.ui.notify({ title: 'Already found', message: 'You have already done that. It still worked.',
            source: 'NenjacOS', force: true });
          return;
        }
        N.sound.play('success');
        // rain the entire cast down the screen
        const layer = U.el('div', { style: {
          position: 'fixed', inset: '0', zIndex: '9200', pointerEvents: 'none', overflow: 'hidden'
        } });
        document.body.appendChild(layer);
        const cast = N.chars.list();
        let n = 0;
        const t = setInterval(() => {
          const c = cast[n % cast.length];
          const img = U.el('img', { src: c.img, alt: '', style: {
            position: 'absolute', width: (40 + Math.random() * 70) + 'px',
            left: (Math.random() * 100) + '%', top: '-140px', objectFit: 'contain',
            filter: 'drop-shadow(0 6px 14px rgba(0,30,60,.5))'
          } });
          layer.appendChild(img);
          img.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: 'translateY(' + (window.innerHeight + 300) + 'px) rotate(' +
              (Math.random() * 720 - 360) + 'deg)', opacity: .85 }
          ], { duration: 2600 + Math.random() * 1800, easing: 'cubic-bezier(.4,0,.7,1)' })
            .onfinish = () => img.remove();
          if (++n > 80) { clearInterval(t); setTimeout(() => layer.remove(), 4600); }
        }, 70);
        N.ui.notify({
          title: 'THE WHOLE CAST', character: 'spencer', force: true, timeout: 9000,
          message: 'real', source: 'NenjacOS'
        });
      }
    },
    {
      id: 'egg_deanmcqueen',
      keys: 'deanmcqueen'.split(''),
      fire() {
        N.settings.unlock('starr_password');
        N.users.unlockAccount('starr');
        N.sound.play('success');
        N.ui.dialog({
          title: 'Account unlocked', kind: 'success', icon: N.chars.img('starr'),
          width: 460, height: 280,
          heading: 'Starr’s account is now available',
          message: 'The password was “deanmcqueen”.\n\n' +
                   'Starr has asked that this not be brought up. Starr has also asked that it be ' +
                   'brought up specifically to Dean, casually, in a normal way, at some point.',
          detail: 'Sign out and log back in to use the account.',
          buttons: [{ label: 'Amazing', value: true, primary: true }]
        });
      }
    },
    {
      id: 'egg_truncheon',
      keys: 'truncheon'.split(''),
      fire() {
        N.settings.unlock('typed_truncheon');
        N.sound.play('error');
        document.documentElement.style.transition = 'filter 400ms';
        document.documentElement.style.filter = 'hue-rotate(-40deg) saturate(1.6)';
        setTimeout(() => { document.documentElement.style.filter = ''; }, 1400);
        N.ui.notify({
          title: 'Truncheon Guard', character: 'chief', force: true, timeout: 8000,
          message: 'I heard that.', source: 'Truncheon Digital Division'
        });
      }
    },
    {
      id: 'egg_nerd',
      keys: 'nerd'.split(''),
      fire() {
        N.settings.unlock('typed_nerd');
        N.sound.play('error');
        N.ui.notify({
          title: 'Spencer', character: 'spencer', force: true, timeout: 5000,
          message: 'SHUT THE FUCK UP, NERD', source: 'Blabber'
        });
      }
    }
  ];

  const buffers = SEQUENCES.map(() => []);

  document.addEventListener('keydown', e => {
    // never intercept typing in a real field
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    SEQUENCES.forEach((seq, i) => {
      const want = seq.keys[buffers[i].length];
      const got = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (got === want) {
        buffers[i].push(got);
        if (buffers[i].length === seq.keys.length) {
          buffers[i] = [];
          try { seq.fire(); } catch (err) { console.error(err); }
        }
      } else {
        buffers[i] = (got === seq.keys[0]) ? [got] : [];
      }
    });
  });

  /* ---------- 2. CLICK COUNTERS ---------- */
  let orbClicks = 0, orbTimer = null;
  document.addEventListener('click', e => {
    const orb = e.target.closest('#nj-start .orb') || (e.target.closest('#nj-start') && e.target.classList.contains('orb'));
    if (!orb) return;
    orbClicks++;
    clearTimeout(orbTimer);
    orbTimer = setTimeout(() => { orbClicks = 0; }, 2600);
    if (orbClicks === 10) {
      orbClicks = 0;
      N.settings.unlock('sun_orb');
      N.sound.play('success');
      const sun = document.querySelector('#nj-start .orb');
      if (sun) {
        sun.animate([
          { transform: 'scale(1) rotate(0)' }, { transform: 'scale(9) rotate(360deg)' },
          { transform: 'scale(1) rotate(720deg)' }
        ], { duration: 1500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      }
      N.ui.notify({
        title: 'The Sun', force: true, timeout: 9000,
        icon: N.icon.text('☀', ['#ffe14d', '#e08607'], { size: 30, y: 44 }),
        message: 'Molougney Microsystems has never explained why the launcher button is a sun. ' +
                 'Internal documents refer to it only as "the sun". The designer left in 2009.',
        source: 'NenjacOS'
      }, true);
    }
  }, true);

  /* ---------- 3. CLOCK TRIGGERS ---------- */
  let lastMinute = -1;
  N.on('clock:tick', now => {
    const m = now.getHours() * 60 + now.getMinutes();
    if (m === lastMinute) return;
    lastMinute = m;

    // 03:14 — the hour the Chief holds his town meetings
    if (now.getHours() === 3 && now.getMinutes() === 14) {
      if (N.settings.unlock('clock_314')) {
        N.ui.notify({
          title: 'ATTENTION CITIZENS', character: 'chief', force: true, timeout: 14000,
          message: 'A mandatory town square meeting has been scheduled for right now. ' +
                   'You are already late. I have noted that you are already late.',
          source: 'Nenjac City Alerts'
        });
      }
    }
    // 19:00 — dinner
    if (now.getHours() === 19 && now.getMinutes() === 0) {
      if (N.settings.unlock('clock_dinner')) {
        N.ui.notify({
          title: 'The Chief', character: 'chief', force: true, timeout: 14000,
          message: 'Dinner is at seven. I have made wings. Do not be late, and do not ' +
                   'ask who else is coming.',
          source: 'Postmark'
        });
      }
    }
    // 04:12 — Deegs is up
    if (now.getHours() === 4 && now.getMinutes() === 12) {
      if (N.settings.unlock('clock_deegs')) {
        N.ui.notify({
          title: 'Deegs', character: 'deegs', force: true, timeout: 13000,
          message: 'hey are you up? weird question. do you know where i am. also weird question. ' +
                   'anyway goodnight',
          source: 'Blabber'
        });
      }
    }
  });

  /* ---------- 4. WALLPAPER: set it to the Vault ---------- */
  N.on('settings:changed', e => {
    if (e.key === 'wallpaper' && e.value === 'vault') {
      if (N.settings.unlock('wallpaper_vault')) {
        setTimeout(() => N.ui.notify({
          title: 'Warren Outt', character: 'warren', force: true, timeout: 12000,
          message: 'Where did you get that photograph.\n\nI am not angry. I would like to know ' +
                   'where you got that photograph.',
          source: 'Postmark'
        }), 2200);
      }
    }
  });

  /* ---------- 5. FILES THAT ANSWER BACK ----------
     N.openPath is defined by the shell, which loads after this file, so we
     wrap it once the session actually starts. */
  N.on('session:start', () => {
    const wrapped = N.openPath;
    N.openPath = function (path) {
      if (/schedule_1996\.txt$/i.test(path) && N.settings.unlock('file_1996')) {
        setTimeout(() => N.ui.notify({
          title: 'Warren Outt', character: 'warren', force: true, timeout: 14000,
          message: 'That disk was in the basement for a reason.\n\nPut it back. Or do not. ' +
                   'I have stopped deciding things.',
          source: 'Postmark'
        }), 2600);
      }
      if (/DO NOT OPEN\.txt$/i.test(path) && N.settings.unlock('file_do_not_open')) {
        setTimeout(() => N.ui.notify({
          title: 'Deegs', character: 'deegs', force: true, timeout: 12000,
          message: 'oh you found that. thats fine. thats totally fine. it\'s a grocery list. ' +
                   'you saw that it was a grocery list right',
          source: 'Blabber'
        }), 2000);
      }
      return wrapped.apply(this, arguments);
    };
  });

  /* ---------- 6. DISCOVERY TRACKER ----------
     Every unlock nudges a running count; hitting milestones is
     itself an egg. */
  const MILESTONES = {
    5:  { t: 'Curious', m: 'Five discoveries. NenjacOS has noticed you poking at it.' },
    12: { t: 'Thorough', m: 'Twelve discoveries. Molougney Microsystems would like to offer you the ' +
                            'Quality Assurance role. It has been vacant since 1999.' },
    20: { t: 'Exhaustive', m: 'Twenty discoveries. There is more. There is always more.' }
  };
  N.on('unlock', () => {
    const n = Object.keys(N.settings.get('unlocked') || {}).length;
    const ms = MILESTONES[n];
    if (!ms) return;
    setTimeout(() => N.ui.notify({
      title: ms.t, message: ms.m, source: 'NenjacOS', force: true, timeout: 11000,
      icon: N.icon.text('★', ['#ffe14d', '#e08607'], { size: 30, y: 44 })
    }), 1300);
  });

  N.log('info', 'eggs', SEQUENCES.length + ' key sequences armed');

})(window.N = window.N || {});
