// Validates the question bank and prints statistics. Exit code 1 on any problem.
// Usage: node tools/validate.mjs
import { loadApp, SCENARIO_FILES } from './load.mjs';

const MIN_MAIN_QUESTIONS = 2000;
// If the correct option is usually the longest, test-takers can guess without knowing the content.
// With 4 options, chance level is 25%.
const MAX_LONGEST_PCT = 40;

const C = loadApp();
const problems = C.validateBank();
const stats = C.bankStats('all');
const main = C.BANK.filter((c) => c.src !== 'community');
const community = C.BANK.filter((c) => c.src === 'community');

console.log(`Main bank:      ${stats.concepts} question types x ${stats.contexts} contexts = ${stats.mainQuestions} questions`);
console.log(`Community bank: ${stats.community} questions (${community.filter((c) => c.ans && c.ans.length > 1).length} multiple-response)`);
console.log(`Total:          ${stats.questions} questions`);
console.log(`Languages:      ${C.LANGS.map((l) => l.code).join(', ')}`);

const perScenario = {};
const perDomain = {};
main.forEach((c) => {
  perScenario[c.s] = (perScenario[c.s] || 0) + 1;
  perDomain[c.d] = (perDomain[c.d] || 0) + 1;
});
console.log('Main types per scenario:', perScenario);
console.log('Main types per domain:  ', perDomain);

SCENARIO_FILES.forEach((s) => {
  if ((perScenario[s] || 0) < C.EXAM.perScenario) {
    problems.push(`scenario ${s} has ${perScenario[s] || 0} types; at least ${C.EXAM.perScenario} required`);
  }
  const communityCount = community.filter((c) => c.s === s).length;
  if (community.length && communityCount < C.EXAM.perScenario) {
    problems.push(`community scenario ${s} has ${communityCount} questions; at least ${C.EXAM.perScenario} required`);
  }
});
if (stats.mainQuestions < MIN_MAIN_QUESTIONS) {
  problems.push(`main bank has ${stats.mainQuestions} questions; at least ${MIN_MAIN_QUESTIONS} required`);
}

const langs = C.LANGS.map((l) => l.code);
SCENARIO_FILES.forEach((scenario) => {
  const concepts = main.filter((c) => c.s === scenario);
  if (!concepts.length) return;
  langs.forEach((lang) => {
    // Missing translations are reported by validateBank(); skip them here.
    const translated = concepts.filter((c) => Array.isArray(c.t[lang]));
    if (!translated.length) return;
    const longest = translated.filter((c) => {
      const lengths = c.t[lang].slice(1, 5).map((o) => o.length);
      return lengths[0] === Math.max(...lengths);
    }).length;
    const pct = Math.round((100 * longest) / concepts.length);
    if (pct > MAX_LONGEST_PCT) {
      problems.push(`${scenario} [${lang}]: correct option is the longest in ${pct}% of types (max ${MAX_LONGEST_PCT}%)`);
    }
  });
});

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  problems.forEach((p) => console.error(' - ' + p));
  process.exit(1);
}
console.log('\nOK: bank is valid.');
