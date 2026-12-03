// Imports the Foundations mock exams from utkarsh1agarwal/claude-architect-exam-guide (MIT)
// into assets/js/bank/community.js.
// Usage: node tools/import-community.mjs <mock-exam dir> [foundations|professional]
//   foundations : <repo>/mock-exam               -> assets/js/bank/community.js
//   professional: <repo>/professional/mock-exam  -> assets/js/bank/ccar-p.js
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectCommunitySubset } from './community-subset.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROFILES = {
  foundations: { exams: [1, 2, 3, 4, 5, 6], out: 'community.js', prefix: 'ug', label: 'Foundations' },
  professional: { exams: [1, 2, 3], out: 'ccar-p.js', prefix: 'up', label: 'Professional' },
};
const PROFILE = PROFILES[process.argv[3] || 'foundations'];
if (!PROFILE) throw new Error('Unknown profile ' + process.argv[3]);
const OUT = join(ROOT, 'assets', 'js', 'bank', PROFILE.out);
const EXAMS = PROFILE.exams;
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const SCENARIO_KEYS = {
  'customer support resolution agent': 'support',
  'code generation with claude code': 'codegen',
  'multi-agent research system': 'research',
  'developer productivity with claude': 'devprod',
  'claude code for continuous integration': 'ci',
  'structured data extraction': 'extract',
};

// Matches "**Q8.**", "**Q8. (Select TWO)**" and "**8.**"
const QUESTION_RE = /^\*\*Q?(\d+)\.(?:\s*\(Select (\w+)\))?\*\*\s*(.*)$/;
const OPTION_RE = /^-\s+([A-F])\)\s+(.*)$/;
const ANSWER_RE = /^\*\*Q?(\d+)\.\s*Answer:\s*([A-F](?:\s*,\s*[A-F])*)\*\*\s*\*\(D(\d)[^)]*\)\*\s*[—-]\s*(.*)$/;
const SCENARIO_RE = /^##\s+Scenario\s+\d+:\s*([^(]+?)\s*(?:\(.*\))?\s*$/;
// Letter references an explanation can make, e.g. "(D)", "(A/D)", "(A, B)".
const PAREN_REF_RE = /\(([A-F](?:\s*(?:\/|,|and|or)\s*[A-F])*)\)/g;
// Bare references such as "C wastes", "(B and D describe", "A (piping" — cannot be remapped safely.
// "A" alone is usually the English article, so it only counts when followed by "(", "/", "," or "and/or <letter>".
const BARE_LETTER_RE = /(^|[\s(,;:"'/])([B-F])(?=[\s,.;:)/'"]|$)/;
const BARE_A_RE = /(^|[\s(])A(?=\s*[(/,]|\s+(?:and|or)\s+[B-F]\b|\s+(?:is|alone|only|would|does)\b)/;
function hasBareRef(explanation) {
  const withoutParenGroups = explanation.replace(PAREN_REF_RE, '').replace(/`[^`]*`/g, '');
  PAREN_REF_RE.lastIndex = 0;
  return BARE_LETTER_RE.test(withoutParenGroups) || BARE_A_RE.test(withoutParenGroups);
}

function parseQuestions(text) {
  const lines = text.split(/\r?\n/);
  const questions = [];
  let scenario = null;
  let current = null;
  for (const line of lines) {
    const sc = line.match(SCENARIO_RE);
    if (sc) {
      scenario = SCENARIO_KEYS[sc[1].trim().toLowerCase()];
      if (!scenario) throw new Error('Unknown scenario: ' + sc[1]);
      current = null;
      continue;
    }
    const q = line.match(QUESTION_RE);
    if (q) {
      current = { n: Number(q[1]), scenario, select: q[2] || null, stem: [q[3].trim()], options: [] };
      questions.push(current);
      continue;
    }
    if (!current) continue;
    const opt = line.match(OPTION_RE);
    if (opt) {
      current.options.push(opt[2].trim());
    } else if (line.startsWith('---') || line.startsWith('#')) {
      current = null;
    } else if (line.trim() && !current.options.length) {
      current.stem.push(line.trim());
    }
  }
  return questions;
}

function parseAnswers(text) {
  const map = new Map();
  text.split(/\r?\n/).forEach((line) => {
    const m = line.match(ANSWER_RE);
    if (m) {
      map.set(Number(m[1]), {
        ans: m[2].split(',').map((s) => LETTERS.indexOf(s.trim())),
        domain: Number(m[3]),
        explanation: m[4].trim(),
      });
    }
  });
  return map;
}

function build(mockDir) {
  const concepts = [];
  EXAMS.forEach((exam) => {
    const questions = parseQuestions(readFileSync(join(mockDir, `exam-${exam}-questions.md`), 'utf8'));
    const answers = parseAnswers(readFileSync(join(mockDir, `exam-${exam}-answers.md`), 'utf8'));
    questions.forEach((q) => {
      const a = answers.get(q.n);
      if (!a) throw new Error(`exam ${exam} Q${q.n}: no answer`);
      if (q.options.length < 2) throw new Error(`exam ${exam} Q${q.n}: options missing`);
      const stem = q.stem.join(' ').replace(/\s+/g, ' ').trim();
      const concept = {
        id: `${PROFILE.prefix}${exam}-${String(q.n).padStart(2, '0')}`,
        s: q.scenario,
        d: a.domain,
        src: 'community',
        t: { en: [stem, ...q.options, a.explanation] },
      };
      if (a.ans.length !== 1 || a.ans[0] !== 0) concept.ans = a.ans;
      // Explanations with bare letter references keep their original option order.
      if (hasBareRef(a.explanation)) concept.fixed = true;
      else if (PAREN_REF_RE.test(a.explanation)) concept.remap = true;
      PAREN_REF_RE.lastIndex = 0;
      concepts.push(concept);
    });
  });
  return concepts;
}

function serialize(concepts) {
  const header = `/*
 * ${PROFILE.label} question bank — ${concepts.length} questions imported from
 * "Claude Certified Architect Exam Guide" by Utkarsh Agarwal and contributors
 * https://github.com/utkarsh1agarwal/claude-architect-exam-guide
 * Copyright (c) 2026 Claude Architect Exam Guide Contributors — MIT License (see THIRD_PARTY_NOTICES.md).
 *
 * GENERATED by tools/import-community.mjs — do not edit by hand.
 * Text array order: [stem, option A, option B, ..., explanation]. ans = indices of correct options (default [0]).
 * fixed = keep original option order (explanation names options by letter); remap = rewrite "(X)" letters after shuffling.
 */
(function (root) {
  'use strict';
  root.CCAR.addConcepts(null, [
`;
  const body = concepts.map((c) => '    ' + JSON.stringify(c)).join(',\n');
  return header + body + '\n  ]);\n})(typeof window !== \'undefined\' ? window : globalThis);\n';
}

const mockDir = process.argv[2];
if (!mockDir) {
  console.error('Usage: node tools/import-community.mjs <mock-exam directory>');
  process.exit(1);
}
// CCAR-F keeps a balanced 116-question subset (see tools/community-subset.mjs); CCAR-P keeps everything.
const parsed = build(mockDir);
const concepts = PROFILE.out === 'community.js' ? selectCommunitySubset(parsed) : parsed;
writeFileSync(OUT, serialize(concepts), 'utf8');
const multi = concepts.filter((c) => c.ans && c.ans.length > 1).length;
const fixed = concepts.filter((c) => c.fixed).length;
const remap = concepts.filter((c) => c.remap).length;
console.log(`Wrote ${concepts.length} questions (${multi} multiple-response, ${fixed} fixed order, ${remap} remapped) to ${OUT}`);
