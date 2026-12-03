/* UI controller: screens, timer, persistence, language and theme. */
(function () {
  'use strict';
  const C = window.CCAR;

  // Each certification keeps its own exam in storage (e.g. ccarf.exam.v1, ccarp.exam.v1).
  const STORE_KEY = C.EXAM.storageKey + '.exam.v1';
  const LANG_KEY = 'ccarf.lang';
  const THEME_KEY = 'ccarf.theme';
  const SOURCE_KEY = C.EXAM.storageKey + '.source';
  const FORM_KEY = C.EXAM.storageKey + '.form';
  const MINUTE_MS = 60 * 1000;
  const LOW_TIME_MS = 10 * MINUTE_MS;
  const CRITICAL_TIME_MS = 2 * MINUTE_MS;
  const LOW_SCORE_PCT = 72;
  const TOAST_MS = 6000;

  const $ = (id) => document.getElementById(id);

  /* ---------- Safe storage (private mode / blocked storage must not break the app) ---------- */
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ } },
    remove(key) { try { localStorage.removeItem(key); } catch (e) { /* storage unavailable */ } },
  };

  let lang = detectLang();
  let exam = loadExam();
  let reviewFilter = 'all';
  let timerId = null;
  let selectedSource = C.EXAM.sources.indexOf(storage.get(SOURCE_KEY)) >= 0 ? storage.get(SOURCE_KEY) : C.EXAM.defaultSource;
  const FORMS = C.EXAM.forms || [];
  let selectedForm = (C.examForm(storage.get(FORM_KEY)) || {}).id || null;

  /* ---------- i18n helpers ---------- */
  function detectLang() {
    const saved = storage.get(LANG_KEY);
    if (saved && C.UI[saved]) return saved;
    const nav = (navigator.language || 'en').toLowerCase();
    const match = C.LANGS.find((l) => nav.startsWith(l.code));
    return match ? match.code : 'en';
  }

  function langInfo() {
    return C.LANGS.find((l) => l.code === lang) || C.LANGS[0];
  }

  function t(key, vars) {
    const table = C.UI[lang] || C.UI.en;
    let text = table[key] !== undefined ? table[key] : C.UI.en[key];
    if (text === undefined) return key;
    const all = Object.assign({ code: C.EXAM.code, name: C.EXAM.name, fee: C.EXAM.fee }, vars || {});
    text = text.replace(/\{(\w+)\}/g, (m, k) => (all[k] !== undefined ? all[k] : m));
    return text;
  }

  function fmtNum(n) {
    return new Intl.NumberFormat(langInfo().html + '-u-nu-latn').format(n);
  }

  function fmtDuration(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const pad = (v) => String(v).padStart(2, '0');
    return pad(Math.floor(total / 3600)) + ':' + pad(Math.floor((total % 3600) / 60)) + ':' + pad(total % 60);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* Renders `inline code` spans safely (text nodes only, no HTML parsing). */
  function setRichText(node, text) {
    node.textContent = '';
    String(text).split('`').forEach((part, i) => {
      if (!part) return;
      node.appendChild(i % 2 ? el('code', '', part) : document.createTextNode(part));
    });
    return node;
  }

  function answerCount() {
    return exam.items.filter((_, i) => C.isAnswered(exam.answers[i])).length;
  }

  /* Scenario name for scenario-based exams; domain name for domain-weighted exams (CCAR-P). */
  function badgeLabel(q) {
    const named = q.scenario ? C.SCENARIOS[q.scenario].name : C.DOMAINS[q.domain].name;
    return (q.scenario ? '' : 'D' + q.domain + ' · ') + (named[lang] || named.en);
  }

  function letters(indices) {
    return indices.map((k) => C.LETTERS[k]).join(', ');
  }

  /* ---------- Persistence ---------- */
  function loadExam() {
    const raw = storage.get(STORE_KEY);
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      const valid = data && Array.isArray(data.items) && data.items.every((it) => C.BANK.some((c) => c.id === it.cid));
      return valid ? data : null;
    } catch (e) {
      return null;
    }
  }

  function saveExam() {
    if (exam) storage.set(STORE_KEY, JSON.stringify(exam));
  }

  function isInProgress() {
    return Boolean(exam && !exam.finishedAt && exam.deadline > Date.now());
  }

  function answersArray() {
    return exam.items.map((_, i) => exam.answers[i]);
  }

  /* ---------- Theme ---------- */
  function initialTheme() {
    const saved = storage.get(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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

  function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    storage.set(THEME_KEY, next);
    applyTheme(next);
  }

  /* ---------- Static texts ---------- */
  function renderStatic() {
    const info = langInfo();
    document.documentElement.lang = info.html;
    document.documentElement.dir = info.dir;
    document.title = t('appTitle');
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = t(node.getAttribute('data-i18n'));
    });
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
    applyTheme(document.documentElement.getAttribute('data-theme') || initialTheme());
  }

  /* ---------- Screens ---------- */
  function showScreen(name) {
    ['startScreen', 'examScreen', 'resultScreen', 'flashScreen'].forEach((id) => { if ($(id)) $(id).hidden = id !== name; });
    $('timer').hidden = name !== 'examScreen';
    window.scrollTo(0, 0);
  }

  function renderStart() {
    const stats = C.bankStats();
    const facts = [
      [t('factQuestions'), fmtNum(selectedForm ? C.examForm(selectedForm).questions : C.EXAM.questions)],
      [t('factTime'), t('factMinutes', { n: fmtNum(C.EXAM.minutes) })],
      C.EXAM.mode === 'domains'
        ? [t('factDomains'), t('factDomainsVal', { n: fmtNum(Object.keys(C.DOMAINS).length) })]
        : [t('factScenarios'), t('factScenariosVal', { n: fmtNum(C.EXAM.scenariosPerExam), t: fmtNum(stats.scenarios) })],
      [t('factPass'), fmtNum(C.EXAM.passScore) + ' / ' + fmtNum(1000)],
      [t('factFee'), t('factFeeVal')],
      [t('factValidity'), t('factValidityVal')],
      [t('factFormat'), t('factFormatVal')],
    ];
    const dl = $('facts');
    dl.textContent = '';
    facts.forEach(([label, value]) => {
      const box = el('div');
      box.appendChild(el('dt', '', label));
      box.appendChild(el('dd', '', value));
      dl.appendChild(box);
    });
    renderBankChoice(stats);
    const inProgress = isInProgress();
    $('startBtn').hidden = inProgress;
    $('resumeBtn').hidden = !inProgress;
    $('discardBtn').hidden = !inProgress;
    showScreen('startScreen');
  }

  /* Localized text from a { lang: text } map (exam profiles carry their own form labels). */
  function local(map) {
    return map ? map[lang] || map.en : '';
  }

  function choiceOption(name, value, checked, title, desc, onChange) {
    const label = el('label', 'bank-option');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = value;
    input.checked = checked;
    input.addEventListener('change', onChange);
    const text = el('span', 'bank-text');
    text.appendChild(el('strong', '', title));
    text.appendChild(el('span', 'muted', desc));
    label.appendChild(input);
    label.appendChild(text);
    return label;
  }

  /* Exams with several blueprint versions (CCDV-F) choose the version instead of the bank. */
  function renderFormChoice(box) {
    box.querySelector('legend').textContent = local(C.EXAM.formLegend);
    FORMS.forEach((form) => {
      box.appendChild(choiceOption('form', form.id, form.id === selectedForm, local(form.label), local(form.desc), () => {
        selectedForm = form.id;
        storage.set(FORM_KEY, form.id);
        renderStart();
      }));
    });
  }

  function renderBankChoice(stats) {
    const box = $('bankChoice');
    box.querySelectorAll('.bank-option').forEach((node) => node.remove());
    if (FORMS.length > 1) {
      box.hidden = false;
      renderFormChoice(box);
      return;
    }
    box.hidden = C.EXAM.sources.length < 2;
    const options = [
      ['main', t('bankMain'), t('bankMainDesc', { n: fmtNum(stats.mainQuestions), c: fmtNum(stats.concepts) })],
      ['community', t('bankCommunity'), t('bankCommunityDesc', { n: fmtNum(stats.community) })],
      ['all', t('bankAll'), t('bankAllDesc', { n: fmtNum(stats.mainQuestions + stats.community) })],
    ];
    options.filter(([value]) => C.EXAM.sources.indexOf(value) >= 0).forEach(([value, title, desc]) => {
      box.appendChild(choiceOption('bank', value, value === selectedSource, title, desc, () => {
        selectedSource = value;
        storage.set(SOURCE_KEY, value);
      }));
    });
  }

  /* ---------- Exam ---------- */
  function startExam() {
    const now = Date.now();
    exam = Object.assign(C.buildExam(undefined, { source: selectedSource, form: selectedForm }), {
      answers: {},
      flags: {},
      current: 0,
      startedAt: now,
      deadline: now + C.EXAM.minutes * MINUTE_MS,
      finishedAt: null,
    });
    saveExam();
    openExam();
  }

  function openExam() {
    showScreen('examScreen');
    renderNavigator();
    renderQuestion();
    startTimer();
  }

  function renderNavigator() {
    const grid = $('navGrid');
    grid.textContent = '';
    let lastScenario = null;
    exam.items.forEach((item, i) => {
      const scenario = C.BANK.find((c) => c.id === item.cid).s;
      if (scenario && scenario !== lastScenario) {
        grid.appendChild(el('div', 'nav-sep', C.SCENARIOS[scenario].name[lang] || C.SCENARIOS[scenario].name.en));
        lastScenario = scenario;
      }
      const btn = el('button', 'nav-btn', fmtNum(i + 1));
      btn.type = 'button';
      btn.dataset.index = String(i);
      grid.appendChild(btn);
    });
    updateNavigator();
  }

  function updateNavigator() {
    const answered = answerCount();
    const flagged = Object.keys(exam.flags).length;
    $('navProgress').textContent = t('answered') + ': ' + fmtNum(answered) + '/' + fmtNum(exam.items.length) +
      ' · ' + t('flagged') + ': ' + fmtNum(flagged);
    $('navGrid').querySelectorAll('.nav-btn').forEach((btn) => {
      const i = Number(btn.dataset.index);
      btn.classList.toggle('is-answered', C.isAnswered(exam.answers[i]));
      btn.classList.toggle('is-flagged', Boolean(exam.flags[i]));
      btn.classList.toggle('is-current', i === exam.current);
      btn.setAttribute('aria-current', i === exam.current ? 'step' : 'false');
      btn.setAttribute('aria-label', t('questionOf', { i: fmtNum(i + 1), t: fmtNum(exam.items.length) }));
    });
  }

  function renderQuestion() {
    const i = exam.current;
    const q = C.renderItem(exam.items[i], lang);
    const scenario = q.scenario ? C.SCENARIOS[q.scenario] : null;
    $('qNumber').textContent = t('questionOf', { i: fmtNum(i + 1), t: fmtNum(exam.items.length) });
    $('qScenario').textContent = badgeLabel(q);
    $('qScenarioDesc').textContent = scenario ? scenario.desc[lang] || scenario.desc.en : '';
    $('qScenarioDesc').parentElement.hidden = !scenario;
    $('qContextLine').hidden = !q.context;
    $('qContext').textContent = q.context || '';
    $('qFallback').hidden = !q.fallback;
    setRichText($('qText'), q.situation);
    $('qLegend').textContent = q.situation;
    $('qSelectHint').hidden = q.multi < 2;
    $('qSelectHint').textContent = q.multi > 1 ? t('selectN', { n: fmtNum(q.multi) }) : '';
    $('qCredit').hidden = q.source !== 'community';
    renderOptions(q, i);
    $('prevBtn').disabled = i === 0;
    $('nextBtn').disabled = i === exam.items.length - 1;
    const flagged = Boolean(exam.flags[i]);
    $('flagBtn').textContent = (flagged ? '⚑ ' : '⚐ ') + (flagged ? t('unflag') : t('flag'));
    $('flagBtn').classList.toggle('is-flagged', flagged);
    $('flagBtn').setAttribute('aria-pressed', String(flagged));
    updateNavigator();
  }

  function renderOptions(q, index) {
    const fieldset = $('qOptions');
    fieldset.querySelectorAll('.option').forEach((node) => node.remove());
    const multi = q.multi > 1;
    const chosen = [].concat(exam.answers[index] === undefined ? [] : exam.answers[index]);
    fieldset.dataset.multi = String(multi);
    q.options.forEach((text, k) => {
      const label = el('label', 'option' + (multi ? ' is-multi' : ''));
      const input = document.createElement('input');
      input.type = multi ? 'checkbox' : 'radio';
      input.name = 'answer';
      input.value = String(k);
      input.checked = chosen.indexOf(k) >= 0;
      input.addEventListener('change', () => selectAnswer(k));
      label.appendChild(input);
      label.appendChild(el('span', 'letter', C.LETTERS[k]));
      label.appendChild(setRichText(el('span', 'opt-text'), text));
      label.classList.toggle('is-selected', input.checked);
      fieldset.appendChild(label);
    });
  }

  /* Single-answer items store a number; multiple-response items store a sorted array. */
  function selectAnswer(k) {
    if (!isInProgress()) return;
    const i = exam.current;
    const multi = $('qOptions').dataset.multi === 'true';
    if (multi) {
      const current = [].concat(exam.answers[i] === undefined ? [] : exam.answers[i]);
      const next = current.indexOf(k) >= 0 ? current.filter((v) => v !== k) : current.concat(k).sort();
      if (next.length) exam.answers[i] = next;
      else delete exam.answers[i];
    } else {
      exam.answers[i] = k;
    }
    saveExam();
    const chosen = [].concat(exam.answers[i] === undefined ? [] : exam.answers[i]);
    $('qOptions').querySelectorAll('.option').forEach((label, idx) => {
      const on = chosen.indexOf(idx) >= 0;
      label.classList.toggle('is-selected', on);
      label.querySelector('input').checked = on;
    });
    updateNavigator();
  }

  function goTo(index) {
    if (index < 0 || index >= exam.items.length) return;
    exam.current = index;
    saveExam();
    renderQuestion();
    $('questionPanel').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function toggleFlag() {
    const i = exam.current;
    if (exam.flags[i]) delete exam.flags[i];
    else exam.flags[i] = true;
    saveExam();
    renderQuestion();
  }

  function askFinish() {
    const total = exam.items.length;
    const answered = answerCount();
    const unanswered = total - answered;
    $('confirmText').textContent = t('confirmFinish', { a: fmtNum(answered), t: fmtNum(total) });
    $('confirmWarn').textContent = unanswered ? t('confirmUnanswered', { u: fmtNum(unanswered) }) : '';
    $('confirmWarn').hidden = !unanswered;
    const dialog = $('confirmDialog');
    if (typeof dialog.showModal === 'function') {
      dialog.returnValue = '';
      dialog.showModal();
    } else if (window.confirm($('confirmText').textContent + ' ' + t('confirmQuestion'))) {
      finishExam(false);
    }
  }

  function finishExam(byTimeout) {
    stopTimer();
    exam.finishedAt = Math.min(Date.now(), exam.deadline);
    saveExam();
    reviewFilter = 'all';
    renderResults();
    if (byTimeout) showToast(t('timeUp'));
  }

  /* ---------- Timer ---------- */
  function startTimer() {
    stopTimer();
    tick();
    timerId = window.setInterval(tick, 1000);
  }

  function stopTimer() {
    if (timerId !== null) window.clearInterval(timerId);
    timerId = null;
  }

  function tick() {
    const remaining = exam.deadline - Date.now();
    if (remaining <= 0) {
      finishExam(true);
      return;
    }
    $('timerValue').textContent = fmtDuration(remaining);
    $('timer').classList.toggle('is-low', remaining <= LOW_TIME_MS && remaining > CRITICAL_TIME_MS);
    $('timer').classList.toggle('is-critical', remaining <= CRITICAL_TIME_MS);
  }

  /* ---------- Results ---------- */
  function renderResults() {
    const score = C.scoreExam(exam, answersArray());
    renderResultHead(score);
    $('byScenario').parentElement.hidden = !exam.scenarios.length;
    renderBars($('byScenario'), exam.scenarios.map((s) => [C.SCENARIOS[s].name[lang] || C.SCENARIOS[s].name.en, score.byScenario[s]]));
    const domains = Object.keys(score.byDomain).sort();
    renderBars($('byDomain'), domains.map((d) => ['D' + d + ' · ' + (C.DOMAINS[d].name[lang] || C.DOMAINS[d].name.en), score.byDomain[d]]));
    renderFilters(score);
    renderReview(score);
    showScreen('resultScreen');
  }

  function renderResultHead(score) {
    const head = $('resultHead');
    head.textContent = '';
    const ring = el('div', 'score-ring');
    ring.style.setProperty('--pct', String(Math.round(((score.scaled - 100) / 900) * 100)));
    ring.style.setProperty('--ring', score.passed ? 'var(--ok)' : 'var(--bad)');
    const inner = el('div', 'score-ring-inner');
    const wrap = el('div');
    wrap.appendChild(el('div', 'score-value', fmtNum(score.scaled)));
    wrap.appendChild(el('div', 'score-max', '/ ' + fmtNum(1000)));
    inner.appendChild(wrap);
    ring.appendChild(inner);

    const info = el('div');
    info.appendChild(el('h1', '', t('resultTitle')));
    info.appendChild(el('span', 'verdict ' + (score.passed ? 'pass' : 'fail'), score.passed ? t('passed') : t('failed')));
    const stats = el('div', 'result-stats');
    stats.appendChild(el('span', '', t('correctOf', { c: fmtNum(score.correct), t: fmtNum(score.total), p: fmtNum(score.percent) })));
    stats.appendChild(el('span', '', t('timeUsed') + ': ' + fmtDuration(exam.finishedAt - exam.startedAt)));
    info.appendChild(stats);
    info.appendChild(el('p', 'muted', t('scaledScore') + '. ' + t('scoreNote')));
    head.appendChild(ring);
    head.appendChild(info);
  }

  function renderBars(container, rows) {
    container.textContent = '';
    rows.forEach(([label, data]) => {
      const pct = data.total ? Math.round((100 * data.correct) / data.total) : 0;
      const row = el('div', 'bar-row');
      const top = el('div', 'bar-label');
      top.appendChild(el('span', '', label));
      top.appendChild(el('span', '', fmtNum(data.correct) + '/' + fmtNum(data.total) + ' · ' + fmtNum(pct) + '%'));
      const bar = el('div', 'bar' + (pct < LOW_SCORE_PCT ? ' is-low' : ''));
      const fill = el('span');
      fill.style.width = pct + '%';
      bar.appendChild(fill);
      row.appendChild(top);
      row.appendChild(bar);
      container.appendChild(row);
    });
  }

  function renderFilters(score) {
    const container = $('reviewFilters');
    container.textContent = '';
    const filters = [
      ['all', t('filterAll'), score.total],
      ['correct', t('filterCorrect'), score.correct],
      ['wrong', t('filterWrong'), score.wrong],
      ['blank', t('filterBlank'), score.blank],
    ];
    filters.forEach(([key, label, count]) => {
      const btn = el('button', 'filter-btn', label + ' (' + fmtNum(count) + ')');
      btn.type = 'button';
      btn.dataset.filter = key;
      btn.setAttribute('aria-pressed', String(key === reviewFilter));
      container.appendChild(btn);
    });
  }

  function renderReview(score) {
    const list = $('reviewList');
    list.textContent = '';
    const visible = score.results.filter((r) => reviewFilter === 'all' || r.status === reviewFilter);
    if (!visible.length) {
      list.appendChild(el('li', 'muted', t('noneInFilter')));
      return;
    }
    visible.forEach((r) => list.appendChild(reviewItem(r)));
  }

  function reviewItem(result) {
    const item = exam.items[result.index];
    const q = C.renderItem(item, lang);
    const answer = exam.answers[result.index];
    const statusText = { correct: t('statusCorrect'), wrong: t('statusWrong'), blank: t('statusBlank') }[result.status];
    const li = el('li', 'review-item ' + result.status);
    const top = el('div', 'review-top');
    top.appendChild(el('strong', '', t('questionOf', { i: fmtNum(result.index + 1), t: fmtNum(exam.items.length) })));
    top.appendChild(el('span', 'status ' + result.status, statusText));
    top.appendChild(el('span', 'badge', badgeLabel(q)));
    if (q.context) top.appendChild(el('span', 'muted', t('context') + ': ' + q.context));
    if (q.source === 'community') top.appendChild(el('span', 'muted', t('bankCommunity')));
    li.appendChild(top);
    li.appendChild(setRichText(el('p', 'review-q'), q.situation));

    const chosen = [].concat(answer === undefined ? [] : answer);
    const yours = chosen.length ? chosen.map((k) => C.LETTERS[k] + ') ' + q.options[k]).join('  ·  ') : t('noAnswer');
    li.appendChild(answerLine(t('yourAnswer'), yours, result.status === 'correct' ? 'is-correct' : 'is-wrong'));
    if (result.status !== 'correct') {
      const correct = q.correctIndices.map((k) => C.LETTERS[k] + ') ' + q.options[k]).join('  ·  ');
      li.appendChild(answerLine(t('correctAnswer'), correct, 'is-correct'));
    }
    const expl = el('div', 'review-expl');
    expl.appendChild(el('strong', '', t('explanation') + ': '));
    expl.appendChild(setRichText(el('span'), q.explanation));
    li.appendChild(expl);
    return li;
  }

  function answerLine(label, text, className) {
    const p = el('p', 'review-answer ' + className);
    p.appendChild(el('strong', '', label + ':'));
    p.appendChild(setRichText(el('span'), ' ' + text));
    return p;
  }

  /* ---------- Toast ---------- */
  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.hidden = false;
    window.setTimeout(() => { toast.hidden = true; }, TOAST_MS);
  }

  /* ---------- Routing ---------- */
  function renderCurrent() {
    renderStatic();
    if (C.FLASH && C.FLASH.isOpen()) C.FLASH.render();
    else if (exam && exam.finishedAt) renderResults();
    else if (isInProgress() && !$('examScreen').hidden) openExam();
    else renderStart();
  }

  function onLangChange(event) {
    lang = event.target.value;
    storage.set(LANG_KEY, lang);
    renderCurrent();
  }

  function onKeydown(event) {
    if ($('examScreen').hidden || $('confirmDialog').open) return;
    const tag = (event.target.tagName || '').toLowerCase();
    if (tag === 'select' || tag === 'textarea' || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const letterIndex = ['a', 'b', 'c', 'd'].indexOf(key);
    const digitIndex = ['1', '2', '3', '4'].indexOf(key);
    if (letterIndex >= 0 || digitIndex >= 0) {
      selectAnswer(letterIndex >= 0 ? letterIndex : digitIndex);
      return;
    }
    const rtl = langInfo().dir === 'rtl';
    if (event.key === 'ArrowRight') goTo(exam.current + (rtl ? -1 : 1));
    else if (event.key === 'ArrowLeft') goTo(exam.current + (rtl ? 1 : -1));
  }

  function bindEvents() {
    $('langSelect').addEventListener('change', onLangChange);
    $('themeToggle').addEventListener('click', toggleTheme);
    $('startBtn').addEventListener('click', startExam);
    $('resumeBtn').addEventListener('click', openExam);
    $('discardBtn').addEventListener('click', () => {
      if (!window.confirm(t('confirmDiscard'))) return;
      storage.remove(STORE_KEY);
      exam = null;
      renderStart();
    });
    $('prevBtn').addEventListener('click', () => goTo(exam.current - 1));
    $('nextBtn').addEventListener('click', () => goTo(exam.current + 1));
    $('flagBtn').addEventListener('click', toggleFlag);
    $('finishBtn').addEventListener('click', askFinish);
    $('navGrid').addEventListener('click', (event) => {
      const btn = event.target.closest('.nav-btn');
      if (btn) goTo(Number(btn.dataset.index));
    });
    $('confirmDialog').addEventListener('close', () => {
      if ($('confirmDialog').returnValue === 'confirm') finishExam(false);
    });
    $('reviewFilters').addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-btn');
      if (!btn) return;
      reviewFilter = btn.dataset.filter;
      const score = C.scoreExam(exam, answersArray());
      renderFilters(score);
      renderReview(score);
    });
    $('printBtn').addEventListener('click', () => window.print());
    $('newExamBtn').addEventListener('click', () => {
      storage.remove(STORE_KEY);
      exam = null;
      renderStart();
    });
    document.addEventListener('keydown', onKeydown);
  }

  /* Small surface shared with optional modules (flashcards.js). */
  C.APP = {
    t: t,
    lang: () => lang,
    el: el,
    fmtNum: fmtNum,
    setRichText: setRichText,
    showScreen: showScreen,
    backToStart: () => (exam && exam.finishedAt ? renderResults() : renderStart()),
    storage: storage,
    source: () => selectedSource,
  };

  /* ---------- Boot ---------- */
  function boot() {
    document.documentElement.setAttribute('data-theme', initialTheme());
    renderStatic();
    bindEvents();
    if (exam && !exam.finishedAt && exam.deadline <= Date.now()) {
      finishExam(true);
    } else if (exam && exam.finishedAt) {
      renderResults();
    } else {
      renderStart();
    }
  }

  boot();
})();
