(() => {
  'use strict';

  const groups = {
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?'
  };

  const translations = {
    id: {
      local: 'Dibuat secara lokal', eyebrow: 'AMAN SEJAK AWAL',
      headline: 'Buat kata sandi yang', headlineAccent: 'kuat.',
      intro: 'Buat kata sandi acak langsung di browser. Kata sandi Anda tidak pernah dikirim ke server.',
      configuration: 'PENGATURAN', settings: 'Pengaturan kata sandi', private: 'Privat',
      characters: 'Karakter yang disertakan', lowercase: 'Huruf kecil', uppercase: 'Huruf besar',
      numbers: 'Angka', symbols: 'Simbol', countLabel: 'Jumlah kata sandi',
      countHint: 'Buat 1 hingga 100 kata sandi', lengthLabel: 'Panjang bagian acak',
      lengthHint: '1 hingga 256 karakter', prefix: 'Awalan', suffix: 'Akhiran',
      optional: 'Opsional', prefixPlaceholder: 'mis. AKUN-', suffixPlaceholder: 'mis. -2026',
      generate: 'Buat kata sandi', initialMessage: 'Atur pilihan, lalu buat kata sandi.',
      yourPasswords: 'KATA SANDI ANDA', results: 'Hasil', generated: 'generator',
      copyAll: 'Salin semua', empty: 'Kata sandi yang dibuat akan muncul di sini.',
      deviceCrypto: 'Dibuat di perangkat ini menggunakan Web Crypto API.',
      privacyNote: 'Kata sandi tidak diunggah, disimpan, atau dilacak.', madeBy: 'Dibuat oleh',
      selectGroup: 'Pilih setidaknya satu kelompok karakter.',
      countError: 'Jumlah kata sandi harus antara 1 dan 100.',
      lengthError: 'Panjang bagian acak harus antara 1 dan 256.',
      cryptoError: 'Browser ini tidak mendukung pembuatan angka acak yang aman.',
      clipboardError: 'Akses clipboard tidak tersedia. Pilih dan salin kata sandi secara manual.',
      copy: 'Salin', copied: 'Tersalin', generatedOne: 'Kata sandi berhasil dibuat dengan aman di browser ini.',
      generatedMany: 'kata sandi berhasil dibuat dengan aman di browser ini.',
      generationFailed: 'Pembuatan kata sandi gagal di browser ini.',
      allCopied: 'Semua kata sandi berhasil disalin ke clipboard.',
      copyIndividually: 'Akses clipboard tidak tersedia. Salin kata sandi satu per satu.',
      copyAria: 'Salin kata sandi '
    },
    en: {
      local: 'Generated locally', eyebrow: 'SECURE BY DESIGN',
      headline: 'Create a', headlineAccent: 'strong password.',
      intro: 'Build random passwords in your browser. Your passwords are never sent to a server.',
      configuration: 'CONFIGURATION', settings: 'Password settings', private: 'Private',
      characters: 'Characters to include', lowercase: 'Lowercase', uppercase: 'Uppercase',
      numbers: 'Numbers', symbols: 'Symbols', countLabel: 'Password count',
      countHint: 'Generate 1 to 100 passwords', lengthLabel: 'Random part length',
      lengthHint: '1 to 256 characters', prefix: 'Prefix', suffix: 'Suffix',
      optional: 'Optional', prefixPlaceholder: 'e.g. ACCT-', suffixPlaceholder: 'e.g. -2026',
      generate: 'Generate passwords', initialMessage: 'Choose your settings, then generate.',
      yourPasswords: 'YOUR PASSWORDS', results: 'Generated', generated: 'results',
      copyAll: 'Copy all', empty: 'Your generated passwords will appear here.',
      deviceCrypto: 'Generated on this device using the Web Crypto API.',
      privacyNote: 'No passwords are uploaded, saved, or tracked.', madeBy: 'Made by',
      selectGroup: 'Select at least one character group.',
      countError: 'Password count must be between 1 and 100.',
      lengthError: 'Random part length must be between 1 and 256.',
      cryptoError: 'This browser does not support secure random generation.',
      clipboardError: 'Clipboard access is unavailable. Select and copy the password manually.',
      copy: 'Copy', copied: 'Copied', generatedOne: 'password generated securely in this browser.',
      generatedMany: 'passwords generated securely in this browser.',
      generationFailed: 'Password generation failed in this browser.',
      allCopied: 'All passwords copied to clipboard.',
      copyIndividually: 'Clipboard access is unavailable. Copy passwords individually.',
      copyAria: 'Copy password '
    }
  };

  const byId = (id) => document.getElementById(id);
  const list = byId('password-list');
  const message = byId('message');
  const copyAllButton = byId('copy-all');
  let generated = [];
  let language = 'id';

  function t(key) { return translations[language][key]; }

  function setMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle('error', isError);
  }

  function setLanguage(nextLanguage) {
    if (!translations[nextLanguage]) return;
    language = nextLanguage;
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      if (translations[language][key]) element.textContent = t(key);
    });
    byId('prefix').placeholder = t('prefixPlaceholder');
    byId('suffix').placeholder = t('suffixPlaceholder');
    document.querySelectorAll('[data-language]').forEach((button) => {
      const active = button.dataset.language === language;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (generated.length) renderPasswords();
  }

  document.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.language));
  });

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
      copy.textContent = t('copy');
      copy.setAttribute('aria-label', t('copyAria') + (index + 1));
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(password);
          copy.textContent = t('copied');
          setTimeout(() => { copy.textContent = t('copy'); }, 1200);
        } catch {
          setMessage(t('clipboardError'), true);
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

    if (selected.length === 0) return setMessage(t('selectGroup'), true);
    if (!Number.isInteger(count) || count < 1 || count > 100) return setMessage(t('countError'), true);
    if (!Number.isInteger(length) || length < 1 || length > 256) return setMessage(t('lengthError'), true);
    if (!globalThis.crypto || typeof crypto.getRandomValues !== 'function') return setMessage(t('cryptoError'), true);

    const alphabet = selected.map((key) => groups[key]).join('');
    try {
      generated = Array.from({ length: count }, () => makePassword(alphabet, length, prefix, suffix));
      renderPasswords();
      setMessage(count + ' ' + (language === 'id' ? (count === 1 ? 'kata sandi' : 'kata sandi') : (count === 1 ? 'password' : 'passwords')) + ' ' + (count === 1 ? t('generatedOne') : t('generatedMany')));
    } catch {
      generated = [];
      renderPasswords();
      setMessage(t('generationFailed'), true);
    }
  });

  copyAllButton.addEventListener('click', async () => {
    if (generated.length === 0) return;
    try {
      await navigator.clipboard.writeText(generated.join('\n'));
      setMessage(language === 'id' ? 'Semua ' + generated.length + ' kata sandi berhasil disalin ke clipboard.' : 'All ' + generated.length + ' passwords copied to clipboard.');
    } catch {
      setMessage(t('copyIndividually'), true);
    }
  });

  setLanguage('id');
})();