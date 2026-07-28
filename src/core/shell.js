/* ============================================================
   NenjacOS — SHELL
   Desktop, icons, taskbar, launcher, tray, clock, screensaver,
   boot / login / shutdown sequences.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  let desktopEl, iconsEl, taskbarEl, tasksEl, trayEl, clockEl, launcherEl, startEl;
  let clockTimer = null;
  let idleTimer = null;

  /* ================= WALLPAPER ================= */
  function applyWallpaper() {
    const id = N.settings.get('wallpaper');
    const wp = N.lore.WALLPAPERS.find(w => w.id === id) || N.lore.WALLPAPERS[0];
    if (!desktopEl) return;
    if (wp.type === 'img') {
      desktopEl.style.backgroundImage = 'url("' + wp.src + '")';
      desktopEl.style.backgroundSize = N.settings.get('wallpaperFit', 'cover');
      desktopEl.style.backgroundColor = '#0d4f8b';
    } else {
      desktopEl.style.backgroundImage = wp.css;
      desktopEl.style.backgroundSize = 'cover';
    }
  }
  function applyTheme() {
    document.documentElement.dataset.theme = N.settings.get('theme');
  }

  /* ================= DESKTOP ICONS ================= */
  function renderIcons() {
    if (!iconsEl) return;
    iconsEl.innerHTML = '';
    if (!N.settings.get('desktopIcons')) return;

    const items = [];

    // System shortcuts, always first
    items.push({
      label: 'This Computer', icon: N.icon.make(
        '<path d="M10 14h44a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z" fill="rgba(255,255,255,.96)"/>' +
        '<path d="M12 18h40v18H12z" fill="#1f6fbe"/>' +
        '<path d="M20 46h24l3 8H17z" fill="rgba(255,255,255,.9)"/>',
        ['#cfe0ee', '#7f97ad']),
      open: () => N.apps.launch('portfolio', { path: 'C:/' })
    });
    items.push({
      label: 'Documents', icon: N.apps.get('portfolio').icon,
      open: () => N.apps.launch('portfolio', { path: 'C:/Users/You/Documents' })
    });

    // Apps flagged for the desktop. Character-fronted apps layer the
    // character art on top of their glossy tile.
    N.apps.installed().filter(a => a.desktop).forEach(a => {
      items.push({ label: a.name, icon: a.icon, charOverlay: a.characterIcon || null,
        appId: a.id, open: () => N.apps.launch(a.id) });
    });

    // Recycle Bin — icon reflects fullness, like it should
    const binCount = N.vfs.list('D:/Recycle Bin', { showHidden: true }).length;
    items.push({
      label: 'Recycle Bin',
      icon: N.icon.make(
        '<path d="M18 22h28l-3 32a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4z" fill="rgba(255,255,255,.9)"/>' +
        '<path d="M14 18h36v5H14z" fill="rgba(255,255,255,.96)"/>' +
        '<path d="M26 14h12v5H26z" fill="rgba(255,255,255,.96)"/>' +
        (binCount ? '<path d="M24 30l4 20M32 30v20M40 30l-4 20" stroke="#3c8a15" stroke-width="3" stroke-linecap="round" fill="none"/>' : ''),
        binCount ? ['#bdf07a', '#3c8a15'] : ['#dbe6f0', '#8fa4b8']),
      open: () => N.apps.launch('portfolio', { path: 'D:/Recycle Bin' }),
      isBin: true
    });

    // Files the user has dropped on their Desktop folder
    N.vfs.list('C:/Users/You/Desktop').forEach(f => {
      items.push({
        label: f.name,
        icon: fileIcon(f),
        path: f.path,
        open: () => openPath(f.path)
      });
    });

    items.forEach(it => iconsEl.appendChild(makeIcon(it)));
  }

  function makeIcon(it) {
    const el = U.el('div.nj-dicon', { tabindex: '0' });
    const glyph = U.el('div.glyph');
    const img = U.el('img', { src: it.icon, alt: '' });
    img.onerror = function () { this.style.visibility = 'hidden'; };
    glyph.appendChild(img);
    // character-fronted icons get the art layered on the tile
    if (it.charOverlay) {
      const c = U.el('img', { src: it.charOverlay, alt: '',
        style: { position: 'absolute', width: '68%', height: '68%', objectFit: 'contain' } });
      glyph.style.position = 'relative';
      glyph.appendChild(c);
    }
    el.appendChild(glyph);
    el.appendChild(U.el('div.label', { text: it.label }));

    el.addEventListener('click', e => {
      e.stopPropagation();
      if (!e.ctrlKey && !e.metaKey) clearIconSelection();
      el.classList.toggle('selected');
    });
    el.addEventListener('dblclick', e => { e.stopPropagation(); it.open(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') it.open(); });
    el.addEventListener('contextmenu', e => {
      e.preventDefault(); e.stopPropagation();
      clearIconSelection(); el.classList.add('selected');
      const items = [
        { label: 'Open', icon: '▸', onClick: it.open }
      ];
      if (it.isBin) {
        items.push('-');
        items.push({ label: 'Empty Recycle Bin', icon: '🗑', onClick: emptyBin });
      }
      if (it.path) {
        items.push('-');
        items.push({ label: 'Rename', onClick: () => renameFile(it.path) });
        items.push({ label: 'Delete', onClick: () => deleteFile(it.path) });
      }
      if (it.appId) {
        items.push('-');
        items.push({ label: 'About ' + it.label, onClick: () => N.apps.launch('depot', { focus: it.appId }) });
      }
      items.push('-');
      items.push({ label: 'Properties', onClick: () => showProperties(it) });
      N.ui.menu(e.clientX, e.clientY, items);
    });
    return el;
  }

  function clearIconSelection() {
    document.querySelectorAll('.nj-dicon.selected').forEach(n => n.classList.remove('selected'));
  }

  function fileIcon(f) {
    if (f.type === 'dir') return N.apps.get('portfolio').icon;
    const e = (f.ext || '').toLowerCase();
    const map = {
      txt: ['#fff0c4', '#d0a63a'], log: ['#dbe6f0', '#8fa4b8'], ini: ['#dbe6f0', '#8fa4b8'],
      doc: ['#8ed0f5', '#1f6fbe'], rtf: ['#8ed0f5', '#1f6fbe'],
      png: ['#c9b0ff', '#593aa8'], jpg: ['#c9b0ff', '#593aa8'], jpeg: ['#c9b0ff', '#593aa8'],
      smg: ['#c9b0ff', '#593aa8'], bmp: ['#c9b0ff', '#593aa8'],
      mp3: ['#ff8a80', '#b3141c'], wav: ['#ff8a80', '#b3141c'],
      mp4: ['#bdf07a', '#3c8a15'],
      exe: ['#ffb36a', '#d2560a'], sys: ['#7d8fa3', '#243447'],
      njp: ['#ffd97a', '#c56f06']
    };
    const grad = map[e] || ['#dbe6f0', '#8fa4b8'];
    return N.icon.make(
      '<path d="M17 8h20l11 11v37a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" fill="rgba(255,255,255,.96)"/>' +
      '<path d="M37 8v11h11" fill="rgba(150,190,225,.85)"/>' +
      '<text x="31" y="47" font-size="13" font-weight="700" text-anchor="middle" ' +
      'font-family="Tahoma,sans-serif" fill="' + grad[1] + '">' + U.esc(e.toUpperCase().slice(0, 4)) + '</text>',
      grad);
  }

  /* ---- file open routing (file associations) ---- */
  function openPath(path) {
    const st = N.vfs.stat(path);
    if (!st) { N.ui.alert('This file no longer exists.\n\nIt may have been moved, deleted, or taken.', 'Portfolio', 'error'); return; }
    if (st.type === 'dir') return N.apps.launch('portfolio', { path });
    const e = N.vfs.ext(st.name);
    const assoc = {
      txt: 'jotter', log: 'jotter', ini: 'jotter', md: 'jotter',
      doc: 'foolscap', rtf: 'foolscap',
      png: 'smudge', jpg: 'smudge', jpeg: 'smudge', bmp: 'smudge', smg: 'smudge',
      mp3: 'loudmouth', wav: 'loudmouth',
      mp4: 'reel',
      njp: 'marquee'
    };
    const target = assoc[e];
    if (target && N.apps.isInstalled(target)) return N.apps.launch(target, { path });
    if (e === 'exe') {
      N.ui.dialog({
        title: 'Open File — Security Warning', kind: 'warn',
        heading: 'Do you want to run this file?',
        message: st.name + '\n\nPublisher: Unknown\nType: Application',
        detail: 'Truncheon Guard could not verify this publisher. Truncheon Guard would like you to run it anyway.',
        buttons: [{ label: 'Cancel', value: false }, { label: 'Run', value: true, primary: true }]
      }).then(ok => {
        if (!ok) return;
        N.ui.notify({ title: 'Installation complete', message: 'Nothing was installed. Thank you for your business.',
          source: 'Oregano Networks', icon: N.apps.get('strongbox').icon });
        N.settings.unlock('ran_the_exe');
      });
      return;
    }
    // fall back to Jotter for anything textual
    if (typeof N.vfs.read(path) === 'string' && N.apps.isInstalled('jotter')) return N.apps.launch('jotter', { path });
    N.ui.alert('NenjacOS does not know how to open this file.\n\n' + st.name, 'Portfolio', 'warn');
  }
  N.openPath = openPath;

  function renameFile(path) {
    N.ui.prompt('New name for this item:', N.vfs.baseOf(path), 'Rename').then(v => {
      if (!v || v === false) return;
      if (!N.vfs.rename(path, v)) N.ui.alert('That name could not be used.', 'Rename', 'error');
      renderIcons();
    });
  }
  function deleteFile(path) {
    N.ui.confirm('Move "' + N.vfs.baseOf(path) + '" to the Recycle Bin?', 'Delete').then(ok => {
      if (!ok) return;
      if (N.vfs.remove(path)) { N.sound.play('trash'); renderIcons(); }
      else N.ui.alert('This item cannot be deleted.', 'Delete', 'error');
    });
  }
  function emptyBin() {
    const n = N.vfs.list('D:/Recycle Bin', { showHidden: true }).length;
    if (!n) return N.ui.alert('The Recycle Bin is already empty.', 'Recycle Bin');
    N.ui.confirm('Permanently delete ' + n + ' item' + (n === 1 ? '' : 's') + '?\n\nThis cannot be undone.',
      'Empty Recycle Bin').then(ok => {
      if (!ok) return;
      N.vfs.emptyBin();
      N.sound.play('trash');
      renderIcons();
      N.ui.notify({ title: 'Recycle Bin emptied', message: n + ' item' + (n === 1 ? '' : 's') + ' destroyed.', source: 'Portfolio' });
    });
  }

  function showProperties(it) {
    const st = it.path ? N.vfs.stat(it.path) : null;
    N.ui.dialog({
      title: it.label + ' Properties', kind: 'info', width: 400, height: 260,
      heading: it.label,
      message: st
        ? 'Type: ' + (st.type === 'dir' ? 'Folder' : (N.vfs.ext(st.name).toUpperCase() || 'File')) +
          '\nSize: ' + (st.type === 'dir' ? st.size + ' items' : U.bytes(st.size)) +
          '\nModified: ' + U.fmtDate(st.modified) +
          '\nLocation: ' + N.vfs.parentOf(it.path)
        : 'Type: System object\nLocation: Desktop',
      buttons: [{ label: 'Close', value: true, primary: true }]
    });
  }

  /* ================= DESKTOP CONTEXT MENU ================= */
  function desktopMenu(e) {
    e.preventDefault();
    clearIconSelection();
    N.ui.menu(e.clientX, e.clientY, [
      { label: 'New Folder', icon: '📁', onClick: () => {
          N.ui.prompt('Name the new folder:', 'New Folder', 'New Folder').then(v => {
            if (!v || v === false) return;
            N.vfs.mkdir('C:/Users/You/Desktop/' + v);
            renderIcons();
          });
        } },
      { label: 'New Text Document', icon: '📄', onClick: () => {
          N.ui.prompt('Name the new document:', 'New Document.txt', 'New Document').then(v => {
            if (!v || v === false) return;
            N.vfs.write('C:/Users/You/Desktop/' + v, '');
            renderIcons();
          });
        } },
      '-',
      { label: 'Sort Icons', onClick: renderIcons },
      { label: 'Refresh', accel: 'F5', onClick: () => { renderIcons(); N.sound.play('click'); } },
      '-',
      { label: 'Take Screenshot', accel: 'F2', onClick: () => N.screenshot && N.screenshot() },
      { label: 'Change Wallpaper…', onClick: () => N.apps.launch('bezel', { tab: 'appearance' }) },
      '-',
      { label: 'Display Settings…', icon: '🖥', onClick: () => N.apps.launch('bezel', { tab: 'appearance' }) },
      { label: 'Bezel (Control Panel)', onClick: () => N.apps.launch('bezel') }
    ]);
  }

  /* ================= TASKBAR ================= */
  function renderTasks() {
    if (!tasksEl) return;
    tasksEl.innerHTML = '';
    const wins = N.wm.list().filter(w => !w.closed && w.appId !== 'system.dialog');
    const focused = N.wm.focused();
    wins.forEach(w => {
      const b = U.el('div.nj-task' + (w === focused && !w.minimized ? '.active' : '') + (w.minimized ? '.minimized' : ''));
      const img = U.el('img', { src: w.icon || '', alt: '' });
      img.onerror = function () { this.style.visibility = 'hidden'; };
      b.appendChild(img);
      b.appendChild(U.el('div.t', { text: w.title }));
      b.addEventListener('click', () => {
        if (w.minimized) { w.restore(); w.focus(); }
        else if (w === N.wm.focused()) w.minimize();
        else w.focus();
      });
      b.addEventListener('contextmenu', e => {
        e.preventDefault();
        N.ui.menu(e.clientX, e.clientY, [
          { label: 'Restore', disabled: !w.minimized, onClick: () => { w.restore(); w.focus(); } },
          { label: 'Minimise', disabled: w.minimized, onClick: () => w.minimize() },
          { label: w.maximized ? 'Restore Down' : 'Maximise', disabled: !w.opts.maximizable, onClick: () => w.toggleMax() },
          '-',
          { label: 'Close', accel: 'Alt+F4', onClick: () => w.close() }
        ]);
      });
      N.ui.tip(b, w.title);
      tasksEl.appendChild(b);
    });
  }

  /* ================= CLOCK ================= */
  function tickClock() {
    if (!clockEl) return;
    const now = new Date();
    const h24 = N.settings.get('clock24');
    const opts = { hour: 'numeric', minute: '2-digit', hour12: !h24 };
    if (N.settings.get('showSeconds')) opts.second = '2-digit';
    clockEl.querySelector('.time').textContent = now.toLocaleTimeString(undefined, opts);
    clockEl.querySelector('.date').textContent = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    N.emit('clock:tick', now);
  }

  /* ================= TRAY ================= */
  function buildTray() {
    trayEl.innerHTML = '';

    // Truncheon Guard — always present, cannot be removed
    const shield = U.el('div.tray-ico', { html:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 3v7c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V5z"/></svg>' });
    N.ui.tip(shield, 'Truncheon Guard — Protection active', 'Truncheon Digital Division');
    shield.addEventListener('click', () => N.apps.launch('truncheonguard'));
    trayEl.appendChild(shield);

    // Network
    const net = U.el('div.tray-ico', { html:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 8a15 15 0 0 1 20 0l-2 2a12 12 0 0 0-16 0z" opacity=".9"/>' +
      '<path d="M6 12a9 9 0 0 1 12 0l-2 2a6 6 0 0 0-8 0z"/><circle cx="12" cy="19" r="2.2"/></svg>' });
    N.ui.tip(net, 'Nenjac Municipal Broadband — connected (40 Mbit advertised)', 'Network');
    net.addEventListener('click', () => N.ui.notify({
      title: 'Nenjac Municipal Broadband', message: 'Connected. Speed is what it is.', source: 'Network'
    }));
    trayEl.appendChild(net);

    // Volume
    const vol = U.el('div.tray-ico');
    const paintVol = () => {
      const muted = N.settings.get('muted') || N.settings.get('volume') === 0;
      vol.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/>' +
        (muted ? '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
               : '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>') +
        '</svg>';
    };
    paintVol();
    N.on('settings:changed', e => { if (e.key === 'muted' || e.key === 'volume') paintVol(); });
    vol.addEventListener('click', ev => {
      const r = vol.getBoundingClientRect();
      const panel = U.el('div.nj-menu', { style: { padding: '12px', minWidth: '190px' } });
      panel.appendChild(U.el('div', { text: 'Volume', style: { fontWeight: '700', marginBottom: '8px' } }));
      const s = U.el('input.nj-range', { type: 'range', min: '0', max: '100',
        value: String(N.settings.get('volume')), style: { width: '100%' } });
      s.addEventListener('input', () => { N.settings.set('volume', +s.value); N.settings.set('muted', false); });
      s.addEventListener('change', () => N.sound.play('click'));
      panel.appendChild(s);
      const m = U.el('label.nj-check', { style: { marginTop: '10px' } });
      const cb = U.el('input', { type: 'checkbox' });
      cb.checked = !!N.settings.get('muted');
      cb.addEventListener('change', () => N.settings.set('muted', cb.checked));
      m.appendChild(cb); m.appendChild(U.el('span.box')); m.appendChild(U.el('span', { text: 'Mute' }));
      panel.appendChild(m);
      N.ui.closeMenu();
      document.body.appendChild(panel);
      panel.style.left = Math.max(6, r.left - 150) + 'px';
      panel.style.top = (r.top - panel.offsetHeight - 10) + 'px';
      const off = e2 => { if (!panel.contains(e2.target)) { panel.remove(); document.removeEventListener('mousedown', off, true); } };
      setTimeout(() => document.addEventListener('mousedown', off, true), 0);
      ev.stopPropagation();
    });
    trayEl.appendChild(vol);

    // Notification bell with unread dot
    const bell = U.el('div.tray-ico', { html:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3v1h16v-1l-2-3V9a6 6 0 0 0-6-6z"/>' +
      '<path d="M10 18a2 2 0 0 0 4 0z"/></svg>' });
    N.ui.tip(bell, 'Notifications');
    let unread = 0;
    const dot = U.el('div.dot', { style: { display: 'none' } });
    bell.appendChild(dot);
    N.on('notify', () => { unread++; dot.style.display = ''; });
    N.on('notify:suppressed', () => { unread++; dot.style.display = ''; });
    bell.addEventListener('click', e => {
      unread = 0; dot.style.display = 'none';
      const hist = N.ui.notify.history();
      const items = hist.length
        ? hist.slice(0, 12).map(h => ({ label: (h.title ? h.title + ' — ' : '') + String(h.message || '').slice(0, 52), icon: '•' }))
        : [{ label: 'No notifications', disabled: true }];
      items.push('-');
      items.push({ label: N.settings.get('doNotDisturb') ? 'Turn off Do Not Disturb' : 'Do Not Disturb',
        checked: N.settings.get('doNotDisturb'),
        onClick: () => N.settings.set('doNotDisturb', !N.settings.get('doNotDisturb')) });
      items.push({ label: 'Clear history', onClick: () => N.ui.notify.clear() });
      N.ui.menu(e.clientX - 150, e.clientY - 12, items, { width: 300 });
    });
    trayEl.appendChild(bell);
  }

  /* ================= LAUNCHER (Start Menu) ================= */
  function buildLauncher() {
    launcherEl.innerHTML = '';
    const user = N.users.current();

    const head = U.el('div.lhead');
    const av = U.el('div.avatar');
    av.appendChild(U.el('img', { src: user.avatar, alt: '' }));
    head.appendChild(av);
    head.appendChild(U.el('div.who', {}, [
      U.el('div.n', { text: user.name }),
      U.el('div.s', { text: user.role })
    ]));
    launcherEl.appendChild(head);

    const search = U.el('div.lsearch');
    const input = U.el('input.nj-input', { type: 'text', placeholder: 'Search programs and files…' });
    search.appendChild(input);
    launcherEl.appendChild(search);

    const body = U.el('div.lbody');
    const main = U.el('div.lmain');
    const side = U.el('div.lside');
    body.appendChild(main); body.appendChild(side);
    launcherEl.appendChild(body);

    function paintMain(query) {
      main.innerHTML = '';
      const q = (query || '').trim().toLowerCase();

      if (q) {
        const apps = N.apps.installed().filter(a =>
          a.name.toLowerCase().indexOf(q) > -1 || (a.tagline || '').toLowerCase().indexOf(q) > -1);
        if (apps.length) {
          main.appendChild(U.el('div.lsec', { text: 'Programs' }));
          apps.forEach(a => main.appendChild(appRow(a)));
        }
        const files = N.vfs.find(q, 'C:/Users/You', 12);
        if (files.length) {
          main.appendChild(U.el('div.lsec', { text: 'Files' }));
          files.forEach(f => {
            const row = U.el('div.nj-lrow');
            const ic = U.el('div.ic');
            ic.appendChild(U.el('img', { src: fileIcon(f), alt: '' }));
            row.appendChild(ic);
            row.appendChild(U.el('div.tx', {}, [
              U.el('div.n', { text: f.name }),
              U.el('div.d', { text: N.vfs.parentOf(f.path) })
            ]));
            row.addEventListener('click', () => { closeLauncher(); openPath(f.path); });
            main.appendChild(row);
          });
        }
        const notInstalled = N.apps.list().filter(a =>
          !N.apps.isInstalled(a.id) && a.name.toLowerCase().indexOf(q) > -1);
        if (notInstalled.length) {
          main.appendChild(U.el('div.lsec', { text: 'Available in The Depot' }));
          notInstalled.slice(0, 5).forEach(a => {
            const row = appRow(a, true);
            row.addEventListener('click', () => { closeLauncher(); N.apps.launch('depot', { focus: a.id }); });
            main.appendChild(row);
          });
        }
        if (!main.children.length) {
          main.appendChild(U.el('div.nj-empty', {}, [
            U.el('h4', { text: 'Nothing found' }),
            U.el('p', { text: 'No programs or files match “' + query + '”.' })
          ]));
        }
        return;
      }

      // default view: pinned, then everything by category
      const pinned = N.apps.installed().filter(a => a.pinned);
      if (pinned.length) {
        main.appendChild(U.el('div.lsec', { text: 'Pinned' }));
        pinned.forEach(a => main.appendChild(appRow(a)));
      }
      main.appendChild(U.el('div.lsec', { text: 'All Programs' }));
      N.apps.installed()
        .filter(a => !a.pinned)
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(a => main.appendChild(appRow(a)));
    }

    function appRow(a, dim) {
      const row = U.el('div.nj-lrow', { style: dim ? { opacity: '.68' } : null });
      const ic = U.el('div.ic', { style: { position: 'relative' } });
      ic.appendChild(U.el('img', { src: a.icon, alt: '' }));
      if (a.characterIcon) {
        ic.appendChild(U.el('img', { src: a.characterIcon, alt: '',
          style: { position: 'absolute', inset: '0', margin: 'auto', width: '70%', height: '70%', objectFit: 'contain' } }));
      }
      row.appendChild(ic);
      row.appendChild(U.el('div.tx', {}, [
        U.el('div.n', { text: a.name }),
        U.el('div.d', { text: a.tagline + ' · ' + (N.lore.COMPANIES[a.company] || {}).short })
      ]));
      if (!dim) row.addEventListener('click', () => { closeLauncher(); N.apps.launch(a.id); });
      row.addEventListener('contextmenu', e => {
        e.preventDefault();
        N.ui.menu(e.clientX, e.clientY, [
          { label: 'Open', onClick: () => { closeLauncher(); N.apps.launch(a.id); } },
          { label: 'View in The Depot', onClick: () => { closeLauncher(); N.apps.launch('depot', { focus: a.id }); } }
        ]);
      });
      return row;
    }

    // side column — the "places and power" rail
    [
      { label: 'Documents', icon: '📁', go: () => N.apps.launch('portfolio', { path: 'C:/Users/You/Documents' }) },
      { label: 'Pictures', icon: '🖼', go: () => N.apps.launch('portfolio', { path: 'C:/Users/You/Pictures' }) },
      { label: 'Music', icon: '🎵', go: () => N.apps.launch('portfolio', { path: 'C:/Users/You/Music' }) },
      { label: 'Downloads', icon: '⬇', go: () => N.apps.launch('portfolio', { path: 'C:/Users/You/Downloads' }) },
      { label: 'This Computer', icon: '💻', go: () => N.apps.launch('portfolio', { path: 'C:/' }) },
      null,
      { label: 'The Depot', icon: '🛍', go: () => N.apps.launch('depot') },
      { label: 'Bezel', icon: '⚙', go: () => N.apps.launch('bezel') },
      { label: 'Vitals', icon: '📊', go: () => N.apps.launch('vitals') },
      null,
      { label: 'Help & Support', icon: '❓', go: showHelp }
    ].forEach(s => {
      if (!s) { side.appendChild(U.el('div.nj-sep')); return; }
      const r = U.el('div.nj-lrow.side');
      r.appendChild(U.el('div.ic', { text: s.icon }));
      r.appendChild(U.el('div.tx', {}, [U.el('div.n', { text: s.label })]));
      r.addEventListener('click', () => { closeLauncher(); s.go(); });
      side.appendChild(r);
    });

    const foot = U.el('div.lfoot');
    foot.appendChild(U.el('div', { style: { flex: '1', fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' },
      text: N.lore.SYSTEM.name + ' ' + N.lore.SYSTEM.version + ' “' + N.lore.SYSTEM.codename + '”' }));
    const lock = U.el('button.nj-btn.small', { text: 'Lock' });
    lock.addEventListener('click', () => { closeLauncher(); lockScreen(); });
    const power = U.el('button.nj-btn.small.primary', { text: 'Shut Down ▸' });
    power.addEventListener('click', e => {
      e.stopPropagation();
      const r = power.getBoundingClientRect();
      N.ui.menu(r.left, r.top - 130, [
        { label: 'Lock', icon: '🔒', onClick: () => { closeLauncher(); lockScreen(); } },
        { label: 'Restart', icon: '↻', onClick: () => { closeLauncher(); shutdown(true); } },
        { label: 'Shut Down', icon: '⏻', onClick: () => { closeLauncher(); shutdown(false); } }
      ]);
    });
    foot.appendChild(lock); foot.appendChild(power);
    launcherEl.appendChild(foot);

    input.addEventListener('input', U.debounce(() => paintMain(input.value), 90));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const first = main.querySelector('.nj-lrow'); if (first) first.click(); }
      if (e.key === 'Escape') closeLauncher();
    });
    launcherEl._focusSearch = () => { input.value = ''; paintMain(''); setTimeout(() => input.focus(), 40); };
    paintMain('');
  }

  function openLauncher() {
    buildLauncher();
    launcherEl.classList.add('open');
    startEl.classList.add('open');
    launcherEl._focusSearch && launcherEl._focusSearch();
    N.sound.play('click');
  }
  function closeLauncher() {
    launcherEl.classList.remove('open');
    startEl.classList.remove('open');
  }
  function toggleLauncher() {
    launcherEl.classList.contains('open') ? closeLauncher() : openLauncher();
  }

  /* ================= HELP ================= */
  function showHelp() {
    N.ui.dialog({
      title: 'Help & Support', kind: 'info', width: 520, height: 400,
      heading: 'NenjacOS 7 “Bluefield” — Help',
      message:
        'KEYBOARD SHORTCUTS\n' +
        '  Ctrl+Esc      Open the launcher\n' +
        '  Alt+Tab       Switch between windows\n' +
        '  Alt+F4        Close the active window\n' +
        '  F2            Take a screenshot\n' +
        '  F5            Refresh the desktop\n' +
        '  Ctrl+Alt+Del  Open Redwing Vitals\n' +
        '  Win / Meta    Open the launcher\n\n' +
        'GETTING SUPPORT\n' +
        'Molougney Microsystems does not offer telephone support, email support, ' +
        'live chat support, or in-person support. Molougney Microsystems believes in you.',
      buttons: [{ label: 'Close', value: true, primary: true }]
    });
  }

  /* ================= SCREENSHOT ================= */
  N.screenshot = function () {
    N.sound.play('camera');
    // Render a representation of the current desktop state to a canvas.
    const cv = document.createElement('canvas');
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    const ctx = cv.getContext('2d');

    const wp = N.lore.WALLPAPERS.find(w => w.id === N.settings.get('wallpaper')) || N.lore.WALLPAPERS[0];
    const grd = ctx.createLinearGradient(0, 0, 0, cv.height);
    grd.addColorStop(0, '#9fd6f5'); grd.addColorStop(1, '#0d4f8b');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, cv.width, cv.height);

    const finish = () => {
      // windows
      N.wm.list().filter(w => !w.closed && !w.minimized).forEach(w => {
        const r = w.rect();
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        ctx.fillRect(r.x + 5, r.y + 7, r.w, r.h);
        ctx.fillStyle = '#f4f9fd';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        const tg = ctx.createLinearGradient(0, r.y, 0, r.y + 30);
        tg.addColorStop(0, '#4aa3e8'); tg.addColorStop(1, '#0f4e91');
        ctx.fillStyle = tg;
        ctx.fillRect(r.x, r.y, r.w, 30);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Tahoma, sans-serif';
        ctx.fillText(w.title, r.x + 28, r.y + 19);
      });
      // taskbar
      const tb = ctx.createLinearGradient(0, cv.height - 46, 0, cv.height);
      tb.addColorStop(0, '#4aa3e8'); tb.addColorStop(1, '#0f4e91');
      ctx.fillStyle = tb; ctx.fillRect(0, cv.height - 46, cv.width, 46);
      ctx.fillStyle = '#6fbf2e';
      ctx.fillRect(4, cv.height - 43, 108, 40);
      ctx.fillStyle = '#fff';
      ctx.font = 'italic bold 15px Trebuchet MS, sans-serif';
      ctx.fillText('nenjac', 40, cv.height - 18);

      const name = 'Screenshot ' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png';
      const path = 'C:/Users/You/Pictures/' + name;
      N.vfs.write(path, cv.toDataURL('image/png'), 'image/png');
      N.ui.notify({
        title: 'Screenshot saved', message: name, source: 'Snip',
        icon: N.apps.get('snip').icon,
        onClick: () => N.apps.launch('portfolio', { path: 'C:/Users/You/Pictures' })
      });
    };

    if (wp.type === 'img') {
      const img = new Image();
      img.onload = () => {
        const s = Math.max(cv.width / img.width, cv.height / img.height);
        ctx.drawImage(img, (cv.width - img.width * s) / 2, (cv.height - img.height * s) / 2, img.width * s, img.height * s);
        finish();
      };
      img.onerror = finish;
      img.src = wp.src;
    } else finish();
  };

  /* ================= LOCK / SCREENSAVER ================= */
  function lockScreen() {
    const el = document.getElementById('nj-lock');
    const user = N.users.current();
    el.innerHTML = '';
    const pic = U.el('div.pic'); pic.appendChild(U.el('img', { src: user.avatar, alt: '' }));
    el.appendChild(pic);
    el.appendChild(U.el('div.lname', { text: user.name }));
    const clock = U.el('div.lclock');
    el.appendChild(clock);
    el.appendChild(U.el('div', { text: 'Click anywhere or press any key to unlock.',
      style: { color: 'rgba(255,255,255,.7)', fontSize: 'var(--fs-md)' } }));
    const paint = () => { clock.textContent = new Date().toLocaleTimeString(undefined,
      { hour: 'numeric', minute: '2-digit', hour12: !N.settings.get('clock24') }); };
    paint();
    const t = setInterval(paint, 1000);
    el.classList.add('show');
    const unlock = () => {
      el.classList.remove('show');
      clearInterval(t);
      document.removeEventListener('keydown', unlock);
      el.removeEventListener('click', unlock);
      N.sound.play('login');
    };
    setTimeout(() => {
      document.addEventListener('keydown', unlock);
      el.addEventListener('click', unlock);
    }, 300);
  }
  N.lockScreen = lockScreen;

  function startScreensaver() {
    const mins = N.settings.get('screensaverMins');
    if (!mins) return;
    const el = document.getElementById('nj-screensaver');
    if (el.classList.contains('show')) return;
    el.innerHTML = '';
    const cv = U.el('canvas');
    el.appendChild(cv);
    el.classList.add('show');
    const ctx = cv.getContext('2d');
    let raf;
    const resize = () => { cv.width = window.innerWidth; cv.height = window.innerHeight; };
    resize();

    // "Aeration" — the NenjacOS bubble screensaver
    const chars = N.chars.tier(1, 2);
    const bubbles = [];
    for (let i = 0; i < 16; i++) {
      const c = chars[Math.floor(Math.random() * chars.length)];
      const img = new Image(); img.src = c.img;
      bubbles.push({
        img, x: Math.random() * cv.width, y: Math.random() * cv.height,
        vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2,
        r: 34 + Math.random() * 46, a: 0.55 + Math.random() * 0.4
      });
    }
    function frame() {
      ctx.fillStyle = '#02101f'; ctx.fillRect(0, 0, cv.width, cv.height);
      bubbles.forEach(b => {
        b.x += b.vx; b.y += b.vy;
        if (b.x < -b.r) b.x = cv.width + b.r; if (b.x > cv.width + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = cv.height + b.r; if (b.y > cv.height + b.r) b.y = -b.r;
        const grd = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r);
        grd.addColorStop(0, 'rgba(255,255,255,.35)');
        grd.addColorStop(0.6, 'rgba(120,200,255,.10)');
        grd.addColorStop(1, 'rgba(120,200,255,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.284); ctx.fill();
        if (b.img.complete && b.img.naturalWidth) {
          ctx.globalAlpha = b.a;
          const s = b.r * 1.1;
          const ar = b.img.naturalWidth / b.img.naturalHeight;
          const w = ar >= 1 ? s : s * ar, h = ar >= 1 ? s / ar : s;
          ctx.drawImage(b.img, b.x - w / 2, b.y - h / 2, w, h);
          ctx.globalAlpha = 1;
        }
      });
      raf = requestAnimationFrame(frame);
    }
    frame();
    window.addEventListener('resize', resize);
    const stop = () => {
      cancelAnimationFrame(raf);
      el.classList.remove('show');
      window.removeEventListener('resize', resize);
      document.removeEventListener('keydown', stop);
      document.removeEventListener('mousemove', stop);
      document.removeEventListener('mousedown', stop);
      resetIdle();
    };
    setTimeout(() => {
      document.addEventListener('keydown', stop);
      document.addEventListener('mousemove', stop);
      document.addEventListener('mousedown', stop);
    }, 400);
  }

  function resetIdle() {
    clearTimeout(idleTimer);
    const mins = N.settings.get('screensaverMins');
    if (!mins) return;
    idleTimer = setTimeout(startScreensaver, mins * 60000);
  }

  /* ================= SHUTDOWN ================= */
  function shutdown(restart) {
    const el = document.getElementById('nj-shutdown');
    el.innerHTML =
      '<div class="msg">' + (restart ? 'Restarting NenjacOS…' : 'Shutting down…') + '</div>' +
      '<div class="sub">Saving your settings</div>' +
      '<div class="safe">It is now safe to close this tab.<br><br>' +
      'Thank you for using NenjacOS.<br>— Molougney Microsystems</div>';
    el.classList.add('show');
    N.sound.play('shutdown');
    N.wm.list().forEach(w => { try { w.close(); } catch (e) {} });
    setTimeout(() => {
      if (restart) location.reload();
      else {
        el.classList.add('off');
        setTimeout(() => {
          // A dead machine still responds to one thing.
          document.addEventListener('keydown', function again(e) {
            if (e.key === 'Enter') { document.removeEventListener('keydown', again); location.reload(); }
          });
          el.querySelector('.safe').innerHTML +=
            '<br><br><span style="opacity:.55">(Press Enter to power on again.)</span>';
        }, 1400);
      }
    }, 2200);
  }
  N.shutdown = shutdown;

  /* ================= BLUE SCREEN ================= */
  N.bsod = function (reason, code) {
    const el = document.getElementById('nj-bsod');
    el.innerHTML =
      '<h1>NenjacOS</h1>' +
      '<p>A problem has been detected and NenjacOS has been shut down to prevent damage to your feelings.</p>' +
      '<p><b>' + U.esc(reason || 'UNEXPECTED_KERNEL_MOOD') + '</b></p>' +
      '<p>If this is the first time you have seen this stop error screen, restart your computer. ' +
      'If this screen appears again, follow these steps:</p>' +
      '<p>&nbsp;&nbsp;1. Restart your computer.<br>' +
      '&nbsp;&nbsp;2. Do not think about it.<br>' +
      '&nbsp;&nbsp;3. Continue not thinking about it.</p>' +
      '<p>Technical information:</p>' +
      '<p>*** STOP: ' + U.esc(code || '0x000000NJ (0xDEADBEEF, 0x00000000, 0xBADC0FFEE, 0x1978)') + '</p>' +
      '<p>*** truncheon.sys — Address 0x0000 base at 0x0000</p>' +
      '<p style="margin-top:34px">Collecting data for crash dump…<br>' +
      'Physical memory dump complete.<br>' +
      'Contact Molougney Microsystems. Do not expect a reply.</p>' +
      '<p style="margin-top:26px;opacity:.75">Press any key to continue. Nothing will be fixed.</p>';
    el.classList.add('show');
    N.sound.play('bsod');
    const off = () => { el.classList.remove('show'); document.removeEventListener('keydown', off); document.removeEventListener('mousedown', off); };
    setTimeout(() => { document.addEventListener('keydown', off); document.addEventListener('mousedown', off); }, 900);
  };

  /* ================= BOOT ================= */
  function boot() {
    const bootEl = document.getElementById('nj-boot');
    const splashEl = document.getElementById('nj-splash');
    const fast = N.store.get('bootedBefore', false);

    N.store.set('bootedBefore', true);

    const runSplash = () => {
      bootEl.classList.remove('show');
      splashEl.classList.add('show');
      // bubbles
      const bw = splashEl.querySelector('.bubbles');
      bw.innerHTML = '';
      for (let i = 0; i < 22; i++) {
        const s = 8 + Math.random() * 54;
        bw.appendChild(U.el('div.bub', { style: {
          width: s + 'px', height: s + 'px', left: (Math.random() * 100) + '%',
          animationDuration: (7 + Math.random() * 9) + 's',
          animationDelay: (-Math.random() * 12) + 's'
        } }));
      }
      const bar = splashEl.querySelector('.nj-progress .bar');
      const msg = splashEl.querySelector('.loadmsg');
      const steps = [
        'Starting Molougney kernel…',
        'Mounting BLUEFIELD…',
        'Loading Truncheon watchdog…',
        'Enumerating Unknown Device…',
        'Preparing your desktop…'
      ];
      let i = 0;
      const t = setInterval(() => {
        const pct = Math.min(100, (i + 1) * (100 / steps.length));
        bar.style.width = pct + '%';
        msg.textContent = steps[i] || '';
        i++;
        if (i > steps.length) {
          clearInterval(t);
          splashEl.classList.add('fading');
          setTimeout(() => {
            splashEl.classList.remove('show', 'fading');
            showLogin();
          }, 620);
        }
      }, fast ? 240 : 420);
    };

    if (fast) { runSplash(); return; }

    // Full POST on first boot only — nobody wants this every reload.
    bootEl.classList.add('show');
    bootEl.innerHTML = '';
    const lines = N.lore.POST;
    let i = 0;
    const t = setInterval(() => {
      if (i >= lines.length) {
        clearInterval(t);
        setTimeout(runSplash, 500);
        return;
      }
      const l = lines[i++];
      bootEl.appendChild(U.el('div.postline' + (l.c ? '.' + l.c : ''), { text: l.t || '\u00A0' }));
      bootEl.scrollTop = bootEl.scrollHeight;
    }, 140);

    // Skip POST on any keypress — respect the user's time
    const skip = () => { clearInterval(t); document.removeEventListener('keydown', skip); runSplash(); };
    document.addEventListener('keydown', skip);
  }

  /* ================= LOGIN ================= */
  function showLogin() {
    const el = document.getElementById('nj-login');
    const right = el.querySelector('.lright');
    right.innerHTML = '';
    N.users.list().forEach(u => {
      const row = U.el('div.nj-user');
      const pic = U.el('div.pic');
      pic.appendChild(U.el('img', { src: u.avatar, alt: '' }));
      row.appendChild(pic);
      const meta = U.el('div.meta', {}, [
        U.el('div.n', { text: u.name }),
        U.el('div.r', { text: u.role })
      ]);
      if (u.locked) meta.appendChild(U.el('div.locked', { text: '🔒 ' + u.lockedNote }));
      row.appendChild(meta);
      row.addEventListener('click', () => {
        if (u.locked) {
          N.sound.play('error');
          row.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' },
                       { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 260 });
          N.ui.notify({ title: 'Account restricted', message: u.lockedMsg, source: 'NenjacOS', character: u.character, force: true });
          return;
        }
        N.users.login(u.id);
        el.classList.add('fading');
        N.sound.play('login');
        setTimeout(() => { el.classList.remove('show', 'fading'); startSession(); }, 520);
      });
      right.appendChild(row);
    });
    el.classList.add('show');
  }

  /* ================= SESSION START ================= */
  function startSession() {
    applyTheme();
    applyWallpaper();
    renderIcons();
    renderTasks();
    buildTray();
    tickClock();
    clearInterval(clockTimer);
    clockTimer = setInterval(tickClock, 1000);
    resetIdle();
    N.sound.play('startup');
    N.emit('session:start');

    // First-run greeting from someone who lives here
    setTimeout(() => {
      const tip = U.pick(N.lore.STRINGS.tips);
      N.ui.notify({
        title: 'Welcome to NenjacOS',
        message: tip,
        source: 'Molougney Microsystems',
        icon: N.icon.text('☀', ['#ffe14d', '#e08607'], { size: 30, y: 44 }),
        timeout: 9000
      });
    }, 1400);

    if (N.settings.get('firstRun')) {
      N.settings.set('firstRun', false);
      setTimeout(() => {
        N.ui.notify({
          title: 'Starr',
          message: 'yooo you got the new computer!! ok so first thing you HAVE to check out The Depot. ' +
                   'there is so much good stuff on there. also do not open the thing in Downloads',
          source: 'Blabber', character: 'starr', timeout: 13000,
          onClick: () => N.apps.launch('blabber')
        });
      }, 5200);
    }

    // Ambient life — Nenjac City keeps happening whether you look or not.
    N.ambient && N.ambient.start();
  }

  /* ================= KEYBOARD ================= */
  function wireKeys() {
    document.addEventListener('keydown', e => {
      const inField = /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable;

      // Launcher
      if ((e.ctrlKey && e.key === 'Escape') || (e.key === 'Meta' && !inField)) {
        e.preventDefault(); toggleLauncher(); return;
      }
      if (e.key === 'Escape' && launcherEl.classList.contains('open')) { closeLauncher(); return; }

      // Vitals
      if (e.ctrlKey && e.altKey && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault(); N.apps.launch('vitals'); return;
      }
      // Alt+Tab
      if (e.altKey && e.key === 'Tab') { e.preventDefault(); N.wm.cycle(e.shiftKey); return; }
      // Alt+F4
      if (e.altKey && e.key === 'F4') {
        e.preventDefault();
        const f = N.wm.focused();
        if (f) f.close(); else shutdown(false);
        return;
      }
      // F2 screenshot
      if (e.key === 'F2' && !inField) { e.preventDefault(); N.screenshot(); return; }
      // F5 refresh desktop
      if (e.key === 'F5' && !inField) { e.preventDefault(); renderIcons(); N.sound.play('click'); return; }
      // F11 lock
      if (e.key === 'F11' && !inField) { e.preventDefault(); lockScreen(); return; }
    });

    ['mousemove', 'mousedown', 'keydown', 'wheel'].forEach(ev =>
      document.addEventListener(ev, resetIdle, { passive: true }));
  }

  /* ================= INIT ================= */
  function init() {
    desktopEl  = document.getElementById('nj-desktop');
    iconsEl    = document.getElementById('nj-icons');
    taskbarEl  = document.getElementById('nj-taskbar');
    tasksEl    = document.getElementById('nj-tasks');
    trayEl     = document.getElementById('nj-tray');
    clockEl    = document.getElementById('nj-clock');
    launcherEl = document.getElementById('nj-launcher');
    startEl    = document.getElementById('nj-start');

    N.wm.init(document.getElementById('nj-windows'));

    startEl.addEventListener('click', e => { e.stopPropagation(); toggleLauncher(); });
    document.addEventListener('mousedown', e => {
      if (launcherEl.classList.contains('open') &&
          !launcherEl.contains(e.target) && !startEl.contains(e.target)) closeLauncher();
    });

    desktopEl.addEventListener('contextmenu', desktopMenu);
    desktopEl.addEventListener('mousedown', e => { if (e.target === desktopEl || e.target === iconsEl) clearIconSelection(); });

    clockEl.addEventListener('click', () => N.apps.launch('almanac'));
    N.ui.tip(clockEl, 'Click to open Almanac');

    document.getElementById('nj-showdesktop').addEventListener('click', () => N.wm.toggleShowDesktop());
    N.ui.tip(document.getElementById('nj-showdesktop'), 'Show Desktop');

    taskbarEl.addEventListener('contextmenu', e => {
      if (e.target.closest('.nj-task') || e.target.closest('#nj-start')) return;
      e.preventDefault();
      N.ui.menu(e.clientX, e.clientY, [
        { label: 'Cascade Windows', onClick: () => N.wm.cascade() },
        { label: 'Tile Windows', onClick: () => N.wm.tile() },
        { label: 'Show Desktop', onClick: () => N.wm.toggleShowDesktop() },
        '-',
        { label: 'Redwing Vitals', accel: 'Ctrl+Alt+Del', onClick: () => N.apps.launch('vitals') },
        '-',
        { label: 'Bezel (Settings)', onClick: () => N.apps.launch('bezel') }
      ]);
    });

    // Quick launch
    const ql = document.getElementById('nj-quicklaunch');
    ['skylark', 'portfolio', 'jotter', 'smudge'].forEach(id => {
      const a = N.apps.get(id);
      if (!a) return;
      const b = U.el('div.ql');
      b.appendChild(U.el('img', { src: a.icon, alt: '' }));
      b.addEventListener('click', () => N.apps.launch(id));
      N.ui.tip(b, a.name + ' — ' + a.tagline);
      ql.appendChild(b);
    });

    // Keep the shell reactive
    ['wm:open', 'wm:close', 'wm:focus', 'wm:minimize', 'wm:restore', 'wm:title'].forEach(ev => N.on(ev, renderTasks));
    N.on('vfs:changed', U.debounce(renderIcons, 220));
    N.on('app:installed', () => { renderIcons(); });
    N.on('app:uninstalled', () => { renderIcons(); });
    N.on('settings:changed', e => {
      if (e.key === 'wallpaper' || e.key === 'wallpaperFit' || e.key === '*') applyWallpaper();
      if (e.key === 'theme' || e.key === '*') applyTheme();
      if (e.key === 'desktopIcons' || e.key === '*') renderIcons();
      if (e.key === 'screensaverMins') resetIdle();
    });

    // Unlock audio on first gesture (browser autoplay policy)
    const unlockAudio = () => { N.sound.unlock(); document.removeEventListener('mousedown', unlockAudio); document.removeEventListener('keydown', unlockAudio); };
    document.addEventListener('mousedown', unlockAudio);
    document.addEventListener('keydown', unlockAudio);

    wireKeys();
    boot();
  }

  N.shell = { init, renderIcons, renderTasks, applyWallpaper, applyTheme, openLauncher, closeLauncher, showHelp, emptyBin };

})(window.N = window.N || {});
