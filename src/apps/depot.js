/* ============================================================
   THE DEPOT — Software store
   Molougney Microsystems.
   Every program in the catalogue, plus a few Molougney Legal is
   currently in discussions about.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  const CATEGORY_NAMES = {
    system: 'System', productivity: 'Productivity', creative: 'Creative',
    internet: 'Internet', social: 'Social', media: 'Media',
    utilities: 'Utilities', games: 'Games', legacy: 'Legacy'
  };

  /* ---------- reviews, written by residents ---------- */
  const REVIEWS = {
    foolscap: [
      ['starr', 5, 'i wrote my whole audition monologue in this!! and then i lost it!! but that was ME not the app!!'],
      ['nerd', 5, 'Correctly implements every formatting standard. I have verified all of them.'],
      ['spencer', 4, 'writes words. real.'],
      ['warren', 3, 'It is a word processor. I do not know what you want me to say about a word processor.']
    ],
    smudge: [
      ['cas', 5, 'yooo the unlimited undo is peak. i undid four hours of work by accident and it just let me'],
      ['elea', 4, 'good program. the 4096 colours are 4000 too many. i counted.'],
      ['deegs', 5, 'great for diagrams'],
      ['starr', 5, 'i drew dean. i mean i drew A GUY. a normal guy. do not open my pictures folder']
    ],
    backtalk: [
      ['nerd', 5, 'The shell is fully featured and the error messages are unnecessarily rude. Both are true.'],
      ['starr', 1, 'it said "command not found" 40 times and then insulted me'],
      ['spencer', 5, 'it insulted me. W app.'],
      ['monoleg', 3, 'I have asked engineering to soften the tone. Engineering has left the company.']
    ],
    truncheonguard: [
      ['chief', 5, 'Excellent software. Cannot be removed. That was my idea.'],
      ['mccormack', 3, 'It works. That is the problem. It works very well.'],
      ['monoleg', 1, 'This was not our choice. I want that on the record. It is on the record now.'],
      ['citizen', 1, 'i tried to uninstall it and my computer said "no" out loud']
    ],
    abacus: [
      ['nerd', 5, 'It is correct.'],
      ['elea', 4, 'divided by zero and it lectured me. accurate lecture though'],
      ['deegs', 5, 'does the numbers. no complaints.']
    ],
    depot: [
      ['monoleg', 5, 'It is our store. Of course we rated it five.'],
      ['spencer', 5, 'free games in here. W']
    ],
    portfolio: [
      ['warren', 4, 'I found a file from 1996 on this machine. I would like it removed. Do not open it.'],
      ['elea', 5, 'genuinely good file manager. shocking for a bundled app.'],
      ['deegs', 5, 'very useful for organising. things.']
    ],
    minefield: [
      ['spencer', 5, 'BOOM. real.'],
      ['nerd', 5, 'Solvable without guessing in 97.2% of generated boards. I have logged the other 2.8%.'],
      ['deegs', 5, 'nostalgic. reminds me of a normal childhood which i had']
    ],
    solitude: [
      ['warren', 5, 'I have played four thousand hands of this during rehearsals. The show still opened.'],
      ['mccormack', 4, 'It is quiet. I appreciate that lately.'],
      ['elea', 3, 'fine']
    ],
    coptag: [
      ['chief', 5, 'A faithful adaptation. I consulted personally.'],
      ['monoleg', 1, 'I am in this game. I did not agree to be in this game.'],
      ['spencer', 4, 'genuinely terrifying. 4 stars'],
      ['mccormack', 2, 'I would rather not relive this at home as well.']
    ],
    burgerrun: [
      ['starr', 5, 'DEEGS IS IN A GAME!! my best friend is in a VIDEO GAME!!'],
      ['deegs', 5, 'the developer never contacted me about this. i have no idea who made it. anyway 5 stars'],
      ['elea', 4, 'the running animation is unsettling and i think thats on purpose']
    ],
    sandbarpaint: [
      ['monoleg', 3, 'We are aware you cannot select green. We are not fixing it. It is history now.'],
      ['cas', 5, 'yooo it wont let me pick green. this is art'],
      ['nerd', 1, 'This is a defect. It has been a defect since 1995. I will continue reporting it.']
    ],
    strongbox: [
      ['tony', 5, 'Good software. Free. No obligations.'],
      ['lorenzo', 5, 'GREAT SOFTWARE!! FREE!! NO OBLIGATIONS!!'],
      ['elea', 2, 'why does the installer know my name']
    ],
    loudmouth: [
      ['bananinem', 2, 'the payment rate is a joke and i say that as the guy who won'],
      ['cas', 5, 'yooo everything is on here'],
      ['spencer', 4, 'half the songs say not available in your region. what region am i in']
    ],
    shoort: [
      ['spencer', 5, 'peak app. lost 3 hours. real'],
      ['elea', 1, 'this app is doing something to us and nobody wants to talk about it'],
      ['dean', 5, 'good algorithm'],
      ['warren', 1, 'No.']
    ],
    nenjigram: [
      ['dean', 5, 'Great platform.'],
      ['cdgirl', 5, 'best app ever!!! ❤️'],
      ['elea', 3, 'its 60% dean mcqueen and i do not think thats an accident']
    ],
    blabber: [
      ['starr', 5, 'the group chat lives here!! love it!!'],
      ['valentina', 1, 'It is not encrypted. Nothing Molougney makes is encrypted.'],
      ['tony', 3, 'Adequate.'],
      ['warren', 2, 'They add me to things.']
    ],
    skylark: [
      ['elea', 4, 'browses all eleven websites flawlessly'],
      ['nerd', 4, 'Standards-compliant. The bundling is anticompetitive. Both are true.'],
      ['starr', 5, 'MY WEBSITE LOOKS GREAT ON HERE']
    ],
    vitals: [
      ['nerd', 5, 'The only program on this machine that tells the truth about the machine.'],
      ['elea', 5, 'i watch the graphs instead of sleeping'],
      ['monoleg', 2, 'Redwing keeps filing tickets about Unknown Device. We keep closing them.']
    ],
    bezel: [
      ['warren', 4, 'I changed the wallpaper once. It went fine.'],
      ['spencer', 5, 'sandbar 95 theme is crazy work. W'],
      ['elea', 4, 'the Advanced tab has a button that erases everything and it is RIGHT THERE']
    ]
  };

  const GENERIC = [
    ['citizen', 4, 'It does what it says.'],
    ['spencer', 5, 'real'],
    ['nerd', 4, 'Functionally adequate. The documentation is not.'],
    ['starr', 5, 'LOVE this!! havent used it but i love it!!']
  ];

  N.apps.register('depot', function (win, args) {
    win.setRect({ w: Math.max(win.rect().w, 880), h: Math.max(win.rect().h, 620) });

    let cat = 'featured';
    let detail = args.focus || null;
    let query = '';

    const root = U.el('div.app');
    win.content.appendChild(root);

    const tb = U.el('div.nj-toolbar');
    const back = U.el('button.nj-btn.small', { text: '◀ Back' });
    back.addEventListener('click', () => { detail = null; paint(); });
    tb.appendChild(back);
    tb.appendChild(U.el('div', { text: 'The Depot', style: {
      fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: '700', fontSize: 'var(--fs-xl)',
      color: 'var(--nj-grass-3)', marginLeft: '4px' } }));
    tb.appendChild(U.el('div.nj-spacer'));
    const search = U.el('input.nj-input', { placeholder: 'Search The Depot…', style: { width: '210px' } });
    search.addEventListener('input', U.debounce(() => { query = search.value; detail = null; paint(); }, 140));
    tb.appendChild(search);
    root.appendChild(tb);

    const main = U.el('div.app-main.grow');
    const side = U.el('div.app-side');
    const pane = U.el('div.app-pane.pad');
    main.appendChild(side); main.appendChild(pane);
    root.appendChild(main);

    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    function paintSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div.sec', { text: 'Browse' }));
      const feat = U.el('div.item' + (cat === 'featured' && !detail ? '.active' : ''));
      feat.appendChild(U.el('div.ic', { text: '★' }));
      feat.appendChild(U.el('div.n', { text: 'Featured' }));
      feat.addEventListener('click', () => { cat = 'featured'; detail = null; query = ''; search.value = ''; paint(); });
      side.appendChild(feat);

      const inst = U.el('div.item' + (cat === 'installed' && !detail ? '.active' : ''));
      inst.appendChild(U.el('div.ic', { text: '✔' }));
      inst.appendChild(U.el('div.n', { text: 'Installed' }));
      inst.addEventListener('click', () => { cat = 'installed'; detail = null; query = ''; search.value = ''; paint(); });
      side.appendChild(inst);

      side.appendChild(U.el('div.sec', { text: 'Categories' }));
      N.apps.categories().forEach(c => {
        const it = U.el('div.item' + (cat === c && !detail ? '.active' : ''));
        it.appendChild(U.el('div.ic', { text: ({ system: '⚙', productivity: '📝', creative: '🎨', internet: '🌐',
          social: '💬', media: '🎬', utilities: '🔧', games: '🎮', legacy: '🕰' })[c] || '📦' }));
        it.appendChild(U.el('div.n', { text: CATEGORY_NAMES[c] || c }));
        it.addEventListener('click', () => { cat = c; detail = null; query = ''; search.value = ''; paint(); });
        side.appendChild(it);
      });

      side.appendChild(U.el('div.sec', { text: 'Publishers' }));
      Object.keys(N.lore.COMPANIES).slice(0, 6).forEach(id => {
        const co = N.lore.COMPANIES[id];
        const it = U.el('div.item');
        it.appendChild(U.el('div.ic', { text: '🏢' }));
        it.appendChild(U.el('div.n', { text: co.short }));
        it.addEventListener('click', () => showPublisher(id));
        side.appendChild(it);
      });
    }

    function stars(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
    function ratingFor(id) {
      const r = REVIEWS[id] || GENERIC;
      return (r.reduce((s, x) => s + x[1], 0) / r.length);
    }

    function card(a) {
      const el = U.el('div.dp-card');
      const ic = U.el('div.ic');
      ic.appendChild(U.el('img', { src: a.icon, alt: '' }));
      if (a.characterIcon) ic.appendChild(U.el('img.ov', { src: a.characterIcon, alt: '' }));
      el.appendChild(ic);
      const tx = U.el('div.tx');
      tx.appendChild(U.el('div.n', { text: a.name }));
      tx.appendChild(U.el('div.c', { text: a.companyName }));
      tx.appendChild(U.el('div.d', { text: a.desc }));
      const foot = U.el('div', { style: { display: 'flex', alignItems: 'center', gap: '7px', marginTop: '7px' } });
      foot.appendChild(U.el('span', { text: stars(Math.round(ratingFor(a.id))),
        style: { color: 'var(--nj-amber-2)', fontSize: 'var(--fs-sm)' } }));
      if (N.apps.isInstalled(a.id)) foot.appendChild(U.el('span.nj-badge.green', { text: 'INSTALLED' }));
      else foot.appendChild(U.el('span.nj-badge', { text: 'FREE' }));
      tx.appendChild(foot);
      el.appendChild(tx);
      el.addEventListener('click', () => { detail = a.id; paint(); });
      return el;
    }

    function paintList(apps, title, sub) {
      if (title) pane.appendChild(U.el('h2', { text: title,
        style: { margin: '0 0 4px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      if (sub) pane.appendChild(U.el('p.muted', { text: sub, style: { margin: '0 0 16px' } }));
      if (!apps.length) {
        pane.appendChild(U.el('div.nj-empty', {}, [
          U.el('h4', { text: 'Nothing here' }),
          U.el('p', { text: 'The Depot has no software matching that. It has a lot of software. Try something else.' })
        ]));
        return;
      }
      const grid = U.el('div.dp-grid');
      apps.forEach(a => grid.appendChild(card(a)));
      pane.appendChild(grid);
    }

    function paintFeatured() {
      const hero = U.el('div.dp-hero');
      hero.appendChild(U.el('h2', { text: 'Welcome to The Depot' }));
      hero.appendChild(U.el('p', { text:
        'Every program that exists for NenjacOS, in one place. Everything here is free, because ' +
        'Molougney Microsystems has never worked out how to charge for anything and is now too ' +
        'embarrassed to start.' }));
      pane.appendChild(hero);

      const picks = ['sixstring', 'chroma', 'coptag', 'burgerrun', 'marquee', 'sandbarpaint']
        .map(id => N.apps.get(id)).filter(Boolean);
      paintList(picks, 'Editor’s Picks', 'Chosen by an editor. There is one editor. He also writes the reviews.');

      pane.appendChild(U.el('div.nj-hr'));
      paintList(N.apps.byCategory('games'), 'Games', 'Small, polished, and occasionally alarming.');
      pane.appendChild(U.el('div.nj-hr'));
      paintList(N.apps.byCategory('legacy'), 'From the Archive',
        'Preserved exactly as they shipped, defects included.');
    }

    function paintDetail() {
      const a = N.apps.get(detail);
      if (!a) { detail = null; return paint(); }
      const co = N.lore.COMPANIES[a.company] || N.lore.COMPANIES.molougney;
      const installed = N.apps.isInstalled(a.id);

      const head = U.el('div.dp-detail-head');
      const ic = U.el('div.ic');
      ic.appendChild(U.el('img', { src: a.icon, alt: '' }));
      if (a.characterIcon) ic.appendChild(U.el('img.ov', { src: a.characterIcon, alt: '' }));
      head.appendChild(ic);
      const meta = U.el('div', { style: { flex: '1' } });
      meta.appendChild(U.el('div', { text: a.name, style: { fontSize: 'var(--fs-3xl)', fontWeight: '700', fontFamily: 'var(--font-display)', lineHeight: '1.1' } }));
      meta.appendChild(U.el('div', { text: a.tagline + ' · ' + co.name,
        style: { color: 'var(--nj-text-dim)', marginBottom: '8px' } }));
      const badges = U.el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' } });
      badges.appendChild(U.el('span.nj-badge.grey', { text: 'v' + a.version }));
      badges.appendChild(U.el('span.nj-badge.grey', { text: CATEGORY_NAMES[a.category] || a.category }));
      badges.appendChild(U.el('span.nj-badge.green', { text: 'FREE' }));
      if (a.preinstalled) badges.appendChild(U.el('span.nj-badge', { text: 'BUNDLED' }));
      if (a.locked) badges.appendChild(U.el('span.nj-badge.red', { text: 'CANNOT BE REMOVED' }));
      meta.appendChild(badges);

      const btns = U.el('div', { style: { display: 'flex', gap: '8px' } });
      if (installed) {
        const open = U.el('button.nj-btn.primary', { text: 'Open' });
        open.addEventListener('click', () => N.apps.launch(a.id));
        btns.appendChild(open);
        if (!a.locked) {
          const un = U.el('button.nj-btn', { text: 'Uninstall' });
          un.addEventListener('click', () => doUninstall(a));
          btns.appendChild(un);
        }
      } else {
        const inst = U.el('button.nj-btn.primary', { text: 'Install — Free' });
        inst.addEventListener('click', () => doInstall(a, inst));
        btns.appendChild(inst);
      }
      meta.appendChild(btns);
      head.appendChild(meta);
      pane.appendChild(head);

      pane.appendChild(U.el('p', { text: a.desc, style: { fontSize: 'var(--fs-lg)', lineHeight: '1.65', margin: '0 0 18px' } }));

      // publisher card
      const pc = U.el('div.nj-panel', { style: { marginBottom: '18px' } });
      pc.appendChild(U.el('div', { text: co.name, style: { fontWeight: '700', marginBottom: '3px' } }));
      pc.appendChild(U.el('div', { text: co.slogan, style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)', marginBottom: '7px', fontStyle: 'italic' } }));
      pc.appendChild(U.el('div', { text: co.about, style: { fontSize: 'var(--fs-md)', lineHeight: '1.6' } }));
      pc.appendChild(U.el('div', { text: 'Founded ' + co.founded + ' · ' + co.hq,
        style: { fontSize: 'var(--fs-xs)', color: 'var(--nj-steel)', marginTop: '8px' } }));
      pane.appendChild(pc);

      // reviews
      const rs = REVIEWS[a.id] || GENERIC;
      const avg = ratingFor(a.id);
      pane.appendChild(U.el('h3', { text: 'Reviews', style: { margin: '0 0 4px', fontSize: 'var(--fs-xl)' } }));
      pane.appendChild(U.el('div', { style: { marginBottom: '10px', display: 'flex', gap: '9px', alignItems: 'baseline' },
        html: '<span style="color:var(--nj-amber-2);font-size:17px">' + stars(Math.round(avg)) + '</span>' +
              '<b>' + avg.toFixed(1) + '</b>' +
              '<span class="muted" style="font-size:var(--fs-sm)">' + rs.length + ' reviews</span>' }));
      rs.forEach(([who, n, body]) => {
        const r = U.el('div.dp-review');
        const av = U.el('div.av');
        av.appendChild(U.el('img', { src: N.chars.img(who), alt: '' }));
        r.appendChild(av);
        const b = U.el('div', { style: { flex: '1' } });
        const hd = U.el('div', { style: { display: 'flex', gap: '9px', alignItems: 'baseline' } });
        hd.appendChild(U.el('div.who', { text: N.chars.name(who) }));
        hd.appendChild(U.el('div.stars', { text: stars(n) }));
        b.appendChild(hd);
        b.appendChild(U.el('div.body', { text: body }));
        r.appendChild(b);
        pane.appendChild(r);
      });

      win.setTitle(a.name + ' — The Depot');
    }

    /* ---------- install flow ---------- */
    function doInstall(a, btn) {
      btn.disabled = true;
      btn.textContent = 'Installing…';
      const w = N.wm.open({
        title: 'Installing ' + a.name, width: 420, height: 210,
        icon: a.icon, resizable: false, maximizable: false, minimizable: false,
        dialog: true, appId: 'system.dialog'
      });
      const body = U.el('div', { style: { padding: '20px' } });
      body.appendChild(U.el('div', { text: 'Installing ' + a.name + ' ' + a.version,
        style: { fontWeight: '700', marginBottom: '4px' } }));
      const sub = U.el('div.muted', { text: 'Contacting ' + (N.lore.COMPANIES[a.company] || {}).name + '…',
        style: { fontSize: 'var(--fs-sm)', marginBottom: '12px' } });
      body.appendChild(sub);
      const prog = U.el('div.nj-progress');
      const bar = U.el('div.bar', { style: { width: '0%' } });
      prog.appendChild(bar);
      body.appendChild(prog);
      const pct = U.el('div.muted', { text: '0%', style: { fontSize: 'var(--fs-sm)', marginTop: '7px', textAlign: 'right' } });
      body.appendChild(pct);
      w.content.appendChild(body);

      const steps = ['Contacting ' + (N.lore.COMPANIES[a.company] || {}).short + '…',
        'Downloading package…', 'Verifying signature…', 'Writing files…',
        'Registering with the launcher…', 'Finishing up…'];
      let p = 0, si = 0;
      const t = setInterval(() => {
        p += 8 + Math.random() * 15;
        if (p > 100) p = 100;
        bar.style.width = p + '%';
        pct.textContent = Math.floor(p) + '%';
        const ns = Math.min(steps.length - 1, Math.floor((p / 100) * steps.length));
        if (ns !== si) { si = ns; sub.textContent = steps[si]; }
        if (p >= 100) {
          clearInterval(t);
          setTimeout(() => {
            w.close();
            N.apps.install(a.id);
            N.sound.play('install');
            N.ui.notify({
              title: a.name + ' installed', icon: a.icon,
              message: 'You can find it in the launcher.',
              source: 'The Depot',
              onClick: () => N.apps.launch(a.id)
            });
            paint();
          }, 380);
        }
      }, 190);
    }

    function doUninstall(a) {
      N.ui.confirm('Uninstall ' + a.name + '?\n\nYou can reinstall it from The Depot at any time.',
        'Uninstall').then(ok => {
        if (!ok) return;
        if (N.apps.uninstall(a.id)) {
          N.sound.play('uninstall');
          N.ui.notify({ title: 'Uninstalled', message: a.name + ' has been removed.', source: 'The Depot', icon: a.icon });
          paint();
        } else {
          N.sound.play('error');
          N.ui.dialog({ title: 'The Depot', kind: 'error', heading: 'This program cannot be removed.',
            message: a.name + ' is protected.',
            detail: 'Truncheon Guard has declined the request. It has also logged it.',
            buttons: [{ label: 'OK', value: true, primary: true }] });
          N.settings.unlock('depot_uninstall_truncheon');
        }
      });
    }

    function showPublisher(id) {
      const co = N.lore.COMPANIES[id];
      const apps = N.apps.list().filter(a => a.company === id);
      N.ui.dialog({
        title: co.name, kind: 'info', width: 500, height: 380,
        heading: co.name + ' — ' + co.slogan,
        message: co.about + '\n\nFounded: ' + co.founded + '\nHeadquarters: ' + co.hq +
                 '\n\nPrograms in The Depot: ' + (apps.length ? apps.map(a => a.name).join(', ') : 'none'),
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    function paint() {
      paintSide();
      pane.innerHTML = '';
      pane.scrollTop = 0;
      back.style.display = detail ? '' : 'none';

      if (detail) paintDetail();
      else if (query) {
        const q = query.toLowerCase();
        paintList(N.apps.list().filter(a =>
          (a.name + ' ' + a.tagline + ' ' + a.desc + ' ' + a.companyName).toLowerCase().indexOf(q) > -1),
          'Results for “' + query + '”');
        win.setTitle('The Depot');
      }
      else if (cat === 'featured') { paintFeatured(); win.setTitle('The Depot'); }
      else if (cat === 'installed') {
        paintList(N.apps.installed(), 'Installed', N.apps.installed().length + ' programs on this computer.');
        win.setTitle('Installed — The Depot');
      }
      else {
        paintList(N.apps.byCategory(cat), CATEGORY_NAMES[cat] || cat);
        win.setTitle((CATEGORY_NAMES[cat] || cat) + ' — The Depot');
      }

      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: N.apps.list().length + ' programs available' }));
      status.appendChild(U.el('div.cell', { text: N.apps.installed().length + ' installed' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'The Depot ' + N.apps.get('depot').version }));
    }

    const off = N.on('app:installed', () => { if (!win.closed) paint(); });
    const off2 = N.on('app:uninstalled', () => { if (!win.closed) paint(); });
    win.onClose(() => { off(); off2(); });

    paint();
  });

})(window.N = window.N || {});
