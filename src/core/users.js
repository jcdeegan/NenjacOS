/* ============================================================
   NenjacOS — USER ACCOUNTS
   Who has an account on this machine, and why some of them
   are locked.
   ============================================================ */
(function (N) {
  'use strict';

  const ACCOUNTS = [
    {
      id: 'you', name: 'You', role: 'Administrator',
      avatar: N.icon.text('☺', ['#8ed0f5', '#1f6fbe'], { size: 34, y: 45 }),
      character: null
    },
    {
      id: 'deegs', name: 'Deegs', role: 'Standard user',
      avatar: N.chars.img('deegs'), character: 'deegs',
      locked: true, lockedNote: 'Password protected',
      lockedMsg: 'hey! this ones mine. nothing weird on it or anything. just normal stuff. ' +
                 'you can use the other account'
    },
    {
      id: 'starr', name: 'Starr', role: 'Standard user',
      avatar: N.chars.img('starr'), character: 'starr',
      locked: true, lockedNote: 'Password protected',
      lockedMsg: 'yooo this is mine!! password is not deanmcqueen. it is definitely not that. ' +
                 'do not try that'
    },
    {
      id: 'warren', name: 'W. Outt', role: 'Standard user',
      avatar: N.chars.img('warren'), character: 'warren',
      locked: true, lockedNote: 'Password protected',
      lockedMsg: 'I don’t care if you get in. I just don’t want to be the one who let you.'
    },
    {
      id: 'chief', name: 'CHIEF', role: 'Administrator',
      avatar: N.chars.img('chief'), character: 'chief',
      locked: true, lockedNote: 'Access restricted by Truncheon Guard',
      lockedMsg: 'This account belongs to the Chief of Police. He has been notified that you tried. ' +
                 'He said, and this is a direct quote, "good".'
    }
  ];

  let current = ACCOUNTS[0];

  N.users = {
    list: () => ACCOUNTS.slice(),
    get: id => ACCOUNTS.find(a => a.id === id) || ACCOUNTS[0],
    current: () => current,
    login(id) {
      current = N.users.get(id);
      N.settings.set('user', current.id);
      N.emit('user:login', current);
      return current;
    },
    /** Unlock an account via easter egg (e.g. Starr's password). */
    unlockAccount(id) {
      const a = ACCOUNTS.find(x => x.id === id);
      if (!a) return false;
      a.locked = false;
      N.settings.unlock('account_' + id);
      return true;
    }
  };

})(window.N = window.N || {});
