/* ============================================================
   FOOLSCAP — Word processor
   Papercut Software. "Put It In Writing."
   Eleven versions. No feature nobody asked for.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('foolscap', function (win, args) {
    let path = args.path || null;
    let dirty = false;

    win.setRect({ w: Math.max(win.rect().w, 800), h: Math.max(win.rect().h, 560) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    const page = U.el('div.fs-page', { contenteditable: 'true', spellcheck: 'false' });

    root.appendChild(N.ui.menubar([
      { label: 'File', items: () => [
        { label: 'New', accel: 'Ctrl+N', onClick: () => guard(() => { path = null; page.innerHTML = '<p><br></p>'; setDirty(false); }) },
        { label: 'Open…', accel: 'Ctrl+O', onClick: () => guard(() => N.pickFile(win, 'Open', load)) },
        '-',
        { label: 'Save', accel: 'Ctrl+S', onClick: save },
        { label: 'Save As…', onClick: saveAs },
        '-',
        { label: 'Word Count', onClick: wordCount },
        { label: 'Close', onClick: () => win.close() }
      ] },
      { label: 'Edit', items: () => [
        { label: 'Undo', accel: 'Ctrl+Z', onClick: () => cmd('undo') },
        { label: 'Redo', accel: 'Ctrl+Y', onClick: () => cmd('redo') },
        '-',
        { label: 'Cut', onClick: () => cmd('cut') },
        { label: 'Copy', onClick: () => cmd('copy') },
        { label: 'Select All', accel: 'Ctrl+A', onClick: () => cmd('selectAll') }
      ] },
      { label: 'Format', items: () => [
        { label: 'Bold', accel: 'Ctrl+B', onClick: () => cmd('bold') },
        { label: 'Italic', accel: 'Ctrl+I', onClick: () => cmd('italic') },
        { label: 'Underline', accel: 'Ctrl+U', onClick: () => cmd('underline') },
        '-',
        { label: 'Bulleted List', onClick: () => cmd('insertUnorderedList') },
        { label: 'Numbered List', onClick: () => cmd('insertOrderedList') },
        '-',
        { label: 'Align Left', onClick: () => cmd('justifyLeft') },
        { label: 'Align Centre', onClick: () => cmd('justifyCenter') },
        { label: 'Align Right', onClick: () => cmd('justifyRight') },
        '-',
        { label: 'Clear Formatting', onClick: () => cmd('removeFormat') }
      ] },
      { label: 'Insert', items: () => [
        { label: 'Date', onClick: () => insertText(new Date().toLocaleDateString()) },
        { label: 'Horizontal Rule', onClick: () => cmd('insertHorizontalRule') },
        { label: 'Page Break (decorative)', onClick: () => insertHTML('<hr style="border:0;border-top:2px dashed #bbb;margin:26px 0">') }
      ] },
      { label: 'Help', items: [
        { label: 'About Foolscap', onClick: about }
      ] }
    ]));

    /* ---------- toolbar ---------- */
    const tb = U.el('div.nj-toolbar');
    const fontSel = U.el('select.nj-select', { style: { width: '132px' } });
    [['Georgia, serif', 'Foolscap Serif'], ['"Trebuchet MS", sans-serif', 'Foolscap Sans'],
     ['"Lucida Console", monospace', 'Foolscap Mono'], ['Tahoma, sans-serif', 'Sandbar Classic']]
      .forEach(([v, l]) => fontSel.appendChild(U.el('option', { value: v, text: l })));
    fontSel.addEventListener('change', () => { page.style.fontFamily = fontSel.value; markDirty(); });

    const sizeSel = U.el('select.nj-select', { style: { width: '68px' } });
    [11, 13, 15, 17, 20, 24, 30].forEach(s => {
      const o = U.el('option', { value: s, text: s + 'pt' });
      if (s === 15) o.selected = true;
      sizeSel.appendChild(o);
    });
    sizeSel.addEventListener('change', () => { page.style.fontSize = sizeSel.value + 'px'; markDirty(); });

    tb.appendChild(fontSel); tb.appendChild(sizeSel);
    tb.appendChild(U.el('div.divider'));
    [['B', 'bold', 'Bold', '700'], ['I', 'italic', 'Italic', null], ['U', 'underline', 'Underline', null]]
      .forEach(([g, c, t, w]) => {
        const b = U.el('button.nj-btn.small.icon', { text: g,
          style: { fontWeight: w || '400', fontStyle: c === 'italic' ? 'italic' : 'normal',
                   textDecoration: c === 'underline' ? 'underline' : 'none', minWidth: '26px' } });
        b.addEventListener('click', () => cmd(c));
        N.ui.tip(b, t);
        tb.appendChild(b);
      });
    tb.appendChild(U.el('div.divider'));
    [['◧', 'justifyLeft', 'Align left'], ['▣', 'justifyCenter', 'Centre'], ['◨', 'justifyRight', 'Align right'],
     ['•', 'insertUnorderedList', 'Bulleted list'], ['1.', 'insertOrderedList', 'Numbered list']]
      .forEach(([g, c, t]) => {
        const b = U.el('button.nj-btn.small.icon', { text: g });
        b.addEventListener('click', () => cmd(c));
        N.ui.tip(b, t);
        tb.appendChild(b);
      });
    tb.appendChild(U.el('div.divider'));
    const colour = U.el('input', { type: 'color', value: '#1a1a1a',
      style: { width: '26px', height: '24px', padding: '0', border: '1px solid var(--nj-steel)',
               borderRadius: 'var(--r-sm)', cursor: 'pointer', background: 'none' } });
    colour.addEventListener('input', () => cmd('foreColor', colour.value));
    N.ui.tip(colour, 'Text colour');
    tb.appendChild(colour);
    tb.appendChild(U.el('div.nj-spacer'));
    const saveBtn = U.el('button.nj-btn.small.primary', { text: 'Save' });
    saveBtn.addEventListener('click', save);
    tb.appendChild(saveBtn);
    root.appendChild(tb);
    root.appendChild(U.el('div.fs-ruler'));

    const shell = U.el('div.fs-shell.grow');
    shell.appendChild(page);
    root.appendChild(shell);

    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    function cmd(c, v) {
      page.focus();
      try { document.execCommand(c, false, v || null); } catch (e) {}
      markDirty();
    }
    function insertText(t) { page.focus(); try { document.execCommand('insertText', false, t); } catch (e) {} markDirty(); }
    function insertHTML(h) { page.focus(); try { document.execCommand('insertHTML', false, h); } catch (e) {} markDirty(); }

    function markDirty() { if (!dirty) setDirty(true); else paintStatus(); }
    function setDirty(d) {
      dirty = d;
      win.setTitle((d ? '*' : '') + (path ? N.vfs.baseOf(path) : 'Document 1') + ' — Foolscap');
      paintStatus();
    }
    function stats() {
      const text = page.innerText.replace(/\s+/g, ' ').trim();
      const words = text ? text.split(' ').length : 0;
      return { words, chars: page.innerText.length, text };
    }
    function paintStatus() {
      const s = stats();
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: s.words + ' words' }));
      status.appendChild(U.el('div.cell', { text: s.chars + ' characters' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Papercut Software · Foolscap ' + N.apps.get('foolscap').version }));
    }
    function wordCount() {
      const s = stats();
      N.ui.dialog({
        title: 'Word Count', kind: 'info', width: 360, height: 230,
        heading: 'Word Count',
        message: 'Words: ' + s.words + '\nCharacters: ' + s.chars +
                 '\nCharacters (no spaces): ' + s.text.replace(/ /g, '').length +
                 '\nParagraphs: ' + Math.max(1, page.querySelectorAll('p,div').length),
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    function load(p) {
      const c = N.vfs.read(p);
      if (c === null) return N.ui.alert('That document could not be opened.', 'Foolscap', 'error');
      // .doc files store HTML; plain text gets wrapped
      const isHtml = /^\s*</.test(String(c));
      page.innerHTML = isHtml ? c : '<p>' + U.esc(String(c)).replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
      path = p;
      setDirty(false);
    }
    function save() {
      if (!path) return saveAs();
      if (!N.vfs.write(path, page.innerHTML, 'application/x-papercut-doc')) {
        return N.ui.alert('This document is protected and cannot be saved.', 'Foolscap', 'error');
      }
      setDirty(false);
      N.sound.play('success');
    }
    function saveAs() {
      N.ui.prompt('Save document as:', path || 'C:/Users/You/Documents/Document 1.doc', 'Save As').then(v => {
        if (!v || v === false) return;
        const p = v.indexOf(':') > -1 ? v : 'C:/Users/You/Documents/' + v;
        if (!N.vfs.write(p, page.innerHTML, 'application/x-papercut-doc')) {
          return N.ui.alert('Could not write to that location.', 'Foolscap', 'error');
        }
        path = N.vfs.norm(p);
        setDirty(false);
        N.sound.play('success');
      });
    }
    function guard(fn) {
      if (!dirty) return fn();
      N.ui.dialog({
        title: 'Foolscap', kind: 'ask',
        message: 'Save changes to ' + (path ? N.vfs.baseOf(path) : 'Document 1') + '?',
        buttons: [{ label: 'Cancel', value: 'cancel' }, { label: "Don't Save", value: 'no' },
                  { label: 'Save', value: 'yes', primary: true }]
      }).then(r => {
        if (r === 'cancel' || r === false) return;
        if (r === 'yes') save();
        fn();
      });
    }
    function about() {
      N.ui.dialog({
        title: 'About Foolscap', kind: 'info', width: 470, height: 330,
        icon: N.apps.get('foolscap').icon,
        heading: 'Foolscap ' + N.apps.get('foolscap').version,
        message: N.apps.get('foolscap').desc,
        detail: '© Papercut Software, Suite 2, above a laundromat, Nenjac City. ' +
                'Papercut Software would like to thank the three of you.',
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    page.addEventListener('input', markDirty);
    page.addEventListener('keyup', paintStatus);
    page.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') { e.preventDefault(); guard(() => N.pickFile(win, 'Open', load)); }
    });

    win.onClose(w => {
      if (!dirty) return true;
      guard(() => { dirty = false; w.close(); });
      return false;
    });

    if (path) load(path);
    else { page.innerHTML = '<p><br></p>'; setDirty(false); }
    setTimeout(() => page.focus(), 90);
  });

})(window.N = window.N || {});
