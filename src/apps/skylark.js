/* ============================================================
   SKYLARK — Web browser
   Molougney Microsystems. Bundled with the operating system in
   a manner currently the subject of a municipal inquiry.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('skylark', function (win, args) {
    const tabs = [];
    let active = 0;

    win.setRect({ w: Math.max(win.rect().w, 900), h: Math.max(win.rect().h, 620) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    const tabBar = U.el('div.sk-tabs');
    root.appendChild(tabBar);

    const chrome = U.el('div.sk-chrome');
    const bBack = U.el('button.nj-btn.small.icon', { text: '◀' });
    const bFwd = U.el('button.nj-btn.small.icon', { text: '▶' });
    const bReload = U.el('button.nj-btn.small.icon', { text: '↻' });
    const bHome = U.el('button.nj-btn.small.icon', { text: '⌂' });
    const urlBox = U.el('div.sk-url');
    const lock = U.el('span.lock', { text: '🔒' });
    const urlInput = U.el('input', { spellcheck: 'false', autocomplete: 'off' });
    urlBox.appendChild(lock); urlBox.appendChild(urlInput);
    const bStar = U.el('button.nj-btn.small.icon', { text: '☆' });
    chrome.appendChild(bBack); chrome.appendChild(bFwd); chrome.appendChild(bReload); chrome.appendChild(bHome);
    chrome.appendChild(urlBox); chrome.appendChild(bStar);
    root.appendChild(chrome);

    /* bookmarks bar */
    const marks = U.el('div', { style: {
      display: 'flex', gap: '3px', padding: '4px 8px', fontSize: 'var(--fs-sm)',
      background: 'linear-gradient(180deg,#f4f9fd,#e4eef7)', borderBottom: '1px solid var(--nj-silver)',
      overflowX: 'auto', flex: '0 0 auto'
    } });
    [['wondex.nj', 'Wondex'], ['nenjacwiki.nj', 'Wiki'], ['nenjacnews.nj', 'Herald'],
     ['nenjactheater.nj', 'Theater'], ['ncpd.nj', 'NCPD'], ['molougney.nj', 'Molougney'],
     ['nenjacboards.nj', 'Boards'], ['nenjacweather.nj', 'Weather'], ['oregano.nj', 'Oregano']]
      .forEach(([u, l]) => {
        const b = U.el('div', { text: l, style: { padding: '2px 9px', borderRadius: 'var(--r-sm)', cursor: 'pointer', whiteSpace: 'nowrap' } });
        b.addEventListener('mouseenter', () => b.style.background = 'rgba(255,255,255,.9)');
        b.addEventListener('mouseleave', () => b.style.background = '');
        b.addEventListener('click', () => navigate(u));
        marks.appendChild(b);
      });
    root.appendChild(marks);

    const view = U.el('div.sk-view.grow');
    root.appendChild(view);

    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    /* ---------- tab model ---------- */
    function newTab(url, focus) {
      const t = { url: url || 'wondex.nj', title: 'New Tab', history: [], hIndex: -1 };
      tabs.push(t);
      if (focus !== false) active = tabs.length - 1;
      navigate(t.url, true);
      return t;
    }
    function cur() { return tabs[active]; }

    function paintTabs() {
      tabBar.innerHTML = '';
      tabs.forEach((t, i) => {
        const el = U.el('div.sk-tab' + (i === active ? '.active' : ''));
        el.appendChild(U.el('div.t', { text: t.title }));
        if (tabs.length > 1) {
          const x = U.el('div.x', { text: '×' });
          x.addEventListener('click', e => {
            e.stopPropagation();
            tabs.splice(i, 1);
            if (active >= tabs.length) active = tabs.length - 1;
            paintTabs(); render();
          });
          el.appendChild(x);
        }
        el.addEventListener('click', () => { active = i; paintTabs(); render(); });
        tabBar.appendChild(el);
      });
      const plus = U.el('div.sk-tab', { text: '+', style: { padding: '5px 12px', fontWeight: '700' } });
      plus.addEventListener('click', () => { newTab('wondex.nj'); paintTabs(); });
      tabBar.appendChild(plus);
    }

    /* ---------- navigation ---------- */
    function navigate(url, isNew) {
      const t = cur();
      if (!t) return;
      const clean = String(url).trim();
      if (!clean) return;

      // treat plain words as a Wondex search
      const looksLikeUrl = /\.[a-z]{2,}/i.test(clean) || clean.indexOf('?') > -1;
      const target = looksLikeUrl ? clean : 'wondex.nj?search=' + encodeURIComponent(clean);

      t.history.splice(t.hIndex + 1);
      t.history.push(target);
      t.hIndex = t.history.length - 1;
      t.url = target;
      render();
    }

    function render() {
      const t = cur();
      if (!t) { view.innerHTML = ''; return; }
      const res = N.web.visit(t.url);
      t.title = res.title;
      view.innerHTML = res.html;
      view.scrollTop = 0;
      urlInput.value = t.url;
      win.setTitle(res.title + ' — Skylark');
      bBack.disabled = t.hIndex <= 0;
      bFwd.disabled = t.hIndex >= t.history.length - 1;
      paintTabs();
      wireLinks();
      paintStatus();

      // discovering the conspiracy site is worth marking
      if (t.url.indexOf('thetruth.nj') === 0) N.settings.unlock('web_thetruth');
      if (t.url.indexOf('starrpower.nj') === 0) N.settings.unlock('web_starrpower');
    }

    function wireLinks() {
      view.querySelectorAll('[data-go]').forEach(a => {
        a.addEventListener('click', e => { e.preventDefault(); navigate(a.dataset.go); });
      });
      view.querySelectorAll('form[data-search]').forEach(f => {
        f.addEventListener('submit', e => {
          e.preventDefault();
          const q = f.querySelector('input[name="q"]');
          navigate('wondex.nj?search=' + encodeURIComponent(q ? q.value : ''));
        });
      });
    }

    function paintStatus() {
      const t = cur();
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: 'Done' }));
      status.appendChild(U.el('div.cell', { text: (t ? t.url : '') }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Skylark ' + N.apps.get('skylark').version }));
    }

    bBack.addEventListener('click', () => { const t = cur(); if (t.hIndex > 0) { t.hIndex--; t.url = t.history[t.hIndex]; render(); } });
    bFwd.addEventListener('click', () => { const t = cur(); if (t.hIndex < t.history.length - 1) { t.hIndex++; t.url = t.history[t.hIndex]; render(); } });
    bReload.addEventListener('click', () => { render(); N.sound.play('click'); });
    bHome.addEventListener('click', () => navigate('wondex.nj'));
    bStar.addEventListener('click', () => N.ui.notify({
      title: 'Skylark', source: 'Molougney Microsystems',
      message: 'Bookmarked. Skylark bookmarks are stored on the Nenjac internet, which has eleven ' +
               'websites, so this is largely ceremonial.',
      icon: N.apps.get('skylark').icon
    }));

    urlInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') navigate(urlInput.value);
    });
    urlInput.addEventListener('focus', () => urlInput.select());

    win.el.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 't') { e.preventDefault(); newTab('wondex.nj'); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'l') { e.preventDefault(); urlInput.focus(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'r') { e.preventDefault(); render(); }
    });

    view.addEventListener('contextmenu', e => {
      e.preventDefault();
      N.ui.menu(e.clientX, e.clientY, [
        { label: 'Back', disabled: bBack.disabled, onClick: () => bBack.click() },
        { label: 'Forward', disabled: bFwd.disabled, onClick: () => bFwd.click() },
        { label: 'Reload', onClick: () => render() },
        '-',
        { label: 'Open Wondex', onClick: () => navigate('wondex.nj') },
        { label: 'View Page Source', onClick: () => N.ui.alert(
          'Skylark does not include a source viewer.\n\nMolougney Microsystems removed it in version 6 ' +
          'after a user read the source of a municipal website and had to be spoken to.',
          'Skylark', 'info') }
      ]);
    });

    newTab(args.url || 'wondex.nj');
    paintTabs();
  });

})(window.N = window.N || {});
