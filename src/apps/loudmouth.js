/* ============================================================
   LOUDMOUTH — Music streaming
   Amp & Ash Audio. "Loud On Purpose."
   Artist payment rates described by Amp & Ash as "competitive"
   and by Bananinem as "a joke, and I say that as the guy who won".
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  let audio = null;

  N.apps.register('loudmouth', function (win, args) {
    win.setRect({ w: Math.max(win.rect().w, 780), h: Math.max(win.rect().h, 540) });

    let albumIdx = 0, trackIdx = -1, playing = false;

    const root = U.el('div.app');
    win.content.appendChild(root);

    const now = U.el('div.lm-now');
    root.appendChild(now);

    const main = U.el('div.app-main.grow');
    const side = U.el('div.app-side');
    const pane = U.el('div.app-pane');
    main.appendChild(side); main.appendChild(pane);
    root.appendChild(main);

    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    function album() { return N.social.LOUDMOUTH[albumIdx]; }

    function paintSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div.sec', { text: 'Your Library' }));
      N.social.LOUDMOUTH.forEach((a, i) => {
        const it = U.el('div.item' + (i === albumIdx ? '.active' : ''));
        const ic = U.el('div.ic');
        ic.appendChild(U.el('img', { src: N.chars.img(a.art), alt: '' }));
        it.appendChild(ic);
        it.appendChild(U.el('div.n', { text: a.album }));
        it.addEventListener('click', () => { albumIdx = i; paint(); });
        side.appendChild(it);
      });
      side.appendChild(U.el('div.sec', { text: 'Local Files' }));
      N.vfs.list('C:/Users/You/Music').forEach(f => {
        const it = U.el('div.item');
        it.appendChild(U.el('div.ic', { text: '🎵' }));
        it.appendChild(U.el('div.n', { text: f.name }));
        it.addEventListener('click', () => playSrc(N.vfs.read(f.path), f.name, 'Local file'));
        side.appendChild(it);
      });
    }

    function paintAlbum() {
      const a = album();
      pane.innerHTML = '';
      const head = U.el('div', { style: { display: 'flex', gap: '18px', padding: '18px', alignItems: 'flex-end',
        background: 'linear-gradient(180deg, rgba(43,58,74,.14), transparent)' } });
      const art = U.el('div', { style: { width: '132px', height: '132px', flex: '0 0 132px',
        borderRadius: 'var(--r-md)', background: 'linear-gradient(160deg,#2b3a4a,#0e1721)',
        display: 'grid', placeItems: 'center', boxShadow: 'var(--sh-3)', overflow: 'hidden' } });
      art.appendChild(U.el('img', { src: N.chars.img(a.art), alt: '',
        style: { width: '80%', height: '80%', objectFit: 'contain' } }));
      head.appendChild(art);
      const meta = U.el('div');
      meta.appendChild(U.el('div', { text: 'ALBUM', style: { fontSize: 'var(--fs-xs)', letterSpacing: '.1em', color: 'var(--nj-text-dim)' } }));
      meta.appendChild(U.el('div', { text: a.album, style: { fontSize: 'var(--fs-2xl)', fontWeight: '700', fontFamily: 'var(--font-display)', lineHeight: '1.15' } }));
      meta.appendChild(U.el('div', { text: a.artist + ' · ' + a.year + ' · ' + a.tracks.length + ' tracks',
        style: { color: 'var(--nj-text-dim)', marginTop: '4px' } }));
      const playAll = U.el('button.nj-btn.primary', { text: '▶ Play', style: { marginTop: '10px' } });
      playAll.addEventListener('click', () => playTrack(0));
      meta.appendChild(playAll);
      head.appendChild(meta);
      pane.appendChild(head);

      a.tracks.forEach((t, i) => {
        const r = U.el('div.lm-track' + (i === trackIdx && playing ? '.playing' : ''));
        r.appendChild(U.el('div.num', { text: (i === trackIdx && playing) ? '▶' : String(i + 1) }));
        r.appendChild(U.el('div.t', { text: t.t }));
        if (!t.src) r.appendChild(U.el('span.nj-badge.grey', { text: 'PREVIEW' }));
        r.appendChild(U.el('div.d', { text: t.d }));
        r.addEventListener('click', () => playTrack(i));
        pane.appendChild(r);
      });

      pane.appendChild(U.el('div', { style: { padding: '20px', fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)', lineHeight: '1.6' },
        text: 'Tracks marked PREVIEW are not available in your region. Amp & Ash Audio has been asked ' +
              'to clarify which region that is and has not replied.' }));
    }

    function playTrack(i) {
      const a = album();
      const t = a.tracks[i];
      trackIdx = i;
      if (t.src) playSrc(t.src, t.t, a.artist);
      else {
        playing = false;
        stopAudio();
        paintNow(t.t, a.artist, false);
        N.ui.notify({ title: 'Loudmouth', source: 'Amp & Ash Audio', icon: N.apps.get('loudmouth').icon,
          message: '“' + t.t + '” is not available in your region.' });
      }
      paintAlbum();
    }

    function playSrc(src, title, artist) {
      stopAudio();
      if (!src || typeof src !== 'string') return;
      audio = new Audio(src);
      audio.volume = (N.settings.get('volume', 70) / 100) * 0.85;
      audio.play().then(() => { playing = true; paintNow(title, artist, true); paintAlbum(); })
        .catch(() => {
          playing = false;
          paintNow(title, artist, false);
          N.ui.notify({ title: 'Loudmouth', message: 'Playback was blocked. Click anywhere and try again.',
            source: 'Amp & Ash Audio' });
        });
      audio.addEventListener('ended', () => { playing = false; paintNow(title, artist, false); paintAlbum(); });
      audio.addEventListener('timeupdate', paintStatus);
    }
    function stopAudio() { if (audio) { try { audio.pause(); } catch (e) {} audio = null; } }

    function paintNow(title, artist, isPlaying) {
      const a = album();
      now.innerHTML = '';
      const art = U.el('div.lm-art');
      art.appendChild(U.el('img', { src: N.chars.img(a.art), alt: '' }));
      now.appendChild(art);
      const m = U.el('div', { style: { flex: '1', minWidth: '0' } });
      m.appendChild(U.el('div', { text: title || 'Nothing playing', style: { fontWeight: '700', fontSize: 'var(--fs-lg)' } }));
      m.appendChild(U.el('div', { text: artist || 'Loudmouth', style: { color: 'var(--nj-text-dim)' } }));
      const prog = U.el('div.nj-progress', { style: { height: '7px', marginTop: '9px' } });
      const bar = U.el('div.bar', { style: { width: '0%', animation: 'none' } });
      prog.appendChild(bar);
      m.appendChild(prog);
      now._bar = bar;
      now.appendChild(m);

      const ctl = U.el('div', { style: { display: 'flex', gap: '6px' } });
      const prev = U.el('button.nj-btn.icon', { text: '⏮' });
      prev.addEventListener('click', () => playTrack(Math.max(0, trackIdx - 1)));
      const pp = U.el('button.nj-btn.primary.icon', { text: isPlaying ? '⏸' : '▶',
        style: { width: '38px', height: '32px' } });
      pp.addEventListener('click', () => {
        if (!audio) { playTrack(Math.max(0, trackIdx)); return; }
        if (audio.paused) { audio.play(); playing = true; } else { audio.pause(); playing = false; }
        pp.textContent = playing ? '⏸' : '▶';
        paintAlbum();
      });
      const nxt = U.el('button.nj-btn.icon', { text: '⏭' });
      nxt.addEventListener('click', () => playTrack(Math.min(album().tracks.length - 1, trackIdx + 1)));
      ctl.appendChild(prev); ctl.appendChild(pp); ctl.appendChild(nxt);
      now.appendChild(ctl);
    }

    function paintStatus() {
      status.innerHTML = '';
      if (audio && audio.duration) {
        const pct = (audio.currentTime / audio.duration) * 100;
        if (now._bar) now._bar.style.width = pct + '%';
        status.appendChild(U.el('div.cell', { text: fmt(audio.currentTime) + ' / ' + fmt(audio.duration) }));
      } else status.appendChild(U.el('div.cell', { text: 'Stopped' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Amp & Ash Audio · Loud On Purpose.' }));
    }
    function fmt(s) {
      s = Math.floor(s || 0);
      return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }

    function paint() { paintSide(); paintAlbum(); paintStatus(); win.setTitle(album().album + ' — Loudmouth'); }

    win.onClose(() => stopAudio());

    paintNow(null, null, false);
    paint();
    if (args && args.path) playSrc(N.vfs.read(args.path), N.vfs.baseOf(args.path), 'Local file');
  });

})(window.N = window.N || {});
