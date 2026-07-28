/* ============================================================
   NENJIGRAM — Photo sharing
   McQueen Media. "Be Seen."
   The recommended feed is the way that it is for a reason.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('nenjigram', function (win) {
    win.setRect({ w: Math.max(win.rect().w, 620), h: Math.max(win.rect().h, 660) });

    const liked = N.store.get('nenjigram.liked', {});
    let tab = 'feed';

    const root = U.el('div.app');
    win.content.appendChild(root);

    const bar = U.el('div.nj-toolbar');
    bar.appendChild(U.el('div', { text: 'Nenjigram', style: {
      fontFamily: 'var(--font-display)', fontStyle: 'italic', fontWeight: '700',
      fontSize: 'var(--fs-xl)', color: 'var(--nj-cherry-2)', flex: '1'
    } }));
    ['feed', 'explore', 'profile'].forEach(t => {
      const b = U.el('button.nj-btn.small' + (t === tab ? '.primary' : ''), { text: t[0].toUpperCase() + t.slice(1) });
      b.addEventListener('click', () => { tab = t; paint(); });
      bar.appendChild(b);
    });
    root.appendChild(bar);

    const pane = U.el('div.app-pane.grow');
    root.appendChild(pane);

    function media(m) {
      const w = U.el('div.ng-media' + (m.type === 'bg' ? '.photo' : ''));
      if (m.type === 'char') {
        const img = U.el('img', { src: N.chars.img(m.id), alt: '' });
        w.appendChild(img);
      } else if (m.type === 'bg' || m.type === 'prop') {
        const img = U.el('img', { src: m.src, alt: '' });
        img.onerror = function () { this.remove(); w.appendChild(U.el('div.muted', { text: '[image unavailable]' })); };
        w.appendChild(img);
      }
      return w;
    }

    function postEl(p) {
      const c = N.chars.get(p.by);
      const el = U.el('div.ng-post');

      const head = U.el('div.ng-head');
      const av = U.el('div.av');
      av.appendChild(U.el('img', { src: N.chars.img(p.by), alt: '' }));
      head.appendChild(av);
      const who = U.el('div.who');
      who.appendChild(U.el('div.h', { text: c ? c.handle : p.by }));
      who.appendChild(U.el('div.s', { text: (c && c.role ? c.role + ' · ' : '') + U.ago(p.ts) }));
      head.appendChild(who);
      const more = U.el('div', { text: '···', style: { cursor: 'pointer', padding: '0 4px' } });
      more.addEventListener('click', e => {
        N.ui.menu(e.clientX - 130, e.clientY, [
          { label: 'View ' + (c ? c.name : p.by) + '’s profile', onClick: () => { tab = 'profile'; profileId = p.by; paint(); } },
          { label: 'Report post', onClick: () => N.ui.notify({
              title: 'Nenjigram', source: 'McQueen Media',
              message: 'Report received. McQueen Media has reviewed it and taken the action it felt was ' +
                       'appropriate, which was none.' }) },
          { label: 'Copy link', onClick: () => N.ui.notify({ title: 'Nenjigram', message: 'Link copied.', source: 'McQueen Media' }) }
        ]);
      });
      head.appendChild(more);
      el.appendChild(head);

      el.appendChild(media(p.media));

      const isLiked = !!liked[p.by + p.ts];
      const acts = U.el('div.ng-actions');
      const heart = U.el('span', { text: isLiked ? '❤️' : '🤍' });
      const likeCount = U.el('div.ng-likes', { text: (p.likes + (isLiked ? 1 : 0)).toLocaleString() + ' likes' });
      heart.addEventListener('click', () => {
        const key = p.by + p.ts;
        liked[key] = !liked[key];
        N.store.set('nenjigram.liked', liked);
        heart.textContent = liked[key] ? '❤️' : '🤍';
        likeCount.textContent = (p.likes + (liked[key] ? 1 : 0)).toLocaleString() + ' likes';
        if (liked[key]) {
          N.sound.play('click');
          heart.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 260 });
        }
      });
      acts.appendChild(heart);
      const cm = U.el('span', { text: '💬' });
      cm.addEventListener('click', () => N.ui.notify({ title: 'Nenjigram',
        message: 'Commenting is disabled on this account by McQueen Media.', source: 'Nenjigram' }));
      acts.appendChild(cm);
      acts.appendChild(U.el('span', { text: '✈️' }));
      el.appendChild(acts);
      el.appendChild(likeCount);

      if (p.cap) {
        const cap = U.el('div.ng-cap');
        cap.appendChild(U.el('span.h', { text: (c ? c.handle : p.by) + ' ' }));
        cap.appendChild(document.createTextNode(p.cap));
        el.appendChild(cap);
      }

      if (p.comments && p.comments.length) {
        const cs = U.el('div.ng-comments');
        p.comments.forEach(([who2, txt]) => {
          const line = U.el('div');
          line.appendChild(U.el('span.h', { text: N.chars.handle(who2) + ' ' }));
          line.appendChild(document.createTextNode(txt));
          cs.appendChild(line);
        });
        el.appendChild(cs);
      }
      return el;
    }

    let profileId = 'dean';

    function paint() {
      bar.querySelectorAll('.nj-btn').forEach((b, i) =>
        b.classList.toggle('primary', ['feed', 'explore', 'profile'][i] === tab));
      pane.innerHTML = '';

      if (tab === 'feed') {
        const feed = U.el('div.ng-feed');
        N.social.NENJIGRAM.slice().sort((a, b) => b.ts - a.ts).forEach(p => feed.appendChild(postEl(p)));
        feed.appendChild(U.el('div.nj-empty', {}, [
          U.el('h4', { text: 'You’re all caught up' }),
          U.el('p', { text: 'McQueen Media suggests you look at Dean McQueen’s profile again.' })
        ]));
        pane.appendChild(feed);
      }

      else if (tab === 'explore') {
        const wrap = U.el('div', { style: { padding: '14px' } });
        wrap.appendChild(U.el('div', { text: 'Suggested for you', style: { fontWeight: '700', marginBottom: '10px' } }));
        const grid = U.el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(110px,1fr))', gap: '8px' } });
        N.chars.list().filter(c => c.handle).forEach(c => {
          const card = U.el('div', { style: {
            background: '#fff', border: '1px solid var(--nj-silver)', borderRadius: 'var(--r-md)',
            padding: '12px 8px', textAlign: 'center', cursor: 'pointer', boxShadow: 'var(--sh-1)'
          } });
          card.appendChild(U.el('img', { src: c.img, alt: '',
            style: { width: '58px', height: '58px', objectFit: 'contain' } }));
          card.appendChild(U.el('div', { text: c.handle, style: { fontSize: 'var(--fs-sm)', fontWeight: '700', marginTop: '5px' } }));
          card.appendChild(U.el('div', { text: c.role || '', style: { fontSize: 'var(--fs-xs)', color: 'var(--nj-text-dim)' } }));
          card.addEventListener('click', () => { profileId = c.id; tab = 'profile'; paint(); });
          grid.appendChild(card);
        });
        wrap.appendChild(grid);
        pane.appendChild(wrap);
      }

      else {
        const c = N.chars.get(profileId) || N.chars.get('dean');
        const wrap = U.el('div', { style: { padding: '18px' } });
        const head = U.el('div', { style: { display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '18px' } });
        const pic = U.el('div', { style: {
          width: '94px', height: '94px', flex: '0 0 94px', borderRadius: '50%',
          background: 'linear-gradient(180deg,#fff,#e0ecf6)', border: '3px solid #fff',
          boxShadow: '0 0 0 2px var(--nj-cherry-2), var(--sh-2)',
          display: 'grid', placeItems: 'center', overflow: 'hidden'
        } });
        pic.appendChild(U.el('img', { src: c.img, alt: '', style: { width: '82%', height: '82%', objectFit: 'contain' } }));
        head.appendChild(pic);
        const meta = U.el('div', { style: { flex: '1' } });
        meta.appendChild(U.el('div', { text: c.handle, style: { fontSize: 'var(--fs-xl)', fontWeight: '700' } }));
        meta.appendChild(U.el('div', { text: c.name + (c.object ? ' · ' + c.object : ''), style: { color: 'var(--nj-text-dim)', fontSize: 'var(--fs-md)' } }));
        const posts = N.social.NENJIGRAM.filter(p => p.by === c.id);
        const seed = U.hash(c.id);
        meta.appendChild(U.el('div', { style: { display: 'flex', gap: '18px', marginTop: '8px', fontSize: 'var(--fs-md)' },
          html: '<b>' + posts.length + '</b> posts &nbsp; <b>' + (seed % 4000 + 40).toLocaleString() +
                '</b> followers &nbsp; <b>' + (seed % 300 + 12) + '</b> following' }));
        head.appendChild(meta);
        wrap.appendChild(head);

        if (c.bio) wrap.appendChild(U.el('div', { text: c.bio, style: { fontSize: 'var(--fs-md)', lineHeight: '1.6', marginBottom: '16px' } }));
        if (c.traits) {
          const t = U.el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '18px' } });
          c.traits.forEach(x => t.appendChild(U.el('span.nj-badge.grey', { text: x })));
          wrap.appendChild(t);
        }

        wrap.appendChild(U.el('div.nj-sep'));
        if (posts.length) {
          const feed = U.el('div.ng-feed', { style: { padding: '10px 0' } });
          posts.forEach(p => feed.appendChild(postEl(p)));
          wrap.appendChild(feed);
        } else {
          wrap.appendChild(U.el('div.nj-empty', {}, [
            U.el('img.art', { src: c.img, alt: '' }),
            U.el('h4', { text: 'No posts yet' }),
            U.el('p', { text: c.name + ' has not posted anything. This is either restraint or a warning sign, ' +
              'and in Nenjac City it is rarely the first one.' })
          ]));
        }
        pane.appendChild(wrap);
      }
    }

    paint();
  });

})(window.N = window.N || {});
