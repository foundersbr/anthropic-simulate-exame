// Tests for the standalone banks (CCDV-P, CCDV-F, CCAO-F): original questions in every language, no business contexts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadApp, STANDALONE_PROFILES, STANDALONE_LANGS } from '../tools/load.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED = {
  'ccdv-p': { code: 'CCDV-P', domains: 8, questions: 70, fee: 175 },
  'ccdv-f': { code: 'CCDV-F', domains: 8, questions: 53, fee: 125 },
  'ccao-f': { code: 'CCAO-F', domains: 7, questions: 60, fee: 99 },
};

function allCorrect(P, exam) {
  return exam.items.map((item) => P.renderItem(item, 'en').correctIndices);
}

STANDALONE_PROFILES.forEach((profile) => {
  const P = loadApp(profile);
  const want = EXPECTED[profile];

  test(`${want.code}: profile matches the official exam guide`, () => {
    assert.equal(P.EXAM.code, want.code);
    assert.equal(P.EXAM.fee, want.fee);
    assert.equal(P.EXAM.minutes, 120);
    assert.equal(P.EXAM.passScore, 720);
    assert.equal(P.EXAM.contexts, false);
    assert.equal(Object.keys(P.DOMAINS).length, want.domains);
    const weightSum = Object.values(P.DOMAINS).reduce((s, d) => s + d.weight, 0);
    assert.ok(Math.abs(weightSum - 100) < 0.01, `weights sum to ${weightSum}`);
  });

  test(`${want.code}: at least 200 valid questions, every bank language, every domain covered`, () => {
    const problems = P.validateBank();
    assert.equal(problems.length, 0, problems.slice(0, 20).join('\n'));
    assert.ok(P.BANK.length >= 200, `${P.BANK.length} questions`);
    const langs = P.bankLangs();
    assert.ok(langs.includes('en'), 'English is always required');
    P.BANK.forEach((c) => langs.forEach((lang) => assert.ok(Array.isArray(c.t[lang]), `${c.id} missing ${lang}`)));
    Object.keys(P.DOMAINS).forEach((d) => assert.ok(P.BANK.some((c) => String(c.d) === d), 'empty domain ' + d));
  });

  test(`${want.code}: bank statistics count each question once`, () => {
    const stats = P.bankStats();
    assert.equal(stats.questions, P.BANK.length);
    assert.equal(stats.contexts, 1);
  });

  const forms = P.EXAM.forms || [{ id: undefined, questions: want.questions }];
  forms.forEach((form) => {
    test(`${want.code}${form.id ? ' [' + form.id + ']' : ''}: exam has ${form.questions} unique items following the domain quota`, () => {
      const exam = P.buildExam(7, { form: form.id });
      assert.equal(exam.items.length, form.questions);
      assert.equal(new Set(exam.items.map((i) => i.cid)).size, form.questions);
      const quota = P.domainQuota(form.questions, form.weights);
      const counts = {};
      exam.items.forEach((i) => { const d = P.conceptById(i.cid).d; counts[d] = (counts[d] || 0) + 1; });
      Object.keys(quota).forEach((d) => assert.equal(counts[d] || 0, quota[d], 'domain ' + d));
      const score = P.scoreExam(exam, allCorrect(P, exam));
      assert.equal(score.correct, form.questions);
      assert.ok(score.passed);
    });
  });

  test(`${want.code}: items render in every language (English fallback only where untranslated), no context or placeholders`, () => {
    const exam = P.buildExam(99, {});
    const bankLangs = P.bankLangs();
    P.LANGS.forEach(({ code }) => {
      exam.items.forEach((item) => {
        const q = P.renderItem(item, code);
        const translated = Array.isArray(P.conceptById(item.cid).t[code]);
        if (bankLangs.includes(code)) assert.ok(translated, `${q.id} missing ${code}`);
        assert.equal(q.fallback, !translated, `${q.id} ${code}`);
        assert.ok(!/\{[a-z]+\}/.test(q.situation), `${q.id} ${code}: placeholder`);
        assert.equal(q.context, null);
        assert.ok(!q.id.includes('#'), q.id);
        assert.ok(q.options.length === 4 || q.options.length === 5);
      });
    });
  });

  test(`${want.code}: multiple-response items need every correct option`, () => {
    const concept = P.BANK.find((c) => c.ans && c.ans.length === 2);
    assert.ok(concept, 'no multiple-response item');
    const item = { cid: concept.id, ctx: 0, perm: [0, 1, 2, 3, 4] };
    assert.equal(P.isCorrect(item, concept.ans), true);
    assert.equal(P.isCorrect(item, [concept.ans[0]]), false);
  });
});

test('CCDV-F offers both blueprint versions', () => {
  const P = loadApp('ccdv-f');
  // The bank runs in a VM context, so its arrays come from another realm; compare plain JSON copies.
  const forms = JSON.parse(JSON.stringify(P.EXAM.forms.map((f) => [f.id, f.questions])));
  assert.deepEqual(forms, [['v1', 53], ['dec2026', 70]]);
  assert.equal(P.examForm('unknown').id, 'v1');
  assert.equal(P.buildExam(1, { form: 'dec2026' }).form, 'dec2026');
});

test('home page question counts match the standalone banks', () => {
  const home = readFileSync(join(ROOT, 'assets', 'js', 'home.js'), 'utf8');
  STANDALONE_PROFILES.forEach((profile) => {
    const P = loadApp(profile);
    const m = home.match(new RegExp(`code: '${P.EXAM.code}'[^}]*href: '${profile}.html'[^}]*questions: (\\d+)`));
    assert.ok(m, `${P.EXAM.code} card missing`);
    assert.equal(Number(m[1]), P.BANK.length, P.EXAM.code);
  });
});

test('each standalone page loads its profile, bank and exactly the translations that exist', () => {
  STANDALONE_PROFILES.forEach((profile) => {
    const html = readFileSync(join(ROOT, `${profile}.html`), 'utf8');
    [`exams/${profile}.js`, `bank/${profile}.js`, 'engine.js', 'app.js'].forEach((src) => assert.ok(html.includes(src), `${profile}: ${src}`));
    STANDALONE_LANGS.forEach((lang) => {
      const src = `bank/lang/${profile}-${lang}.js`;
      const exists = existsSync(join(ROOT, 'assets', 'js', src));
      assert.equal(html.includes(src), exists, `${profile}: ${src} ${exists ? 'not loaded' : 'loaded but missing'}`);
    });
  });
});
