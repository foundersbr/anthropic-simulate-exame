/*
 * Exam engine: question bank registry, exam assembly, rendering and scoring.
 * Pure functions with no DOM access so they can be unit-tested in Node.
 *
 * Concept (question type) shape:
 *   { id, s: scenarioKey, d: domain 1-5, n?: number[], src?: 'community',
 *     ans?: number[] (correct option indices, default [0]), fixed?: bool, remap?: bool,
 *     t: { <lang>: [situation, option 1, option 2, ..., explanation] } }
 * Main-bank concepts have 4 options, all languages, and may use {items} / {n} placeholders;
 * each is combined with every business context. Community questions are English-only and used as-is.
 * Standalone profiles (C.EXAM.contexts === false: CCDV-P, CCDV-F, CCAO-F) use main-bank concepts
 * without business contexts: 4-5 options, optional multiple response, every language required.
 */
(function (root) {
  'use strict';
  const C = (root.CCAR = root.CCAR || {});

  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const MAIN_OPTION_COUNT = 4;
  const STANDALONE_OPTION_COUNTS = [4, 5];
  // Standalone explanations are shared across shuffles, so they must not name options by letter.
  const LETTER_REF_RE = /\(([A-F])\)|\b(?:[Oo]ptions?|[Aa]nswers?|[Cc]hoices?)\s+[A-F]\b|^[A-F][.,:]\s|(?:^|[\s(])[A-F](?:\s*(?:and|or|,)\s*[A-F])+\b/;
  const FALLBACK_LANG = 'en';
  const LETTER_GROUP_RE = /\(([A-F](?:\s*(?:\/|,|and|or)\s*[A-F])*)\)/g;
  const SOURCES = ['main', 'community', 'all'];

  C.BANK = C.BANK || [];
  C.LETTERS = LETTERS;
  C.SOURCES = SOURCES;

  /* ---------- Registration ---------- */
  C.addConcepts = function addConcepts(scenario, list) {
    list.forEach(function (concept) {
      C.BANK.push(scenario ? Object.assign({ s: scenario }, concept) : concept);
    });
  };

  /* Adds one language to existing concepts: map = { conceptId: [texts...] }. */
  C.addTranslations = function addTranslations(lang, map) {
    Object.keys(map).forEach(function (id) {
      const concept = conceptById(id);
      if (!concept) throw new Error('addTranslations: unknown concept ' + id);
      concept.t[lang] = map[id];
    });
  };

  /* ---------- Helpers ---------- */
  function conceptById(id) {
    return C.BANK.find(function (c) { return c.id === id; });
  }
  C.conceptById = conceptById;

  function isCommunity(concept) {
    return concept.src === 'community';
  }

  /* Standalone profiles have no business contexts. */
  function isStandalone() {
    return Boolean(C.EXAM && C.EXAM.contexts === false);
  }

  /* Languages every question of this profile must have. Default: all interface languages.
     A profile may ship a smaller set (e.g. ['en']); missing languages render the English text with a notice. */
  function bankLangs() {
    if (C.EXAM && Array.isArray(C.EXAM.bankLangs)) return C.EXAM.bankLangs.slice();
    return C.LANGS.map(function (l) { return l.code; });
  }
  C.bankLangs = bankLangs;

  function usesContexts(concept) {
    return !isCommunity(concept) && !isStandalone();
  }

  function contextCount() {
    return isStandalone() ? 1 : (C.CONTEXTS || []).length;
  }

  function optionCount(concept) {
    return concept.t[FALLBACK_LANG].length - 2;
  }

  function correctSet(concept) {
    return concept.ans || [0];
  }

  function range(n) {
    return Array.from({ length: n }, function (_, i) { return i; });
  }

  /* Deterministic PRNG so an exam can be rebuilt from its seed. */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(arr, rng) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function scenarioKeys() {
    return Object.keys(C.SCENARIOS);
  }

  function inSource(concept, source) {
    if (source === 'all') return true;
    return source === 'community' ? isCommunity(concept) : !isCommunity(concept);
  }

  /* ---------- Statistics ---------- */
  C.bankStats = function bankStats(source) {
    const src = source || 'main';
    const contexts = contextCount();
    const main = C.BANK.filter(function (c) { return !isCommunity(c); }).length;
    const community = C.BANK.length - main;
    const mainQuestions = main * contexts;
    const questions = src === 'main' ? mainQuestions : src === 'community' ? community : mainQuestions + community;
    return {
      concepts: main,
      contexts: contexts,
      community: community,
      mainQuestions: mainQuestions,
      questions: questions,
      scenarios: scenarioKeys().length,
    };
  };

  /*
   * Build a new exam: N scenarios drawn at random, M distinct questions per scenario,
   * a random context per main-bank question and a random option order.
   */
  function makeItem(concept, rng) {
    const options = range(optionCount(concept));
    return {
      cid: concept.id,
      ctx: usesContexts(concept) ? Math.floor(rng() * C.CONTEXTS.length) : 0,
      perm: concept.fixed ? options : shuffled(options, rng),
    };
  }

  /*
   * Number of questions per domain, proportional to the blueprint weights (largest remainder).
   * weights: optional { domain: weight } override, e.g. from an exam form.
   */
  C.domainQuota = function domainQuota(total, weights) {
    const keys = Object.keys(C.DOMAINS);
    const weightOf = function (d) { return weights && weights[d] !== undefined ? weights[d] : C.DOMAINS[d].weight; };
    const weightSum = keys.reduce(function (s, d) { return s + weightOf(d); }, 0);
    const raw = keys.map(function (d) { return { d: d, exact: (total * weightOf(d)) / weightSum }; });
    raw.forEach(function (r) { r.n = Math.floor(r.exact); });
    let left = total - raw.reduce(function (s, r) { return s + r.n; }, 0);
    raw.slice().sort(function (a, b) { return (b.exact - b.n) - (a.exact - a.n); }).forEach(function (r) {
      if (left > 0) { r.n++; left--; }
    });
    const quota = {};
    raw.forEach(function (r) { quota[r.d] = r.n; });
    return quota;
  };

  /* Exam form (e.g. a blueprint version): { id, questions, weights }. Defaults to the first form. */
  C.examForm = function examForm(formId) {
    const forms = (C.EXAM && C.EXAM.forms) || [];
    return forms.find(function (f) { return f.id === formId; }) || forms[0] || null;
  };

  /* Domain-weighted exam (CCAR-P, CCDV, CCAO): questions mixed across domains, no scenario draw. */
  function buildDomainExam(cfg, rng, examSeed) {
    const form = C.examForm(cfg.form);
    const total = form ? form.questions : cfg.questions;
    const quota = C.domainQuota(total, form ? form.weights : null);
    let items = [];
    Object.keys(quota).forEach(function (d) {
      const pool = C.BANK.filter(function (c) { return String(c.d) === d && inSource(c, cfg.source); });
      if (pool.length < quota[d]) throw new Error('Domain ' + d + ' has ' + pool.length + ' questions; ' + quota[d] + ' required.');
      shuffled(pool, rng).slice(0, quota[d]).forEach(function (concept) { items.push(makeItem(concept, rng)); });
    });
    items = shuffled(items, rng);
    const exam = { seed: examSeed, source: cfg.source, scenarios: [], items: items };
    if (form) exam.form = form.id;
    return exam;
  }

  C.buildExam = function buildExam(seed, config) {
    const cfg = Object.assign({ source: 'main' }, C.EXAM, config || {});
    if (SOURCES.indexOf(cfg.source) === -1) throw new Error('Unknown source ' + cfg.source);
    const examSeed = typeof seed === 'number' ? seed >>> 0 : Math.floor(Math.random() * 4294967296);
    const rng = mulberry32(examSeed);
    if (cfg.mode === 'domains') return buildDomainExam(cfg, rng, examSeed);
    const chosenScenarios = shuffled(scenarioKeys(), rng).slice(0, cfg.scenariosPerExam);

    const items = [];
    chosenScenarios.forEach(function (scenario) {
      const pool = C.BANK.filter(function (c) { return c.s === scenario && inSource(c, cfg.source); });
      if (pool.length < cfg.perScenario) {
        throw new Error('Scenario "' + scenario + '" has ' + pool.length + ' questions; ' + cfg.perScenario + ' required.');
      }
      shuffled(pool, rng).slice(0, cfg.perScenario).forEach(function (concept) {
        items.push(makeItem(concept, rng));
      });
    });

    return { seed: examSeed, source: cfg.source, scenarios: chosenScenarios, items: items };
  };

  /* ---------- Rendering ---------- */
  function localeFor(lang) {
    const found = C.LANGS.find(function (l) { return l.code === lang; });
    return (found ? found.html : 'en') + '-u-nu-latn';
  }

  /* Community questions have no placeholders (vars === null) and may contain literal "{n}". */
  function fill(text, vars) {
    if (!vars) return text;
    return text.replace(/\{(items|n)\}/g, function (_, key) { return vars[key]; });
  }

  function pickLang(map, lang) {
    return map[lang] !== undefined ? map[lang] : map[FALLBACK_LANG];
  }

  /* Rewrites "(B)", "(A/D)" … in an explanation to the letters shown after shuffling. */
  function remapLetters(text, perm) {
    return text.replace(LETTER_GROUP_RE, function (group) {
      return group.replace(/[A-F]/g, function (letter) {
        const shown = perm.indexOf(LETTERS.indexOf(letter));
        return shown >= 0 ? LETTERS[shown] : letter;
      });
    });
  }

  /* Render one exam item in a given language. */
  C.renderItem = function renderItem(item, lang) {
    const concept = conceptById(item.cid);
    if (!concept) throw new Error('Unknown concept ' + item.cid);
    const fallback = concept.t[lang] === undefined;
    const texts = pickLang(concept.t, lang);
    const count = optionCount(concept);
    let vars = null;
    let context = null;
    if (usesContexts(concept)) {
      const ctx = C.CONTEXTS[item.ctx];
      const nValue = concept.n ? concept.n[item.ctx % concept.n.length] : 0;
      vars = { items: pickLang(ctx.items, lang), n: new Intl.NumberFormat(localeFor(lang)).format(nValue) };
      context = pickLang(ctx.org, lang);
    }
    const sourceOptions = texts.slice(1, 1 + count);
    const correctIndices = correctSet(concept).map(function (a) { return item.perm.indexOf(a); }).sort();
    let explanation = fill(texts[texts.length - 1], vars);
    if (concept.remap) explanation = remapLetters(explanation, item.perm);
    return {
      id: concept.id + (usesContexts(concept) ? '#' + item.ctx : ''),
      scenario: concept.s,
      domain: concept.d,
      source: isCommunity(concept) ? 'community' : 'main',
      fallback: fallback,
      context: context,
      situation: fill(texts[0], vars),
      options: item.perm.map(function (src) { return fill(sourceOptions[src], vars); }),
      correctIndices: correctIndices,
      correctIndex: correctIndices[0],
      multi: correctIndices.length,
      explanation: explanation,
    };
  };

  /* ---------- Scoring ---------- */
  function asList(answer) {
    if (answer === undefined || answer === null) return [];
    return Array.isArray(answer) ? answer : [answer];
  }

  C.isAnswered = function isAnswered(answer) {
    return asList(answer).length > 0;
  };

  /* answer = displayed option index, or an array of them for multiple-response items. */
  C.isCorrect = function isCorrect(item, answer) {
    const chosen = asList(answer).map(function (shown) { return item.perm[shown]; }).sort();
    const expected = correctSet(conceptById(item.cid)).slice().sort();
    return chosen.length === expected.length && chosen.every(function (v, i) { return v === expected[i]; });
  };

  /* Linear estimate of the 100-1000 scaled score. */
  C.scaledScore = function scaledScore(correct, total) {
    if (total === 0) return 100;
    return Math.round(100 + (900 * correct) / total);
  };

  C.scoreExam = function scoreExam(exam, answers) {
    const byScenario = {};
    const byDomain = {};
    let correct = 0;
    let blank = 0;

    const results = exam.items.map(function (item, index) {
      const concept = conceptById(item.cid);
      const answer = answers[index];
      const isBlank = !C.isAnswered(answer);
      const ok = !isBlank && C.isCorrect(item, answer);
      if (ok) correct++;
      if (isBlank) blank++;

      const sc = (byScenario[concept.s] = byScenario[concept.s] || { correct: 0, total: 0 });
      sc.total++;
      if (ok) sc.correct++;
      const dm = (byDomain[concept.d] = byDomain[concept.d] || { correct: 0, total: 0 });
      dm.total++;
      if (ok) dm.correct++;

      return { index: index, status: ok ? 'correct' : isBlank ? 'blank' : 'wrong' };
    });

    const total = exam.items.length;
    const scaled = C.scaledScore(correct, total);
    return {
      correct: correct,
      wrong: total - correct - blank,
      blank: blank,
      total: total,
      percent: total ? Math.round((100 * correct) / total) : 0,
      scaled: scaled,
      passed: scaled >= C.EXAM.passScore,
      byScenario: byScenario,
      byDomain: byDomain,
      results: results,
    };
  };

  /* ---------- Validation ---------- */
  function validateTexts(c, lang, problems) {
    const t = c.t[lang];
    const usesPlaceholders = usesContexts(c);
    const count = optionCount(c);
    if (!Array.isArray(t) || t.length !== count + 2) {
      problems.push(c.id + ': language ' + lang + ' must have ' + (count + 2) + ' texts');
      return;
    }
    t.forEach(function (text, i) {
      if (typeof text !== 'string' || text.trim() === '') problems.push(c.id + ' [' + lang + '][' + i + ']: empty text');
      if (!usesPlaceholders) return;
      // Lower-case {word} tokens are placeholders; upper-case ones like ${API_TOKEN} are literal text.
      const unknown = (text.match(/\{[a-z]+\}/g) || []).filter(function (p) { return p !== '{items}' && p !== '{n}'; });
      if (unknown.length) problems.push(c.id + ' [' + lang + '][' + i + ']: unknown placeholder ' + unknown.join(','));
      if (text.indexOf('{n}') !== -1 && !c.n) problems.push(c.id + ' [' + lang + ']: uses {n} without n values');
    });
    const opts = t.slice(1, 1 + count);
    if (new Set(opts).size !== count) problems.push(c.id + ' [' + lang + ']: options are not distinct');
    if (isStandalone() && !isCommunity(c) && LETTER_REF_RE.test(t[t.length - 1])) {
      problems.push(c.id + ' [' + lang + ']: explanation names an option by letter');
    }
  }

  /* Structural validation of the whole bank; returns a list of problems. */
  C.validateBank = function validateBank() {
    const problems = [];
    const seen = new Set();
    const langs = C.LANGS.map(function (l) { return l.code; });
    C.BANK.forEach(function (c) {
      if (seen.has(c.id)) problems.push(c.id + ': duplicate id');
      seen.add(c.id);
      // Domain-weighted exams (CCAR-P) have no scenarios: s is null.
      if (c.s !== null && !C.SCENARIOS[c.s]) problems.push(c.id + ': unknown scenario ' + c.s);
      if (!C.DOMAINS[c.d]) problems.push(c.id + ': unknown domain ' + c.d);
      if (!c.t || !c.t[FALLBACK_LANG]) {
        problems.push(c.id + ': missing ' + FALLBACK_LANG + ' text');
        return;
      }
      const count = optionCount(c);
      if (count < 2 || count > LETTERS.length) problems.push(c.id + ': invalid option count ' + count);
      if (usesContexts(c) && count !== MAIN_OPTION_COUNT) problems.push(c.id + ': main-bank items need ' + MAIN_OPTION_COUNT + ' options');
      if (isStandalone() && !isCommunity(c) && STANDALONE_OPTION_COUNTS.indexOf(count) === -1) {
        problems.push(c.id + ': standalone items need ' + STANDALONE_OPTION_COUNTS.join(' or ') + ' options');
      }
      if (isStandalone() && !isCommunity(c) && correctSet(c).length > 1 && count < 5) {
        problems.push(c.id + ': multiple-response items need 5 options');
      }
      const ans = correctSet(c);
      if (!ans.length || new Set(ans).size !== ans.length || ans.some(function (a) { return a < 0 || a >= count; })) {
        problems.push(c.id + ': invalid ans ' + JSON.stringify(ans));
      }
      // Every language the profile promises must be present; any other translation present must still be valid.
      const required = isCommunity(c) ? [FALLBACK_LANG] : bankLangs();
      langs.forEach(function (lang) {
        if (required.indexOf(lang) !== -1 || c.t[lang] !== undefined) validateTexts(c, lang, problems);
      });
    });
    return problems;
  };
})(typeof window !== 'undefined' ? window : globalThis);
