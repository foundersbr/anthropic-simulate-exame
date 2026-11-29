/*
 * Exam profile: CCDV-F (Claude Certified Developer – Foundations).
 * Two blueprint versions:
 *   v1      — official exam guide (53 items, weights 14.7/33.1/3.1/2.6/16.8/11.0/8.1/10.6), valid until December 6, 2026.
 *   dec2026 — version effective December 7, 2026 (70 items: 60 scored + 10 unscored; weights 17/20/8/10/12/15/8/10).
 * Both: 120 minutes, scaled 720/1000, US$ 125. This simulator scores every item.
 */
(function (root) {
  'use strict';
  const C = root.CCAR;

  C.EXAM = {
    code: 'CCDV-F', name: 'Claude Certified Developer – Foundations', fee: 125,
    mode: 'domains', contexts: false, questions: 53, minutes: 120, passScore: 720,
    sources: ['main'], defaultSource: 'main', storageKey: 'ccdvf', bankLangs: ['en', 'pt'],
    formLegend: { en: 'Exam version', pt: 'Versão da prova', es: 'Versión del examen', fr: "Version de l'examen", de: 'Prüfungsversion', zh: '考试版本', hi: 'परीक्षा संस्करण', ar: 'إصدار الاختبار' },
    forms: [
      {
        id: 'v1', questions: 53,
        weights: { 1: 14.7, 2: 33.1, 3: 3.1, 4: 2.6, 5: 16.8, 6: 11.0, 7: 8.1, 8: 10.6 },
        label: { en: 'Current guide — 53 questions', pt: 'Guia atual — 53 questões', es: 'Guía actual — 53 preguntas', fr: 'Guide actuel — 53 questions', de: 'Aktueller Leitfaden — 53 Fragen', zh: '现行指南 — 53 题', hi: 'वर्तमान गाइड — 53 प्रश्न', ar: 'الدليل الحالي — 53 سؤالًا' },
        desc: { en: 'Valid until December 6, 2026. Applications and Integration weighs 33.1%.', pt: 'Válida até 6 de dezembro de 2026. Aplicações e Integração pesa 33,1%.', es: 'Válida hasta el 6 de diciembre de 2026. Aplicaciones e integración pesa un 33,1 %.', fr: "Valable jusqu'au 6 décembre 2026. Applications et intégration pèse 33,1 %.", de: 'Gültig bis 6. Dezember 2026. Anwendungen und Integration wiegt 33,1 %.', zh: '有效期至 2026 年 12 月 6 日。应用与集成占 33.1%。', hi: '6 दिसंबर 2026 तक मान्य। एप्लिकेशन और इंटीग्रेशन का भार 33.1% है।', ar: 'سارٍ حتى 6 ديسمبر 2026. وزن مجال التطبيقات والتكامل 33.1%.' },
      },
      {
        id: 'dec2026', questions: 70,
        weights: { 1: 17, 2: 20, 3: 8, 4: 10, 5: 12, 6: 15, 7: 8, 8: 10 },
        label: { en: 'New version — 70 questions', pt: 'Nova versão — 70 questões', es: 'Nueva versión — 70 preguntas', fr: 'Nouvelle version — 70 questions', de: 'Neue Version — 70 Fragen', zh: '新版本 — 70 题', hi: 'नया संस्करण — 70 प्रश्न', ar: 'الإصدار الجديد — 70 سؤالًا' },
        desc: { en: 'From December 7, 2026 (60 scored + 10 unscored; here all count). More weight on agents, prompting, evals and Claude Code.', pt: 'A partir de 7 de dezembro de 2026 (60 pontuadas + 10 não pontuadas; aqui todas contam). Mais peso em agentes, prompts, avaliação e Claude Code.', es: 'Desde el 7 de diciembre de 2026 (60 puntuadas + 10 sin puntuar; aquí cuentan todas). Más peso en agentes, prompts, evaluación y Claude Code.', fr: "À partir du 7 décembre 2026 (60 notées + 10 non notées ; ici toutes comptent). Plus de poids sur les agents, les prompts, l'évaluation et Claude Code.", de: 'Ab 7. Dezember 2026 (60 gewertet + 10 ungewertet; hier zählen alle). Mehr Gewicht auf Agenten, Prompting, Evaluierung und Claude Code.', zh: '自 2026 年 12 月 7 日起（60 道计分 + 10 道不计分；本模拟全部计分）。智能体、提示、评估和 Claude Code 的比重更高。', hi: '7 दिसंबर 2026 से (60 अंकित + 10 बिना अंक; यहाँ सभी गिने जाते हैं)। एजेंट, प्रॉम्प्टिंग, मूल्यांकन और Claude Code पर अधिक भार।', ar: 'اعتبارًا من 7 ديسمبر 2026 (60 سؤالًا محسوبًا + 10 غير محسوبة؛ هنا تُحسب جميعها). وزن أكبر للوكلاء والأوامر والتقييم وClaude Code.' },
      },
    ],
  };

  C.SCENARIOS = {};

  C.DOMAINS = {
    1: { weight: 14.7, name: { en: 'Agents and Workflows', pt: 'Agentes e Fluxos de Trabalho', es: 'Agentes y flujos de trabajo', fr: 'Agents et workflows', de: 'Agenten und Workflows', zh: '智能体与工作流', hi: 'एजेंट और वर्कफ़्लो', ar: 'الوكلاء وسير العمل' } },
    2: { weight: 33.1, name: { en: 'Applications and Integration', pt: 'Aplicações e Integração', es: 'Aplicaciones e integración', fr: 'Applications et intégration', de: 'Anwendungen und Integration', zh: '应用与集成', hi: 'एप्लिकेशन और इंटीग्रेशन', ar: 'التطبيقات والتكامل' } },
    3: { weight: 3.1, name: { en: 'Claude Code', pt: 'Claude Code', es: 'Claude Code', fr: 'Claude Code', de: 'Claude Code', zh: 'Claude Code', hi: 'Claude Code', ar: 'Claude Code' } },
    4: { weight: 2.6, name: { en: 'Eval, Testing, and Debugging', pt: 'Avaliação, Testes e Depuração', es: 'Evaluación, pruebas y depuración', fr: 'Évaluation, tests et débogage', de: 'Evaluierung, Tests und Debugging', zh: '评估、测试与调试', hi: 'मूल्यांकन, परीक्षण और डीबगिंग', ar: 'التقييم والاختبار والتصحيح' } },
    5: { weight: 16.8, name: { en: 'Model Selection and Optimization', pt: 'Seleção de Modelos e Otimização', es: 'Selección de modelos y optimización', fr: 'Choix du modèle et optimisation', de: 'Modellauswahl und Optimierung', zh: '模型选择与优化', hi: 'मॉडल चयन और अनुकूलन', ar: 'اختيار النموذج والتحسين' } },
    6: { weight: 11.0, name: { en: 'Prompt and Context Engineering', pt: 'Engenharia de Prompt e de Contexto', es: 'Ingeniería de prompts y de contexto', fr: 'Ingénierie des prompts et du contexte', de: 'Prompt- und Context-Engineering', zh: '提示与上下文工程', hi: 'प्रॉम्प्ट और कॉन्टेक्स्ट इंजीनियरिंग', ar: 'هندسة الأوامر والسياق' } },
    7: { weight: 8.1, name: { en: 'Security and Safety', pt: 'Segurança e Proteção', es: 'Seguridad y protección', fr: 'Sécurité et sûreté', de: 'Sicherheit und Schutz', zh: '安全与防护', hi: 'सुरक्षा और संरक्षा', ar: 'الأمن والسلامة' } },
    8: { weight: 10.6, name: { en: 'Tools and MCPs', pt: 'Ferramentas e MCPs', es: 'Herramientas y MCP', fr: 'Outils et MCP', de: 'Tools und MCPs', zh: '工具与 MCP', hi: 'टूल और MCP', ar: 'الأدوات وMCP' } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
