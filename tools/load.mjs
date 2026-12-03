// Loads the browser scripts into a Node VM context (same order as index.html).
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const JS = join(ROOT, 'assets', 'js');

export const SCENARIO_FILES = ['support', 'codegen', 'research', 'devprod', 'ci', 'extract'];
export const EXTRA_BANK_FILES = ['community'];
export const TRANSLATION_FILES = ['de-1', 'de-2', 'fr-1', 'fr-2'];

// Standalone profiles: original questions in every language, no business contexts.
// English lives in bank/<profile>.js; other languages in bank/lang/<profile>-<lang>.js.
export const STANDALONE_PROFILES = ['ccdv-p', 'ccdv-f', 'ccao-f'];
export const STANDALONE_LANGS = ['pt', 'es', 'fr', 'de', 'zh', 'hi', 'ar'];

// Script lists mirror the <script> tags of ccar-f.html, ccar-p.html and the standalone pages.
export function scriptFiles(profile = 'ccar-f') {
  if (STANDALONE_PROFILES.includes(profile)) {
    const files = ['i18n.js', `exams/${profile}.js`, 'engine.js', `bank/${profile}.js`].map((f) => join(JS, f));
    STANDALONE_LANGS.forEach((lang) => files.push(join(JS, 'bank', 'lang', `${profile}-${lang}.js`)));
    return files.filter((file) => existsSync(file));
  }
  if (profile === 'ccar-p') {
    return ['i18n.js', 'contexts.js', 'exams/ccar-p.js', 'engine.js', 'bank/ccar-p-main.js', 'bank/ccar-p.js']
      .map((f) => join(JS, f))
      .filter((file) => existsSync(file));
  }
  if (profile === 'home') return ['i18n.js', 'home.js'].map((f) => join(JS, f));
  const files = ['i18n.js', 'contexts.js', 'engine.js'].map((f) => join(JS, f));
  [...SCENARIO_FILES, ...EXTRA_BANK_FILES].forEach((name) => files.push(join(JS, 'bank', name + '.js')));
  TRANSLATION_FILES.forEach((name) => files.push(join(JS, 'bank', 'lang', name + '.js')));
  return files.filter((file) => existsSync(file));
}

export function loadApp(profile = 'ccar-f', extraGlobals = {}) {
  const sandbox = Object.assign({ console, Intl }, extraGlobals);
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  scriptFiles(profile).forEach((file) => vm.runInContext(readFileSync(file, 'utf8'), sandbox, { filename: file }));
  return sandbox.CCAR;
}
