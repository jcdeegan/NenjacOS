/* ============================================================
   PORTFOLIO — File browser
   Molougney Microsystems. Ships with every NenjacOS release.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('portfolio', function (win, args) {
    let cwd = args.path || 'C:/Users/You';
    let view = N.store.get('portfolio.view', 'icons');
    let sortBy = 'name', sortDir = 1;
    let selected = [];
    const history = [cwd];
    let hIndex = 0;

    win.opts.minWidth = 460; win.opts.minHeight = 300;
    win.setRect({ w: Math.max(win.rect().w, 760), h: Math.max(win.rect().h, 500) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    /* ---------- menubar ---------- */
    root.appendChild(N.ui.menubar([
      { label: 'File', items: () => [
        { label: 'New Folder', accel: 'Ctrl+N', onClick: newFolder },
        { label: 'New Text Document', onClick: newFile },
        '-',
        { label: 'Open', disabled: !selected.length, onClick: () => selected[0] && open(selected[0]) },
        { label: 'Rename', accel: 'F2', disabled: selected.length !== 1, onClick: () => rename(selected[0]) },
        { label: 'Delete', accel: 'Del', disabled: !selected.length, onClick: del },
        '-',
        { label: 'Properties', disabled: !selected.length, onClick: () => props(selected[0]) },
        { label: 'Close', onClick: () => win.close() }
      ] },
      { label: 'Edit', items: () => [
        { label: 'Select All', accel: 'Ctrl+A', onClick: selectAll },
        { label: 'Invert Selection', onClick: invertSel },
        '-',
        { label: 'Copy', accel: 'Ctrl+C', disabled: !selected.length, onClick: () => { N.clipboard = { op: 'copy', paths: selected.slice() }; toast('Copied ' + selected.length + ' item(s)'); } },
        { label: 'Cut', accel: 'Ctrl+X', disabled: !selected.length, onClick: () => { N.clipboard = { op: 'cut', paths: selected.slice() }; toast('Cut ' + selected.length + ' item(s)'); } },
        { label: 'Paste', accel: 'Ctrl+V', disabled: !N.clipboard, onClick: paste }
      ] },
      { label: 'View', items: () => [
        { label: 'Icons', checked: view === 'icons', onClick: () => setView('icons') },
        { label: 'Details', checked: view === 'details', onClick: () => setView('details') },
        '-',
        { label: 'Show Hidden Files', checked: !!N.store.get('portfolio.hidden', false),
          onClick: () => { N.store.set('portfolio.hidden', !N.store.get('portfolio.hidden', false)); paint(); } },
        '-',
        { label: 'Refresh', accel: 'F5', onClick: paint }
      ] },
      { label: 'Go', items: () => [
        { label: 'Back', disabled: hIndex === 0, onClick: back },
        { label: 'Forward', disabled: hIndex >= history.length - 1, onClick: fwd },
        { label: 'Up One Level', disabled: cwd === 'C:/' || cwd === 'D:/', onClick: up },
        '-',
        { label: 'Documents', onClick: () => go('C:/Users/You/Documents') },
        { label: 'Pictures', onClick: () => go('C:/Users/You/Pictures') },
        { label: 'Music', onClick: () => go('C:/Users/You/Music') },
        { label: 'Downloads', onClick: () => go('C:/Users/You/Downloads') },
        '-',
        { label: 'This Computer', onClick: () => go('C:/') },
        { label: 'Recycle Bin', onClick: () => go('D:/Recycle Bin') }
      ] },
      { label: 'Help', items: [
        { label: 'About Portfolio', onClick: about }
      ] }
    ]));

    /* ---------- toolbar ---------- */
    const tb = U.el('div.nj-toolbar');
    const bBack = mkTool('◀', 'Back', back);
    const bFwd = mkTool('▶', 'Forward', fwd);
    const bUp = mkTool('▲', 'Up one level', up);
    tb.appendChild(bBack); tb.appendChild(bFwd); tb.appendChild(bUp);
    tb.appendChild(U.el('div.divider'));
    const crumbs = U.el('div.pf-crumbs');
    tb.appendChild(crumbs);
    tb.appendChild(U.el('div.divider'));
    const search = U.el('input.nj-input', { type: 'text', placeholder: 'Search…', style: { width: '135px' } });
    tb.appendChild(search);
    const bView = mkTool('▤', 'Toggle view', () => setView(view === 'icons' ? 'details' : 'icons'));
    tb.appendChild(bView);
    root.appendChild(tb);

    function mkTool(glyph, title, fn) {
      const b = U.el('button.nj-btn.icon.small', { text: glyph });
      b.addEventListener('click', fn);
      N.ui.tip(b, title);
      return b;
    }

    /* ---------- body ---------- */
    const main = U.el('div.app-main');
    const side = U.el('div.app-side');
    const pane = U.el('div.app-pane');
    main.appendChild(side); main.appendChild(pane);
    root.appendChild(main);

    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    /* ---------- sidebar ---------- */
    function paintSide() {
      side.innerHTML = '';
      const places = [
        { sec: 'Places' },
        { n: 'Desktop', p: 'C:/Users/You/Desktop', i: '🖥' },
        { n: 'Documents', p: 'C:/Users/You/Documents', i: '📄' },
        { n: 'Pictures', p: 'C:/Users/You/Pictures', i: '🖼' },
        { n: 'Music', p: 'C:/Users/You/Music', i: '🎵' },
        { n: 'Videos', p: 'C:/Users/You/Videos', i: '🎬' },
        { n: 'Downloads', p: 'C:/Users/You/Downloads', i: '⬇' },
        { sec: 'This Computer' },
        { n: 'BLUEFIELD (C:)', p: 'C:/', i: '💾' },
        { n: 'ARCHIVE (D:)', p: 'D:/', i: '💿' },
        { n: 'Recycle Bin', p: 'D:/Recycle Bin', i: '🗑' }
      ];
      places.forEach(pl => {
        if (pl.sec) { side.appendChild(U.el('div.sec', { text: pl.sec })); return; }
        const it = U.el('div.item' + (cwd === pl.p ? '.active' : ''));
        it.appendChild(U.el('div.ic', { text: pl.i }));
        it.appendChild(U.el('div.n', { text: pl.n }));
        it.addEventListener('click', () => go(pl.p));
        side.appendChild(it);
      });

      // Disk gauge — real numbers from the VFS
      const used = N.vfs.usage('C:/');
      const cap = 512 * 1024 * 1024 * 1024;
      const pct = Math.max(2, Math.min(100, 34 + (used / 1048576) * 0.4));
      const g = U.el('div', { style: { padding: '12px 9px 6px' } });
      g.appendChild(U.el('div', { text: 'BLUEFIELD (C:)', style: { fontSize: 'var(--fs-xs)', fontWeight: '700', marginBottom: '4px' } }));
      const bar = U.el('div.nj-progress', { style: { height: '11px' } });
      bar.appendChild(U.el('div.bar', { style: { width: pct + '%', animation: 'none' } }));
      g.appendChild(bar);
      g.appendChild(U.el('div', { text: N.lore.HARDWARE.disk.free + ' GB free of ' + N.lore.HARDWARE.disk.total + ' GB',
        style: { fontSize: 'var(--fs-xs)', color: 'var(--nj-text-dim)', marginTop: '4px' } }));
      side.appendChild(g);
    }

    /* ---------- navigation ---------- */
    function go(p, noHistory) {
      if (!N.vfs.isDir(p)) { N.openPath(p); return; }
      cwd = N.vfs.norm(p);
      if (!noHistory) {
        history.splice(hIndex + 1);
        history.push(cwd);
        hIndex = history.length - 1;
      }
      selected = [];
      search.value = '';
      paint();
    }
    function back() { if (hIndex > 0) { hIndex--; cwd = history[hIndex]; selected = []; paint(); } }
    function fwd() { if (hIndex < history.length - 1) { hIndex++; cwd = history[hIndex]; selected = []; paint(); } }
    function up() { const p = N.vfs.parentOf(cwd); if (p !== cwd) go(p); }

    function setView(v) { view = v; N.store.set('portfolio.view', v); paint(); }

    /* ---------- painting ---------- */
    function entries() {
      let list = N.vfs.list(cwd, { showHidden: N.store.get('portfolio.hidden', false) });
      const q = search.value.trim().toLowerCase();
      if (q) list = list.filter(f => f.name.toLowerCase().indexOf(q) > -1);
      list.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        let r = 0;
        if (sortBy === 'name') r = a.name.localeCompare(b.name, undefined, { numeric: true });
        else if (sortBy === 'size') r = (a.size || 0) - (b.size || 0);
        else if (sortBy === 'modified') r = (a.modified || 0) - (b.modified || 0);
        else if (sortBy === 'type') r = (a.ext || '').localeCompare(b.ext || '');
        return r * sortDir;
      });
      return list;
    }

    function paint() {
      win.setTitle(N.vfs.baseOf(cwd) === cwd.slice(0, 2) ? driveLabel(cwd) : N.vfs.baseOf(cwd));
      paintCrumbs();
      paintSide();
      bBack.disabled = hIndex === 0;
      bFwd.disabled = hIndex >= history.length - 1;
      bUp.disabled = (cwd === 'C:/' || cwd === 'D:/');

      const list = entries();
      pane.innerHTML = '';

      if (!list.length) {
        const isBin = cwd.indexOf('Recycle Bin') > -1;
        pane.appendChild(U.el('div.nj-empty', {}, [
          U.el('h4', { text: search.value ? 'No matches' : (isBin ? 'The Recycle Bin is empty' : 'This folder is empty') }),
          U.el('p', { text: search.value
            ? 'Nothing here matches “' + search.value + '”.'
            : (isBin ? 'Everything you have destroyed is gone. Molougney Microsystems commends your decisiveness.'
                     : 'Right-click to create something.') })
        ]));
      } else if (view === 'icons') paintIcons(list);
      else paintDetails(list);

      paintStatus(list);
    }

    function driveLabel(p) {
      const d = N.vfs.drives().find(x => x.path === p);
      return d ? d.label + ' (' + d.name + ')' : p;
    }

    function paintCrumbs() {
      crumbs.innerHTML = '';
      const s = N.vfs.split(cwd);
      const mk = (label, path) => {
        const c = U.el('div.crumb', { text: label });
        c.addEventListener('click', () => go(path));
        return c;
      };
      crumbs.appendChild(mk(driveLabel(s.drive + '/'), s.drive + '/'));
      let acc = s.drive;
      s.parts.forEach(p => {
        acc += '/' + p;
        crumbs.appendChild(U.el('div.sep', { text: '›' }));
        crumbs.appendChild(mk(p, acc));
      });
    }

    function iconFor(f) {
      if (f.type === 'dir') {
        return N.icon.make(
          '<path d="M10 20h17l5 6h22a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z" fill="rgba(255,255,255,.95)"/>' +
          '<path d="M8 32h48v20a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="rgba(255,255,255,.55)"/>',
          f.system ? ['#c3d4e4', '#5c7085'] : ['#ffd97a', '#c56f06']);
      }
      const e = (f.ext || '').toLowerCase();
      const grads = {
        txt: ['#fff0c4', '#d0a63a'], log: ['#dbe6f0', '#8fa4b8'], ini: ['#dbe6f0', '#8fa4b8'], md: ['#fff0c4', '#d0a63a'],
        doc: ['#8ed0f5', '#1f6fbe'], rtf: ['#8ed0f5', '#1f6fbe'],
        png: ['#c9b0ff', '#593aa8'], jpg: ['#c9b0ff', '#593aa8'], jpeg: ['#c9b0ff', '#593aa8'],
        smg: ['#c9b0ff', '#593aa8'], bmp: ['#c9b0ff', '#593aa8'], gif: ['#c9b0ff', '#593aa8'],
        mp3: ['#ff8a80', '#b3141c'], wav: ['#ff8a80', '#b3141c'],
        mp4: ['#bdf07a', '#3c8a15'],
        exe: ['#ffb36a', '#d2560a'], sys: ['#7d8fa3', '#243447'], njp: ['#ffd97a', '#c56f06']
      };
      const grad = grads[e] || ['#dbe6f0', '#8fa4b8'];
      return N.icon.make(
        '<path d="M17 8h20l11 11v37a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" fill="rgba(255,255,255,.96)"/>' +
        '<path d="M37 8v11h11" fill="rgba(150,190,225,.85)"/>' +
        '<text x="31" y="47" font-size="13" font-weight="700" text-anchor="middle" ' +
        'font-family="Tahoma,sans-serif" fill="' + grad[1] + '">' + U.esc(e.toUpperCase().slice(0, 4) || 'FILE') + '</text>',
        grad);
    }

    function paintIcons(list) {
      const grid = U.el('div.pf-grid');
      list.forEach(f => {
        const it = U.el('div.pf-item' + (f.locked ? '.locked' : '') + (selected.indexOf(f.path) > -1 ? '.selected' : ''));
        const ic = U.el('div.ic');
        // real image files show a thumbnail
        if (/^image\//.test(f.mime || '')) {
          const raw = N.vfs.read(f.path);
          const src = (typeof raw === 'string' && (raw.indexOf('data:') === 0 || raw.indexOf('assets/') === 0)) ? raw : null;
          if (src) {
            const im = U.el('img', { src, alt: '' });
            im.onerror = function () { this.src = iconFor(f); };
            ic.appendChild(im);
          } else ic.appendChild(U.el('img', { src: iconFor(f), alt: '' }));
        } else ic.appendChild(U.el('img', { src: iconFor(f), alt: '' }));
        it.appendChild(ic);
        it.appendChild(U.el('div.nm', { text: f.name }));
        wireItem(it, f);
        grid.appendChild(it);
      });
      pane.appendChild(grid);
      wirePaneBlank();
    }

    function paintDetails(list) {
      const t = U.el('table.pf-table');
      const head = U.el('thead');
      const hr = U.el('tr');
      hr.appendChild(U.el('th', { style: { width: '26px' } }));
      [['name', 'Name'], ['size', 'Size'], ['type', 'Type'], ['modified', 'Date Modified']].forEach(([k, label]) => {
        const th = U.el('th', { text: label + (sortBy === k ? (sortDir > 0 ? ' ▲' : ' ▼') : '') });
        th.addEventListener('click', () => { if (sortBy === k) sortDir *= -1; else { sortBy = k; sortDir = 1; } paint(); });
        hr.appendChild(th);
      });
      head.appendChild(hr); t.appendChild(head);
      const tb2 = U.el('tbody');
      list.forEach(f => {
        const tr = U.el('tr' + (selected.indexOf(f.path) > -1 ? '.selected' : ''));
        const td0 = U.el('td.ic');
        td0.appendChild(U.el('img', { src: iconFor(f), alt: '' }));
        tr.appendChild(td0);
        tr.appendChild(U.el('td', { text: f.name }));
        tr.appendChild(U.el('td', { text: f.type === 'dir' ? '' : U.bytes(f.size) }));
        tr.appendChild(U.el('td', { text: f.type === 'dir' ? 'Folder' : ((f.ext || '').toUpperCase() + ' File') }));
        tr.appendChild(U.el('td', { text: U.fmtDate(f.modified) }));
        wireItem(tr, f);
        tb2.appendChild(tr);
      });
      t.appendChild(tb2);
      pane.appendChild(t);
      wirePaneBlank();
    }

    function wirePaneBlank() {
      pane.onmousedown = e => {
        if (e.target === pane || e.target.classList.contains('pf-grid')) { selected = []; paint(); }
      };
      pane.oncontextmenu = e => {
        if (e.target !== pane && !e.target.classList.contains('pf-grid')) return;
        e.preventDefault();
        N.ui.menu(e.clientX, e.clientY, [
          { label: 'New Folder', onClick: newFolder },
          { label: 'New Text Document', onClick: newFile },
          '-',
          { label: 'Paste', disabled: !N.clipboard, onClick: paste },
          '-',
          { label: 'Refresh', onClick: paint },
          { label: view === 'icons' ? 'View as Details' : 'View as Icons', onClick: () => setView(view === 'icons' ? 'details' : 'icons') }
        ]);
      };
    }

    function wireItem(el, f) {
      el.addEventListener('click', e => {
        e.stopPropagation();
        if (e.ctrlKey || e.metaKey) {
          const i = selected.indexOf(f.path);
          if (i > -1) selected.splice(i, 1); else selected.push(f.path);
        } else selected = [f.path];
        paint();
      });
      el.addEventListener('dblclick', e => { e.stopPropagation(); open(f); });
      el.addEventListener('contextmenu', e => {
        e.preventDefault(); e.stopPropagation();
        if (selected.indexOf(f.path) < 0) { selected = [f.path]; paint(); }
        const inBin = cwd.indexOf('Recycle Bin') > -1;
        N.ui.menu(e.clientX, e.clientY, [
          { label: 'Open', onClick: () => open(f) },
          f.type === 'file' ? { label: 'Open with Jotter', onClick: () => N.apps.launch('jotter', { path: f.path }) } : null,
          '-',
          inBin ? { label: 'Restore', onClick: () => restore(f) } : null,
          { label: 'Copy', onClick: () => { N.clipboard = { op: 'copy', paths: selected.slice() }; toast('Copied'); } },
          { label: 'Cut', disabled: f.locked || f.system, onClick: () => { N.clipboard = { op: 'cut', paths: selected.slice() }; toast('Cut'); } },
          '-',
          { label: 'Rename', accel: 'F2', disabled: f.locked || f.system, onClick: () => rename(f.path) },
          { label: 'Delete', accel: 'Del', disabled: f.locked || f.system, onClick: del },
          '-',
          { label: 'Properties', onClick: () => props(f.path) }
        ].filter(Boolean));
      });
    }

    function paintStatus(list) {
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: list.length + ' item' + (list.length === 1 ? '' : 's') }));
      if (selected.length) {
        status.appendChild(U.el('div.cell', { text: selected.length + ' selected' }));
        if (selected.length === 1) {
          const st = N.vfs.stat(selected[0]);
          if (st && st.type === 'file') status.appendChild(U.el('div.cell', { text: U.bytes(st.size) }));
        }
      }
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Portfolio ' + N.apps.get('portfolio').version }));
    }

    /* ---------- operations ---------- */
    function open(f) {
      if (f.type === 'dir') go(f.path);
      else N.openPath(f.path);
    }
    function newFolder() {
      N.ui.prompt('Name the new folder:', 'New Folder', 'New Folder').then(v => {
        if (!v || v === false) return;
        if (!N.vfs.mkdir(N.vfs.join(cwd, v))) return N.ui.alert('Could not create that folder.', 'Portfolio', 'error');
        paint();
      });
    }
    function newFile() {
      N.ui.prompt('Name the new document:', 'New Document.txt', 'New Document').then(v => {
        if (!v || v === false) return;
        N.vfs.write(N.vfs.join(cwd, v), '');
        paint();
      });
    }
    function rename(p) {
      if (!p) return;
      N.ui.prompt('New name:', N.vfs.baseOf(p), 'Rename').then(v => {
        if (!v || v === false) return;
        if (!N.vfs.rename(p, v)) return N.ui.alert('That name could not be used. It may already exist, or the item may be protected.', 'Rename', 'error');
        selected = [N.vfs.join(N.vfs.parentOf(p), v)];
        paint();
      });
    }
    function del() {
      if (!selected.length) return;
      const permanent = cwd.indexOf('Recycle Bin') > -1;
      const n = selected.length;
      N.ui.confirm(permanent
        ? 'Permanently delete ' + n + ' item' + (n === 1 ? '' : 's') + '?\n\nThis cannot be undone.'
        : 'Move ' + n + ' item' + (n === 1 ? '' : 's') + ' to the Recycle Bin?',
        permanent ? 'Delete Permanently' : 'Delete').then(ok => {
        if (!ok) return;
        let failed = 0;
        selected.forEach(p => { if (!N.vfs.remove(p, { permanent })) failed++; });
        N.sound.play('trash');
        selected = [];
        paint();
        if (failed) N.ui.alert(failed + ' item(s) could not be deleted because they are protected by the system.',
          'Delete', 'warn');
      });
    }
    function restore(f) {
      // the origin path is stamped onto the node when it was deleted
      const raw = (function () {
        const t = N.vfs._tree()['D:'].children['Recycle Bin'];
        return t && t.children[f.name];
      })();
      const origin = raw && raw.__origin ? N.vfs.parentOf(raw.__origin) : 'C:/Users/You/Documents';
      if (N.vfs.move(f.path, origin)) { toast('Restored to ' + origin); paint(); }
      else N.ui.alert('That item could not be restored.', 'Recycle Bin', 'error');
    }
    function paste() {
      if (!N.clipboard) return;
      let n = 0;
      N.clipboard.paths.forEach(p => {
        const ok = N.clipboard.op === 'cut' ? N.vfs.move(p, cwd) : N.vfs.copy(p, cwd);
        if (ok) n++;
      });
      if (N.clipboard.op === 'cut') N.clipboard = null;
      toast(n + ' item(s) pasted');
      paint();
    }
    function selectAll() { selected = entries().map(f => f.path); paint(); }
    function invertSel() {
      const all = entries().map(f => f.path);
      selected = all.filter(p => selected.indexOf(p) < 0);
      paint();
    }
    function props(p) {
      const st = N.vfs.stat(p);
      if (!st) return;
      N.ui.dialog({
        title: st.name + ' Properties', kind: 'info', width: 420, height: 300,
        heading: st.name,
        message:
          'Type: ' + (st.type === 'dir' ? 'File folder' : ((N.vfs.ext(st.name) || '').toUpperCase() + ' File')) + '\n' +
          'Location: ' + N.vfs.parentOf(p) + '\n' +
          'Size: ' + (st.type === 'dir' ? st.size + ' items' : U.bytes(st.size)) + '\n' +
          'Created: ' + U.fmtDate(st.created) + '\n' +
          'Modified: ' + U.fmtDate(st.modified) + '\n' +
          'Attributes: ' + [st.locked && 'Read-only', st.system && 'System', st.hidden && 'Hidden']
            .filter(Boolean).join(', ') || 'Normal',
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }
    function toast(msg) {
      status.querySelector('.toast') && status.querySelector('.toast').remove();
      const t = U.el('div.cell.toast', { text: msg, style: { color: 'var(--nj-grass-3)', fontWeight: '600' } });
      status.insertBefore(t, status.firstChild);
      setTimeout(() => t.remove(), 2600);
    }
    function about() {
      N.ui.dialog({
        title: 'About Portfolio', kind: 'info', width: 430, height: 280,
        icon: N.apps.get('portfolio').icon,
        heading: 'Portfolio ' + N.apps.get('portfolio').version,
        message: N.apps.get('portfolio').desc + '\n\n' + N.lore.SYSTEM.copyright,
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    /* ---------- keyboard ---------- */
    win.el.addEventListener('keydown', e => {
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'F5') { e.preventDefault(); paint(); }
      if (e.key === 'F2' && selected.length === 1) { e.preventDefault(); rename(selected[0]); }
      if (e.key === 'Delete' && selected.length) { e.preventDefault(); del(); }
      if (e.key === 'Backspace') { e.preventDefault(); up(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') { e.preventDefault(); selectAll(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'c' && selected.length) { N.clipboard = { op: 'copy', paths: selected.slice() }; toast('Copied'); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'x' && selected.length) { N.clipboard = { op: 'cut', paths: selected.slice() }; toast('Cut'); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') paste();
    });
    win.el.tabIndex = -1;

    search.addEventListener('input', U.debounce(paint, 130));

    const off = N.on('vfs:changed', U.debounce(() => { if (!win.closed) paint(); }, 200));
    win.onClose(() => off());

    paint();
  });

})(window.N = window.N || {});
