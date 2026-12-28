(() => {
  'use strict';

  const groups = {
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?'
  };

  const byId = (id) => document.getElementById(id);
  const list = byId('password-list');
  const message = byId('message');
  const copyAllButton = byId('copy-all');
  let generated = [];

  // Rejection sampling avoids the modulo bias of byte % alphabet.length.
  function randomIndex(max) {
    const range = 256;
    const limit = Math.floor(range / max) * max;
    const byte = new Uint8Array(1);
    do {
      crypto.getRandomValues(byte);
    } while (byte[0] >= limit);
    return byte[0] % max;
  }

  function randomString(alphabet, length) {
    let result = '';
    for (let i = 0; i < length; i += 1) {
      result += alphabet[randomIndex(alphabet.length)];
    }
    return result;
  }

  function setMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle('error', isError);
  }

  function makePassword(alphabet, length, prefix, suffix) {
    return prefix + randomString(alphabet, length) + suffix;
  }

  function renderPasswords() {
    list.replaceChildren();
    generated.forEach((password, index) => {
      const item = document.createElement('li');
      item.className = 'password-row';

      const value = document.createElement('span');
      value.className = 'password-value';
      value.textContent = password;

      const copy = document.createElement('button');
      copy.className = 'copy-button';
      copy.type = 'button';
      copy.textContent = 'Copy';
      copy.setAttribute('aria-label', 'Copy password ' + (index + 1));
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(password);
          copy.textContent = 'Copied';
          setTimeout(() => { copy.textContent = 'Copy'; }, 1200);
        } catch {
          setMessage('Clipboard access is unavailable. Select and copy the password manually.', true);
        }
      });

      item.append(value, copy);
      list.append(item);
    });
    byId('result-count').textContent = String(generated.length);
    copyAllButton.disabled = generated.length === 0;
  }

  byId('generate').addEventListener('click', () => {
    const selected = Object.keys(groups).filter((key) => byId(key).checked);
    const count = Number(byId('count').value);
    const length = Number(byId('length').value);
    const prefix = byId('prefix').value;
    const suffix = byId('suffix').value;

    if (selected.length === 0) {
      setMessage('Select at least one character group.', true);
      return;
    }
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setMessage('Password count must be between 1 and 100.', true);
      return;
    }
    if (!Number.isInteger(length) || length < 1 || length > 256) {
      setMessage('Random part length must be between 1 and 256.', true);
      return;
    }
    if (!globalThis.crypto || typeof crypto.getRandomValues !== 'function') {
      setMessage('This browser does not support secure random generation.', true);
      return;
    }

    const alphabet = selected.map((key) => groups[key]).join('');
    try {
      generated = Array.from({ length: count }, () => makePassword(alphabet, length, prefix, suffix));
      renderPasswords();
      setMessage(count + ' password' + (count === 1 ? '' : 's') + ' generated securely in this browser.');
    } catch {
      generated = [];
      renderPasswords();
      setMessage('Password generation failed in this browser.', true);
    }
  });

  copyAllButton.addEventListener('click', async () => {
    if (generated.length === 0) return;
    try {
      await navigator.clipboard.writeText(generated.join('\n'));
      setMessage('All ' + generated.length + ' passwords copied to clipboard.');
    } catch {
      setMessage('Clipboard access is unavailable. Copy passwords individually.', true);
    }
  });
})();
