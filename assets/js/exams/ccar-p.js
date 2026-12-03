/*
 * Exam profile: CCAR-P (Claude Certified Architect – Professional), exam guide v1.1.
 * Loaded after i18n.js; overrides the default CCAR-F profile.
 * Format: 70 items, 120 minutes, scaled 720/1000, domain-weighted (no scenario draw).
 * The real exam has 60 scored + 10 unscored items mixed in; this simulator scores all 70.
 */
(function (root) {
  'use strict';
  const C = root.CCAR;

  C.EXAM = {
    code: 'CCAR-P', name: 'Claude Certified Architect – Professional', fee: 175,
    mode: 'domains', contexts: false, questions: 70, minutes: 120, passScore: 720,
    // 'all' mixes the original bank (bank/ccar-p-main.js) with the community bank (bank/ccar-p.js).
    sources: ['all', 'community'], defaultSource: 'all', storageKey: 'ccarp', bankLangs: ['en'],
  };

  C.SCENARIOS = {};

  C.DOMAINS = {
    1: { weight: 18, name: { en: 'Solution Design and Architecture', pt: 'Design de Soluções e Arquitetura', es: 'Diseño de soluciones y arquitectura', fr: 'Conception de solutions et architecture', de: 'Lösungsdesign und Architektur', zh: '解决方案设计与架构', hi: 'समाधान डिज़ाइन और आर्किटेक्चर', ar: 'تصميم الحلول والمعمارية' } },
    2: { weight: 13, name: { en: 'Claude Models, Prompting, and Context Engineering', pt: 'Modelos Claude, Prompting e Engenharia de Contexto', es: 'Modelos Claude, prompting e ingeniería de contexto', fr: 'Modèles Claude, prompting et ingénierie du contexte', de: 'Claude-Modelle, Prompting und Context Engineering', zh: 'Claude 模型、提示与上下文工程', hi: 'Claude मॉडल, प्रॉम्प्टिंग और कॉन्टेक्स्ट इंजीनियरिंग', ar: 'نماذج Claude والأوامر وهندسة السياق' } },
    3: { weight: 21, name: { en: 'Integration', pt: 'Integração', es: 'Integración', fr: 'Intégration', de: 'Integration', zh: '集成', hi: 'एकीकरण', ar: 'التكامل' } },
    4: { weight: 17, name: { en: 'Evaluation, Testing, and Optimization', pt: 'Avaliação, Testes e Otimização', es: 'Evaluación, pruebas y optimización', fr: 'Évaluation, tests et optimisation', de: 'Evaluierung, Tests und Optimierung', zh: '评估、测试与优化', hi: 'मूल्यांकन, परीक्षण और अनुकूलन', ar: 'التقييم والاختبار والتحسين' } },
    5: { weight: 16, name: { en: 'Governance, Safety, and Risk Management', pt: 'Governança, Segurança e Gestão de Riscos', es: 'Gobernanza, seguridad y gestión de riesgos', fr: 'Gouvernance, sécurité et gestion des risques', de: 'Governance, Sicherheit und Risikomanagement', zh: '治理、安全与风险管理', hi: 'गवर्नेंस, सुरक्षा और जोखिम प्रबंधन', ar: 'الحوكمة والأمان وإدارة المخاطر' } },
    6: { weight: 7, name: { en: 'Stakeholder Communication and Lifecycle Management', pt: 'Comunicação com Stakeholders e Gestão do Ciclo de Vida', es: 'Comunicación con stakeholders y gestión del ciclo de vida', fr: 'Communication avec les parties prenantes et gestion du cycle de vie', de: 'Stakeholder-Kommunikation und Lifecycle-Management', zh: '利益相关方沟通与生命周期管理', hi: 'हितधारक संचार और जीवनचक्र प्रबंधन', ar: 'التواصل مع أصحاب المصلحة وإدارة دورة الحياة' } },
    7: { weight: 8, name: { en: 'Developer Productivity and Operational Enablement', pt: 'Produtividade do Desenvolvedor e Habilitação Operacional', es: 'Productividad del desarrollador y habilitación operativa', fr: 'Productivité des développeurs et habilitation opérationnelle', de: 'Entwicklerproduktivität und operative Befähigung', zh: '开发者效率与运营赋能', hi: 'डेवलपर उत्पादकता और परिचालन सक्षमता', ar: 'إنتاجية المطورين والتمكين التشغيلي' } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
