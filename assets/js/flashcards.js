/*
 * Flashcards: study every question of the current certification as question → answer cards.
 * Front: the question stem. Back: the correct answer(s) and the explanation.
 * Progress ("I knew it" / "Review again") is kept per certification in localStorage:
 *   <storageKey>.flash.v1 = { "known": { "<question id>": 1 } }
 * Depends on app.js (C.APP) and engine.js (C.renderItem); loaded after app.js.
 */
(function () {
  'use strict';
  const C = window.CCAR;
  const A = C.APP;
  if (!A) return;

  const STORE_KEY = C.EXAM.storageKey + '.flash.v1';
  const $ = (id) => document.getElementById(id);

  /* Texts owned by this module (kept here so i18n.js stays focused on the exam UI). */
  const TEXT = {
    en: { open: 'Study with flashcards', title: 'Flashcards', intro: 'Read the question, try to answer it in your head, then flip the card.', show: 'Show answer', hide: 'Hide answer', know: 'I knew it', again: 'Review again', shuffle: 'Shuffle', back: 'Back', allDomains: 'All domains', onlyReview: 'Only cards to review', reset: 'Reset progress', counter: 'Card {i} of {n}', known: '{k} of {n} known', answer: 'Answer', why: 'Why', empty: 'No cards left to review. Well done!', hint: 'Keys: Space flips · ← → navigate · 1 knew it · 2 review again', confirmReset: 'Reset your flashcard progress for {code}?', domainLabel: 'Domain' },
    pt: { open: 'Estudar com flashcards', title: 'Flashcards', intro: 'Leia a pergunta, tente responder mentalmente e depois vire o cartão.', show: 'Mostrar resposta', hide: 'Ocultar resposta', know: 'Eu sabia', again: 'Revisar de novo', shuffle: 'Embaralhar', back: 'Voltar', allDomains: 'Todos os domínios', onlyReview: 'Só cartões a revisar', reset: 'Zerar progresso', counter: 'Cartão {i} de {n}', known: '{k} de {n} dominados', answer: 'Resposta', why: 'Por quê', empty: 'Nenhum cartão para revisar. Muito bem!', hint: 'Teclas: Espaço vira · ← → navegam · 1 eu sabia · 2 revisar de novo', confirmReset: 'Zerar seu progresso de flashcards do {code}?', domainLabel: 'Domínio' },
    es: { open: 'Estudiar con flashcards', title: 'Flashcards', intro: 'Lee la pregunta, intenta responderla mentalmente y luego da la vuelta a la tarjeta.', show: 'Mostrar respuesta', hide: 'Ocultar respuesta', know: 'Lo sabía', again: 'Repasar otra vez', shuffle: 'Mezclar', back: 'Volver', allDomains: 'Todos los dominios', onlyReview: 'Solo tarjetas por repasar', reset: 'Reiniciar progreso', counter: 'Tarjeta {i} de {n}', known: '{k} de {n} dominadas', answer: 'Respuesta', why: 'Por qué', empty: 'No quedan tarjetas por repasar. ¡Bien hecho!', hint: 'Teclas: Espacio gira · ← → navegan · 1 lo sabía · 2 repasar', confirmReset: '¿Reiniciar tu progreso de flashcards de {code}?', domainLabel: 'Dominio' },
    fr: { open: 'Réviser avec des flashcards', title: 'Flashcards', intro: 'Lisez la question, essayez d’y répondre mentalement, puis retournez la carte.', show: 'Afficher la réponse', hide: 'Masquer la réponse', know: 'Je savais', again: 'À revoir', shuffle: 'Mélanger', back: 'Retour', allDomains: 'Tous les domaines', onlyReview: 'Seulement les cartes à revoir', reset: 'Réinitialiser', counter: 'Carte {i} sur {n}', known: '{k} sur {n} maîtrisées', answer: 'Réponse', why: 'Pourquoi', empty: 'Plus aucune carte à revoir. Bravo !', hint: 'Touches : Espace retourne · ← → naviguent · 1 je savais · 2 à revoir', confirmReset: 'Réinitialiser votre progression de flashcards pour {code} ?', domainLabel: 'Domaine' },
    de: { open: 'Mit Lernkarten üben', title: 'Lernkarten', intro: 'Lies die Frage, beantworte sie im Kopf und dreh dann die Karte um.', show: 'Antwort zeigen', hide: 'Antwort ausblenden', know: 'Wusste ich', again: 'Nochmal üben', shuffle: 'Mischen', back: 'Zurück', allDomains: 'Alle Domänen', onlyReview: 'Nur Karten zum Wiederholen', reset: 'Fortschritt zurücksetzen', counter: 'Karte {i} von {n}', known: '{k} von {n} gewusst', answer: 'Antwort', why: 'Warum', empty: 'Keine Karten mehr zum Wiederholen. Gut gemacht!', hint: 'Tasten: Leertaste dreht · ← → blättern · 1 wusste ich · 2 nochmal', confirmReset: 'Lernkarten-Fortschritt für {code} zurücksetzen?', domainLabel: 'Domäne' },
    zh: { open: '用抽认卡学习', title: '抽认卡', intro: '先读题并在心里作答，然后翻开卡片。', show: '显示答案', hide: '隐藏答案', know: '我会了', again: '再复习', shuffle: '打乱顺序', back: '返回', allDomains: '全部领域', onlyReview: '仅显示待复习卡片', reset: '重置进度', counter: '第 {i} / {n} 张', known: '已掌握 {k} / {n}', answer: '答案', why: '原因', empty: '没有待复习的卡片了，做得好！', hint: '按键：空格翻面 · ← → 切换 · 1 我会了 · 2 再复习', confirmReset: '重置 {code} 的抽认卡进度？', domainLabel: '领域' },
    hi: { open: 'फ़्लैशकार्ड से पढ़ें', title: 'फ़्लैशकार्ड', intro: 'प्रश्न पढ़ें, मन में उत्तर दें, फिर कार्ड पलटें।', show: 'उत्तर दिखाएँ', hide: 'उत्तर छिपाएँ', know: 'मुझे पता था', again: 'फिर से दोहराएँ', shuffle: 'फेरबदल करें', back: 'वापस', allDomains: 'सभी डोमेन', onlyReview: 'केवल दोहराने वाले कार्ड', reset: 'प्रगति रीसेट करें', counter: 'कार्ड {i} / {n}', known: '{n} में से {k} याद', answer: 'उत्तर', why: 'क्यों', empty: 'दोहराने के लिए कोई कार्ड नहीं बचा। शाबाश!', hint: 'कुंजियाँ: स्पेस पलटें · ← → आगे-पीछे · 1 पता था · 2 फिर से', confirmReset: '{code} के फ़्लैशकार्ड की प्रगति रीसेट करें?', domainLabel: 'डोमेन' },
    ar: { open: 'المذاكرة بالبطاقات', title: 'البطاقات التعليمية', intro: 'اقرأ السؤال وحاول الإجابة ذهنيًا، ثم اقلب البطاقة.', show: 'إظهار الإجابة', hide: 'إخفاء الإجابة', know: 'كنت أعرفها', again: 'مراجعة مرة أخرى', shuffle: 'خلط', back: 'رجوع', allDomains: 'كل المجالات', onlyReview: 'البطاقات المطلوب مراجعتها فقط', reset: 'إعادة ضبط التقدم', counter: 'البطاقة {i} من {n}', known: '{k} من {n} محفوظة', answer: 'الإجابة', why: 'السبب', empty: 'لا توجد بطاقات للمراجعة. أحسنت!', hint: 'المفاتيح: المسافة للقلب · ← → للتنقل · 1 كنت أعرفها · 2 للمراجعة', confirmReset: 'هل تريد إعادة ضبط تقدم البطاقات لـ {code}؟', domainLabel: 'المجال' },
  };

  function tx(key, vars) {
    const table = TEXT[A.lang()] || TEXT.en;
    const text = table[key] !== undefined ? table[key] : TEXT.en[key];
    const all = Object.assign({ code: C.EXAM.code }, vars || {});
    return text.replace(/\{(\w+)\}/g, (m, k) => (all[k] !== undefined ? all[k] : m));
  }

  /* ---------- State ---------- */
  const state = { open: false, domain: 'all', onlyReview: false, order: null, pos: 0, flipped: false };

  function loadProgress() {
    try {
      const saved = JSON.parse(A.storage.get(STORE_KEY));
      return saved && typeof saved.known === 'object' ? saved : { known: {} };
    } catch (e) {
      return { known: {} };
    }
  }
  let progress = loadProgress();
  function saveProgress() { A.storage.set(STORE_KEY, JSON.stringify(progress)); }

  function inSource(concept) {
    const source = A.source();
    if (source === 'all') return true;
    const community = concept.src === 'community';
    return source === 'community' ? community : !community;
  }

  function allCards() {
    return C.BANK.filter(inSource);
  }

  function deck() {
    const ids = allCards()
      .filter((c) => state.domain === 'all' || String(c.d) === state.domain)
      .filter((c) => !state.onlyReview || !progress.known[c.id])
      .map((c) => c.id);
    if (!state.order) return ids;
    const rank = new Map(state.order.map((id, i) => [id, i]));
    return ids.slice().sort((a, b) => (rank.get(a) || 0) - (rank.get(b) || 0));
  }

  function shuffleOrder() {
    const ids = allCards().map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  }

  /* Renders a question with its options in source order; business-context questions rotate contexts. */
  function renderCard(cid, index) {
    const concept = C.conceptById(cid);
    const count = concept.t.en.length - 2;
    const contexts = (C.CONTEXTS || []).length || 1;
    const item = { cid: cid, ctx: index % contexts, perm: Array.from({ length: count }, (_, i) => i) };
    return C.renderItem(item, A.lang());
  }

  /* ---------- Rendering ---------- */
  function domainName(d) {
    const name = C.DOMAINS[d].name;
    return 'D' + d + ' · ' + (name[A.lang()] || name.en);
  }

  function button(cls, text, onClick, label) {
    const b = A.el('button', cls, text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }

  function resetPosition() {
    state.pos = 0;
    state.flipped = false;
  }

  function renderToolbar(root) {
    const bar = A.el('div', 'flash-toolbar');
    const label = A.el('label', 'flash-field');
    label.appendChild(A.el('span', 'sr-only', tx('domainLabel')));
    const select = document.createElement('select');
    select.className = 'flash-select';
    [['all', tx('allDomains')]].concat(Object.keys(C.DOMAINS).map((d) => [d, domainName(d)])).forEach(([value, text]) => {
      const opt = A.el('option', '', text);
      opt.value = value;
      select.appendChild(opt);
    });
    select.value = state.domain;
    select.addEventListener('change', () => { state.domain = select.value; resetPosition(); render(); });
    label.appendChild(select);
    bar.appendChild(label);

    const toggle = A.el('label', 'flash-check');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = state.onlyReview;
    box.addEventListener('change', () => { state.onlyReview = box.checked; resetPosition(); render(); });
    toggle.appendChild(box);
    toggle.appendChild(A.el('span', '', tx('onlyReview')));
    bar.appendChild(toggle);

    bar.appendChild(button('btn btn-ghost', tx('shuffle'), () => { state.order = shuffleOrder(); resetPosition(); render(); }));
    root.appendChild(bar);
  }

  function renderStats(root, cards) {
    const pool = allCards();
    const total = pool.length;
    const known = pool.filter((c) => progress.known[c.id]).length;
    const stats = A.el('div', 'flash-stats');
    stats.appendChild(A.el('span', '', cards.length ? tx('counter', { i: A.fmtNum(state.pos + 1), n: A.fmtNum(cards.length) }) : ''));
    stats.appendChild(A.el('span', '', tx('known', { k: A.fmtNum(known), n: A.fmtNum(total) })));
    const bar = A.el('div', 'bar');
    const fill = A.el('span');
    fill.style.width = (total ? (100 * known) / total : 0) + '%';
    bar.appendChild(fill);
    root.appendChild(stats);
    root.appendChild(bar);
  }

  function renderBack(card, q) {
    const back = A.el('div', 'flash-back');
    back.appendChild(A.el('p', 'flash-label', tx('answer')));
    const list = A.el('ul', 'flash-answers');
    q.correctIndices.forEach((k) => list.appendChild(A.setRichText(A.el('li'), q.options[k])));
    back.appendChild(list);
    back.appendChild(A.el('p', 'flash-label', tx('why')));
    back.appendChild(A.setRichText(A.el('p', 'flash-expl'), q.explanation));
    card.appendChild(back);
  }

  function renderActions(root, cid) {
    const actions = A.el('div', 'flash-actions');
    actions.appendChild(button('btn btn-ghost', '←', () => go(-1), A.t('prev')));
    const flip = button('btn btn-primary', state.flipped ? tx('hide') : tx('show'), flipCard);
    flip.id = 'flashFlip';
    actions.appendChild(flip);
    if (state.flipped) {
      actions.appendChild(button('btn btn-ghost flash-again', tx('again'), () => mark(cid, false)));
      actions.appendChild(button('btn btn-ghost flash-know', tx('know'), () => mark(cid, true)));
    }
    actions.appendChild(button('btn btn-ghost', '→', () => go(1), A.t('next')));
    root.appendChild(actions);
  }

  function renderCardBox(root, cards) {
    if (!cards.length) {
      root.appendChild(A.el('p', 'flash-empty', tx('empty')));
      return;
    }
    state.pos = Math.min(state.pos, cards.length - 1);
    const cid = cards[state.pos];
    const q = renderCard(cid, state.pos);
    const card = A.el('article', 'flash-card' + (state.flipped ? ' is-flipped' : '') + (progress.known[cid] ? ' is-known' : ''));
    card.setAttribute('aria-live', 'polite');
    const meta = A.el('div', 'q-meta');
    meta.appendChild(A.el('span', 'badge', domainName(q.domain)));
    if (q.context) meta.appendChild(A.el('span', 'q-context', q.context));
    card.appendChild(meta);
    if (q.fallback) card.appendChild(A.el('p', 'q-note', A.t('originalEnglish')));
    card.appendChild(A.setRichText(A.el('p', 'flash-front q-text'), q.situation));
    if (state.flipped) renderBack(card, q);
    root.appendChild(card);
    renderActions(root, cid);
  }

  function render() {
    const root = $('flashScreen');
    root.textContent = '';
    const head = A.el('div', 'flash-head');
    const titles = A.el('div');
    titles.appendChild(A.el('h1', '', tx('title') + ' · ' + C.EXAM.code));
    titles.appendChild(A.el('p', 'muted', tx('intro')));
    head.appendChild(titles);
    head.appendChild(button('btn btn-ghost', tx('back'), close));
    root.appendChild(head);
    renderToolbar(root);
    const cards = deck();
    renderStats(root, cards);
    renderCardBox(root, cards);
    const foot = A.el('div', 'flash-foot');
    foot.appendChild(A.el('p', 'muted flash-hint', tx('hint')));
    foot.appendChild(button('btn btn-ghost', tx('reset'), resetProgress));
    root.appendChild(foot);
    updateOpenButton();
  }

  /* ---------- Actions ---------- */
  function go(step) {
    const cards = deck();
    if (!cards.length) return;
    state.pos = (state.pos + step + cards.length) % cards.length;
    state.flipped = false;
    render();
  }

  function flipCard() {
    state.flipped = !state.flipped;
    render();
    const flip = $('flashFlip');
    if (flip) flip.focus();
  }

  function mark(cid, known) {
    if (known) progress.known[cid] = 1;
    else delete progress.known[cid];
    saveProgress();
    state.flipped = false;
    // In "only to review" mode a known card leaves the deck, so the same position already shows the next card.
    if (!(known && state.onlyReview)) state.pos += 1;
    const length = deck().length;
    state.pos = length ? state.pos % length : 0;
    render();
  }

  function resetProgress() {
    if (!window.confirm(tx('confirmReset'))) return;
    progress = { known: {} };
    saveProgress();
    resetPosition();
    render();
  }

  function open() {
    state.open = true;
    state.flipped = false;
    A.showScreen('flashScreen');
    render();
  }

  function close() {
    state.open = false;
    A.backToStart();
  }

  function onKeydown(event) {
    if (!state.open || $('flashScreen').hidden) return;
    const tag = (event.target.tagName || '').toLowerCase();
    if (tag === 'select' || tag === 'input' || tag === 'textarea' || event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = document.documentElement.dir === 'rtl';
    if (event.key === ' ' && tag !== 'button') {
      event.preventDefault();
      flipCard();
    } else if (event.key === 'ArrowRight') go(rtl ? -1 : 1);
    else if (event.key === 'ArrowLeft') go(rtl ? 1 : -1);
    else if (state.flipped && (event.key === '1' || event.key === '2')) {
      const cards = deck();
      if (cards.length) mark(cards[state.pos], event.key === '1');
    }
  }

  function updateOpenButton() {
    const btn = $('flashBtn');
    if (btn) btn.textContent = tx('open');
  }

  /* ---------- Wiring ---------- */
  const openBtn = $('flashBtn');
  if (openBtn) openBtn.addEventListener('click', open);
  document.addEventListener('keydown', onKeydown);
  // app.js re-renders on language change; keep the start-screen button label in sync too.
  const langSelect = $('langSelect');
  if (langSelect) langSelect.addEventListener('change', updateOpenButton);
  updateOpenButton();

  C.FLASH = { isOpen: () => state.open, render: render, open: open };
})();
