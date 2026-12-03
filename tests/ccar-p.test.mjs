// Tests for the CCAR-P profile (domain-weighted exam) and the home page catalogue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadApp } from '../tools/load.mjs';

const P = loadApp('ccar-p');
const F = loadApp('ccar-f');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('CCAR-P bank: 500 valid questions (290 original + 210 community) across all 7 domains', () => {
  const problems = P.validateBank();
  assert.equal(problems.length, 0, problems.join('\n'));
  assert.equal(P.BANK.length, 500);
  assert.equal(P.BANK.filter((c) => c.src === 'community').length, 210);
  assert.equal(P.EXAM.code, 'CCAR-P');
  assert.equal(Object.keys(P.DOMAINS).length, 7);
  Object.keys(P.DOMAINS).forEach((d) => assert.ok(P.BANK.some((c) => String(c.d) === d), 'empty domain ' + d));
});

test('CCAR-P domain quota follows the v1.1 weights and sums to 70', () => {
  const quota = P.domainQuota(70);
  assert.equal(Object.values(quota).reduce((a, b) => a + b, 0), 70);
  assert.ok(quota[3] > quota[1] && quota[1] > quota[6], JSON.stringify(quota));
});

test('CCAR-P exam: 70 unique items matching the domain quota', () => {
  const exam = P.buildExam(42, { source: 'community' });
  assert.equal(exam.items.length, 70);
  assert.equal(new Set(exam.items.map((i) => i.cid)).size, 70);
  const quota = P.domainQuota(70);
  const counts = {};
  exam.items.forEach((i) => { const d = P.conceptById(i.cid).d; counts[d] = (counts[d] || 0) + 1; });
  Object.keys(quota).forEach((d) => assert.equal(counts[d], quota[d], 'domain ' + d));
  const score = P.scoreExam(exam, exam.items.map((i) => P.renderItem(i, 'en').correctIndices));
  assert.equal(score.correct, 70);
  assert.ok(score.passed);
});

test('home page question counts match the real banks', () => {
  const home = readFileSync(join(ROOT, 'assets', 'js', 'home.js'), 'utf8');
  const count = (code) => Number(home.match(new RegExp(`code: '${code}'[^}]*questions: (\\d+)`))[1]);
  assert.equal(count('CCAR-F'), F.bankStats('all').questions);
  assert.equal(count('CCAR-P'), P.BANK.length);
});

test('UI strings resolve {code} and {fee} placeholders for both exams', () => {
  [F, P].forEach((C) => {
    Object.keys(C.UI).forEach((lang) => {
      const text = C.UI[lang].appTitle.replace('{code}', C.EXAM.code);
      assert.ok(text.includes(C.EXAM.code), lang);
      assert.ok(C.UI[lang].factFeeVal.includes('{fee}'), lang);
    });
  });
});
