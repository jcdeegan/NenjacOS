/* ============================================================
   NenjacOS — Additional applications
   Truncheon Guard, Postmark, Almanac, Snip, Marquee, Chroma,
   Sixstring, Reel, Strongbox, Clippings, Sandbar Paint 95.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  /* ============ TRUNCHEON GUARD ============ */
  N.apps.register('truncheonguard', function (win) {
    win.setRect({ w: 640, h: 520 });
    const root = U.el('div.app');
    win.content.appendChild(root);

    const hero = U.el('div', { style: {
      padding: '22px', textAlign: 'center', color: '#fff',
      background: 'linear-gradient(160deg,#f0685f,#8f0d14)', boxShadow: 'var(--sh-2)'
    } });
    hero.appendChild(U.el('img', { src: N.chars.img('chief'), alt: '',
      style: { width: '84px', objectFit: 'contain', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.5))' } }));
    hero.appendChild(U.el('div', { text: 'TRUNCHEON GUARD', style: {
      fontFamily: 'var(--font-display)', fontSize: 'var(--fs-2xl)', fontWeight: '700',
      letterSpacing: '.06em', marginTop: '6px', textShadow: '0 2px 6px rgba(0,0,0,.45)' } }));
    hero.appendChild(U.el('div', { text: 'We Are Already Inside.', style: { opacity: '.9', fontStyle: 'italic' } }));
    root.appendChild(hero);

    const body = U.el('div.app-pane.pad.grow');
    root.appendChild(body);

    const st = U.el('div.nj-panel', { style: { marginBottom: '14px' } });
    st.appendChild(U.el('div', { text: '🛡 Your computer is protected', style: { fontWeight: '700', fontSize: 'var(--fs-lg)', color: 'var(--nj-ok)' } }));
    st.appendChild(U.el('div', { text: 'Real-time protection: ACTIVE  ·  Last scan: continuous  ·  Definitions: current',
      style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)', marginTop: '4px' } }));
    body.appendChild(st);

    const stats = U.el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '16px' } });
    [['0', 'Threats found'], ['4', 'Threats created'], ['∞', 'Files scanned']].forEach(([v, k]) => {
      const c = U.el('div.nj-panel', { style: { textAlign: 'center' } });
      c.appendChild(U.el('div', { text: v, style: { fontSize: 'var(--fs-3xl)', fontWeight: '700', color: 'var(--nj-danger)', fontFamily: 'var(--font-mono)' } }));
      c.appendChild(U.el('div', { text: k, style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } }));
      stats.appendChild(c);
    });
    body.appendChild(stats);

    const log = U.el('div.nj-list', { style: { maxHeight: '180px', marginBottom: '14px' } });
    [
      'Scanned C:/Users/You/Documents — clean',
      'Scanned C:/Users/You/Downloads — setup_totallyfine.exe flagged, then unflagged',
      'Scanned C:/Users/You/Pictures — clean, but noted',
      'Observed user opening Backtalk — logged',
      'Observed user reading this log — logged',
      'Attempted removal of truncheon.sys — denied',
      'Attempted removal of truncheon.sys — denied',
      'Attempted removal of truncheon.sys — denied, and remembered'
    ].forEach(t => {
      const r = U.el('div.row');
      r.appendChild(U.el('span', { text: '•' }));
      r.appendChild(U.el('span', { text: t, style: { fontSize: 'var(--fs-sm)' } }));
      log.appendChild(r);
    });
    body.appendChild(U.el('div.nj-group-title', { text: 'Activity' }));
    body.appendChild(log);

    const scan = U.el('button.nj-btn.danger', { text: 'Run a full scan' });
    scan.addEventListener('click', () => runScan());
    const remove = U.el('button.nj-btn', { text: 'Uninstall Truncheon Guard' });
    remove.addEventListener('click', () => {
      N.sound.play('error');
      N.settings.unlock('truncheon_uninstall_attempt');
      N.ui.dialog({
        title: 'Truncheon Guard', kind: 'error', icon: N.chars.img('chief'),
        heading: 'No.', message: 'That is the whole answer.',
        detail: 'This interaction has been logged and forwarded.',
        buttons: [{ label: 'Understood', value: true, primary: true }]
      });
    });
    body.appendChild(U.el('div', { style: { display: 'flex', gap: '8px' } }, [scan, remove]));

    function runScan() {
      const w = N.wm.open({ title: 'Truncheon Guard — Scanning', width: 460, height: 220,
        icon: N.apps.get('truncheonguard').icon, resizable: false, maximizable: false,
        dialog: true, appId: 'system.dialog' });
      const b = U.el('div', { style: { padding: '20px' } });
      b.appendChild(U.el('div', { text: 'Full system scan in progress', style: { fontWeight: '700', marginBottom: '4px' } }));
      const sub = U.el('div.muted', { text: 'Scanning…', style: { fontSize: 'var(--fs-sm)', marginBottom: '12px', height: '17px', overflow: 'hidden' } });
      b.appendChild(sub);
      const prog = U.el('div.nj-progress');
      const bar = U.el('div.bar', { style: { width: '0%' } });
      prog.appendChild(bar); b.appendChild(prog);
      w.content.appendChild(b);

      const targets = [];
      (function walk(p, d) {
        if (d > 3) return;
        N.vfs.list(p, { showHidden: true }).forEach(f => { targets.push(f.path); if (f.type === 'dir') walk(f.path, d + 1); });
      })('C:/', 0);
      targets.push('C:/System/truncheon.sys', 'the user', 'the user’s expression', 'this window');

      let i = 0;
      const t = setInterval(() => {
        i += Math.max(1, Math.floor(targets.length / 30));
        const p = Math.min(100, (i / targets.length) * 100);
        bar.style.width = p + '%';
        sub.textContent = targets[Math.min(i, targets.length - 1)] || '';
        if (p >= 100) {
          clearInterval(t);
          setTimeout(() => {
            w.close();
            N.sound.play('success');
            N.ui.dialog({
              title: 'Scan complete', kind: 'success', icon: N.apps.get('truncheonguard').icon,
              heading: 'Scan complete — 0 threats found',
              message: targets.length + ' items scanned.',
              detail: 'Truncheon Guard looked very hard. Truncheon Guard is a little disappointed.',
              buttons: [{ label: 'OK', value: true, primary: true }]
            });
          }, 400);
        }
      }, 70);
    }
  });

  /* ============ POSTMARK (email) ============ */
  N.apps.register('postmark', function (win) {
    win.setRect({ w: Math.max(win.rect().w, 860), h: Math.max(win.rect().h, 580) });
    const read = N.store.get('postmark.read', {});
    let sel = 0;

    const root = U.el('div.app');
    win.content.appendChild(root);
    const main = U.el('div.app-main.grow');
    const side = U.el('div.app-side', { style: { flex: '0 0 260px' } });
    const pane = U.el('div.app-pane.pad');
    main.appendChild(side); main.appendChild(pane);
    root.appendChild(main);
    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    function paint() {
      side.innerHTML = '';
      side.appendChild(U.el('div.sec', { text: 'Inbox' }));
      N.social.MAIL.forEach((m, i) => {
        const unread = m.unread && !read[i];
        const it = U.el('div.item' + (i === sel ? '.active' : ''), { style: { alignItems: 'flex-start', padding: '8px 9px' } });
        const ic = U.el('div.ic', { style: { marginTop: '2px' } });
        if (m.character) ic.appendChild(U.el('img', { src: N.chars.img(m.character), alt: '' }));
        else ic.textContent = '✉';
        it.appendChild(ic);
        const tx = U.el('div', { style: { flex: '1', minWidth: '0' } });
        tx.appendChild(U.el('div', { text: m.from, style: { fontWeight: unread ? '700' : '400', fontSize: 'var(--fs-sm)' } }));
        tx.appendChild(U.el('div', { text: m.subject, style: { fontSize: 'var(--fs-xs)', opacity: '.75',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }));
        tx.appendChild(U.el('div', { text: U.ago(m.ts), style: { fontSize: 'var(--fs-xs)', opacity: '.5' } }));
        it.appendChild(tx);
        if (unread) it.appendChild(U.el('span', { text: '●', style: { color: 'var(--nj-accent)', fontSize: '9px' } }));
        it.addEventListener('click', () => { sel = i; read[i] = true; N.store.set('postmark.read', read); paint(); });
        side.appendChild(it);
      });

      const m = N.social.MAIL[sel];
      pane.innerHTML = '';
      pane.appendChild(U.el('h2', { text: m.subject, style: { margin: '0 0 6px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      const hd = U.el('div', { style: { display: 'flex', gap: '11px', alignItems: 'center', paddingBottom: '12px',
        borderBottom: '1px solid var(--nj-silver)', marginBottom: '16px' } });
      const av = U.el('div', { style: { width: '40px', height: '40px', borderRadius: 'var(--r-md)',
        background: 'linear-gradient(180deg,#fff,#dbe7f2)', border: '1px solid var(--nj-silver)',
        display: 'grid', placeItems: 'center', overflow: 'hidden', flex: '0 0 40px' } });
      if (m.character) av.appendChild(U.el('img', { src: N.chars.img(m.character), alt: '', style: { width: '84%', height: '84%', objectFit: 'contain' } }));
      else av.textContent = '✉';
      hd.appendChild(av);
      const who = U.el('div', { style: { flex: '1' } });
      who.appendChild(U.el('div', { text: m.from, style: { fontWeight: '700' } }));
      who.appendChild(U.el('div', { text: m.addr, style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } }));
      hd.appendChild(who);
      hd.appendChild(U.el('div', { text: U.fmtDate(m.ts), style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } }));
      pane.appendChild(hd);
      pane.appendChild(U.el('div', { style: { fontSize: 'var(--fs-lg)', lineHeight: '1.75', whiteSpace: 'pre-wrap', userSelect: 'text' },
        text: m.body }));

      const reply = U.el('button.nj-btn.primary', { text: 'Reply', style: { marginTop: '20px' } });
      reply.addEventListener('click', () => N.ui.alert(
        'Postmark supports every protocol Nenjac Municipal Broadband implements.\n\n' +
        'Nenjac Municipal Broadband implements one protocol, badly, and it does not include sending.',
        'Postmark', 'warn'));
      pane.appendChild(reply);

      win.setTitle(m.subject + ' — Postmark');
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: N.social.MAIL.length + ' messages' }));
      status.appendChild(U.el('div.cell', { text: N.social.MAIL.filter((x, i) => x.unread && !read[i]).length + ' unread' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Papercut Software' }));
    }
    paint();
  });

  /* ============ ALMANAC (calendar & clock) ============ */
  N.apps.register('almanac', function (win) {
    win.setRect({ w: 620, h: 520 });
    const root = U.el('div.app');
    win.content.appendChild(root);
    const body = U.el('div.app-pane.pad.grow');
    root.appendChild(body);

    let view = new Date();
    let timer;

    const EVENTS = {
      0: ['Cop Tag (mandatory)'],
      1: ['Auditions — Nenjac Theater, 4:00'],
      2: ['Blocking rehearsal, 4:00'],
      3: ['Theater closed for repairs'],
      4: ['Music rehearsal, 4:00 — Emily has the solo'],
      5: ['Full run, 4:00 — Travis: LEAVE IT IN THE TRUCK'],
      6: ['Cleanup, 9:00 (“mandatory”)']
    };

    function paint() {
      body.innerHTML = '';
      const now = new Date();

      const clock = U.el('div', { style: { textAlign: 'center', padding: '14px 0 20px' } });
      clock.appendChild(U.el('div', { text: now.toLocaleTimeString(undefined,
        { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: !N.settings.get('clock24') }),
        style: { fontSize: '46px', fontWeight: '300', fontFamily: 'var(--font-display)', letterSpacing: '-.01em', color: 'var(--nj-deep)' } }));
      clock.appendChild(U.el('div', { text: now.toLocaleDateString(undefined,
        { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        style: { color: 'var(--nj-text-dim)' } }));
      body.appendChild(clock);

      // month grid
      const head = U.el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' } });
      const prev = U.el('button.nj-btn.small.icon', { text: '◀' });
      const next = U.el('button.nj-btn.small.icon', { text: '▶' });
      prev.addEventListener('click', () => { view.setMonth(view.getMonth() - 1); paint(); });
      next.addEventListener('click', () => { view.setMonth(view.getMonth() + 1); paint(); });
      head.appendChild(prev);
      head.appendChild(U.el('div', { text: view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
        style: { flex: '1', textAlign: 'center', fontWeight: '700', fontSize: 'var(--fs-lg)' } }));
      head.appendChild(next);
      body.appendChild(head);

      const grid = U.el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '3px' } });
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(d => grid.appendChild(U.el('div', { text: d,
        style: { textAlign: 'center', fontSize: 'var(--fs-xs)', fontWeight: '700', color: 'var(--nj-steel)', padding: '4px 0' } })));
      const first = new Date(view.getFullYear(), view.getMonth(), 1).getDay();
      const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (let i = 0; i < first; i++) grid.appendChild(U.el('div'));
      for (let d = 1; d <= days; d++) {
        const isToday = d === now.getDate() && view.getMonth() === now.getMonth() && view.getFullYear() === now.getFullYear();
        const cell = U.el('div', { text: String(d), style: {
          textAlign: 'center', padding: '7px 0', borderRadius: 'var(--r-sm)', cursor: 'default',
          fontSize: 'var(--fs-md)',
          background: isToday ? 'linear-gradient(180deg,var(--chrome-1),var(--chrome-2))' : 'transparent',
          color: isToday ? '#fff' : '', fontWeight: isToday ? '700' : '400'
        } });
        cell.addEventListener('mouseenter', () => { if (!isToday) cell.style.background = '#e4eef7'; });
        cell.addEventListener('mouseleave', () => { if (!isToday) cell.style.background = 'transparent'; });
        grid.appendChild(cell);
      }
      body.appendChild(grid);

      body.appendChild(U.el('div.nj-hr'));
      body.appendChild(U.el('div.nj-group-title', { text: 'Nenjac City municipal feed' }));
      const list = U.el('div.nj-list');
      (EVENTS[now.getDay()] || []).concat([
        'Municipal advisory: conditions good for Cop Tag',
        'Molougney Microsystems: no scheduled maintenance'
      ]).forEach(e => {
        const r = U.el('div.row');
        r.appendChild(U.el('span', { text: '•' }));
        r.appendChild(U.el('span', { text: e }));
        list.appendChild(r);
      });
      body.appendChild(list);
      body.appendChild(U.el('p.muted', { text: 'The municipal feed cannot be turned off.',
        style: { fontSize: 'var(--fs-sm)', marginTop: '8px' } }));
    }

    paint();
    timer = setInterval(() => { if (!win.closed) paint(); }, 1000);
    win.onClose(() => clearInterval(timer));
  });

  /* ============ SNIP ============ */
  N.apps.register('snip', function (win) {
    win.setRect({ w: 480, h: 340 });
    const root = U.el('div.app.pad');
    win.content.appendChild(root);
    root.appendChild(U.el('h2', { text: 'Snip', style: { margin: '0 0 4px', fontFamily: 'var(--font-display)' } }));
    root.appendChild(U.el('p.muted', { text: 'Capture what is on screen. Images are saved to your Pictures folder.',
      style: { margin: '0 0 16px' } }));
    const b = U.el('button.nj-btn.primary', { text: '📷 Capture the screen now' });
    b.addEventListener('click', () => { win.minimize(); setTimeout(() => { N.screenshot(); win.restore(); }, 380); });
    root.appendChild(b);
    root.appendChild(U.el('div.nj-hr'));
    root.appendChild(U.el('p', { html: 'You can also press <b>F2</b> anywhere in NenjacOS, whether or not ' +
      'this program is open. Snip runs in the background at all times, which Molougney describes as ' +
      '“convenient”.' }));
    const open = U.el('button.nj-btn', { text: 'Open Pictures folder' });
    open.addEventListener('click', () => N.apps.launch('portfolio', { path: 'C:/Users/You/Pictures' }));
    root.appendChild(open);
  });

  /* ============ MARQUEE (presentations) ============ */
  N.apps.register('marquee', function (win, args) {
    win.setRect({ w: Math.max(win.rect().w, 860), h: Math.max(win.rect().h, 580) });
    let slides = [{ title: 'Click to add a title', body: 'Click to add content' }];
    let cur = 0, path = args.path || null;

    if (path) {
      try { const d = JSON.parse(N.vfs.read(path)); if (Array.isArray(d)) slides = d; } catch (e) {}
    }

    const root = U.el('div.app');
    win.content.appendChild(root);
    root.appendChild(N.ui.menubar([
      { label: 'File', items: () => [
        { label: 'New', onClick: () => { slides = [{ title: 'Click to add a title', body: 'Click to add content' }]; cur = 0; path = null; paint(); } },
        { label: 'Open…', onClick: () => N.pickFile(win, 'Open', p => {
            try { slides = JSON.parse(N.vfs.read(p)); path = p; cur = 0; paint(); }
            catch (e) { N.ui.alert('That is not a Marquee presentation.', 'Marquee', 'error'); } }) },
        { label: 'Save', accel: 'Ctrl+S', onClick: save },
        '-',
        { label: 'Present', accel: 'F5', onClick: present }
      ] },
      { label: 'Slide', items: () => [
        { label: 'New Slide', onClick: () => { slides.splice(cur + 1, 0, { title: 'New slide', body: '' }); cur++; paint(); } },
        { label: 'Duplicate Slide', onClick: () => { slides.splice(cur + 1, 0, JSON.parse(JSON.stringify(slides[cur]))); cur++; paint(); } },
        { label: 'Delete Slide', disabled: slides.length < 2, onClick: () => { slides.splice(cur, 1); cur = Math.max(0, cur - 1); paint(); } }
      ] }
    ]));

    const main = U.el('div.app-main.grow');
    const side = U.el('div.app-side', { style: { flex: '0 0 148px' } });
    const stage = U.el('div.app-pane.center', { style: { background: 'linear-gradient(180deg,#b9c9d8,#93a8bb)' } });
    main.appendChild(side); main.appendChild(stage);
    root.appendChild(main);
    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    function paint() {
      side.innerHTML = '';
      slides.forEach((s, i) => {
        const th = U.el('div', { style: {
          background: '#fff', border: i === cur ? '2px solid var(--nj-accent)' : '1px solid var(--nj-silver)',
          borderRadius: 'var(--r-sm)', padding: '7px', marginBottom: '6px', cursor: 'pointer',
          fontSize: '8px', height: '58px', overflow: 'hidden', boxShadow: 'var(--sh-1)'
        } });
        th.appendChild(U.el('div', { text: s.title, style: { fontWeight: '700', fontSize: '9px', marginBottom: '3px' } }));
        th.appendChild(U.el('div', { text: s.body, style: { color: '#888', lineHeight: '1.3' } }));
        th.addEventListener('click', () => { cur = i; paint(); });
        side.appendChild(th);
      });
      const add = U.el('button.nj-btn.small', { text: '+ Slide', style: { width: '100%' } });
      add.addEventListener('click', () => { slides.push({ title: 'New slide', body: '' }); cur = slides.length - 1; paint(); });
      side.appendChild(add);

      stage.innerHTML = '';
      const s = slides[cur];
      const card = U.el('div', { style: {
        width: '88%', aspectRatio: '16/9', background: '#fff', boxShadow: 'var(--sh-4)',
        padding: '40px 48px', display: 'flex', flexDirection: 'column', gap: '18px', borderRadius: '4px'
      } });
      const title = U.el('div', { contenteditable: 'true', text: s.title, style: {
        fontSize: '30px', fontWeight: '700', fontFamily: 'var(--font-display)', outline: 'none',
        color: 'var(--nj-deep)', userSelect: 'text', cursor: 'text' } });
      title.addEventListener('input', () => { s.title = title.textContent; paintThumbs(); });
      const bodyEl = U.el('div', { contenteditable: 'true', text: s.body, style: {
        fontSize: '17px', lineHeight: '1.7', flex: '1', outline: 'none', userSelect: 'text', cursor: 'text' } });
      bodyEl.addEventListener('input', () => { s.body = bodyEl.textContent; paintThumbs(); });
      card.appendChild(title); card.appendChild(bodyEl);
      stage.appendChild(card);

      win.setTitle((path ? N.vfs.baseOf(path) : 'Presentation 1') + ' — Marquee');
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: 'Slide ' + (cur + 1) + ' of ' + slides.length }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Papercut Software' }));
    }
    function paintThumbs() {
      const th = side.children[cur];
      if (th) { th.children[0].textContent = slides[cur].title; th.children[1].textContent = slides[cur].body; }
    }
    function save() {
      const p = path || 'C:/Users/You/Documents/Presentation 1.njp';
      if (!path) {
        N.ui.prompt('Save presentation as:', p, 'Save As').then(v => {
          if (!v || v === false) return;
          const t = v.indexOf(':') > -1 ? v : 'C:/Users/You/Documents/' + v;
          N.vfs.write(t, JSON.stringify(slides), 'application/x-nenjac-present');
          path = N.vfs.norm(t); N.sound.play('success'); paint();
        });
      } else { N.vfs.write(path, JSON.stringify(slides), 'application/x-nenjac-present'); N.sound.play('success'); }
    }
    function present() {
      let i = 0;
      const ov = U.el('div', { style: {
        position: 'fixed', inset: '0', zIndex: '9300', background: '#0b1520', color: '#fff',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '26px', padding: '8vh 10vw', textAlign: 'center', cursor: 'pointer'
      } });
      const t = U.el('div', { style: { fontSize: '52px', fontWeight: '700', fontFamily: 'var(--font-display)' } });
      const b = U.el('div', { style: { fontSize: '24px', lineHeight: '1.7', opacity: '.9', maxWidth: '60ch' } });
      const n = U.el('div', { style: { position: 'absolute', bottom: '20px', right: '28px', opacity: '.4', fontSize: '13px' } });
      ov.appendChild(t); ov.appendChild(b); ov.appendChild(n);
      document.body.appendChild(ov);
      const show = () => { t.textContent = slides[i].title; b.textContent = slides[i].body; n.textContent = (i + 1) + ' / ' + slides.length; };
      show();
      const key = e => {
        if (e.key === 'Escape') { close(); return; }
        if (e.key === 'ArrowRight' || e.key === ' ') { i = Math.min(slides.length - 1, i + 1); show(); }
        if (e.key === 'ArrowLeft') { i = Math.max(0, i - 1); show(); }
      };
      const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
      ov.addEventListener('click', () => { if (i < slides.length - 1) { i++; show(); } else close(); });
      document.addEventListener('keydown', key);
    }
    win.el.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
      if (e.key === 'F5') { e.preventDefault(); present(); }
    });
    paint();
  });

  /* ============ CHROMA DELUXE ============ */
  N.apps.register('chroma', function (win, args) {
    // Chroma is the professional tier of Smudge; it reuses the same engine
    // with layers exposed. Rather than duplicate a paint engine, Chroma
    // opens the shared canvas with its own chrome.
    win.setTitle('Chroma Deluxe');
    const root = U.el('div.app.pad');
    win.content.appendChild(root);
    root.appendChild(U.el('h2', { text: 'Chroma Deluxe 8.1', style: { margin: '0 0 6px', fontFamily: 'var(--font-display)' } }));
    root.appendChild(U.el('p', { text: N.apps.get('chroma').desc, style: { lineHeight: '1.65' } }));
    root.appendChild(U.el('div.nj-hr'));
    root.appendChild(U.el('div.nj-panel', {}, [
      U.el('div', { text: '⚠ Licence check failed', style: { fontWeight: '700', color: 'var(--nj-warn)', marginBottom: '6px' } }),
      U.el('div', { style: { lineHeight: '1.6' },
        text: 'Chroma Deluxe could not reach the Rainbarrel Interactive licence server. ' +
              'Rainbarrel Interactive has not operated a licence server since 2019, when the person ' +
              'who ran it left to work at a theater. The application will run in reduced mode.' })
    ]));
    root.appendChild(U.el('div.nj-hr'));
    root.appendChild(U.el('p', { text: 'Reduced mode is Smudge.' }));
    const go = U.el('button.nj-btn.primary', { text: 'Continue in reduced mode' });
    go.addEventListener('click', () => { win.close(); N.apps.launch('smudge', args); });
    root.appendChild(go);
    N.settings.unlock('chroma_reduced_mode');
  });

  /* ============ SIXSTRING (step sequencer) ============ */
  N.apps.register('sixstring', function (win) {
    win.setRect({ w: 720, h: 480 });
    const root = U.el('div.app');
    win.content.appendChild(root);

    const STEPS = 16;
    const ROWS = [
      { n: 'Kick', f: 60, type: 'sine', d: 0.18 },
      { n: 'Snare', f: 200, type: 'triangle', d: 0.12 },
      { n: 'Hat', f: 1800, type: 'square', d: 0.04 },
      { n: 'Bass', f: 110, type: 'sawtooth', d: 0.20 },
      { n: 'Lead', f: 523, type: 'triangle', d: 0.16 },
      { n: 'Guitar', f: 330, type: 'sawtooth', d: 0.22 }
    ];
    const pattern = N.store.get('sixstring.pattern', null) || ROWS.map(() => new Array(STEPS).fill(false));
    let playing = false, step = 0, timer = null, bpm = 120;

    const tb = U.el('div.nj-toolbar');
    const play = U.el('button.nj-btn.primary', { text: '▶ Play' });
    play.addEventListener('click', toggle);
    tb.appendChild(play);
    const clr = U.el('button.nj-btn.small', { text: 'Clear' });
    clr.addEventListener('click', () => { pattern.forEach(r => r.fill(false)); save(); paint(); });
    tb.appendChild(clr);
    tb.appendChild(U.el('div.divider'));
    tb.appendChild(U.el('span', { text: 'BPM', style: { fontSize: 'var(--fs-sm)' } }));
    const bpmR = U.el('input.nj-range', { type: 'range', min: '60', max: '190', value: '120', style: { width: '120px' } });
    const bpmL = U.el('span', { text: '120', style: { fontSize: 'var(--fs-sm)', width: '28px' } });
    bpmR.addEventListener('input', () => { bpm = +bpmR.value; bpmL.textContent = bpm; if (playing) { stop(); start(); } });
    tb.appendChild(bpmR); tb.appendChild(bpmL);
    tb.appendChild(U.el('div.nj-spacer'));
    tb.appendChild(U.el('span', { text: 'Amp & Ash Audio', style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } }));
    root.appendChild(tb);

    const grid = U.el('div.app-pane.pad.grow');
    root.appendChild(grid);

    function paint() {
      grid.innerHTML = '';
      ROWS.forEach((r, ri) => {
        const row = U.el('div', { style: { display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '5px' } });
        row.appendChild(U.el('div', { text: r.n, style: { width: '58px', fontSize: 'var(--fs-sm)', fontWeight: '600' } }));
        for (let s = 0; s < STEPS; s++) {
          const on = pattern[ri][s];
          const cell = U.el('div', { style: {
            flex: '1', height: '30px', borderRadius: 'var(--r-sm)', cursor: 'pointer',
            border: '1px solid ' + (s % 4 === 0 ? 'var(--nj-slate)' : 'var(--nj-silver)'),
            background: on
              ? 'linear-gradient(180deg,#ff8a80,#b3141c)'
              : (s % 4 === 0 ? '#dce8f2' : '#f2f7fb'),
            boxShadow: on ? 'var(--rim-light), var(--sh-1)' : 'none',
            outline: (playing && s === step) ? '2px solid var(--nj-amber-2)' : 'none'
          } });
          cell.addEventListener('click', () => { pattern[ri][s] = !pattern[ri][s]; save(); paint(); if (pattern[ri][s]) hit(r); });
          row.appendChild(cell);
        }
        grid.appendChild(row);
      });
    }
    function save() { N.store.set('sixstring.pattern', pattern); }
    function hit(r) { N.sound.play('click'); playTone(r); }
    function playTone(r) {
      // reuse the kernel's audio graph via a one-off oscillator
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!window.__njac) window.__njac = new AC();
        const c = window.__njac;
        if (c.state === 'suspended') c.resume();
        const o = c.createOscillator(), g = c.createGain();
        o.type = r.type; o.frequency.value = r.f;
        const vol = (N.settings.get('muted') ? 0 : N.settings.get('volume', 70) / 100) * 0.18;
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), c.currentTime + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + r.d);
        o.connect(g); g.connect(c.destination);
        o.start(); o.stop(c.currentTime + r.d + 0.02);
      } catch (e) {}
    }
    function tick() {
      ROWS.forEach((r, ri) => { if (pattern[ri][step]) playTone(r); });
      paint();
      step = (step + 1) % STEPS;
    }
    function start() { playing = true; play.textContent = '⏸ Pause'; timer = setInterval(tick, (60000 / bpm) / 4); }
    function stop() { playing = false; play.textContent = '▶ Play'; clearInterval(timer); paint(); }
    function toggle() { playing ? stop() : start(); }
    win.onClose(() => clearInterval(timer));
    paint();
  });

  /* ============ REEL ============ */
  N.apps.register('reel', function (win) {
    win.setRect({ w: Math.max(win.rect().w, 780), h: Math.max(win.rect().h, 560) });
    const root = U.el('div.app');
    win.content.appendChild(root);
    const pane = U.el('div.app-pane.pad.grow');
    root.appendChild(pane);

    const VIDEOS = [
      { by: 'warren', t: 'rehearsal (raw, unedited, 4 hours)', v: '4:01:22', views: '61' },
      { by: 'starr', t: 'MY AUDITION!!! (i got the lead) (again)', v: '3:12', views: '2.1K' },
      { by: 'chief', t: 'COP TAG — OFFICIAL RULES EXPLAINED', v: '11:40', views: '9' },
      { by: 'cas', t: 'guitar lesson 412 full vod', v: '58:03', views: '14K' },
      { by: 'bananinem', t: 'PEEL (Official Video)', v: '2:51', views: '4.2M' },
      { by: 'monoleg', t: 'Molougney Microsystems Q4 Earnings Call (full)', v: '1:12:09', views: '203' },
      { by: 'nerd', t: 'A Correction To A Previous Video', v: '0:44', views: '11' },
      { by: 'spencer', t: 'ballsacks compilation vol 7', v: '18:22', views: '512K' },
      { by: 'starr', t: 'shoort', v: '0:14', views: '512K', src: 'assets/audio/shoort.mp4' }
    ];

    let playing = VIDEOS[VIDEOS.length - 1];

    function paint() {
      pane.innerHTML = '';
      const stage = U.el('div', { style: {
        background: '#000', borderRadius: 'var(--r-md)', overflow: 'hidden',
        marginBottom: '14px', display: 'grid', placeItems: 'center', minHeight: '260px',
        boxShadow: 'var(--sh-3)'
      } });
      if (playing.src) {
        const v = U.el('video', { src: playing.src, controls: 'true', style: { width: '100%', maxHeight: '380px' } });
        stage.appendChild(v);
      } else {
        const inner = U.el('div', { style: { textAlign: 'center', padding: '30px', color: '#fff' } });
        inner.appendChild(U.el('img', { src: N.chars.img(playing.by), alt: '',
          style: { width: '120px', objectFit: 'contain', filter: 'drop-shadow(0 6px 16px rgba(0,0,0,.6))' } }));
        inner.appendChild(U.el('div', { text: '▶', style: { fontSize: '38px', opacity: '.7', marginTop: '10px' } }));
        inner.appendChild(U.el('div', { text: 'This video is still processing.',
          style: { fontSize: 'var(--fs-md)', opacity: '.7', marginTop: '6px' } }));
        inner.appendChild(U.el('div', { text: 'Outt Media Group has been processing it since 2019.',
          style: { fontSize: 'var(--fs-sm)', opacity: '.45', marginTop: '3px' } }));
        stage.appendChild(inner);
      }
      pane.appendChild(stage);
      pane.appendChild(U.el('h2', { text: playing.t, style: { margin: '0 0 3px', fontSize: 'var(--fs-xl)' } }));
      pane.appendChild(U.el('div.muted', { text: N.chars.name(playing.by) + ' · ' + playing.views + ' views · ' + playing.v,
        style: { marginBottom: '18px' } }));

      pane.appendChild(U.el('div.nj-group-title', { text: 'Up next' }));
      VIDEOS.filter(v => v !== playing).forEach(v => {
        const r = U.el('div', { style: { display: 'flex', gap: '11px', padding: '8px 0', cursor: 'pointer',
          borderBottom: '1px solid var(--nj-silver)' } });
        const th = U.el('div', { style: { width: '92px', height: '54px', flex: '0 0 92px', borderRadius: 'var(--r-sm)',
          background: 'linear-gradient(160deg,#2b3a4a,#0e1721)', display: 'grid', placeItems: 'center', overflow: 'hidden' } });
        th.appendChild(U.el('img', { src: N.chars.img(v.by), alt: '', style: { width: '70%', height: '70%', objectFit: 'contain' } }));
        r.appendChild(th);
        const m = U.el('div', { style: { flex: '1', minWidth: '0' } });
        m.appendChild(U.el('div', { text: v.t, style: { fontWeight: '600', fontSize: 'var(--fs-md)' } }));
        m.appendChild(U.el('div.muted', { text: N.chars.name(v.by) + ' · ' + v.views + ' views · ' + v.v,
          style: { fontSize: 'var(--fs-sm)' } }));
        r.appendChild(m);
        r.addEventListener('click', () => { playing = v; paint(); pane.scrollTop = 0; });
        pane.appendChild(r);
      });
      win.setTitle(playing.t + ' — Reel');
    }
    paint();
  });

  /* ============ STRONGBOX ============ */
  N.apps.register('strongbox', function (win) {
    win.setRect({ w: 560, h: 420 });
    const root = U.el('div.app.pad');
    win.content.appendChild(root);
    root.appendChild(U.el('h2', { text: 'Strongbox 1.4', style: { margin: '0 0 4px', fontFamily: 'var(--font-display)' } }));
    root.appendChild(U.el('p.muted', { text: 'Oregano Networks · Family Owned. Family Operated.', style: { margin: '0 0 16px' } }));

    let chosen = [];
    const list = U.el('div.nj-list', { style: { maxHeight: '190px', marginBottom: '12px' } });
    N.vfs.list('C:/Users/You/Documents').forEach(f => {
      const r = U.el('div.row');
      const l = U.el('label.nj-check');
      const i = U.el('input', { type: 'checkbox' });
      i.addEventListener('change', () => {
        if (i.checked) chosen.push(f.path);
        else chosen = chosen.filter(p => p !== f.path);
      });
      l.appendChild(i); l.appendChild(U.el('span.box')); l.appendChild(U.el('span', { text: f.name }));
      r.appendChild(l);
      r.appendChild(U.el('span.muted', { text: f.type === 'dir' ? '' : U.bytes(f.size),
        style: { marginLeft: 'auto', fontSize: 'var(--fs-sm)' } }));
      list.appendChild(r);
    });
    root.appendChild(U.el('div.nj-group-title', { text: 'Choose files to archive' }));
    root.appendChild(list);

    const b = U.el('button.nj-btn.primary', { text: 'Create archive' });
    b.addEventListener('click', () => {
      if (!chosen.length) return N.ui.alert('Select at least one file.', 'Strongbox', 'warn');
      const payload = chosen.map(p => ({ name: N.vfs.baseOf(p), content: N.vfs.read(p) }));
      const name = 'Archive ' + new Date().toISOString().slice(0, 10) + '.box';
      N.vfs.write('C:/Users/You/Documents/' + name, JSON.stringify(payload), 'application/x-strongbox');
      N.sound.play('success');
      N.ui.notify({ title: 'Archive created', message: name + ' — ' + chosen.length + ' files.',
        source: 'Oregano Networks', icon: N.apps.get('strongbox').icon });
      setTimeout(() => N.ui.notify({
        title: 'Oregano Networks', source: 'Oregano Networks',
        message: 'We noticed you made an archive. We are pleased for you. We are not asking for anything.',
        timeout: 9000, icon: N.apps.get('strongbox').icon }), 3200);
    });
    root.appendChild(b);
  });

  /* ============ CLIPPINGS ============ */
  N.apps.register('clippings', function (win) {
    win.setRect({ w: 460, h: 420 });
    const root = U.el('div.app.pad');
    win.content.appendChild(root);
    root.appendChild(U.el('h2', { text: 'Clippings', style: { margin: '0 0 4px', fontFamily: 'var(--font-display)' } }));
    root.appendChild(U.el('p.muted', { text: 'Quotient Labs · Remembers what you copied.', style: { margin: '0 0 14px' } }));
    const list = U.el('div.nj-list.grow');
    root.appendChild(list);
    function paint() {
      list.innerHTML = '';
      const items = [];
      if (N.clipboardText) items.push(N.clipboardText);
      if (N.clipboard && N.clipboard.paths) N.clipboard.paths.forEach(p => items.push(p));
      if (!items.length) {
        list.appendChild(U.el('div.nj-empty', {}, [
          U.el('h4', { text: 'Nothing copied yet' }),
          U.el('p', { text: 'Copy something and it will appear here. Clippings was written in one evening ' +
            'by someone who had been told to shut up.' })
        ]));
        return;
      }
      items.forEach(t => {
        const r = U.el('div.row');
        r.appendChild(U.el('span', { text: '📋' }));
        r.appendChild(U.el('span', { text: String(t).slice(0, 70), style: { flex: '1' } }));
        list.appendChild(r);
      });
    }
    paint();
    const off = N.on('vfs:changed', paint);
    win.onClose(() => off());
  });

  /* ============ SANDBAR PAINT 95 ============ */
  N.apps.register('sandbarpaint', function (win) {
    win.setRect({ w: 560, h: 460 });
    win.setTitle('untitled - Sandbar Paint');
    const root = U.el('div.app');
    win.content.appendChild(root);
    // Sandbar Paint always looks like 1995, regardless of the system theme.
    root.style.cssText = 'background:#d6d2c4;font-family:Tahoma,MS Sans Serif,sans-serif';

    const bar = U.el('div', { style: { display: 'flex', gap: '10px', padding: '3px 6px', fontSize: '11px',
      background: '#d6d2c4', borderBottom: '1px solid #8a8778' } });
    ['File', 'Edit', 'View', 'Image', 'Options', 'Help'].forEach(m => {
      const b = U.el('span', { text: m, style: { padding: '2px 6px', cursor: 'default' } });
      b.addEventListener('click', () => {
        if (m === 'Help') N.ui.dialog({
          title: 'About Sandbar Paint', kind: 'info', width: 430, height: 280,
          heading: 'Sandbar Paint 95, version 1.0',
          message: N.apps.get('sandbarpaint').desc,
          detail: '© Molougney Microsystems, 1995. Preserved by the Molougney Archive.',
          buttons: [{ label: 'OK', value: true, primary: true }]
        });
      });
      bar.appendChild(b);
    });
    root.appendChild(bar);

    const wrap = U.el('div', { style: { display: 'flex', flex: '1', minHeight: '0' } });
    const tools = U.el('div', { style: { flex: '0 0 46px', padding: '4px', display: 'flex', flexWrap: 'wrap',
      gap: '2px', alignContent: 'flex-start', background: '#d6d2c4', borderRight: '1px solid #8a8778' } });
    let tool = 'pencil';
    [['✏', 'pencil'], ['🖌', 'brush'], ['⌫', 'eraser'], ['╱', 'line'], ['▭', 'rect'], ['◯', 'ellipse']]
      .forEach(([g, id]) => {
        const b = U.el('div', { text: g, style: { width: '19px', height: '19px', display: 'grid', placeItems: 'center',
          background: '#d6d2c4', border: '2px outset #e8e5da', cursor: 'pointer', fontSize: '11px' } });
        b.addEventListener('click', () => {
          tool = id;
          tools.querySelectorAll('div').forEach(x => x.style.border = '2px outset #e8e5da');
          b.style.border = '2px inset #e8e5da';
        });
        tools.appendChild(b);
      });
    wrap.appendChild(tools);

    const cwrap = U.el('div', { style: { flex: '1', overflow: 'auto', padding: '8px', background: '#8a8778' } });
    const cv = U.el('canvas', { width: '420', height: '300',
      style: { background: '#fff', border: '1px solid #000', cursor: 'crosshair', display: 'block' } });
    cwrap.appendChild(cv);
    wrap.appendChild(cwrap);
    root.appendChild(wrap);

    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.lineCap = 'round';

    let colour = '#000000';
    const pal = U.el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '2px', padding: '4px 6px',
      background: '#d6d2c4', borderTop: '1px solid #8a8778' } });
    // Note the absence of green. This is the famous defect.
    const COLOURS = ['#000000', '#808080', '#800000', '#ff0000', '#808000', '#ffff00',
      '#000080', '#0000ff', '#800080', '#ff00ff', '#008080', '#00ffff',
      '#ffffff', '#c0c0c0', '#ff8000', '#804000'];
    COLOURS.forEach(c => {
      const s = U.el('div', { style: { width: '15px', height: '15px', background: c, border: '1px solid #000', cursor: 'pointer' } });
      s.addEventListener('click', () => { colour = c; });
      pal.appendChild(s);
    });
    // the green swatch that will not work
    const greenSwatch = U.el('div', { style: { width: '15px', height: '15px', background: '#00ff00',
      border: '1px solid #000', cursor: 'pointer' } });
    greenSwatch.addEventListener('click', () => {
      N.sound.play('error');
      N.settings.unlock('sandbar_green');
      N.ui.dialog({
        title: 'Sandbar Paint', kind: 'error', width: 400, height: 200,
        heading: 'Cannot select colour',
        message: 'The selected colour is not available.',
        detail: 'This defect has been present since 1995. Molougney Microsystems has declined to ' +
                'fix it on the grounds that it is history now.',
        buttons: [{ label: 'OK', value: true, primary: true }]
      });
    });
    pal.appendChild(greenSwatch);
    root.appendChild(pal);

    let drawing = false, sx = 0, sy = 0, snap = null;
    function pos(e) {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
    }
    cv.addEventListener('mousedown', e => {
      const p = pos(e); drawing = true; sx = p.x; sy = p.y;
      snap = ctx.getImageData(0, 0, cv.width, cv.height);
      ctx.strokeStyle = tool === 'eraser' ? '#fff' : colour;
      ctx.lineWidth = tool === 'brush' ? 6 : tool === 'eraser' ? 12 : 1;
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
    });
    window.addEventListener('mousemove', e => {
      if (!drawing) return;
      const p = pos(e);
      if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') { ctx.lineTo(p.x, p.y); ctx.stroke(); }
      else {
        ctx.putImageData(snap, 0, 0);
        ctx.strokeStyle = colour; ctx.lineWidth = 1; ctx.beginPath();
        if (tool === 'line') { ctx.moveTo(sx, sy); ctx.lineTo(p.x, p.y); ctx.stroke(); }
        else if (tool === 'rect') ctx.strokeRect(sx, sy, p.x - sx, p.y - sy);
        else {
          const rx = Math.abs(p.x - sx) / 2, ry = Math.abs(p.y - sy) / 2;
          ctx.ellipse(Math.min(sx, p.x) + rx, Math.min(sy, p.y) + ry, rx, ry, 0, 0, 6.2832);
          ctx.stroke();
        }
      }
    });
    window.addEventListener('mouseup', () => { drawing = false; snap = null; });
  });

})(window.N = window.N || {});
