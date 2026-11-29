/*
 * Exam profile: CCAO-F (Claude Certified Associate – Foundations), official exam guide v1.0.
 * Format: 60 items, 120 minutes, scaled 720/1000, US$ 99, 7 weighted domains. Non-developer track.
 */
(function (root) {
  'use strict';
  const C = root.CCAR;

  C.EXAM = {
    code: 'CCAO-F', name: 'Claude Certified Associate – Foundations', fee: 99,
    mode: 'domains', contexts: false, questions: 60, minutes: 120, passScore: 720,
    sources: ['main'], defaultSource: 'main', storageKey: 'ccaof', bankLangs: ['en', 'pt'],
  };

  C.SCENARIOS = {};

  C.DOMAINS = {
    1: { weight: 14, name: { en: 'Prompting and Task Execution', pt: 'Prompts e Execução de Tarefas', es: 'Prompts y ejecución de tareas', fr: 'Prompts et exécution des tâches', de: 'Prompting und Aufgabenausführung', zh: '提示与任务执行', hi: 'प्रॉम्प्टिंग और कार्य निष्पादन', ar: 'كتابة الأوامر وتنفيذ المهام' } },
    2: { weight: 21, name: { en: 'Output Evaluation and Validation', pt: 'Avaliação e Validação de Respostas', es: 'Evaluación y validación de resultados', fr: 'Évaluation et validation des résultats', de: 'Bewertung und Validierung von Ausgaben', zh: '输出评估与验证', hi: 'आउटपुट मूल्यांकन और सत्यापन', ar: 'تقييم المخرجات والتحقق منها' } },
    3: { weight: 12, name: { en: 'Product and Model Selection', pt: 'Seleção de Produtos e Modelos', es: 'Selección de productos y modelos', fr: 'Choix des produits et des modèles', de: 'Produkt- und Modellauswahl', zh: '产品与模型选择', hi: 'उत्पाद और मॉडल चयन', ar: 'اختيار المنتج والنموذج' } },
    4: { weight: 16, name: { en: 'Workflow Integration and Solution Design', pt: 'Integração a Fluxos de Trabalho e Desenho de Soluções', es: 'Integración en flujos de trabajo y diseño de soluciones', fr: 'Intégration aux processus et conception de solutions', de: 'Workflow-Integration und Lösungsdesign', zh: '工作流集成与方案设计', hi: 'वर्कफ़्लो इंटीग्रेशन और समाधान डिज़ाइन', ar: 'دمج سير العمل وتصميم الحلول' } },
    5: { weight: 12, name: { en: 'Configuration and Knowledge Management', pt: 'Configuração e Gestão do Conhecimento', es: 'Configuración y gestión del conocimiento', fr: 'Configuration et gestion des connaissances', de: 'Konfiguration und Wissensmanagement', zh: '配置与知识管理', hi: 'कॉन्फ़िगरेशन और ज्ञान प्रबंधन', ar: 'الإعداد وإدارة المعرفة' } },
    6: { weight: 15, name: { en: 'Governance, Risk, and Responsible Use', pt: 'Governança, Risco e Uso Responsável', es: 'Gobernanza, riesgo y uso responsable', fr: 'Gouvernance, risques et usage responsable', de: 'Governance, Risiko und verantwortungsvolle Nutzung', zh: '治理、风险与负责任使用', hi: 'गवर्नेंस, जोखिम और ज़िम्मेदार उपयोग', ar: 'الحوكمة والمخاطر والاستخدام المسؤول' } },
    7: { weight: 10, name: { en: 'Troubleshooting and Optimization', pt: 'Solução de Problemas e Otimização', es: 'Resolución de problemas y optimización', fr: 'Dépannage et optimisation', de: 'Fehlerbehebung und Optimierung', zh: '故障排查与优化', hi: 'समस्या निवारण और अनुकूलन', ar: 'استكشاف الأخطاء وإصلاحها والتحسين' } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
