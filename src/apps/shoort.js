/* ============================================================
   SHOORT — Short video
   McQueen Media.
   Classified by Nenjac City as "a public health matter" and by
   McQueen Media as "engagement".
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('shoort', function (win) {
    win.setRect({ w: 440, h: 700 });
    win.opts.minWidth = 320; win.opts.minHeight = 460;

    let i = 0;
    const liked = N.store.get('shoort.liked', {});
    let watched = N.store.get('shoort.watched', 0);

    const root = U.el('div.app');
    win.content.appendChild(root);
    const stage = U.el('div.sh-stage.grow');
    root.appendChild(stage);
    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    function paint() {
      const v = N.social.SHOORT[i % N.social.SHOORT.length];
      const c = N.chars.get(v.by);
      stage.innerHTML = '';

      const card = U.el('div.sh-card');
      if (v.video) {
        const vid = U.el('video', { src: v.video, loop: 'true', playsinline: 'true', muted: 'true' });
        vid.muted = true;
        vid.addEventListener('click', () => { vid.paused ? vid.play() : vid.pause(); });
        card.appendChild(vid);
        vid.play().catch(() => {});
      } else {
        // animated "video": the character bobs against a tinted backdrop
        card.style.background = 'linear-gradient(170deg,' + (c ? c.color : '#2b3a4a') + '55, #0b0b0f)';
        const subj = U.el('img.subject', { src: N.chars.img(v.by), alt: '' });
        subj.animate(
          [{ transform: 'translateY(0) rotate(-2deg)' }, { transform: 'translateY(-14px) rotate(2deg)' },
           { transform: 'translateY(0) rotate(-2deg)' }],
          { duration: 2600, iterations: Infinity, easing: 'ease-in-out' });
        card.appendChild(subj);
      }

      const meta = U.el('div.sh-meta');
      meta.appendChild(U.el('div.u', { text: '@' + (c ? c.handle : v.by) }));
      if (v.cap) meta.appendChild(U.el('div.c', { text: v.cap }));
      else meta.appendChild(U.el('div.c', { text: '', style: { opacity: '.5', fontStyle: 'italic' },
        html: c && c.silent ? '<i>(no caption)</i>' : '' }));
      meta.appendChild(U.el('div', { text: '♪ ' + v.sound,
        style: { fontSize: 'var(--fs-xs)', opacity: '.8', marginTop: '5px' } }));
      card.appendChild(meta);

      const key = v.by + i;
      const rail = U.el('div.sh-rail');
      const heart = U.el('div', { html: (liked[key] ? '❤️' : '🤍') + '<small>' + v.likes + '</small>' });
      heart.addEventListener('click', () => {
        liked[key] = !liked[key];
        N.store.set('shoort.liked', liked);
        paint();
        if (liked[key]) N.sound.play('click');
      });
      rail.appendChild(heart);
      rail.appendChild(U.el('div', { html: '💬<small>' + v.comments + '</small>' }));
      const share = U.el('div', { html: '↗<small>share</small>' });
      share.addEventListener('click', () => N.ui.notify({ title: 'Shoort',
        message: 'Shared. McQueen Media thanks you for your engagement.', source: 'McQueen Media' }));
      rail.appendChild(share);
      card.appendChild(rail);

      const nav = U.el('div.sh-nav');
      const up = U.el('button.nj-btn.small.icon', { text: '▲' });
      const dn = U.el('button.nj-btn.small.icon', { text: '▼' });
      up.addEventListener('click', () => { i = (i - 1 + N.social.SHOORT.length) % N.social.SHOORT.length; next(); });
      dn.addEventListener('click', () => { i = (i + 1) % N.social.SHOORT.length; next(); });
      nav.appendChild(up); nav.appendChild(dn);
      card.appendChild(nav);

      stage.appendChild(card);
      win.setTitle('@' + (c ? c.handle : v.by) + ' — Shoort');
      paintStatus();
    }

    function next() {
      watched++;
      N.store.set('shoort.watched', watched);
      paint();
      // Shoort notices.
      if (watched === 25) {
        N.ui.notify({ title: 'Shoort', source: 'McQueen Media', timeout: 11000,
          icon: N.apps.get('shoort').icon,
          message: 'You have watched 25 Shoorts. McQueen Media has noticed and is delighted.' });
      }
      if (watched === 60) {
        N.settings.unlock('shoort_60');
        N.ui.notify({ title: 'Shoort', source: 'McQueen Media', timeout: 14000, force: true,
          icon: N.apps.get('shoort').icon,
          message: 'You have watched 60 Shoorts. Nenjac City classifies this as a public health matter. ' +
                   'McQueen Media classifies it as engagement. Keep going.' });
      }
      if (watched === 100) {
        N.settings.unlock('shoort_100');
        N.ui.notify({ title: 'Elea', character: 'elea', source: 'Blabber', timeout: 15000, force: true,
          message: 'hey. hey. its been like two hours. i can see you on the little green dot thing. ' +
                   'go outside. i am saying this as someone on day 40 of an energy drink' });
      }
    }

    function paintStatus() {
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: (i % N.social.SHOORT.length + 1) + ' / ' + N.social.SHOORT.length }));
      status.appendChild(U.el('div.cell', { text: watched + ' watched' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'McQueen Media' }));
    }

    stage.addEventListener('wheel', U.debounce(e => {
      if (e.deltaY > 0) { i = (i + 1) % N.social.SHOORT.length; next(); }
      else { i = (i - 1 + N.social.SHOORT.length) % N.social.SHOORT.length; next(); }
    }, 90), { passive: true });

    win.el.tabIndex = -1;
    win.el.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); i = (i + 1) % N.social.SHOORT.length; next(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); i = (i - 1 + N.social.SHOORT.length) % N.social.SHOORT.length; next(); }
    });
    setTimeout(() => win.el.focus(), 60);

    paint();
  });

})(window.N = window.N || {});
