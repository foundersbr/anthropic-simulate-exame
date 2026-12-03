/*
 * Business contexts that vary each question type.
 * org   = organization shown in the "Context" badge
 * items = plural noun phrase (no article) used inside question text as {items}
 */
(function (root) {
  'use strict';
  const C = (root.CCAR = root.CCAR || {});

  C.CONTEXTS = [
    { org: { en: 'Regional bank', pt: 'Banco regional', es: 'Banco regional', zh: '区域性银行', hi: 'क्षेत्रीय बैंक', ar: 'بنك إقليمي' },
      items: { en: 'loan applications', pt: 'pedidos de empréstimo', es: 'solicitudes de préstamo', zh: '贷款申请', hi: 'ऋण आवेदन', ar: 'طلبات القروض' } },
    { org: { en: 'Hospital network', pt: 'Rede hospitalar', es: 'Red hospitalaria', zh: '医院集团', hi: 'अस्पताल नेटवर्क', ar: 'شبكة مستشفيات' },
      items: { en: 'patient records', pt: 'prontuários de pacientes', es: 'historias clínicas', zh: '病历记录', hi: 'मरीज़ों के रिकॉर्ड', ar: 'سجلات المرضى' } },
    { org: { en: 'E-commerce retailer', pt: 'Varejista de e-commerce', es: 'Minorista de comercio electrónico', zh: '电商零售商', hi: 'ई-कॉमर्स रिटेलर', ar: 'متجر تجارة إلكترونية' },
      items: { en: 'customer orders', pt: 'pedidos de clientes', es: 'pedidos de clientes', zh: '客户订单', hi: 'ग्राहक ऑर्डर', ar: 'طلبات العملاء' } },
    { org: { en: 'Insurance company', pt: 'Seguradora', es: 'Aseguradora', zh: '保险公司', hi: 'बीमा कंपनी', ar: 'شركة تأمين' },
      items: { en: 'insurance claims', pt: 'sinistros de seguro', es: 'reclamaciones de seguro', zh: '保险理赔', hi: 'बीमा दावे', ar: 'مطالبات التأمين' } },
    { org: { en: 'Logistics company', pt: 'Empresa de logística', es: 'Empresa de logística', zh: '物流公司', hi: 'लॉजिस्टिक्स कंपनी', ar: 'شركة خدمات لوجستية' },
      items: { en: 'shipment manifests', pt: 'manifestos de carga', es: 'manifiestos de carga', zh: '货运清单', hi: 'शिपमेंट मैनिफ़ेस्ट', ar: 'بيانات الشحنات' } },
    { org: { en: 'Law firm', pt: 'Escritório de advocacia', es: 'Bufete de abogados', zh: '律师事务所', hi: 'लॉ फ़र्म', ar: 'مكتب محاماة' },
      items: { en: 'contracts', pt: 'contratos', es: 'contratos', zh: '合同', hi: 'अनुबंध', ar: 'العقود' } },
    { org: { en: 'SaaS startup', pt: 'Startup de SaaS', es: 'Startup de SaaS', zh: 'SaaS 初创公司', hi: 'SaaS स्टार्टअप', ar: 'شركة SaaS ناشئة' },
      items: { en: 'subscription accounts', pt: 'contas de assinatura', es: 'cuentas de suscripción', zh: '订阅账户', hi: 'सब्सक्रिप्शन खाते', ar: 'حسابات الاشتراك' } },
    { org: { en: 'Telecom operator', pt: 'Operadora de telecomunicações', es: 'Operador de telecomunicaciones', zh: '电信运营商', hi: 'टेलीकॉम ऑपरेटर', ar: 'مشغّل اتصالات' },
      items: { en: 'service invoices', pt: 'faturas de serviço', es: 'facturas de servicio', zh: '服务账单', hi: 'सेवा बिल', ar: 'فواتير الخدمة' } },
    { org: { en: 'Airline', pt: 'Companhia aérea', es: 'Aerolínea', zh: '航空公司', hi: 'एयरलाइन', ar: 'شركة طيران' },
      items: { en: 'flight bookings', pt: 'reservas de voo', es: 'reservas de vuelo', zh: '航班预订', hi: 'फ़्लाइट बुकिंग', ar: 'حجوزات الرحلات' } },
    { org: { en: 'University', pt: 'Universidade', es: 'Universidad', zh: '大学', hi: 'विश्वविद्यालय', ar: 'جامعة' },
      items: { en: 'student applications', pt: 'inscrições de estudantes', es: 'solicitudes de estudiantes', zh: '学生申请', hi: 'छात्र आवेदन', ar: 'طلبات الطلاب' } },
    { org: { en: 'Government agency', pt: 'Órgão público', es: 'Organismo público', zh: '政府机构', hi: 'सरकारी एजेंसी', ar: 'جهة حكومية' },
      items: { en: 'permit requests', pt: 'pedidos de licença', es: 'solicitudes de permiso', zh: '许可申请', hi: 'परमिट अनुरोध', ar: 'طلبات التصاريح' } },
    { org: { en: 'Pharmaceutical lab', pt: 'Laboratório farmacêutico', es: 'Laboratorio farmacéutico', zh: '制药实验室', hi: 'फ़ार्मास्युटिकल लैब', ar: 'مختبر أدوية' },
      items: { en: 'clinical trial reports', pt: 'relatórios de ensaios clínicos', es: 'informes de ensayos clínicos', zh: '临床试验报告', hi: 'क्लिनिकल ट्रायल रिपोर्ट', ar: 'تقارير التجارب السريرية' } },
    { org: { en: 'Energy utility', pt: 'Distribuidora de energia', es: 'Distribuidora de energía', zh: '能源公司', hi: 'ऊर्जा कंपनी', ar: 'شركة كهرباء' },
      items: { en: 'meter readings', pt: 'leituras de medidores', es: 'lecturas de medidores', zh: '电表读数', hi: 'मीटर रीडिंग', ar: 'قراءات العدادات' } },
    { org: { en: 'Real estate agency', pt: 'Imobiliária', es: 'Inmobiliaria', zh: '房地产中介', hi: 'रियल एस्टेट एजेंसी', ar: 'وكالة عقارية' },
      items: { en: 'property listings', pt: 'anúncios de imóveis', es: 'anuncios de inmuebles', zh: '房源信息', hi: 'संपत्ति लिस्टिंग', ar: 'إعلانات العقارات' } },
    { org: { en: 'News publisher', pt: 'Editora de notícias', es: 'Editorial de noticias', zh: '新闻出版机构', hi: 'समाचार प्रकाशक', ar: 'ناشر إخباري' },
      items: { en: 'news articles', pt: 'artigos de notícias', es: 'artículos de noticias', zh: '新闻稿件', hi: 'समाचार लेख', ar: 'المقالات الإخبارية' } },
    { org: { en: 'Manufacturing plant', pt: 'Indústria de manufatura', es: 'Planta de manufactura', zh: '制造工厂', hi: 'विनिर्माण संयंत्र', ar: 'مصنع إنتاج' },
      items: { en: 'maintenance reports', pt: 'relatórios de manutenção', es: 'informes de mantenimiento', zh: '维护报告', hi: 'रखरखाव रिपोर्ट', ar: 'تقارير الصيانة' } },
    { org: { en: 'Accounting firm', pt: 'Escritório de contabilidade', es: 'Despacho contable', zh: '会计师事务所', hi: 'अकाउंटिंग फ़र्म', ar: 'مكتب محاسبة' },
      items: { en: 'tax filings', pt: 'declarações fiscais', es: 'declaraciones de impuestos', zh: '税务申报', hi: 'टैक्स फ़ाइलिंग', ar: 'الإقرارات الضريبية' } },
    { org: { en: 'Travel agency', pt: 'Agência de viagens', es: 'Agencia de viajes', zh: '旅行社', hi: 'ट्रैवल एजेंसी', ar: 'وكالة سفر' },
      items: { en: 'travel reservations', pt: 'reservas de viagem', es: 'reservas de viaje', zh: '旅行预订', hi: 'यात्रा आरक्षण', ar: 'حجوزات السفر' } },
    { org: { en: 'Food delivery app', pt: 'App de delivery de comida', es: 'App de entrega de comida', zh: '外卖平台', hi: 'फ़ूड डिलीवरी ऐप', ar: 'تطبيق توصيل طعام' },
      items: { en: 'delivery orders', pt: 'pedidos de entrega', es: 'pedidos de entrega', zh: '外卖订单', hi: 'डिलीवरी ऑर्डर', ar: 'طلبات التوصيل' } },
    { org: { en: 'HR consultancy', pt: 'Consultoria de RH', es: 'Consultora de RR. HH.', zh: '人力资源咨询公司', hi: 'HR कंसल्टेंसी', ar: 'شركة استشارات موارد بشرية' },
      items: { en: 'candidate resumes', pt: 'currículos de candidatos', es: 'currículos de candidatos', zh: '候选人简历', hi: 'उम्मीदवारों के बायोडाटा', ar: 'السير الذاتية للمرشحين' } },
    { org: { en: 'Payments fintech', pt: 'Fintech de pagamentos', es: 'Fintech de pagos', zh: '支付金融科技公司', hi: 'पेमेंट्स फ़िनटेक', ar: 'شركة تقنية مالية للمدفوعات' },
      items: { en: 'payment transactions', pt: 'transações de pagamento', es: 'transacciones de pago', zh: '支付交易', hi: 'भुगतान लेन-देन', ar: 'معاملات الدفع' } },
    { org: { en: 'Car dealership group', pt: 'Rede de concessionárias', es: 'Grupo de concesionarios', zh: '汽车经销集团', hi: 'कार डीलरशिप समूह', ar: 'مجموعة وكلاء سيارات' },
      items: { en: 'vehicle service orders', pt: 'ordens de serviço de veículos', es: 'órdenes de servicio de vehículos', zh: '车辆维修工单', hi: 'वाहन सर्विस ऑर्डर', ar: 'أوامر صيانة المركبات' } },
  ];

  /*
   * German and French, in the same order as above.
   * German {items} is always used in nominative/accusative plural (e.g. after "für", "über").
   * French {items} is always preceded by "les"/"des"/"aux" (never "de"), so no elision is needed.
   */
  const DE_FR = [
    ['Regionalbank', 'Kreditanträge', 'Banque régionale', 'demandes de prêt'],
    ['Klinikverbund', 'Patientenakten', 'Réseau hospitalier', 'dossiers patients'],
    ['Onlinehändler', 'Kundenbestellungen', 'Commerçant en ligne', 'commandes clients'],
    ['Versicherung', 'Versicherungsfälle', "Compagnie d'assurance", 'déclarations de sinistre'],
    ['Logistikunternehmen', 'Frachtmanifeste', 'Entreprise de logistique', 'manifestes de fret'],
    ['Anwaltskanzlei', 'Verträge', "Cabinet d'avocats", 'contrats'],
    ['SaaS-Start-up', 'Abonnementkonten', 'Start-up SaaS', "comptes d'abonnement"],
    ['Telekommunikationsanbieter', 'Servicerechnungen', 'Opérateur télécom', 'factures de service'],
    ['Fluggesellschaft', 'Flugbuchungen', 'Compagnie aérienne', 'réservations de vol'],
    ['Universität', 'Studienbewerbungen', 'Université', 'candidatures étudiantes'],
    ['Behörde', 'Genehmigungsanträge', 'Administration publique', 'demandes de permis'],
    ['Pharmalabor', 'Berichte über klinische Studien', 'Laboratoire pharmaceutique', "rapports d'essais cliniques"],
    ['Energieversorger', 'Zählerstände', "Fournisseur d'énergie", 'relevés de compteurs'],
    ['Immobilienagentur', 'Immobilienangebote', 'Agence immobilière', 'annonces immobilières'],
    ['Nachrichtenverlag', 'Nachrichtenartikel', 'Éditeur de presse', "articles d'actualité"],
    ['Produktionswerk', 'Wartungsberichte', 'Usine de production', 'rapports de maintenance'],
    ['Steuerberatungskanzlei', 'Steuererklärungen', 'Cabinet comptable', 'déclarations fiscales'],
    ['Reisebüro', 'Reisebuchungen', 'Agence de voyages', 'réservations de voyage'],
    ['Lieferdienst-App', 'Lieferbestellungen', 'Application de livraison de repas', 'commandes de livraison'],
    ['Personalberatung', 'Bewerberlebensläufe', 'Cabinet de conseil RH', 'CV de candidats'],
    ['Zahlungs-Fintech', 'Zahlungstransaktionen', 'Fintech de paiement', 'transactions de paiement'],
    ['Autohausgruppe', 'Werkstattaufträge', 'Groupe de concessionnaires automobiles', 'ordres de réparation de véhicules'],
  ];
  DE_FR.forEach(function (row, i) {
    const ctx = C.CONTEXTS[i];
    ctx.org.de = row[0];
    ctx.items.de = row[1];
    ctx.org.fr = row[2];
    ctx.items.fr = row[3];
  });

  // CCAR-F keeps 500 questions: 96 question types x 4 contexts (384) + 116 community questions.
  // The full list above stays as a pool; only the first CONTEXTS_IN_USE organizations are used.
  const CONTEXTS_IN_USE = 4;
  C.CONTEXTS = C.CONTEXTS.slice(0, CONTEXTS_IN_USE);
})(typeof window !== 'undefined' ? window : globalThis);
