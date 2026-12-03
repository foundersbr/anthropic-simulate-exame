// Applies the balanced CCAR-F community subset (tools/community-subset.mjs) to an existing
// assets/js/bank/community.js without re-importing the upstream repository.
// Usage: node tools/subset-community-bank.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectCommunitySubset, COMMUNITY_TOTAL } from './community-subset.mjs';

const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'js', 'bank', 'community.js');
const source = readFileSync(FILE, 'utf8');
const lines = source.split('\n');
const isItem = (line) => line.trimStart().startsWith('{"id"');
const items = lines.filter(isItem).map((line) => JSON.parse(line.trim().replace(/,$/, '')));
if (items.length === COMMUNITY_TOTAL) {
  console.log(`community.js already holds ${COMMUNITY_TOTAL} questions; nothing to do.`);
  process.exit(0);
}
const kept = selectCommunitySubset(items);
if (kept.length !== COMMUNITY_TOTAL) throw new Error(`subset has ${kept.length} questions, expected ${COMMUNITY_TOTAL}`);
const first = lines.findIndex(isItem);
const last = lines.length - 1 - [...lines].reverse().findIndex(isItem);
const body = kept.map((c) => '    ' + JSON.stringify(c)).join(',\n');
const header = lines.slice(0, first).join('\n').replace(/— \d+ questions imported/, `— ${kept.length} questions imported`);
const out = [header, body, ...lines.slice(last + 1)].join('\n');
writeFileSync(FILE, out, 'utf8');
console.log(`Kept ${kept.length} of ${items.length} community questions.`);
