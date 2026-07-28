/* ============================================================
   JOTTER — Plain text editor
   Molougney Microsystems. Three versions in thirty years.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('jotter', function (win, args) {
    let path = args.path || null;
    let dirty = false;
    let wrap = N.store.get('jotter.wrap', true);

    win.setRect({ w: Math.max(win.rect().w, 620), h: Math.max(win.rect().h, 460) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    const area = U.el('textarea.jotter-area', { spellcheck: 'false' });
    area.wrap = wrap ? 'soft' : 'off';
    if (!wrap) area.style.whiteSpace = 'pre';

    root.appendChild(N.ui.menubar([
      { label: 'File', items: () => [
        { label: 'New', accel: 'Ctrl+N', onClick: () => guard(() => { path = null; area.value = ''; setDirty(false); retitle(); }) },
        { label: 'Open…', accel: 'Ctrl+O', onClick: () => guard(openDlg) },
        '-',
        { label: 'Save', accel: 'Ctrl+S', onClick: save },
        { label: 'Save As…', onClick: saveAs },
        '-',
        { label: 'Close', onClick: () => win.close() }
      ] },
      { label: 'Edit', items: () => [
        { label: 'Undo', accel: 'Ctrl+Z', onClick: () => document.execCommand('undo') },
        '-',
        { label: 'Cut', accel: 'Ctrl+X', onClick: () => document.execCommand('cut') },
        { label: 'Copy', accel: 'Ctrl+C', onClick: () => document.execCommand('copy') },
        { label: 'Paste', accel: 'Ctrl+V', onClick: () => area.focus() },
        '-',
        { label: 'Select All', accel: 'Ctrl+A', onClick: () => area.select() },
        { label: 'Time/Date', accel: 'F5', onClick: stamp }
      ] },
      { label: 'Format', items: () => [
        { label: 'Word Wrap', checked: wrap, onClick: () => {
            wrap = !wrap; N.store.set('jotter.wrap', wrap);
            area.wrap = wrap ? 'soft' : 'off';
            area.style.whiteSpace = wrap ? '' : 'pre';
          } },
        '-',
        { label: 'Smaller', onClick: () => bump(-1) },
        { label: 'Larger', onClick: () => bump(1) }
      ] },
      { label: 'Help', items: [
        { label: 'About Jotter', onClick: () => N.ui.dialog({
            title: 'About Jotter', kind: 'info', width: 430, height: 270,
            icon: N.apps.get('jotter').icon,
            heading: 'Jotter ' + N.apps.get('jotter').version,
            message: N.apps.get('jotter').desc + '\n\n' + N.lore.SYSTEM.copyright,
            buttons: [{ label: 'Close', value: true, primary: true }]
          }) }
      ] }
    ]));

    root.appendChild(U.el('div.grow', {}, [area]));
    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    let fontSize = 13;
    function bump(d) { fontSize = U.clamp(fontSize + d, 9, 26); area.style.fontSize = fontSize + 'px'; }

    function stamp() {
      const s = new Date().toLocaleString();
      const st = area.selectionStart;
      area.value = area.value.slice(0, st) + s + area.value.slice(area.selectionEnd);
      area.selectionStart = area.selectionEnd = st + s.length;
      setDirty(true);
    }

    function retitle() {
      win.setTitle((dirty ? '*' : '') + (path ? N.vfs.baseOf(path) : 'Untitled') + ' — Jotter');
      paintStatus();
    }
    function setDirty(d) { dirty = d; retitle(); }

    function paintStatus() {
      const v = area.value;
      const lines = v.split('\n').length;
      const upto = v.slice(0, area.selectionStart);
      const ln = upto.split('\n').length;
      const col = upto.length - upto.lastIndexOf('\n');
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: 'Ln ' + ln + ', Col ' + col }));
      status.appendChild(U.el('div.cell', { text: lines + ' lines' }));
      status.appendChild(U.el('div.cell', { text: v.length + ' chars' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: path || 'Not saved' }));
    }

    function load(p) {
      const c = N.vfs.read(p);
      if (c === null) { N.ui.alert('That file could not be read.', 'Jotter', 'error'); return; }
      area.value = typeof c === 'string' ? c : JSON.stringify(c, null, 2);
      path = p;
      setDirty(false);
    }

    function openDlg() {
      pickFile(win, 'Open', p => load(p));
    }
    function save() {
      if (!path) return saveAs();
      if (!N.vfs.write(path, area.value, 'text/plain')) {
        return N.ui.alert('This file is protected and cannot be modified.', 'Jotter', 'error');
      }
      setDirty(false);
      N.sound.play('success');
    }
    function saveAs() {
      N.ui.prompt('Save as (full path or file name):',
        path || 'C:/Users/You/Documents/Untitled.txt', 'Save As').then(v => {
        if (!v || v === false) return;
        const p = v.indexOf(':') > -1 ? v : 'C:/Users/You/Documents/' + v;
        if (!N.vfs.write(p, area.value, 'text/plain')) {
          return N.ui.alert('Could not write to that location.', 'Jotter', 'error');
        }
        path = N.vfs.norm(p);
        setDirty(false);
        N.sound.play('success');
      });
    }
    function guard(fn) {
      if (!dirty) return fn();
      N.ui.dialog({
        title: 'Jotter', kind: 'ask',
        message: 'Save changes to ' + (path ? N.vfs.baseOf(path) : 'Untitled') + '?',
        buttons: [{ label: 'Cancel', value: 'cancel' }, { label: "Don't Save", value: 'no' },
                  { label: 'Save', value: 'yes', primary: true }]
      }).then(r => {
        if (r === 'cancel' || r === false) return;
        if (r === 'yes') save();
        fn();
      });
    }

    area.addEventListener('input', () => { if (!dirty) setDirty(true); else paintStatus(); });
    area.addEventListener('keyup', paintStatus);
    area.addEventListener('click', paintStatus);
    area.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = area.selectionStart;
        area.value = area.value.slice(0, s) + '    ' + area.value.slice(area.selectionEnd);
        area.selectionStart = area.selectionEnd = s + 4;
        setDirty(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') { e.preventDefault(); guard(openDlg); }
      if (e.key === 'F5') { e.preventDefault(); stamp(); }
    });

    win.onClose(w => {
      if (!dirty) return true;
      guard(() => { dirty = false; w.close(); });
      return false;
    });

    if (path) load(path); else retitle();
    setTimeout(() => area.focus(), 80);
  });

  /* ---------- shared simple file picker ---------- */
  function pickFile(parentWin, title, cb, startDir) {
    const U = N.util;
    let cwd = startDir || 'C:/Users/You/Documents';
    const w = N.wm.open({ title: title + ' — Choose a file', width: 520, height: 400,
      icon: N.apps.get('portfolio').icon, appId: 'system.dialog' });
    const root = U.el('div.app');
    w.content.appendChild(root);
    const bar = U.el('div.nj-toolbar');
    const up = U.el('button.nj-btn.small', { text: '▲ Up' });
    const crumb = U.el('div', { style: { flex: '1', fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } });
    bar.appendChild(up); bar.appendChild(crumb);
    root.appendChild(bar);
    const list = U.el('div.nj-list.grow', { style: { margin: '0', borderRadius: '0', border: '0' } });
    root.appendChild(list);
    const foot = U.el('div.nj-dialog-foot');
    const cancel = U.el('button.nj-btn', { text: 'Cancel' });
    cancel.addEventListener('click', () => w.close());
    foot.appendChild(cancel);
    root.appendChild(foot);

    up.addEventListener('click', () => { cwd = N.vfs.parentOf(cwd); paint(); });

    function paint() {
      crumb.textContent = cwd;
      list.innerHTML = '';
      N.vfs.list(cwd).forEach(f => {
        const r = U.el('div.row');
        r.appendChild(U.el('span', { text: f.type === 'dir' ? '📁' : '📄' }));
        r.appendChild(U.el('span', { text: f.name, style: { flex: '1' } }));
        r.appendChild(U.el('span', { text: f.type === 'dir' ? '' : U.bytes(f.size),
          style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } }));
        r.addEventListener('dblclick', () => {
          if (f.type === 'dir') { cwd = f.path; paint(); }
          else { cb(f.path); w.close(); }
        });
        r.addEventListener('click', () => {
          list.querySelectorAll('.row.selected').forEach(x => x.classList.remove('selected'));
          r.classList.add('selected');
        });
        list.appendChild(r);
      });
    }
    paint();
  }
  N.pickFile = pickFile;

})(window.N = window.N || {});
