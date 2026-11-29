/*
 * Exam profile: CCDV-P (Claude Certified Developer – Professional), official exam guide v1.0 (November 2026).
 * Loaded after i18n.js; overrides the default CCAR-F profile.
 * Format: 70 items (60 scored + 10 unscored), 120 minutes, scaled 720/1000, US$ 175, 8 weighted domains.
 * This simulator scores all 70 items. Questions are original (assets/js/bank/ccdv-p.js), no business contexts.
 */
(function (root) {
  'use strict';
  const C = root.CCAR;

  C.EXAM = {
    code: 'CCDV-P', name: 'Claude Certified Developer – Professional', fee: 175,
    mode: 'domains', contexts: false, questions: 70, minutes: 120, passScore: 720,
    sources: ['main'], defaultSource: 'main', storageKey: 'ccdvp', bankLangs: ['en', 'pt'],
  };

  C.SCENARIOS = {};

  C.DOMAINS = {
    1: { weight: 17, name: { en: 'Advanced Agent Architecture and Orchestration', pt: 'Arquitetura Avançada de Agentes e Orquestração', es: 'Arquitectura avanzada de agentes y orquestación', fr: "Architecture avancée d'agents et orchestration", de: 'Fortgeschrittene Agentenarchitektur und Orchestrierung', zh: '高级智能体架构与编排', hi: 'उन्नत एजेंट आर्किटेक्चर और ऑर्केस्ट्रेशन', ar: 'معمارية الوكلاء المتقدمة والتنسيق' } },
    2: { weight: 20, name: { en: 'Production Integration, Reliability, and Knowledge Grounding', pt: 'Integração em Produção, Confiabilidade e Ancoragem de Conhecimento', es: 'Integración en producción, fiabilidad y anclaje de conocimiento', fr: 'Intégration en production, fiabilité et ancrage des connaissances', de: 'Produktionsintegration, Zuverlässigkeit und Wissensverankerung', zh: '生产集成、可靠性与知识溯源', hi: 'प्रोडक्शन इंटीग्रेशन, विश्वसनीयता और नॉलेज ग्राउंडिंग', ar: 'التكامل في بيئة الإنتاج والموثوقية وتأسيس المعرفة' } },
    3: { weight: 12, name: { en: 'Observability and Production Monitoring', pt: 'Observabilidade e Monitoramento em Produção', es: 'Observabilidad y monitorización en producción', fr: 'Observabilité et supervision en production', de: 'Observability und Produktionsüberwachung', zh: '可观测性与生产监控', hi: 'ऑब्ज़र्वेबिलिटी और प्रोडक्शन मॉनिटरिंग', ar: 'قابلية الملاحظة ومراقبة بيئة الإنتاج' } },
    4: { weight: 10, name: { en: 'Advanced Debugging and Incident Response', pt: 'Depuração Avançada e Resposta a Incidentes', es: 'Depuración avanzada y respuesta a incidentes', fr: 'Débogage avancé et réponse aux incidents', de: 'Fortgeschrittenes Debugging und Incident Response', zh: '高级调试与事件响应', hi: 'उन्नत डीबगिंग और इंसिडेंट रिस्पॉन्स', ar: 'التصحيح المتقدم والاستجابة للحوادث' } },
    5: { weight: 12, name: { en: 'Evaluation Engineering and Quality Assurance', pt: 'Engenharia de Avaliação e Garantia de Qualidade', es: 'Ingeniería de evaluación y aseguramiento de la calidad', fr: "Ingénierie de l'évaluation et assurance qualité", de: 'Evaluation Engineering und Qualitätssicherung', zh: '评估工程与质量保证', hi: 'मूल्यांकन इंजीनियरिंग और गुणवत्ता आश्वासन', ar: 'هندسة التقييم وضمان الجودة' } },
    6: { weight: 8, name: { en: 'Cost and Latency Optimization at Scale', pt: 'Otimização de Custo e Latência em Escala', es: 'Optimización de coste y latencia a escala', fr: 'Optimisation des coûts et de la latence à grande échelle', de: 'Kosten- und Latenzoptimierung im großen Maßstab', zh: '规模化成本与延迟优化', hi: 'बड़े पैमाने पर लागत और लेटेंसी अनुकूलन', ar: 'تحسين التكلفة وزمن الاستجابة على نطاق واسع' } },
    7: { weight: 11, name: { en: 'Runtime Guardrails and Production Security', pt: 'Guardrails em Tempo de Execução e Segurança em Produção', es: 'Guardrails en tiempo de ejecución y seguridad en producción', fr: "Garde-fous à l'exécution et sécurité en production", de: 'Laufzeit-Guardrails und Produktionssicherheit', zh: '运行时护栏与生产安全', hi: 'रनटाइम गार्डरेल और प्रोडक्शन सुरक्षा', ar: 'ضوابط الحماية وقت التشغيل وأمن بيئة الإنتاج' } },
    8: { weight: 10, name: { en: 'Agent Fleet Operations for Software Delivery', pt: 'Operação de Frotas de Agentes na Entrega de Software', es: 'Operación de flotas de agentes para la entrega de software', fr: "Exploitation de flottes d'agents pour la livraison logicielle", de: 'Betrieb von Agentenflotten für die Softwareauslieferung', zh: '面向软件交付的智能体集群运营', hi: 'सॉफ़्टवेयर डिलीवरी के लिए एजेंट फ़्लीट ऑपरेशन', ar: 'تشغيل أساطيل الوكلاء لتسليم البرمجيات' } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
