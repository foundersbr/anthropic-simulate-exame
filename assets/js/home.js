/* Home page: list of Claude certifications, language picker and theme. */
(function () {
  'use strict';
  const C = window.CCAR;
  const LANG_KEY = 'ccarf.lang';
  const THEME_KEY = 'ccarf.theme';

  /* Question counts are checked by tests/engine.test.mjs against the real banks. */
  const CERTS = [
    { code: 'CCAO-F', name: 'Claude Certified Associate – Foundations', href: 'ccao-f.html', questions: 202, perExam: 60, minutes: 120 },
    { code: 'CCDV-F', name: 'Claude Certified Developer – Foundations', href: 'ccdv-f.html', questions: 210, perExam: '53–70', minutes: 120 },
    { code: 'CCDV-P', name: 'Claude Certified Developer – Professional', href: 'ccdv-p.html', questions: 210, perExam: 70, minutes: 120 },
    { code: 'CCAR-F', name: 'Claude Certified Architect – Foundations', aka: 'CCA-F', href: 'ccar-f.html', questions: 2472, perExam: 60, minutes: 120 },
    { code: 'CCAR-P', name: 'Claude Certified Architect – Professional', href: 'ccar-p.html', questions: 210, perExam: 70, minutes: 120 },
  ];
  C.HOME_CERTS = CERTS;

  const $ = (id) => document.getElementById(id);
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ } },
  };

  function detectLang() {
    const saved = storage.get(LANG_KEY);
    if (saved && C.UI[saved]) return saved;
    const nav = (navigator.language || 'en').toLowerCase();
    const match = C.LANGS.find((l) => nav.startsWith(l.code));
    return match ? match.code : 'en';
  }

  let lang = detectLang();

  function t(key, vars) {
    let text = (C.UI[lang] && C.UI[lang][key]) || C.UI.en[key] || key;
    if (vars) text = text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return text;
  }

  function fmtNum(n) {
    const info = C.LANGS.find((l) => l.code === lang) || C.LANGS[0];
    return new Intl.NumberFormat(info.html + '-u-nu-latn').format(n);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = $('themeToggle');
    const SUN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const MOON_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
    btn.innerHTML = theme === 'dark' ? SUN_ICON : MOON_ICON; // static, trusted markup
    btn.title = theme === 'dark' ? t('themeLight') : t('themeDark');
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  function initialTheme() {
    const saved = storage.get(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function certCard(cert) {
    const available = Boolean(cert.href);
    const li = el('li', 'cert-card' + (available ? '' : ' is-soon'));
    const top = el('div', 'cert-top');
    top.appendChild(el('span', 'cert-code', cert.code));
    top.appendChild(el('span', 'cert-status ' + (available ? 'ok' : 'soon'), available ? t('available') : t('comingSoon')));
    li.appendChild(top);
    li.appendChild(el('h2', 'cert-name', cert.name));
    if (cert.aka) li.appendChild(el('p', 'muted cert-aka', 'aka ' + cert.aka));
    if (available) {
      const perExam = typeof cert.perExam === 'number' ? fmtNum(cert.perExam) : cert.perExam;
      li.appendChild(el('p', 'muted', t('homeStats', { n: fmtNum(cert.questions), m: fmtNum(cert.minutes), q: perExam })));
      const link = el('a', 'btn btn-primary', t('openSim'));
      link.href = cert.href;
      li.appendChild(link);
    }
    return li;
  }

  function render() {
    const info = C.LANGS.find((l) => l.code === lang) || C.LANGS[0];
    document.documentElement.lang = info.html;
    document.documentElement.dir = info.dir;
    document.title = t('homeTitle');
    document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.getAttribute('data-i18n')); });
    const select = $('langSelect');
    select.setAttribute('aria-label', t('language'));
    if (!select.options.length) {
      C.LANGS.forEach((l) => {
        const opt = el('option', '', l.label);
        opt.value = l.code;
        opt.lang = l.html;
        select.appendChild(opt);
      });
    }
    select.value = lang;
    const grid = $('certGrid');
    grid.textContent = '';
    CERTS.forEach((cert) => grid.appendChild(certCard(cert)));
    applyTheme(document.documentElement.getAttribute('data-theme') || initialTheme());
  }

  $('langSelect').addEventListener('change', (event) => {
    lang = event.target.value;
    storage.set(LANG_KEY, lang);
    render();
  });
  $('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    storage.set(THEME_KEY, next);
    applyTheme(next);
  });

  document.documentElement.setAttribute('data-theme', initialTheme());
  render();
})();
