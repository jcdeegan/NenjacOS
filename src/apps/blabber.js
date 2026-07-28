/* ============================================================
   BLABBER — Group chat
   Molougney Microsystems.
   No moderation tools. Molougney has never read a single message
   sent through it and intends to keep it that way.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('blabber', function (win, args) {
    win.setRect({ w: Math.max(win.rect().w, 820), h: Math.max(win.rect().h, 580) });

    let channelId = args.channel || 'theater';
    const userMsgs = N.store.get('blabber.messages', {});

    const root = U.el('div.app');
    win.content.appendChild(root);

    const main = U.el('div.app-main.grow');
    const side = U.el('div.app-side');
    const col = U.el('div.col.grow');
    main.appendChild(side); main.appendChild(col);
    root.appendChild(main);

    const header = U.el('div.nj-toolbar');
    col.appendChild(header);
    const feed = U.el('div.app-pane.scroll-y.grow');
    col.appendChild(feed);
    const compose = U.el('div.bb-compose');
    const input = U.el('input.nj-input', { placeholder: 'Message…', style: { flex: '1' } });
    const send = U.el('button.nj-btn.primary', { text: 'Send' });
    compose.appendChild(input); compose.appendChild(send);
    col.appendChild(compose);

    function channel() { return N.social.BLABBER_CHANNELS.find(c => c.id === channelId) || N.social.BLABBER_CHANNELS[0]; }

    function paintSide() {
      side.innerHTML = '';
      side.appendChild(U.el('div.sec', { text: 'Channels' }));
      N.social.BLABBER_CHANNELS.forEach(c => {
        const it = U.el('div.item' + (c.id === channelId ? '.active' : ''));
        it.appendChild(U.el('div.ic', { text: '#' }));
        it.appendChild(U.el('div.n', { text: c.name }));
        it.addEventListener('click', () => { channelId = c.id; paint(); });
        side.appendChild(it);
      });

      side.appendChild(U.el('div.sec', { text: 'Online' }));
      const ch = channel();
      const who = [];
      ch.messages.forEach(m => { if (who.indexOf(m[0]) < 0) who.push(m[0]); });
      (userMsgs[channelId] || []).forEach(() => {});
      who.forEach(id => {
        const c = N.chars.get(id);
        if (!c) return;
        const it = U.el('div.item');
        const ic = U.el('div.ic');
        ic.appendChild(U.el('img', { src: c.img, alt: '' }));
        it.appendChild(ic);
        it.appendChild(U.el('div.n', { text: c.name }));
        it.appendChild(U.el('span', { text: '●', style: { color: 'var(--nj-grass-2)', fontSize: '9px' } }));
        it.addEventListener('click', () => showProfile(c));
        side.appendChild(it);
      });
    }

    function showProfile(c) {
      N.ui.dialog({
        title: c.name, kind: 'info', width: 420, height: 300,
        icon: c.img,
        heading: c.name + '  ·  @' + c.handle,
        message: (c.object ? 'Is: ' + c.object + '\n' : '') +
                 (c.role ? 'Role: ' + c.role + '\n\n' : '\n') + (c.bio || ''),
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    function deleteMine(ts) {
      userMsgs[channelId] = (userMsgs[channelId] || []).filter(m => m.ts !== ts);
      N.store.set('blabber.messages', userMsgs);
      paintFeedWithReplies();
    }

    function doSend() {
      const text = input.value.trim();
      if (!text) return;
      userMsgs[channelId] = userMsgs[channelId] || [];
      userMsgs[channelId].push({ ts: Date.now(), text });
      N.store.set('blabber.messages', userMsgs);
      input.value = '';
      paintFeed();
      N.sound.play('click');

      // somebody usually answers
      const ch = channel();
      const cast = { theater: ['starr', 'spencer', 'cas', 'elea', 'deegs', 'warren', 'nerd'],
                     general: ['chief', 'mccormack', 'monoleg', 'mayor'],
                     morelli: ['tony', 'lorenzo', 'gianni', 'valentina'] }[ch.id] || ['starr'];
      const replies = {
        starr: ['YOOO', 'thats so real', 'ok but hear me out', 'i love that for you!!', 'no because youre SO right'],
        spencer: ['real', 'brother', 'gm ballsacks', 'W', 'crazy work'],
        cas: ['yooo peak', 'nah thats fire', 'im down', 'bet'],
        elea: ['ok but is that a good idea', 'genuinely asking', 'we are not doing that', 'i need a drink'],
        deegs: ['haha yeah', 'totally normal', 'im not gonna respond to that', 'anyway'],
        warren: ['No.', 'Rehearsal is Thursday.', 'I do not care.', 'Bring a pencil.'],
        nerd: ['Actually, that is incorrect.', 'I have attached a correction.', 'Statistically that is unlikely.'],
        chief: ['NOTED, CITIZEN.', 'I am writing this down.', 'ATTENTION.', 'Do not make me come down there.'],
        mccormack: ['Please use official channels.', 'I will look into it.', 'I cannot help with that.'],
        monoleg: ['sure', 'why not', 'i am going to log off'],
        mayor: ['As Mayor, I support this.', 'I am the Mayor.'],
        tony: ['Nothing illegal is discussed here.', 'I am a very busy man.'],
        lorenzo: ['YEAH!! ON IT!!', 'yeah!! whatever you said!!'],
        gianni: ['That was great. Really. You did… fine.'],
        valentina: ['This is a group chat. Think about that.']
      };
      setTimeout(() => {
        if (win.closed) return;
        const who = U.pick(cast);
        const pool = replies[who] || ['real'];
        // stored with a `who` field so it renders as that character, not as you
        userMsgs[channelId].push({ ts: Date.now(), text: U.pick(pool), who: who });
        N.store.set('blabber.messages', userMsgs);
        paintFeedWithReplies();
      }, 900 + Math.random() * 1600);
    }

    // replies from characters are stored with a `who` field
    function paintFeedWithReplies() {
      const ch = channel();
      header.innerHTML = '';
      header.appendChild(U.el('div', { text: '# ' + ch.name, style: { fontWeight: '700', fontSize: 'var(--fs-lg)' } }));
      header.appendChild(U.el('div', { text: ch.topic,
        style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)', flex: '1' } }));
      win.setTitle('#' + ch.name + ' — Blabber');
      feed.innerHTML = '';
      const all = ch.messages.map(m => ({ who: m[0], ts: m[1], text: m[2] }))
        .concat((userMsgs[channelId] || []).map(m => m.who
          ? { who: m.who, ts: m.ts, text: m.text }
          : { who: 'you', ts: m.ts, text: m.text, mine: true }))
        .sort((a, b) => a.ts - b.ts);
      let lastWho = null, lastTs = 0;
      all.forEach(m => {
        const cont = m.who === lastWho && (m.ts - lastTs) < 600000;
        const el = U.el('div.bb-msg' + (cont ? '.cont' : ''));
        const av = U.el('div.av');
        if (!cont) av.appendChild(U.el('img', { src: m.mine ? N.users.current().avatar : N.chars.img(m.who), alt: '' }));
        el.appendChild(av);
        const bd = U.el('div.bd');
        if (!cont) {
          const hd = U.el('div.hd');
          hd.appendChild(U.el('div.n', { text: m.mine ? N.users.current().name : N.chars.name(m.who) }));
          hd.appendChild(U.el('div.t', { text: U.ago(m.ts) }));
          bd.appendChild(hd);
        }
        bd.appendChild(U.el('div.tx', { text: m.text }));
        el.appendChild(bd);
        feed.appendChild(el);
        lastWho = m.who; lastTs = m.ts;
      });
      feed.scrollTop = feed.scrollHeight;
    }

    send.addEventListener('click', doSend);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') doSend(); });

    function paint() { paintSide(); paintFeedWithReplies(); }
    paint();
    setTimeout(() => input.focus(), 80);
  });

})(window.N = window.N || {});
