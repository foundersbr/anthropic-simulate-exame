// Unit tests for the exam engine and question bank. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadApp } from '../tools/load.mjs';

const C = loadApp();
const LANGS = C.LANGS.map((l) => l.code);
const PLACEHOLDER = /\{(items|n)\}/;

test('bank has exactly 500 questions (384 main + 116 community) and no structural problems', () => {
  const stats = C.bankStats('all');
  assert.equal(stats.questions, 500);
  assert.equal(stats.mainQuestions, 384);
  assert.equal(stats.scenarios, 6);
  // validateBank runs inside the VM realm, so compare contents rather than array identity.
  const problems = C.validateBank();
  assert.equal(problems.length, 0, problems.join('\n'));
});

test('every scenario has enough question types for one exam', () => {
  Object.keys(C.SCENARIOS).forEach((s) => {
    const count = C.BANK.filter((c) => c.s === s).length;
    assert.ok(count >= C.EXAM.perScenario, `${s} has ${count}`);
  });
});

test('buildExam returns 60 unique questions from 4 distinct scenarios', () => {
  const exam = C.buildExam(12345);
  assert.equal(exam.items.length, C.EXAM.questions);
  assert.equal(new Set(exam.scenarios).size, C.EXAM.scenariosPerExam);
  assert.equal(new Set(exam.items.map((i) => i.cid)).size, C.EXAM.questions);
  exam.scenarios.forEach((s) => {
    const n = exam.items.filter((i) => C.BANK.find((c) => c.id === i.cid).s === s).length;
    assert.equal(n, C.EXAM.perScenario);
  });
  exam.items.forEach((i) => {
    assert.ok(i.ctx >= 0 && i.ctx < C.CONTEXTS.length);
    assert.deepEqual([...i.perm].sort(), [0, 1, 2, 3]);
  });
});

test('buildExam is deterministic for a seed and varies across seeds', () => {
  assert.deepEqual(C.buildExam(7), C.buildExam(7));
  assert.notDeepEqual(C.buildExam(7).items, C.buildExam(8).items);
});

test('correct answer position is spread across A-D', () => {
  const positions = [0, 0, 0, 0];
  for (let seed = 1; seed <= 50; seed++) {
    C.buildExam(seed).items.forEach((i) => { positions[i.perm.indexOf(0)]++; });
  }
  const total = positions.reduce((a, b) => a + b, 0);
  positions.forEach((p) => assert.ok(p / total > 0.2 && p / total < 0.3, `skewed: ${positions}`));
});

test('renderItem resolves placeholders in every language', () => {
  const exam = C.buildExam(99);
  LANGS.forEach((lang) => {
    exam.items.forEach((item) => {
      const q = C.renderItem(item, lang);
      [q.situation, q.explanation, ...q.options].forEach((text) => {
        assert.ok(!PLACEHOLDER.test(text), `${item.cid} [${lang}] unresolved: ${text}`);
      });
      assert.equal(q.options.length, 4);
    });
  });
});

test('renderItem maps correctIndex to the source correct option', () => {
  const concept = C.BANK[0];
  const item = { cid: concept.id, ctx: 0, perm: [2, 0, 3, 1] };
  const q = C.renderItem(item, 'en');
  assert.equal(q.correctIndex, 1);
  assert.ok(C.isCorrect(item, 1));
  assert.ok(!C.isCorrect(item, 0));
  assert.ok(!C.isCorrect(item, undefined));
});

test('scoreExam computes totals, blanks and pass/fail', () => {
  const exam = C.buildExam(2024);
  const correct = exam.items.map((i) => i.perm.indexOf(0));
  const allRight = C.scoreExam(exam, correct);
  assert.equal(allRight.correct, 60);
  assert.equal(allRight.scaled, 1000);
  assert.ok(allRight.passed);

  const blank = C.scoreExam(exam, []);
  assert.equal(blank.blank, 60);
  assert.equal(blank.scaled, 100);
  assert.ok(!blank.passed);

  const wrong = exam.items.map((i) => (i.perm.indexOf(0) + 1) % 4);
  const allWrong = C.scoreExam(exam, wrong);
  assert.equal(allWrong.wrong, 60);
  assert.equal(allWrong.correct, 0);
});

