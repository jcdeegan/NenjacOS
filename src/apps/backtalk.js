/* ============================================================
   BACKTALK — Command shell
   Molougney Microsystems.
   Named by an engineer who has since left the company and asked
   not to be contacted.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('backtalk', function (win, args) {
    let cwd = args.path && N.vfs.isDir(args.path) ? args.path : 'C:/Users/You';
    const hist = N.store.get('backtalk.history', []);
    let hIdx = hist.length;

    win.setRect({ w: Math.max(win.rect().w, 720), h: Math.max(win.rect().h, 460) });
    win.setTitle('Backtalk');

    const term = U.el('div.bt');
    win.content.appendChild(term);
    win.content.style.background = '#0b1520';

    function out(text, cls) {
      const l = U.el('div.ln' + (cls ? '.' + cls : ''));
      l.textContent = text;
      term.appendChild(l);
      term.scrollTop = term.scrollHeight;
      return l;
    }
    function outHTML(html) {
      const l = U.el('div.ln', { html });
      term.appendChild(l);
      term.scrollTop = term.scrollHeight;
    }

    /* ---------- banner ---------- */
    out('Backtalk ' + N.apps.get('backtalk').version + ' — Molougney Microsystems', 'hi');
    out('NenjacOS ' + N.lore.SYSTEM.version + ' "' + N.lore.SYSTEM.codename + '" build ' + N.lore.SYSTEM.build, 'dim');
    out('');
    out("Type 'help' for a list of commands. Type 'exit' to leave.", 'dim');
    out('');

    /* ---------- prompt ---------- */
    let input;
    function newPrompt() {
      const line = U.el('div.bt-line');
      line.appendChild(U.el('span.bt-prompt', { text: cwd + '>' }));
      input = U.el('input.bt-input', { spellcheck: 'false', autocomplete: 'off' });
      line.appendChild(input);
      term.appendChild(line);
      term.scrollTop = term.scrollHeight;
      input.focus();

      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          const cmd = input.value;
          const frozen = U.el('div.bt-line');
          frozen.appendChild(U.el('span.bt-prompt', { text: cwd + '>' }));
          frozen.appendChild(U.el('span', { text: cmd }));
          line.replaceWith(frozen);
          if (cmd.trim()) {
            hist.push(cmd);
            if (hist.length > 120) hist.shift();
            N.store.set('backtalk.history', hist);
          }
          hIdx = hist.length;
          run(cmd);
          if (!win.closed) newPrompt();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (hIdx > 0) { hIdx--; input.value = hist[hIdx] || ''; }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (hIdx < hist.length - 1) { hIdx++; input.value = hist[hIdx] || ''; }
          else { hIdx = hist.length; input.value = ''; }
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const parts = input.value.split(/\s+/);
          const frag = parts[parts.length - 1] || '';
          const cands = N.vfs.list(cwd).map(f => f.name).filter(n => n.toLowerCase().indexOf(frag.toLowerCase()) === 0);
          if (cands.length === 1) { parts[parts.length - 1] = cands[0]; input.value = parts.join(' '); }
          else if (cands.length > 1) { out(cands.join('   '), 'dim'); }
        } else if (e.ctrlKey && e.key === 'l') {
          e.preventDefault();
          term.innerHTML = ''; newPrompt();
        }
      });
    }

    term.addEventListener('mousedown', e => {
      if (window.getSelection().toString()) return;
      setTimeout(() => input && input.focus(), 0);
    });

    /* ============================================================
       COMMANDS
       ============================================================ */
    const CMDS = {
      help() {
        out('');
        out('FILES', 'hi');
        [['dir, ls', 'list the current directory'],
         ['cd <path>', 'change directory'],
         ['type, cat <file>', 'print a file'],
         ['echo <text> > <file>', 'write text to a file'],
         ['mkdir <name>', 'create a directory'],
         ['del, rm <file>', 'delete a file'],
         ['find <text>', 'search filenames'],
         ['tree', 'show the directory tree']].forEach(p => out('  ' + p[0].padEnd(22) + p[1]));
        out('');
        out('SYSTEM', 'hi');
        [['ver', 'version information'],
         ['sysinfo', 'hardware summary'],
         ['dmesg', 'kernel log'],
         ['ps', 'running programs'],
         ['open <app>', 'launch a program'],
         ['apps', 'list installed programs'],
         ['theme <name>', 'change the theme'],
         ['vol <0-100>', 'set volume'],
         ['cls, clear', 'clear the screen'],
         ['exit', 'close Backtalk']].forEach(p => out('  ' + p[0].padEnd(22) + p[1]));
        out('');
        out('OTHER', 'hi');
        [['who', 'who is on this machine'],
         ['whoami', 'who you are'],
         ['date, time', 'the current time'],
         ['fortune', 'a thought from Nenjac City'],
         ['neofetch', 'system summary, decoratively']].forEach(p => out('  ' + p[0].padEnd(22) + p[1]));
        out('');
        out('There are more commands than this list. There always are.', 'dim');
        out('');
      },

      dir: () => listDir(), ls: () => listDir(),
      cd(a) {
        if (!a) { out(cwd); return; }
        const target = a === '..' ? N.vfs.parentOf(cwd)
          : (a.indexOf(':') > -1 ? a : N.vfs.join(cwd, a));
        if (!N.vfs.isDir(target)) return out('The system cannot find the path specified: ' + a, 'err');
        cwd = N.vfs.norm(target);
      },
      type: (a) => catFile(a), cat: (a) => catFile(a),
      echo(a) {
        const m = a.match(/^(.*?)\s*>\s*(\S+)$/);
        if (m) {
          const p = m[2].indexOf(':') > -1 ? m[2] : N.vfs.join(cwd, m[2]);
          if (N.vfs.write(p, m[1].replace(/^["']|["']$/g, ''))) out('Written to ' + p, 'ok');
          else out('Access denied.', 'err');
        } else out(a);
      },
      mkdir(a) {
        if (!a) return out('Usage: mkdir <name>', 'err');
        const ok = N.vfs.mkdir(N.vfs.join(cwd, a));
        out(ok ? 'Created ' + a : 'Could not create ' + a, ok ? 'ok' : 'err');
      },
      del: (a) => rmFile(a), rm: (a) => rmFile(a),
      find(a) {
        if (!a) return out('Usage: find <text>', 'err');
        const r = N.vfs.find(a, 'C:/', 40);
        if (!r.length) return out('No matches.', 'dim');
        r.forEach(f => out('  ' + (f.type === 'dir' ? '<DIR> ' : '      ') + f.path));
        out(r.length + ' match(es).', 'dim');
      },
      tree() {
        (function walk(p, depth, prefix) {
          if (depth > 3) return;
          const items = N.vfs.list(p);
          items.forEach((f, i) => {
            const last = i === items.length - 1;
            out(prefix + (last ? '└── ' : '├── ') + f.name, f.type === 'dir' ? 'acc' : '');
            if (f.type === 'dir') walk(f.path, depth + 1, prefix + (last ? '    ' : '│   '));
          });
        })(cwd, 0, '');
      },

      ver() {
        out(N.lore.SYSTEM.name + ' ' + N.lore.SYSTEM.version + ' "' + N.lore.SYSTEM.codename + '"', 'hi');
        out('Build ' + N.lore.SYSTEM.build);
        out(N.lore.SYSTEM.copyright, 'dim');
      },
      sysinfo() {
        const h = N.lore.HARDWARE;
        out('');
        [['Model', h.model], ['Processor', h.cpu], ['Graphics', h.gpu],
         ['Memory', (h.ram / 1024) + ' GB'], ['Disk C:', h.disk.label + ' ' + h.disk.total + ' GB'],
         ['Disk D:', h.disk2.label + ' ' + h.disk2.total + ' GB'],
         ['Network', h.net], ['BIOS', h.bios], ['Serial', h.serial]]
          .forEach(p => out('  ' + p[0].padEnd(12) + ' : ' + p[1]));
        out('');
      },
      dmesg() {
        N.getLog().slice(-30).forEach(e =>
          out('[' + new Date(e.t).toLocaleTimeString() + '] ' + e.src + ': ' + e.msg,
            e.level === 'warn' ? 'warn' : e.level === 'error' ? 'err' : 'dim'));
      },
      ps() {
        const wins = N.wm.list().filter(w => !w.closed);
        if (!wins.length) return out('No programs running.', 'dim');
        out('  PID   PROGRAM              TITLE', 'hi');
        wins.forEach((w, i) => {
          const a = N.apps.get(w.appId);
          out('  ' + String(1400 + i * 7).padEnd(6) + (a ? a.name : w.appId || '—').padEnd(21) + w.title);
        });
      },
      open(a) {
        if (!a) return out('Usage: open <app>', 'err');
        const id = a.toLowerCase().replace(/\s+/g, '');
        const app = N.apps.get(id) || N.apps.list().find(x => x.name.toLowerCase().replace(/\s+/g, '') === id);
        if (!app) return out('No such program: ' + a, 'err');
        N.apps.launch(app.id);
        out('Starting ' + app.name + '…', 'ok');
      },
      apps() {
        N.apps.installed().sort((a, b) => a.name.localeCompare(b.name)).forEach(a =>
          out('  ' + a.name.padEnd(20) + 'v' + String(a.version).padEnd(10) + a.companyName, ''));
      },
      theme(a) {
        const valid = ['bluefield', 'meadowlark', 'sundowner', 'graphite', 'sandbar'];
        if (N.settings.isUnlocked('redroom')) valid.push('redroom');
        if (!a) return out('Themes: ' + valid.join(', '), 'dim');
        if (valid.indexOf(a.toLowerCase()) < 0) return out('Unknown theme: ' + a, 'err');
        N.settings.set('theme', a.toLowerCase());
        out('Theme set to ' + a.toLowerCase() + '.', 'ok');
      },
      vol(a) {
        const v = parseInt(a, 10);
        if (isNaN(v)) return out('Volume is ' + N.settings.get('volume') + '.', 'dim');
        N.settings.set('volume', U.clamp(v, 0, 100));
        N.settings.set('muted', false);
        N.sound.play('notify');
        out('Volume set to ' + N.settings.get('volume') + '.', 'ok');
      },
      cls: () => { term.innerHTML = ''; }, clear: () => { term.innerHTML = ''; },
      exit: () => win.close(),

      who() {
        out('');
        N.users.list().forEach(u => out('  ' + u.name.padEnd(12) + u.role.padEnd(18) + (u.locked ? '(locked)' : '(available)'),
          u.locked ? 'dim' : 'ok'));
        out('');
      },
      whoami() { out(N.users.current().name + ' — ' + N.users.current().role); },
      date: () => out(new Date().toString()), time: () => out(new Date().toLocaleTimeString()),

      fortune() {
        const f = [
          '"That\'s buns, bro." — Deegs',
          '"Murder is not okay, Deegs." — Starr',
          '"yooooo peak idea kid" — Cas',
          '"Sup, bitches." — Spencer',
          '"How do they ALL somehow end like this?" — Elea',
          '"Good. Luck. Everyone." — W. Outt',
          '"Sleep with one eye open, defenseless citizens." — The Chief',
          '"I don\'t think it really matters, Deegs." — Starr',
          '"SHUT THE FUCK UP, NERD!" — everyone, always',
          '"We Morelli\'s don\'t kill women. We don\'t kill children." — Don Tony Morelli',
          '"Real." — Spencer',
          '"It was already correct. I made it correct differently." — Quotient Labs release notes',
          '"One Step Ahead." — Molougney Microsystems',
          '"It\'s fine. It\'s fine." — Outt Media Group'
        ];
        out('');
        out('  ' + U.pick(f), 'acc');
        out('');
      },

      neofetch() {
        const h = N.lore.HARDWARE;
        const art = [
          '        .:://////:.        ',
          '     .////////////////.    ',
          '   ./////  NENJAC  /////.  ',
          '  ./////    O S     /////. ',
          '  //////////////////////// ',
          '  \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ ',
          '   \\\\\\\\  BLUEFIELD  ///   ',
          '     \\\\\\\\\\\\\\\\\\\\\\\\\\\\     ',
          '        \\::://///::/        '
        ];
        const info = [
          N.users.current().name + '@aerodesk',
          '─────────────────────',
          'OS      : NenjacOS 7 "Bluefield"',
          'Host    : ' + h.model,
          'Kernel  : molougney-' + N.lore.SYSTEM.build,
          'Shell   : backtalk ' + N.apps.get('backtalk').version,
          'CPU     : CORTEX-9 Quad',
          'GPU     : VividStream 512',
          'Memory  : ' + (h.ram / 1024) + ' GB',
          'Apps    : ' + N.apps.installed().length + ' installed',
          'Uptime  : yes'
        ];
        out('');
        const n = Math.max(art.length, info.length);
        for (let i = 0; i < n; i++) {
          outHTML('<span class="acc">' + U.esc(art[i] || ' '.repeat(27)) + '</span>  ' +
                  '<span>' + U.esc(info[i] || '') + '</span>');
        }
        out('');
      },

      /* ---------- EASTER EGGS ---------- */
      sudo(a) {
        out('Backtalk does not implement sudo.', 'err');
        out('Backtalk implements asking nicely. Try: please ' + (a || '<command>'), 'dim');
      },
      please(a) {
        if (!a) return out('Please what?', 'dim');
        out('Since you asked.', 'ok');
        N.settings.unlock('backtalk_please');
        run(a);
      },
      chief() {
        N.settings.unlock('backtalk_chief');
        out('');
        out('  CONNECTING TO NENJAC CITY PD…', 'warn');
        setTimeout(() => {
          out('  CONNECTED.', 'err');
          out('');
          out('  "Who is this."', 'err');
          out('  "How did you get this line."', 'err');
          out('  "I am tracing it. I want you to know that I am tracing it."', 'err');
          out('  "I am not going to find you. I am tracing it anyway."', 'err');
          out('');
          out('  CONNECTION CLOSED BY REMOTE HOST.', 'dim');
          out('');
          N.ui.notify({ title: 'The Chief', character: 'chief', source: 'Nenjac City PD',
            message: 'I know what you did in the terminal.', force: true });
        }, 900);
      },
      starr() {
        N.settings.unlock('backtalk_starr');
        out('');
        out('  "yooo you found the terminal!! thats so cool"', 'acc');
        out('  "i tried to use this once and it said \'command not found\' like 40 times"', 'acc');
        out('  "anyway if you find a file called DO NOT OPEN dot txt"', 'acc');
        out('  "open it. it\'s fine. i checked. it\'s a grocery list"', 'acc');
        out('  "…mostly"', 'acc');
        out('');
      },
      deegs() {
        N.settings.unlock('backtalk_deegs');
        out('');
        out('  "hey. hey. what are you doing in here."', 'warn');
        out('  "nothing. it\'s fine. i\'m not — it\'s fine."', 'warn');
        out('  "did you find anything? you didn\'t find anything, right?"', 'warn');
        out('  "cool. cool cool cool. anyway."', 'warn');
        out('');
      },
      nerd() {
        N.settings.unlock('backtalk_nerd');
        out('');
        out('  "Actually, the correct invocation would be —"', 'acc');
        out('');
        out('  SHUT THE FUCK UP, NERD', 'err');
        out('');
        N.sound.play('error');
      },
      redroom() {
        if (N.settings.isUnlocked('redroom')) {
          out('Already unlocked. Choose it in Bezel > Appearance.', 'dim');
          return;
        }
        N.settings.unlock('redroom');
        out('');
        out('  ...', 'err');
        out('  you should not have found that', 'err');
        out('');
        setTimeout(() => {
          N.settings.set('theme', 'redroom');
          N.settings.set('wallpaper', 'redroom');
          N.ui.notify({ title: 'Theme unlocked', character: 'chief', force: true,
            message: 'The Chief\'s personal configuration is now available in Bezel.',
            source: 'NenjacOS' });
        }, 1100);
      },
      truncheon() {
        out('truncheon.sys — Truncheon Kernel Watchdog v1.0.0', 'err');
        out('  status      : RUNNING', 'err');
        out('  started     : before POST', 'err');
        out('  can disable : no', 'err');
        out('  can remove  : no', 'err');
        out('  is watching : yes', 'err');
        out('');
        out('  "Stop asking."', 'dim');
        N.settings.unlock('backtalk_truncheon');
      },
      crash() {
        out('Requesting a stop error…', 'warn');
        setTimeout(() => N.bsod('BACKTALK_USER_REQUESTED_STOP', '0x000000NJ (0xBACC, 0x7A1C)'), 500);
      },
      matrix() {
        out('Wrong universe. This one is worse.', 'dim');
        N.settings.unlock('backtalk_matrix');
      },
      coptag() {
        out('You are not "it".', 'err');
        out('Run.', 'err');
        if (N.apps.isInstalled('coptag')) setTimeout(() => N.apps.launch('coptag'), 700);
        else out('(Cop Tag is available in The Depot.)', 'dim');
      },
      poke() { N.ambient.poke(); out('Nenjac City has been poked.', 'ok'); },
      unlocks() {
        const u = N.settings.get('unlocked') || {};
        const k = Object.keys(u);
        if (!k.length) return out('Nothing discovered yet.', 'dim');
        out('');
        k.forEach(id => out('  ✔ ' + id + '   ' + new Date(u[id]).toLocaleDateString(), 'ok'));
        out('');
        out('  ' + k.length + ' discovery/discoveries.', 'dim');
        out('');
      }
    };

    function listDir() {
      const items = N.vfs.list(cwd, { showHidden: true });
      out('');
      out(' Directory of ' + cwd, 'dim');
      out('');
      if (!items.length) { out('  (empty)', 'dim'); out(''); return; }
      items.forEach(f => {
        out('  ' + new Date(f.modified).toLocaleDateString().padEnd(12) +
            (f.type === 'dir' ? '<DIR>       ' : String(f.size).padStart(9) + '   ') +
            f.name + (f.locked ? '  [locked]' : ''),
            f.type === 'dir' ? 'acc' : '');
      });
      out('');
      out('  ' + items.filter(f => f.type === 'file').length + ' file(s), ' +
          items.filter(f => f.type === 'dir').length + ' dir(s)', 'dim');
      out('');
    }
    function catFile(a) {
      if (!a) return out('Usage: type <file>', 'err');
      const p = a.indexOf(':') > -1 ? a : N.vfs.join(cwd, a);
      const st = N.vfs.stat(p);
      if (!st) return out('File not found: ' + a, 'err');
      if (st.type === 'dir') return out('That is a directory.', 'err');
      const c = N.vfs.read(p);
      if (typeof c !== 'string') return out('[binary file]', 'dim');
      if (c.indexOf('data:') === 0) return out('[image data, ' + U.bytes(c.length) + ']', 'dim');
      if (c.indexOf('assets/') === 0) return out('[external media: ' + c + ']', 'dim');
      out('');
      c.split('\n').forEach(l => out(l));
      out('');
    }
    function rmFile(a) {
      if (!a) return out('Usage: del <file>', 'err');
      const p = a.indexOf(':') > -1 ? a : N.vfs.join(cwd, a);
      if (!N.vfs.exists(p)) return out('File not found: ' + a, 'err');
      if (N.vfs.remove(p)) { out('Deleted ' + a + ' (moved to Recycle Bin).', 'ok'); N.sound.play('trash'); }
      else out('Access denied. This item is protected by the system.', 'err');
    }

    /* ---------- dispatcher ---------- */
    function run(raw) {
      const line = String(raw).trim();
      if (!line) return;
      const sp = line.indexOf(' ');
      const cmd = (sp < 0 ? line : line.slice(0, sp)).toLowerCase();
      const rest = sp < 0 ? '' : line.slice(sp + 1).trim();

      if (CMDS[cmd]) { try { CMDS[cmd](rest); } catch (e) { out('Error: ' + e.message, 'err'); } return; }

      // Backtalk lives up to its name.
      const sass = [
        "'" + cmd + "' is not recognised as a command. It is barely recognised as a word.",
        "'" + cmd + "' is not a command. Try 'help'. Or don't.",
        "No such command: '" + cmd + "'. Molougney Microsystems has been notified and does not care.",
        "'" + cmd + "'? On this machine? In this economy?",
        "Command not found. That's on you, honestly."
      ];
      out(U.pick(sass), 'err');
    }

    N.apps.get('backtalk').run = run;
    newPrompt();
  });

})(window.N = window.N || {});
