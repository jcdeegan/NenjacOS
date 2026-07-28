/* ============================================================
   BEZEL — Control Panel
   Molougney Microsystems. Every setting we admit exists.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('bezel', function (win, args) {
    let tab = args.tab || 'appearance';
    win.setRect({ w: Math.max(win.rect().w, 780), h: Math.max(win.rect().h, 560) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    const main = U.el('div.app-main.grow');
    const side = U.el('div.app-side');
    const pane = U.el('div.app-pane.bz-body');
    main.appendChild(side); main.appendChild(pane);
    root.appendChild(main);

    const status = U.el('div.nj-statusbar');
    status.appendChild(U.el('div.cell', { text: N.lore.SYSTEM.name + ' ' + N.lore.SYSTEM.version + ' “' + N.lore.SYSTEM.codename + '”' }));
    status.appendChild(U.el('div.cell', { text: 'Build ' + N.lore.SYSTEM.build }));
    status.appendChild(U.el('div', { style: { flex: '1' } }));
    status.appendChild(U.el('div', { text: 'Molougney Microsystems' }));
    root.appendChild(status);

    const TABS = [
      { id: 'appearance', n: 'Appearance', i: '🎨' },
      { id: 'sound', n: 'Sound', i: '🔊' },
      { id: 'accounts', n: 'Accounts', i: '👤' },
      { id: 'programs', n: 'Programs', i: '📦' },
      { id: 'system', n: 'System', i: '💻' },
      { id: 'security', n: 'Security', i: '🛡' },
      { id: 'advanced', n: 'Advanced', i: '⚠' },
      { id: 'about', n: 'About', i: 'ℹ' }
    ];

    function paintSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div.sec', { text: 'Control Panel' }));
      TABS.forEach(t => {
        const it = U.el('div.item' + (t.id === tab ? '.active' : ''));
        it.appendChild(U.el('div.ic', { text: t.i }));
        it.appendChild(U.el('div.n', { text: t.n }));
        it.addEventListener('click', () => { tab = t.id; paint(); });
        side.appendChild(it);
      });
    }

    function row(label, ctl, hint) {
      const r = U.el('div.bz-row');
      r.appendChild(U.el('div.lbl', { text: label }));
      const c = U.el('div.ctl');
      (Array.isArray(ctl) ? ctl : [ctl]).forEach(x => c.appendChild(x));
      if (hint) c.appendChild(U.el('div.hint', { text: hint }));
      r.appendChild(c);
      return r;
    }
    function group(title, children) {
      const g = U.el('fieldset.nj-group');
      g.appendChild(U.el('legend', { text: title }));
      children.forEach(c => c && g.appendChild(c));
      return g;
    }
    function check(label, key, onChange) {
      const l = U.el('label.nj-check');
      const i = U.el('input', { type: 'checkbox' });
      i.checked = !!N.settings.get(key);
      i.addEventListener('change', () => { N.settings.set(key, i.checked); if (onChange) onChange(i.checked); });
      l.appendChild(i); l.appendChild(U.el('span.box')); l.appendChild(U.el('span', { text: label }));
      return l;
    }

    function paint() {
      paintSide();
      pane.innerHTML = '';
      pane.scrollTop = 0;
      ({ appearance, sound, accounts, programs, system, security, advanced, about })[tab]();
    }

    /* ================= APPEARANCE ================= */
    function appearance() {
      pane.appendChild(U.el('h2', { text: 'Appearance', style: { margin: '0 0 4px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      pane.appendChild(U.el('p.muted', { text: 'Choose how NenjacOS looks. Changes apply immediately.', style: { margin: '0 0 18px' } }));

      // themes
      const themes = [
        { id: 'bluefield', n: 'Bluefield', c: ['#4aa3e8', '#0f4e91'] },
        { id: 'meadowlark', n: 'Meadowlark', c: ['#8fd44e', '#35700e'] },
        { id: 'sundowner', n: 'Sundowner', c: ['#ffc043', '#a85c02'] },
        { id: 'graphite', n: 'Graphite', c: ['#93a7bb', '#41525f'] },
        { id: 'sandbar', n: 'Sandbar 95', c: ['#2a5b9c', '#12294d'] }
      ];
      if (N.settings.isUnlocked('redroom')) themes.push({ id: 'redroom', n: 'Red Room', c: ['#d4353a', '#5a060b'] });

      const tg = U.el('div.bz-themegrid');
      themes.forEach(t => {
        const c = U.el('div.bz-theme' + (N.settings.get('theme') === t.id ? '.active' : ''));
        c.appendChild(U.el('div.bar', { style: { background: 'linear-gradient(180deg,' + t.c[0] + ',' + t.c[1] + ')' } }));
        c.appendChild(U.el('div.area'));
        c.appendChild(U.el('div.nm', { text: t.n }));
        c.addEventListener('click', () => { N.settings.set('theme', t.id); N.sound.play('click'); paint(); });
        tg.appendChild(c);
      });
      pane.appendChild(group('Theme', [tg]));

      // wallpapers
      const wg = U.el('div.bz-wallgrid');
      N.lore.WALLPAPERS.filter(w => !w.hidden || N.settings.isUnlocked(w.id)).forEach(w => {
        const c = U.el('div.bz-wall' + (N.settings.get('wallpaper') === w.id ? '.active' : ''));
        const sw = U.el('div.sw');
        if (w.type === 'img') sw.style.backgroundImage = 'url("' + w.src + '")';
        else sw.style.backgroundImage = w.css;
        c.appendChild(sw);
        c.appendChild(U.el('div.nm', { text: w.name }));
        c.addEventListener('click', () => {
          N.settings.set('wallpaper', w.id);
          if (w.theme && !N.settings.isUnlocked('theme_locked_by_user')) N.settings.set('theme', w.theme);
          N.sound.play('click'); paint();
        });
        wg.appendChild(c);
      });
      pane.appendChild(group('Desktop Background', [
        wg,
        row('Picture position', (() => {
          const s = U.el('select.nj-select', { style: { width: '160px' } });
          [['cover', 'Fill screen'], ['contain', 'Fit to screen'], ['auto', 'Centre'], ['100% 100%', 'Stretch']]
            .forEach(([v, l]) => {
              const o = U.el('option', { value: v, text: l });
              if (N.settings.get('wallpaperFit') === v) o.selected = true;
              s.appendChild(o);
            });
          s.addEventListener('change', () => N.settings.set('wallpaperFit', s.value));
          return s;
        })())
      ]));

      pane.appendChild(group('Desktop', [
        row('Icons', check('Show desktop icons', 'desktopIcons')),
        row('Animations', check('Enable window animations', 'animations')),
        row('Screen saver', (() => {
          const s = U.el('select.nj-select', { style: { width: '190px' } });
          [[0, 'None'], [1, 'Aeration — after 1 minute'], [3, 'Aeration — after 3 minutes'],
           [10, 'Aeration — after 10 minutes']].forEach(([v, l]) => {
            const o = U.el('option', { value: v, text: l });
            if (N.settings.get('screensaverMins') === v) o.selected = true;
            s.appendChild(o);
          });
          s.addEventListener('change', () => N.settings.set('screensaverMins', +s.value));
          return s;
        })())
      ]));
    }

    /* ================= SOUND ================= */
    function sound() {
      pane.appendChild(U.el('h2', { text: 'Sound', style: { margin: '0 0 18px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      const vr = U.el('input.nj-range', { type: 'range', min: '0', max: '100',
        value: String(N.settings.get('volume')), style: { width: '220px' } });
      const vl = U.el('span', { text: N.settings.get('volume') + '%', style: { width: '40px', fontSize: 'var(--fs-sm)' } });
      vr.addEventListener('input', () => { N.settings.set('volume', +vr.value); vl.textContent = vr.value + '%'; });
      vr.addEventListener('change', () => N.sound.play('notify'));

      pane.appendChild(group('Volume', [
        row('Master volume', [vr, vl]),
        row('Mute', check('Mute all system sounds', 'muted'))
      ]));

      const list = U.el('div');
      ['startup', 'shutdown', 'login', 'notify', 'error', 'warn', 'success', 'trash', 'install', 'snap', 'camera']
        .forEach(s => {
          const r = U.el('div.bz-row');
          r.appendChild(U.el('div.lbl', { text: s.charAt(0).toUpperCase() + s.slice(1) }));
          const b = U.el('button.nj-btn.small', { text: '▶ Test' });
          b.addEventListener('click', () => N.sound.play(s));
          r.appendChild(U.el('div.ctl', {}, [b]));
          list.appendChild(r);
        });
      pane.appendChild(group('System Sounds', [
        U.el('p.hint', { text: 'The NenjacOS sound scheme was composed in 2011 and has not been changed since, ' +
          'on the grounds that it is correct.', style: { margin: '0 0 6px' } }),
        list
      ]));

      pane.appendChild(group('Notifications', [
        row('Do Not Disturb', check('Suppress notifications', 'doNotDisturb'),
          'Nenjac City continues regardless.')
      ]));
    }

    /* ================= ACCOUNTS ================= */
    function accounts() {
      pane.appendChild(U.el('h2', { text: 'User Accounts', style: { margin: '0 0 18px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      const wrap = U.el('div');
      N.users.list().forEach(u => {
        const r = U.el('div', { style: { display: 'flex', gap: '13px', alignItems: 'center', padding: '11px 0',
          borderBottom: '1px solid var(--nj-silver)' } });
        const pic = U.el('div', { style: { width: '48px', height: '48px', borderRadius: 'var(--r-md)',
          background: 'linear-gradient(180deg,#fff,#dbe7f2)', border: '1px solid var(--nj-silver)',
          display: 'grid', placeItems: 'center', overflow: 'hidden', flex: '0 0 48px' } });
        pic.appendChild(U.el('img', { src: u.avatar, alt: '', style: { width: '86%', height: '86%', objectFit: 'contain' } }));
        r.appendChild(pic);
        const meta = U.el('div', { style: { flex: '1' } });
        meta.appendChild(U.el('div', { text: u.name, style: { fontWeight: '700' } }));
        meta.appendChild(U.el('div.hint', { text: u.role + (u.locked ? ' · Password protected' : '') }));
        r.appendChild(meta);
        if (u.id === N.users.current().id) r.appendChild(U.el('span.nj-badge.green', { text: 'SIGNED IN' }));
        else if (u.locked) r.appendChild(U.el('span.nj-badge.grey', { text: 'LOCKED' }));
        wrap.appendChild(r);
      });
      pane.appendChild(group('Accounts on this computer', [wrap]));

      const b = U.el('button.nj-btn', { text: 'Add a new account' });
      b.addEventListener('click', () => N.ui.alert(
        'Adding an account requires administrator approval from Molougney Microsystems.\n\n' +
        'Molougney Microsystems has not responded to an approval request since 2019.',
        'User Accounts', 'warn'));
      pane.appendChild(group('Manage', [
        row('New account', b),
        row('Lock this session', (() => {
          const l = U.el('button.nj-btn', { text: 'Lock now' });
          l.addEventListener('click', () => N.lockScreen());
          return l;
        })())
      ]));
    }

    /* ================= PROGRAMS ================= */
    function programs() {
      pane.appendChild(U.el('h2', { text: 'Programs', style: { margin: '0 0 4px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      pane.appendChild(U.el('p.muted', { text: 'Installed software on this computer.', style: { margin: '0 0 18px' } }));

      const list = U.el('div.nj-list', { style: { maxHeight: 'none' } });
      N.apps.installed().sort((a, b) => a.name.localeCompare(b.name)).forEach(a => {
        const r = U.el('div.row');
        const ic = U.el('div', { style: { width: '26px', height: '26px', position: 'relative', flex: '0 0 26px' } });
        ic.appendChild(U.el('img', { src: a.icon, alt: '', style: { width: '100%', height: '100%', objectFit: 'contain' } }));
        if (a.characterIcon) ic.appendChild(U.el('img', { src: a.characterIcon, alt: '',
          style: { position: 'absolute', inset: '0', margin: 'auto', width: '70%', height: '70%', objectFit: 'contain' } }));
        r.appendChild(ic);
        const m = U.el('div', { style: { flex: '1', minWidth: '0' } });
        m.appendChild(U.el('div', { text: a.name, style: { fontWeight: '600' } }));
        m.appendChild(U.el('div.hint', { text: a.companyName + ' · v' + a.version }));
        r.appendChild(m);
        if (a.locked) r.appendChild(U.el('span.nj-badge.red', { text: 'PROTECTED' }));
        else {
          const un = U.el('button.nj-btn.small', { text: 'Uninstall' });
          un.addEventListener('click', () => uninstall(a));
          r.appendChild(un);
        }
        list.appendChild(r);
      });
      pane.appendChild(group('Installed programs (' + N.apps.installed().length + ')', [list]));

      const dp = U.el('button.nj-btn.primary', { text: 'Open The Depot' });
      dp.addEventListener('click', () => N.apps.launch('depot'));
      pane.appendChild(group('Get more software', [row('Software store', dp)]));
    }

    function uninstall(a) {
      N.ui.confirm('Uninstall ' + a.name + '?\n\nYou can reinstall it from The Depot at any time.',
        'Uninstall ' + a.name).then(ok => {
        if (!ok) return;
        if (N.apps.uninstall(a.id)) {
          N.sound.play('uninstall');
          N.ui.notify({ title: 'Uninstalled', message: a.name + ' has been removed.', source: 'Bezel' });
          paint();
        } else {
          N.ui.alert(a.name + ' cannot be removed from this computer.\n\n' +
            'This program is protected by Truncheon Guard.', 'Uninstall', 'error');
        }
      });
    }

    /* ================= SYSTEM ================= */
    function system() {
      const hw = N.lore.HARDWARE;
      pane.appendChild(U.el('h2', { text: 'System', style: { margin: '0 0 18px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));

      const info = U.el('div');
      [['Model', hw.model], ['Processor', hw.cpu], ['Graphics', hw.gpu],
       ['Installed memory', (hw.ram / 1024) + ' GB'], ['Primary disk', hw.disk.label + ' — ' + hw.disk.total + ' GB'],
       ['Network', hw.net], ['BIOS', hw.bios], ['Serial number', hw.serial]]
        .forEach(([k, v]) => {
          const r = U.el('div.bz-row');
          r.appendChild(U.el('div.lbl', { text: k }));
          r.appendChild(U.el('div.ctl', {}, [U.el('div', { text: v, style: { fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-sm)' } })]));
          info.appendChild(r);
        });
      pane.appendChild(group('Hardware', [info]));

      const drv = U.el('div.nj-list');
      hw.drivers.forEach(d => {
        const r = U.el('div.row');
        r.appendChild(U.el('span', { text: d.ok ? '✅' : '⚠️' }));
        const m = U.el('div', { style: { flex: '1' } });
        m.appendChild(U.el('div', { text: d.name }));
        if (d.note) m.appendChild(U.el('div.hint', { text: d.note }));
        r.appendChild(m);
        r.appendChild(U.el('span.hint', { text: 'v' + d.v }));
        drv.appendChild(r);
      });
      pane.appendChild(group('Device drivers', [drv]));

      pane.appendChild(group('Time & date', [
        row('Clock format', check('Use 24-hour clock', 'clock24')),
        row('Seconds', check('Show seconds in taskbar clock', 'showSeconds'))
      ]));
    }

    /* ================= SECURITY ================= */
    function security() {
      pane.appendChild(U.el('h2', { text: 'Security', style: { margin: '0 0 18px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));

      const banner = U.el('div', { style: {
        padding: '16px 18px', borderRadius: 'var(--r-lg)', marginBottom: '18px',
        background: 'linear-gradient(135deg,#f0685f,#8f0d14)', color: '#fff',
        boxShadow: 'var(--sh-2)', textShadow: '0 1px 3px rgba(0,0,0,.4)'
      } });
      banner.appendChild(U.el('div', { text: '🛡 Truncheon Guard is protecting this computer',
        style: { fontWeight: '700', fontSize: 'var(--fs-lg)', marginBottom: '5px' } }));
      banner.appendChild(U.el('div', { text: 'Real-time protection: ACTIVE · Threats found: 0 · Threats created: 4',
        style: { fontSize: 'var(--fs-md)', opacity: '.94' } }));
      pane.appendChild(banner);

      const mk = (label, checked, note) => {
        const r = U.el('div.bz-row');
        r.appendChild(U.el('div.lbl', { text: label }));
        const l = U.el('label.nj-check');
        const i = U.el('input', { type: 'checkbox' });
        i.checked = checked;
        i.addEventListener('change', () => {
          i.checked = true;
          N.sound.play('error');
          N.ui.notify({ title: 'Truncheon Guard', character: 'chief', source: 'Truncheon Digital Division',
            message: 'No.', force: true });
        });
        l.appendChild(i); l.appendChild(U.el('span.box')); l.appendChild(U.el('span', { text: 'Enabled' }));
        const c = U.el('div.ctl', {}, [l]);
        if (note) c.appendChild(U.el('div.hint', { text: note }));
        r.appendChild(c);
        return r;
      };

      pane.appendChild(group('Protection', [
        mk('Real-time protection', true, 'Cannot be disabled.'),
        mk('Kernel watchdog', true, 'truncheon.sys — started before POST.'),
        mk('Behavioural monitoring', true, 'Monitors behaviour. All of it.'),
        mk('Automatic response', true, 'Response is automatic and proportionate.*')
      ]));
      pane.appendChild(U.el('p.hint', { text: '* Independent auditors dispute the word "proportionate".' }));

      const scan = U.el('button.nj-btn.danger', { text: 'Run a full scan' });
      scan.addEventListener('click', () => N.apps.launch('truncheonguard'));
      pane.appendChild(group('Scan', [row('Full system scan', scan)]));
    }

    /* ================= ADVANCED ================= */
    function advanced() {
      pane.appendChild(U.el('h2', { text: 'Advanced', style: { margin: '0 0 4px', fontSize: 'var(--fs-2xl)', fontFamily: 'var(--font-display)' } }));
      pane.appendChild(U.el('p.muted', { style: { margin: '0 0 18px' },
        text: 'Molougney Legal has asked us to stop calling this tab “Advanced”. It is still called Advanced.' }));

      const stats = U.el('div');
      [['Stored data', N.store.footprint() + ' KB'],
       ['Files in filesystem', String(countFiles())],
       ['Installed programs', String(N.apps.installed().length)],
       ['Discoveries made', String(Object.keys(N.settings.get('unlocked') || {}).length)]]
        .forEach(([k, v]) => {
          const r = U.el('div.bz-row');
          r.appendChild(U.el('div.lbl', { text: k }));
          r.appendChild(U.el('div.ctl', {}, [U.el('div', { text: v, style: { fontFamily: 'var(--font-mono)' } })]));
          stats.appendChild(r);
        });
      pane.appendChild(group('Storage', [stats]));

      const b1 = U.el('button.nj-btn', { text: 'Restore factory files' });
      b1.addEventListener('click', () => N.ui.confirm(
        'Restore the filesystem to its factory state?\n\nEvery file you have created will be destroyed.',
        'Restore Files').then(ok => {
        if (!ok) return;
        N.vfs.reset();
        N.shell.renderIcons();
        N.ui.notify({ title: 'Files restored', message: 'The filesystem is as it was.', source: 'Bezel' });
      }));

      const b2 = U.el('button.nj-btn.danger', { text: 'Reset NenjacOS completely' });
      b2.addEventListener('click', () => N.ui.dialog({
        title: 'Reset NenjacOS', kind: 'warn',
        heading: 'This will erase everything.',
        message: 'Files, settings, installed programs, and every discovery you have made will be ' +
                 'permanently destroyed. NenjacOS will restart as though you had just bought it.',
        detail: 'Molougney Microsystems supports this decision and will not be asking why.',
        buttons: [{ label: 'Cancel', value: false }, { label: 'Erase Everything', value: true, danger: true }]
      }).then(ok => {
        if (!ok) return;
        N.store.wipe();
        location.reload();
      }));

      const b3 = U.el('button.nj-btn', { text: 'Simulate a crash' });
      b3.addEventListener('click', () => N.bsod('BEZEL_USER_REQUESTED_STOP', '0x000000NJ (0xBEZEL, 0x00000001)'));

      pane.appendChild(group('Reset', [
        row('Files only', b1, 'Keeps your settings and programs.'),
        row('Everything', b2, 'There is no undo.'),
        row('Diagnostics', b3, 'Shows the stop screen. Harmless.')
      ]));

      if (N.storageVolatile) {
        pane.appendChild(group('Warning', [U.el('p', {
          text: 'Persistent storage is unavailable in this browser session. Nothing you do will be ' +
                'saved. Molougney Microsystems suggests you enjoy the moment.' })]));
      }
    }

    function countFiles() {
      let n = 0;
      (function walk(p) {
        N.vfs.list(p, { showHidden: true }).forEach(f => { n++; if (f.type === 'dir') walk(f.path); });
      })('C:/');
      return n;
    }

    /* ================= ABOUT ================= */
    function about() {
      const s = N.lore.SYSTEM;
      const hero = U.el('div', { style: {
        padding: '26px', borderRadius: 'var(--r-lg)', marginBottom: '18px', textAlign: 'center',
        background: 'radial-gradient(120% 100% at 50% 0%, #79c3ef, #0d4f8b)', color: '#fff',
        boxShadow: 'var(--sh-3)'
      } });
      hero.appendChild(U.el('div', { html: 'nenjac<em style="color:#ffd54d;font-style:italic">OS</em>',
        style: { fontFamily: 'var(--font-display)', fontSize: '46px', fontWeight: '700', fontStyle: 'italic',
                 textShadow: '0 3px 16px rgba(0,30,60,.6)' } }));
      hero.appendChild(U.el('div', { text: s.version + ' “' + s.codename + '” · ' + s.edition,
        style: { fontSize: 'var(--fs-lg)', opacity: '.92', marginTop: '4px' } }));
      hero.appendChild(U.el('div', { text: 'Build ' + s.build,
        style: { fontSize: 'var(--fs-sm)', opacity: '.7', marginTop: '2px', fontFamily: 'var(--font-mono)' } }));
      pane.appendChild(hero);

      const lic = U.el('div');
      [['Licensed to', s.licensedTo], ['Product key', s.productKey],
       ['Manufacturer', s.vendor], ['Slogan', s.slogan]].forEach(([k, v]) => {
        const r = U.el('div.bz-row');
        r.appendChild(U.el('div.lbl', { text: k }));
        r.appendChild(U.el('div.ctl', {}, [U.el('div', { text: v, style: { fontFamily: 'var(--font-mono)', fontSize: 'var(--fs-sm)' } })]));
        lic.appendChild(r);
      });
      pane.appendChild(group('Licence', [lic]));

      const rel = U.el('div.nj-list');
      N.lore.RELEASES.slice().reverse().forEach(r => {
        const row2 = U.el('div.row');
        const m = U.el('div', { style: { flex: '1' } });
        m.appendChild(U.el('div', { text: r.name, style: { fontWeight: r.current ? '700' : '400' } }));
        m.appendChild(U.el('div.hint', { text: r.note }));
        row2.appendChild(m);
        row2.appendChild(U.el('span.hint', { text: String(r.year) }));
        if (r.current) row2.appendChild(U.el('span.nj-badge.green', { text: 'CURRENT' }));
        rel.appendChild(row2);
      });
      pane.appendChild(group('Release history', [rel]));

      pane.appendChild(group('Legal', [
        U.el('p.hint', { text: s.copyright, style: { lineHeight: '1.6' } }),
        U.el('p.hint', { text: s.eula, style: { lineHeight: '1.6' } })
      ]));

      const credits = U.el('button.nj-btn', { text: 'View credits' });
      credits.addEventListener('click', showCredits);
      pane.appendChild(row('Credits', credits));
    }

    function showCredits() {
      N.settings.unlock('bezel_credits');
      N.ui.dialog({
        title: 'NenjacOS Credits', kind: 'info', width: 480, height: 420,
        heading: 'NenjacOS 7 “Bluefield”',
        message:
          'MOLOUGNEY MICROSYSTEMS\n' +
          '  Chief Executive ......... M. Molougney\n' +
          '  Kernel .................. M. Molougney\n' +
          '  Shell ................... M. Molougney\n' +
          '  Window Manager .......... M. Molougney\n' +
          '  Quality Assurance ....... (vacant since 1999)\n' +
          '  Sound Design ............ Amp & Ash Audio\n' +
          '  Additional Icons ........ Rainbarrel Interactive\n' +
          '  Security ................ (not our choice)\n\n' +
          'WITH THANKS TO\n' +
          '  The city of Nenjac, for continuing to exist.\n' +
          '  Nenjac Theater, for the beta testing and the structural damage.\n' +
          '  Everyone who reported the bug in Sandbar Paint. It is history now.\n\n' +
          'IN MEMORY OF\n' +
          '  NenjacOS ME "Molougney Edition"\n' +
          '  We are so sorry.',
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    paint();
  });

})(window.N = window.N || {});