test('passing threshold: 42/60 passes, 41/60 fails', () => {
  assert.equal(C.scaledScore(42, 60), 730);
  assert.equal(C.scaledScore(41, 60), 715);
  assert.ok(C.scaledScore(42, 60) >= C.EXAM.passScore);
  assert.ok(C.scaledScore(41, 60) < C.EXAM.passScore);
});

test('community bank: 116 English questions, exam draws only community items', () => {
  assert.equal(C.bankStats('community').questions, 116);
  assert.equal(C.bankStats('all').questions, C.bankStats('main').questions + 116);
  const exam = C.buildExam(31, { source: 'community' });
  assert.equal(exam.items.length, 60);
  exam.items.forEach((i) => assert.equal(C.conceptById(i.cid).src, 'community'));
  const mixed = C.buildExam(31, { source: 'all' });
  assert.equal(new Set(mixed.items.map((i) => i.cid)).size, 60);
});

test('community questions fall back to English', () => {
  const concept = C.BANK.find((c) => c.src === 'community');
  const q = C.renderItem({ cid: concept.id, ctx: 0, perm: [0, 1, 2, 3] }, 'pt');
  assert.ok(q.fallback);
  assert.equal(q.context, null);
  assert.equal(q.situation, concept.t.en[0]);
});

test('multiple-response: both correct options are required', () => {
  const concept = C.BANK.find((c) => c.ans && c.ans.length === 2);
  // Fixed-order items always show options in source order.
  const item = { cid: concept.id, ctx: 0, perm: concept.fixed ? [0, 1, 2, 3] : [3, 2, 1, 0] };
  const q = C.renderItem(item, 'en');
  assert.equal(q.multi, 2);
  const shown = q.correctIndices;
  assert.ok(C.isCorrect(item, shown));
  assert.ok(C.isCorrect(item, [...shown].reverse()));
  assert.ok(!C.isCorrect(item, [shown[0]]));
  const wrongExtra = [0, 1, 2, 3].filter((k) => !shown.includes(k)).slice(0, 1);
  assert.ok(!C.isCorrect(item, [...shown, ...wrongExtra]));
  assert.ok(!C.isAnswered([]));
});

test('remap rewrites parenthesised option letters after shuffling', () => {
  const concept = C.BANK.find((c) => c.remap && /\(D\)/.test(c.t.en.at(-1)));
  // perm [3,0,1,2] shows original D first: A->B, B->C, C->D, D->A.
  const shownLetter = { A: 'B', B: 'C', C: 'D', D: 'A' };
  const expected = concept.t.en.at(-1).replace(/\(([A-F](?:\s*(?:\/|,|and|or)\s*[A-F])*)\)/g,
    (group) => group.replace(/[A-D]/g, (l) => shownLetter[l]));
  const q = C.renderItem({ cid: concept.id, ctx: 0, perm: [3, 0, 1, 2] }, 'en');
  assert.equal(q.explanation, expected);
  assert.notEqual(q.explanation, concept.t.en.at(-1));
});

test('fixed questions keep the original option order', () => {
  const concept = C.BANK.find((c) => c.fixed);
  for (let seed = 1; seed <= 30; seed++) {
    const item = C.buildExam(seed, { source: 'community' }).items.find((i) => i.cid === concept.id);
    if (item) assert.deepEqual([...item.perm], [0, 1, 2, 3]);
  }
});

test('score breakdown sums match totals', () => {
  const exam = C.buildExam(5);
  const answers = exam.items.map((i, k) => (k % 3 === 0 ? i.perm.indexOf(0) : undefined));
  const s = C.scoreExam(exam, answers);
  const sum = (obj) => Object.values(obj).reduce((a, b) => a + b.correct, 0);
  assert.equal(sum(s.byScenario), s.correct);
  assert.equal(sum(s.byDomain), s.correct);
  assert.equal(s.correct + s.wrong + s.blank, s.total);
});
