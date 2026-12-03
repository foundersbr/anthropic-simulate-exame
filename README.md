# Claude Certification Mock Exams

Free, **unofficial** practice exams for the five **Claude (Anthropic) certifications**, built as a static website that runs entirely in the browser — no account, no backend, no build step. Pick a certification, sit a timed exam that follows the official blueprint weights, and get a full scored review with explanations at the end.

**Live site:** https://foundersbr.github.io/anthropic-simulate-exame/

> 🇧🇷 *Simulados não oficiais das 5 certificações Claude, com interface em 8 idiomas (incluindo português) e questões em português nas provas CCAO-F, CCDV-F e CCDV-P.*

## Certifications covered

| Code | Certification | Page | Question bank | Per exam |
|---|---|---|---|---|
| **CCAO-F** | Claude Certified Associate – Foundations | `ccao-f.html` | 202 original questions (EN, PT-BR) | 60, weighted across 7 domains (guide v1.0) |
| **CCDV-F** | Claude Certified Developer – Foundations | `ccdv-f.html` | 500 original questions (EN, PT-BR) | 53 (current guide, until Dec 6, 2026) or 70 (new version, from Dec 7, 2026), weighted across 8 domains |
| **CCDV-P** | Claude Certified Developer – Professional | `ccdv-p.html` | 210 original questions (EN, PT-BR) | 70, weighted across 8 domains (guide v1.0) |
| **CCAR-F** | Claude Certified Architect – Foundations (CCA-F) | `ccar-f.html` | 500 questions (8 languages + community bank) | 60, 4 of 6 scenarios |
| **CCAR-P** | Claude Certified Architect – Professional | `ccar-p.html` | 500 questions: 290 original + 210 community (EN) | 70, weighted across 7 domains (guide v1.1) |

Every exam: **120 minutes**, passing score **720/1000** (linear estimate), single-answer and **multiple-response** ("select 2") items.

## Features

- **Exam-like experience** — the timer never pauses and submits automatically at zero; you only see right and wrong answers after submitting.
- **Detailed results** — estimated score, pass/fail, performance per domain (and per scenario on CCAR-F), and a full review with an explanation for every question.
- **Blueprint-weighted draws** — each attempt samples questions according to the official domain weights, so no two exams are the same.
- **8 interface languages** — English, Português (Brasil), Español, Français, Deutsch, 中文（简体）, हिन्दी and العربية (RTL), switchable from the top-right menu. Questions that are not yet translated show the English text with a notice.
- **Progress is saved** — reloading the page keeps your exam in progress.
- **Comfortable to use** — flag questions for review, jump by number, keyboard shortcuts (A–D / 1–4, ← →), light/dark theme, printable results, mobile layout.
- **Fair options** — options are shuffled every attempt, and a validator ensures the correct answer is not systematically the longest one, so you cannot pass by guessing from length.

## About the questions

Real exam content is confidential (candidates sign an NDA), and **nothing in this project comes from a real exam**.

- **CCAO-F, CCDV-F and CCDV-P** — original questions written for this project against the public exam guides. Available in English and Brazilian Portuguese.
- **CCAR-F main bank** — 384 questions built from 96 original question types × 4 business contexts (bank, hospital, e-commerce, insurer), in 8 languages.
- **CCAR-P original bank** — 290 original questions written for this project against the public exam guide v1.1 (English).
- **CCAR-F community bank and CCAR-P community bank** — MIT-licensed questions by Utkarsh Agarwal and contributors, used with attribution (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).

Question counts, time limits and weights can change — always check the official exam guide.

## Credits and thanks

This simulator exists thanks to people who share their knowledge openly with the community. A special thank-you to:

- **Nils Diekmann ([@KinNeko-De](https://github.com/KinNeko-De))** — for the tips and study materials shared on GitHub.
- **Ahmed Hasan ([@ahmdhsn-dev](https://github.com/ahmdhsn-dev))** — for the tips and study materials shared on GitHub.
- **Matthew Purcell** ([LinkedIn](https://www.linkedin.com/in/purcellmatthew)) — for his CCDV-F practice question set and exam insights, which guided the study topics (no questions were copied).
- **Utkarsh Agarwal ([@utkarsh1agarwal](https://github.com/utkarsh1agarwal)) and contributors** — for the [claude-architect-exam-guide](https://github.com/utkarsh1agarwal/claude-architect-exam-guide) (MIT): its study guide, mock exams and the community question banks used in CCAR-F and CCAR-P.

Thank you, friends, for your contributions — the materials and tips you made available here on GitHub made this project possible.

## 👋 About the author

Hi, my name is **Kelvin**. I started this project to help people who struggle to prepare for the **Claude certifications** (CCAO-F, CCDV-F, CCDV-P, CCAR-F and CCAR-P). I have already earned my first SAP certification, and I built this simulator so anyone can practise for the Claude exams for free.

**Want to support me?** I don't need money. What I need is an **opportunity** to move abroad from Brazil and keep growing my knowledge.

I'm looking for **SAP Basis** or **Junior AI Engineer** roles in Europe: **Portugal, France, Spain, Switzerland, Germany, Italy and Austria**.

Unfortunately I don't hold European citizenship, so the company would most likely need to sponsor my visa, but I guarantee a return on that investment. Growth opportunities in Brazil are limited.

If you'd like to help, **please refer me at your company**. It would mean a lot to me!

## Run locally

No dependencies and no build step.

```bash
# option 1: open index.html directly in the browser

# option 2: local server
python -m http.server 8080
# then open http://localhost:8080
```

### Tests and validation (Node.js 20+)

```bash
npm run validate   # checks every bank: structure, translations, option-length bias, domain coverage
npm test           # engine tests: sampling, shuffling, scoring, blueprint versions, pages
npm run check      # both
```

## Deploy to GitHub Pages

1. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main`. The workflow `.github/workflows/pages.yml` runs the tests and publishes the site.

## Project structure

```
index.html                    home page listing the five certifications
ccao-f.html ccdv-f.html ...   one page per certification
assets/css/style.css          styles: light/dark theme, responsive, RTL, print
assets/js/i18n.js             interface texts (8 languages)
assets/js/exams/<code>.js     exam profiles: format, domains, weights, blueprint versions, bank languages
assets/js/engine.js           exam sampling, rendering, scoring, bank validation
assets/js/bank/*.js           question banks (English source)
assets/js/bank/lang/*.js      translations (CCAR-F de/fr; CCAO-F, CCDV-F, CCDV-P pt)
assets/js/app.js              UI: screens, timer, persistence, language, theme
tools/validate.mjs            bank validator
tools/import-community.mjs    community bank importer
tests/*.test.mjs              unit tests (node:test)
```

### Adding a translation

Create `assets/js/bank/lang/<code>-<lang>.js` with `CCAR.addTranslations('<lang>', { id: [stem, option 1, ..., option N, explanation] })`, add its `<script>` tag to the page, and add the language to `bankLangs` in `assets/js/exams/<code>.js`. The tests check all three.

## Disclaimer

Independent study project, **not affiliated with or endorsed by Anthropic**. "Claude", "Claude Code" and related marks are trademarks of Anthropic, PBC. Scores are linear estimates; Anthropic uses its own scaled scoring. Licensed under the MIT License.
