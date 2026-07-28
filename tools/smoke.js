/* NenjacOS smoke test — boots the OS against a hand-rolled DOM and
   exercises every app, every website, the VFS, and the shell. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { makeWindow } = require('./domshim');

const ROOT = path.resolve(__dirname, '..');
const errors = [];
const warns = [];

const win = makeWindow();

// Build the static layer that index.html provides.
const IDS = ['nj-root', 'nj-desktop', 'nj-icons', 'nj-windows', 'nj-launcher', 'nj-notifications',
  'nj-taskbar', 'nj-start', 'nj-quicklaunch', 'nj-tasks', 'nj-tray', 'nj-clock', 'nj-showdesktop',
  'nj-boot', 'nj-splash', 'nj-login', 'nj-lock', 'nj-screensaver', 'nj-shutdown', 'nj-bsod',
  'nj-clipboard-sink'];
const made = {};
IDS.forEach(id => { const e = win.document.createElement('div'); e.id = id; made[id] = e; win.document.body.appendChild(e); });
// nested bits index.html declares
const orb = win.document.createElement('div'); orb.className = 'orb'; made['nj-start'].appendChild(orb);
['time', 'date'].forEach(c => { const d = win.document.createElement('div'); d.className = c; made['nj-clock'].appendChild(d); });
const bub = win.document.createElement('div'); bub.className = 'bubbles'; made['nj-splash'].appendChild(bub);
const prog = win.document.createElement('div'); prog.className = 'nj-progress';
const bar = win.document.createElement('div'); bar.className = 'bar'; prog.appendChild(bar);
made['nj-splash'].appendChild(prog);
const lm = win.document.createElement('div'); lm.className = 'loadmsg'; made['nj-splash'].appendChild(lm);
const lmid = win.document.createElement('div'); lmid.className = 'lmid';
const lright = win.document.createElement('div'); lright.className = 'lright'; lmid.appendChild(lright);
made['nj-login'].appendChild(lmid);

const sandboxConsole = {
  log: () => {},
  info: () => {},
  error: (...a) => errors.push('console.error: ' + a.map(s => (s && s.stack) || String(s)).join(' ')),
  warn: (...a) => warns.push(a.map(String).join(' '))
};
win.console = sandboxConsole;

const ctx = vm.createContext(win);
win.window = win;

// --- load scripts in the order index.html declares ---
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
console.log('=== LOADING ' + srcs.length + ' SCRIPTS ===');
for (const s of srcs) {
  try {
    vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
  } catch (e) {
    errors.push('LOAD FAIL ' + s + ': ' + e.message + '\n' + (e.stack || '').split('\n')[1]);
    console.log('  ✗ ' + s);
  }
}
const N = win.N;
if (!N) { console.log('FATAL: no N namespace built'); console.log(errors.join('\n')); process.exit(1); }
console.log('  ✓ all scripts evaluated\n');

function section(t) { console.log('\n=== ' + t + ' ==='); }

section('INVENTORY');
console.log('  characters      :', Object.keys(N.chars.all).length,
            '(tier1=' + N.chars.tier(1).length + ' tier2=' + N.chars.tier(2).length + ' tier3=' + N.chars.tier(3).length + ')');
console.log('  companies       :', Object.keys(N.lore.COMPANIES).length);
console.log('  apps catalogued :', N.apps.list().length);
console.log('  preinstalled    :', N.apps.installed().length);
console.log('  websites        :', N.web.list().length);
console.log('  wallpapers      :', N.lore.WALLPAPERS.length);
console.log('  handlers        :', Object.keys(N.apps.handlers).length);

const noHandler = N.apps.list().filter(a => !N.apps.handlers[a.id]);
if (noHandler.length) console.log('  !! NO HANDLER  :', noHandler.map(a => a.id).join(', '));
else console.log('  ✓ every catalogued app has a launch handler');

section('BOOT');
try { N.shell.init(); console.log('  ✓ shell.init()'); }
catch (e) { errors.push('shell.init: ' + e.stack); console.log('  ✗ shell.init: ' + e.message); }

try {
  N.users.login('you');
  // start a session without waiting for the boot animation
  N.emit('session:start');
  N.shell.applyTheme(); N.shell.applyWallpaper();
  N.shell.renderIcons(); N.shell.renderTasks();
  console.log('  ✓ session started (desktop icons: ' + made['nj-icons'].children.length + ')');
} catch (e) { errors.push('session: ' + e.stack); console.log('  ✗ session: ' + e.message); }

section('LAUNCH EVERY APP');
const launchResults = [];
N.apps.list().forEach(a => {
  if (!N.apps.isInstalled(a.id)) N.apps.install(a.id);
  const before = errors.length;
  let w = null;
  try { w = N.apps.launch(a.id); }
  catch (e) { errors.push('LAUNCH ' + a.id + ': ' + e.stack); }
  const bad = errors.length - before;
  launchResults.push([a.id, bad ? 'ERROR' : (w ? 'ok' : 'no-window')]);
  try { if (w) { w.el._fire('mousedown', {}); w.close(); } } catch (e) {}
});
launchResults.forEach(([id, r]) => console.log('  ' + (r === 'ok' ? '✓' : '✗') + ' ' + id.padEnd(18) + r));

section('WEBSITES');
N.web.list().forEach(u => {
  try {
    const r = N.web.visit(u);
    if (!r.html || r.html.length < 100) throw new Error('empty render');
    console.log('  ✓ ' + u.padEnd(20) + ('"' + r.title + '"').padEnd(38) + r.html.length + ' bytes');
  } catch (e) { errors.push('WEB ' + u + ': ' + e.stack); console.log('  ✗ ' + u + ' — ' + e.message); }
});
[['wondex.nj?search=chief', 'search'], ['nenjacwiki.nj?article=The_Chief', 'wiki article'],
 ['nenjacwiki.nj?article=Deegs', 'wiki Deegs'], ['nosuchsite.nj', '404']].forEach(([u, label]) => {
  try { const r = N.web.visit(u); console.log('  ✓ ' + label.padEnd(18) + r.html.length + ' bytes'); }
  catch (e) { errors.push('WEB ' + u + ': ' + e.stack); console.log('  ✗ ' + label); }
});

section('FILESYSTEM');
try {
  console.log('  C:/           ->', N.vfs.list('C:/').map(f => f.name).join(', '));
  console.log('  Documents     ->', N.vfs.list('C:/Users/You/Documents').length + ' items');
  N.vfs.write('C:/Users/You/Documents/smoke.txt', 'hello world');
  console.log('  write+read    ->', JSON.stringify(N.vfs.read('C:/Users/You/Documents/smoke.txt')));
  N.vfs.mkdir('C:/Users/You/Documents/smokedir');
  console.log('  mkdir         ->', N.vfs.isDir('C:/Users/You/Documents/smokedir'));
  N.vfs.move('C:/Users/You/Documents/smoke.txt', 'C:/Users/You/Documents/smokedir');
  console.log('  move          ->', N.vfs.exists('C:/Users/You/Documents/smokedir/smoke.txt'));
  N.vfs.copy('C:/Users/You/Documents/smokedir/smoke.txt', 'C:/Users/You/Documents');
  console.log('  copy          ->', N.vfs.exists('C:/Users/You/Documents/smoke.txt'));
  N.vfs.rename('C:/Users/You/Documents/smoke.txt', 'renamed.txt');
  console.log('  rename        ->', N.vfs.exists('C:/Users/You/Documents/renamed.txt'));
  N.vfs.remove('C:/Users/You/Documents/renamed.txt');
  console.log('  recycle bin   ->', N.vfs.list('D:/Recycle Bin').length + ' items');
  console.log('  locked guard  ->', (N.vfs.remove('C:/System/truncheon.sys') === false ? 'protected ✓' : 'NOT PROTECTED ✗'));
  console.log('  find(theater) ->', N.vfs.find('theater', 'C:/', 20).length + ' hits');
  console.log('  emptyBin      ->', N.vfs.emptyBin() + ' purged');
} catch (e) { errors.push('VFS: ' + e.stack); console.log('  ✗ ' + e.message); }

section('BACKTALK');
try {
  const w = N.apps.launch('backtalk');
  const run = N.apps.get('backtalk').run;
  const cmds = ['help', 'dir', 'ls', 'ver', 'sysinfo', 'dmesg', 'ps', 'apps', 'who', 'whoami',
    'fortune', 'neofetch', 'tree', 'unlocks', 'date', 'time', 'cd ..', 'cd Users',
    'mkdir testdir', 'echo hi > t.txt', 'type t.txt', 'find theater', 'del t.txt',
    'theme meadowlark', 'vol 40', 'please dir', 'sudo dir', 'chief', 'starr', 'deegs',
    'nerd', 'truncheon', 'matrix', 'redroom', 'poke', 'open abacus', 'thisisnotacommand'];
  cmds.forEach(c => {
    const before = errors.length;
    try { run(c); } catch (e) { errors.push('CMD "' + c + '": ' + e.stack); }
    if (errors.length > before) console.log('  ✗ ' + c);
  });
  console.log('  ✓ ' + cmds.length + ' commands executed');
  w.close();
} catch (e) { errors.push('backtalk: ' + e.stack); console.log('  ✗ ' + e.message); }

section('SETTINGS / INSTALL / THEMES');
try {
  ['bluefield', 'meadowlark', 'sundowner', 'graphite', 'sandbar'].forEach(t => {
    N.settings.set('theme', t);
    if (win.document.documentElement.dataset.theme !== t) throw new Error('theme not applied: ' + t);
  });
  console.log('  ✓ all 5 themes apply');
  N.lore.WALLPAPERS.forEach(w => { N.settings.set('wallpaper', w.id); N.shell.applyWallpaper(); });
  console.log('  ✓ all ' + N.lore.WALLPAPERS.length + ' wallpapers apply');
  N.settings.set('theme', 'bluefield'); N.settings.set('wallpaper', 'bluefield');

  N.apps.uninstall('minefield');
  console.log('  uninstall     ->', !N.apps.isInstalled('minefield') ? 'ok ✓' : 'FAILED ✗');
  N.apps.install('minefield');
  console.log('  reinstall     ->', N.apps.isInstalled('minefield') ? 'ok ✓' : 'FAILED ✗');
  console.log('  truncheon lock->', N.apps.uninstall('truncheonguard') === false ? 'protected ✓' : 'NOT PROTECTED ✗');
} catch (e) { errors.push('settings: ' + e.stack); console.log('  ✗ ' + e.message); }

section('WINDOW MANAGER');
try {
  const a = N.wm.open({ title: 'A', width: 400, height: 300 });
  const b = N.wm.open({ title: 'B', width: 400, height: 300 });
  console.log('  open 2        ->', N.wm.list().length + ' windows');
  b.minimize(); console.log('  minimize      ->', b.minimized ? 'ok ✓' : 'FAILED ✗');
  b.restore();  console.log('  restore       ->', !b.minimized ? 'ok ✓' : 'FAILED ✗');
  a.toggleMax(); console.log('  maximize      ->', a.maximized ? 'ok ✓' : 'FAILED ✗');
  a.toggleMax(); console.log('  unmaximize    ->', !a.maximized ? 'ok ✓' : 'FAILED ✗');
  a.setTitle('A2'); console.log('  setTitle      ->', a.title === 'A2' ? 'ok ✓' : 'FAILED ✗');
  N.wm.cascade(); N.wm.tile(); N.wm.cycle(); N.wm.toggleShowDesktop(); N.wm.toggleShowDesktop();
  console.log('  ✓ cascade/tile/cycle/showdesktop');
  N.wm.closeAll();
  console.log('  closeAll      ->', N.wm.list().length + ' remaining');
} catch (e) { errors.push('WM: ' + e.stack); console.log('  ✗ ' + e.message); }

section('EASTER EGGS');
try {
  let fired = 0;
  const seqs = {
    'nenjac code': ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'],
    'deanmcqueen': 'deanmcqueen'.split(''),
    'truncheon': 'truncheon'.split(''),
    'nerd': 'nerd'.split('')
  };
  Object.keys(seqs).forEach(name => {
    const before = errors.length;
    seqs[name].forEach(k => win.document._fire('keydown', { key: k, target: win.document.body }));
    if (errors.length === before) { fired++; console.log('  ✓ ' + name); }
    else console.log('  ✗ ' + name);
  });
  // clock eggs
  [[3,14],[19,0],[4,12]].forEach(([h, m]) => {
    const d = new Date(); d.setHours(h, m, 0, 0);
    const before = errors.length;
    N.emit('clock:tick', d);
    if (errors.length > before) console.log('  ✗ clock ' + h + ':' + m);
  });
  console.log('  ✓ clock triggers');
  console.log('  unlocks so far:', Object.keys(N.settings.get('unlocked') || {}).length);
} catch (e) { errors.push('eggs: ' + e.stack); console.log('  ✗ ' + e.message); }

section('DIALOGS / NOTIFICATIONS / MENUS');
try {
  N.ui.notify({ title: 'T', message: 'M', source: 'S' });
  N.ui.notify({ title: 'T2', message: 'M2', character: 'deegs' });
  console.log('  ✓ notify (' + N.ui.notify.history().length + ' in history)');
  N.ui.alert('hello', 'Test');
  N.ui.confirm('sure?', 'Test');
  N.ui.prompt('name?', 'x', 'Test');
  console.log('  ✓ alert/confirm/prompt');
  N.ui.menu(10, 10, [{ label: 'A', onClick(){} }, '-', { label: 'B', sub: [{ label: 'C' }] }]);
  N.ui.closeMenu();
  console.log('  ✓ context menu');
  N.ui.menubar([{ label: 'File', items: [{ label: 'New' }] }]);
  console.log('  ✓ menubar');
  N.bsod('SMOKE_TEST', '0x1');
  console.log('  ✓ bsod');
  N.screenshot();
  console.log('  ✓ screenshot ->', N.vfs.list('C:/Users/You/Pictures').filter(f => /Screenshot/.test(f.name)).length + ' saved');
  N.lockScreen();
  console.log('  ✓ lock screen');
} catch (e) { errors.push('ui: ' + e.stack); console.log('  ✗ ' + e.message); }

section('AMBIENT LIFE');
try { for (let i = 0; i < 12; i++) N.ambient.poke(); console.log('  ✓ 12 ambient events fired'); }
catch (e) { errors.push('ambient: ' + e.stack); console.log('  ✗ ' + e.message); }

section('SOCIAL DATA INTEGRITY');
try {
  const bad = [];
  N.social.NENJIGRAM.forEach((p, i) => {
    if (!N.chars.get(p.by)) bad.push('nenjigram[' + i + '] unknown author: ' + p.by);
    (p.comments || []).forEach(c => { if (!N.chars.get(c[0])) bad.push('nenjigram[' + i + '] unknown commenter: ' + c[0]); });
  });
  N.social.BLABBER_CHANNELS.forEach(ch => ch.messages.forEach(m => {
    if (!N.chars.get(m[0])) bad.push('blabber #' + ch.id + ' unknown speaker: ' + m[0]);
  }));
  N.social.SHOORT.forEach((v, i) => { if (!N.chars.get(v.by)) bad.push('shoort[' + i + '] unknown: ' + v.by); });
  N.social.LOUDMOUTH.forEach(a => { if (!N.chars.get(a.art)) bad.push('album art unknown: ' + a.art); });
  N.social.MAIL.forEach((m, i) => { if (m.character && !N.chars.get(m.character)) bad.push('mail[' + i + '] unknown: ' + m.character); });
  console.log(bad.length ? '  !! ' + bad.join('\n  !! ') : '  ✓ every referenced character exists in the registry');
} catch (e) { errors.push('social: ' + e.stack); }

section('ASSET RESOLUTION');
const missing = [];
N.chars.list().forEach(c => {
  if (!fs.existsSync(path.join(ROOT, c.img))) missing.push(c.id + ' -> ' + c.img);
  if (c.alts) Object.keys(c.alts).forEach(k => {
    if (!fs.existsSync(path.join(ROOT, c.alts[k]))) missing.push(c.id + '.' + k + ' -> ' + c.alts[k]);
  });
});
N.lore.WALLPAPERS.filter(w => w.type === 'img').forEach(w => {
  if (!fs.existsSync(path.join(ROOT, w.src))) missing.push('wallpaper:' + w.id + ' -> ' + w.src);
});
// files that reference external media
['assets/audio/theme.mp3', 'assets/audio/outro.wav', 'assets/audio/shoort.mp4',
 'assets/props/truncheon.png', 'assets/props/pickup-truck.png']
  .forEach(p => { if (!fs.existsSync(path.join(ROOT, p))) missing.push('asset -> ' + p); });
console.log(missing.length ? '  !! MISSING (' + missing.length + '):\n    ' + missing.join('\n    ')
                           : '  ✓ every character, wallpaper and media asset resolves on disk');

section('PERSISTENCE');
try {
  const fp = N.store.footprint();
  console.log('  stored footprint ->', fp + ' KB');
  console.log('  installed persisted ->', JSON.parse(win.localStorage.getItem('nenjacos.v7.installed')) ? 'ok ✓' : 'FAILED ✗');
  console.log('  vfs persisted       ->', JSON.parse(win.localStorage.getItem('nenjacos.v7.vfs')) ? 'ok ✓' : 'FAILED ✗');
  console.log('  settings persisted  ->', JSON.parse(win.localStorage.getItem('nenjacos.v7.settings')) ? 'ok ✓' : 'FAILED ✗');
} catch (e) { errors.push('persistence: ' + e.stack); console.log('  ✗ ' + e.message); }

setTimeout(() => {
  section('RESULT');
  const uniq = [...new Set(errors)];
  if (!uniq.length) console.log('  ✓✓ NO ERRORS — NenjacOS boots clean.');
  else {
    console.log('  ' + uniq.length + ' unique error(s):\n');
    uniq.slice(0, 30).forEach(e => console.log('  • ' + e.split('\n').slice(0, 3).join('\n    ') + '\n'));
  }
  if (warns.length) {
    console.log('\n  warnings (' + warns.length + '):');
    [...new Set(warns)].slice(0, 8).forEach(w => console.log('   - ' + w));
  }
  process.exit(uniq.length ? 1 : 0);
}, 900);
