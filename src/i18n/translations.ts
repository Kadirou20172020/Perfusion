import { Language } from '../types/infusion';

export interface TranslationSchema {
  brand: string;
  nav: {
    calculator: string;
    protocols: string;
    history: string;
    safety: string;
  };
  workspace: {
    title: string;
    subtitle: string;
    reset: string;
    printSheet: string;
  };
  inputs: {
    sectionProtocol: string;
    protocolLabel: string;
    customMedPlaceholder: string;
    medicationNameLabel: string;
    sectionPrescription: string;
    prescribedDose: string;
    amountUnit: string;
    weightScaling: string;
    weightBased: string;
    fixedDose: string;
    timeBase: string;
    perMinute: string;
    perHour: string;
    per24Hours: string;
    patientWeight: string;
    kgUnit: string;
    sectionConcentration: string;
    modeDilution: string;
    modeDirect: string;
    drugQuantity: string;
    diluentVolume: string;
    mlUnit: string;
    computedConcentration: string;
    directConcentration: string;
    concentrationUnit: string;
    sectionCalibration: string;
    pumpPrecision: string;
    decimal0: string;
    decimal1: string;
    decimal2: string;
    dropSetCalibration: string;
    drop15: string;
    drop20: string;
    drop60: string;
  };
  output: {
    rateHeader: string;
    pumpProgramRate: string;
    exactUnrounded: string;
    incompletePrompt: string;
    unitMismatchTitle: string;
    gravityDropRate: string;
    dropsPerMinUnit: string;
    hourlyMassDelivery: string;
    volume24h: string;
    containerDuration: string;
    notApplicableDirect: string;
    hoursShort: string;
    minutesShort: string;
    safetyStatus: {
      nominal: string;
      caution: string;
      critical: string;
      incomplete: string;
    };
    protocolGuidanceTitle: string;
    diluentLabel: string;
    routeLabel: string;
    clinicalNoteLabel: string;
    auditTitle: string;
    formulaLabel: string;
  };
  verification: {
    title: string;
    subtitle: string;
    rightMedication: string;
    rightDose: string;
    rightConcentration: string;
    rightRouteAndPump: string;
    doubleCheckedByPeer: string;
    patientRefLabel: string;
    patientRefPlaceholder: string;
    clinicalNoteLabel: string;
    clinicalNotePlaceholder: string;
    saveButton: string;
    savedConfirmation: string;
    highAlertWarning: string;
    privacyHint: string;
  };
  protocolsPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterHighAlert: string;
    highAlertTag: string;
    standardTag: string;
    standardPrep: string;
    usualRange: string;
    loadIntoCalculator: string;
    noResults: string;
  };
  historyPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterHighAlert: string;
    filterVerified: string;
    exportCsv: string;
    clearAll: string;
    confirmClearAll: string;
    cancel: string;
    confirm: string;
    emptyTitle: string;
    emptySubtitle: string;
    goToCalculator: string;
    colTime: string;
    colMedication: string;
    colPrescription: string;
    colConcentration: string;
    colRate: string;
    colVerification: string;
    colActions: string;
    verifiedLabel: string;
    doubleCheckedLabel: string;
    unverifiedLabel: string;
    reloadAction: string;
    deleteAction: string;
    recordsCount: string;
  };
  safetyPage: {
    title: string;
    subtitle: string;
    fiveRightsTitle: string;
    fiveRightsItems: { title: string; detail: string }[];
    pitfallsTitle: string;
    pitfallsItems: { title: string; detail: string }[];
    disclaimerTitle: string;
    disclaimerBody: string;
  };
  footer: {
    notice: string;
    localOnly: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  fr: {
    brand: 'Perfusio',
    nav: {
      calculator: 'Calculateur',
      protocols: 'Protocoles',
      history: 'Historique local',
      safety: 'Sécurité médicale',
    },
    workspace: {
      title: 'Calculateur clinique de débit de perfusion',
      subtitle: 'Conversion dimensionnelle vérifiée en mL/h · Contrôle des seuils thérapeutiques · Sauvegarde locale chiffrée navigateur',
      reset: 'Réinitialiser',
      printSheet: 'Imprimer fiche',
    },
    inputs: {
      sectionProtocol: '01. Médicament et protocole',
      protocolLabel: 'Protocole clinique',
      customMedPlaceholder: 'Ex. Noradrénaline, Kétamine, Furosémide...',
      medicationNameLabel: 'Nom du médicament (pour le dossier local)',
      sectionPrescription: '02. Dose prescrite',
      prescribedDose: 'Dose prescrite',
      amountUnit: 'Unité',
      weightScaling: 'Indexation au poids',
      weightBased: 'Par kg (/kg)',
      fixedDose: 'Dose fixe',
      timeBase: 'Base temporelle',
      perMinute: '/ min',
      perHour: '/ heure',
      per24Hours: '/ 24 h',
      patientWeight: 'Poids du patient',
      kgUnit: 'kg',
      sectionConcentration: '03. Préparation et concentration',
      modeDilution: 'Par dilution (Masse ÷ Volume)',
      modeDirect: 'Concentration directe',
      drugQuantity: 'Quantité totale diluée',
      diluentVolume: 'Volume total (seringue / poche)',
      mlUnit: 'mL',
      computedConcentration: 'Concentration calculée',
      directConcentration: 'Concentration de la solution',
      concentrationUnit: 'Unité',
      sectionCalibration: '04. Calibration pompe et tubulure',
      pumpPrecision: 'Précision d’affichage pompe',
      decimal0: 'Entier (1 mL/h)',
      decimal1: '0,1 mL/h (Standard IVSE)',
      decimal2: '0,01 mL/h (Néonat / Micro)',
      dropSetCalibration: 'Calibre perfuseur gravité',
      drop15: '15 gttes/mL (Transfusion)',
      drop20: '20 gttes/mL (Standard)',
      drop60: '60 gttes/mL (Pédiatrique)',
    },
    output: {
      rateHeader: 'Débit de perfusion programmé',
      pumpProgramRate: 'Débit à régler sur la pompe / IVSE',
      exactUnrounded: 'Valeur exacte non arrondie',
      incompletePrompt: 'Saisissez une dose, un poids (si requis) et une concentration valides.',
      unitMismatchTitle: 'Calcul bloqué : incompatibilité d’unités',
      gravityDropRate: 'Équivalent gravité',
      dropsPerMinUnit: 'gttes/min',
      hourlyMassDelivery: 'Débit massique / horaire',
      volume24h: 'Volume sur 24 h',
      containerDuration: 'Autonomie préparation',
      notApplicableDirect: 'Mode concentration directe',
      hoursShort: 'h',
      minutesShort: 'min',
      safetyStatus: {
        nominal: 'Nominal · Paramètres cohérents',
        caution: 'Vigilance · Vérification recommandée',
        critical: 'Alerte critique · Contrôle médical requis',
        incomplete: 'En attente de paramètres valides',
      },
      protocolGuidanceTitle: 'Repères cliniques du protocole',
      diluentLabel: 'Diluant',
      routeLabel: 'Voie d’abord',
      clinicalNoteLabel: 'Consigne infirmière',
      auditTitle: 'Audit mathématique étape par étape',
      formulaLabel: 'Formule dimensionnelle',
    },
    verification: {
      title: 'Validation des 5 B et sauvegarde locale',
      subtitle: 'Cochez les points de sécurité avant de programmer la pompe et d’archiver localement.',
      rightMedication: 'Bon médicament & dilution vérifiés sur le flacon',
      rightDose: 'Bonne dose conforme à la prescription médicale écrite',
      rightConcentration: 'Bonne concentration & volume final homogénéisé',
      rightRouteAndPump: 'Bonne voie d’abord, tubulure dédiée & pompe calibrée',
      doubleCheckedByPeer: 'Double contrôle indépendant effectué par un(e) collègue',
      patientRefLabel: 'Référence chambre / lit (anonyme)',
      patientRefPlaceholder: 'Ex. Réa Lit 04',
      clinicalNoteLabel: 'Note de surveillance',
      clinicalNotePlaceholder: 'Ex. Voie centrale, contrôle glycémie H+1...',
      saveButton: 'Enregistrer dans l’historique local',
      savedConfirmation: 'Calcul sauvegardé localement',
      highAlertWarning: 'Médicament à Haut Risque : le double contrôle par un second soignant est fortement recommandé.',
      privacyHint: 'Stockage exclusivement local sur cet appareil (aucun envoi serveur). Évitez les noms complets.',
    },
    protocolsPage: {
      title: 'Référentiel des protocoles IV',
      subtitle: 'Dilutions usuelles et bornes de sécurité clinique pour les perfusions continues.',
      searchPlaceholder: 'Rechercher une molécule ou une classe...',
      filterAll: 'Tous les protocoles',
      filterHighAlert: 'Médicaments à Haut Risque (ISMP)',
      highAlertTag: 'Haut Risque (ISMP)',
      standardTag: 'Protocole standard',
      standardPrep: 'Préparation type',
      usualRange: 'Plage usuelle',
      loadIntoCalculator: 'Charger dans le calculateur',
      noResults: 'Aucun protocole ne correspond à votre recherche.',
    },
    historyPage: {
      title: 'Historique local des calculs',
      subtitle: 'Journal conservé dans le navigateur (localStorage) pour traçabilité infirmière et re-vérification.',
      searchPlaceholder: 'Filtrer par médicament, lit ou note...',
      filterAll: 'Tous',
      filterHighAlert: 'Haut Risque',
      filterVerified: '5 B validés',
      exportCsv: 'Exporter CSV',
      clearAll: 'Tout effacer',
      confirmClearAll: 'Confirmer la suppression définitive de tout l’historique ?',
      cancel: 'Annuler',
      confirm: 'Supprimer tout',
      emptyTitle: 'Aucun calcul enregistré localement',
      emptySubtitle: 'Effectuez un calcul puis enregistrez-le pour constituer votre journal local de garde.',
      goToCalculator: 'Ouvrir le calculateur',
      colTime: 'Date / Heure',
      colMedication: 'Médicament & Réf.',
      colPrescription: 'Dose prescrite',
      colConcentration: 'Concentration',
      colRate: 'Débit (mL/h)',
      colVerification: 'Contrôle',
      colActions: 'Actions',
      verifiedLabel: '5 B validés',
      doubleCheckedLabel: 'Double contrôle',
      unverifiedLabel: 'Non validé',
      reloadAction: 'Recharger',
      deleteAction: 'Supprimer',
      recordsCount: 'calcul(s) enregistré(s)',
    },
    safetyPage: {
      title: 'Protocoles de sécurité médicale et prévention des erreurs',
      subtitle: 'Bonnes pratiques pour la programmation des pousse-seringues et pompes volumétriques.',
      fiveRightsTitle: 'Règle des 5 B appliquée aux perfusions continues',
      fiveRightsItems: [
        {
          title: '1. Bon patient (et bon poids)',
          detail: 'Vérifiez l’identité, le poids réel mesuré et l’indication clinique, en particulier en pédiatrie et réanimation.',
        },
        {
          title: '2. Bon médicament',
          detail: 'Contrôlez la DCI et le sel sur l’ampoule. Les médicaments à Haut Risque (ISMP : catécholamines, insuline, héparine, KCl) exigent un double contrôle indépendant.',
        },
        {
          title: '3. Bonne dose et bonnes unités',
          detail: 'Attention critique aux facteurs ×1000 entre mg et µg (mcg), ainsi qu’aux bases temporelles (/min vs /h vs /24h).',
        },
        {
          title: '4. Bonne concentration et diluant compatible',
          detail: 'Vérifiez la compatibilité (ex. Amiodarone uniquement dans G5%, Insuline dans NaCl 0,9%) et homogénéisez la poche ou la seringue.',
        },
        {
          title: '5. Bon débit et bonne voie d’abord',
          detail: 'Comparez le résultat affiché avec l’audit mathématique étape par étape et vérifiez le calibrage (mL/h) directement sur l’écran de la pompe.',
        },
      ],
      pitfallsTitle: 'Pièges fréquents prévenus par cet outil',
      pitfallsItems: [
        {
          title: 'Confusion d’unités (mg vs µg, UI vs mg)',
          detail: 'Le moteur dimensionnel bloque tout calcul si l’unité de dose et l’unité de concentration appartiennent à des familles incompatibles.',
        },
        {
          title: 'Concentrations exprimées en pourcentage (%)',
          detail: '1 % correspond toujours à 1 g pour 100 mL, soit 10 mg/mL (ex. Lidocaïne 1 % = 10 mg/mL, Propofol 1 % = 10 mg/mL).',
        },
        {
          title: 'Résolution minimale et saturation de pompe',
          detail: 'Une alerte critique signale tout débit inférieur à 0,1 mL/h (sous la précision d’un IVSE standard) ou supérieur à 999 mL/h.',
        },
      ],
      disclaimerTitle: 'Avertissement clinique réglementaire',
      disclaimerBody:
        'Perfusio est un outil d’aide au calcul et de vérification destiné aux professionnels de santé qualifiés. Il ne remplace en aucun cas la prescription médicale, les protocoles institutionnels de votre établissement ni le jugement clinique infirmier. Vérifiez toujours la programmation réelle sur le dispositif médical.',
    },
    footer: {
      notice: 'Outil d’aide au calcul clinique · Ne se substitue pas au protocole de l’établissement',
      localOnly: 'Données conservées localement dans votre navigateur',
    },
  },

  ar: {
    brand: 'Perfusio',
    nav: {
      calculator: 'حاسبة التسريب',
      protocols: 'البروتوكولات',
      history: 'السجل المحلي',
      safety: 'السلامة الدوائية',
    },
    workspace: {
      title: 'حاسبة معدل التسريب الوريدي السريرية',
      subtitle: 'تحليل بُعدي دقيق بوحدة mL/h · مراقبة الحدود العلاجية الآمنة · حفظ محلي في المتصفح',
      reset: 'إعادة ضبط',
      printSheet: 'طباعة الورقة',
    },
    inputs: {
      sectionProtocol: '01. الدواء والبروتوكول السريري',
      protocolLabel: 'البروتوكول الدوائي',
      customMedPlaceholder: 'مثال: نورأدرينالين، كيتامين، فوروسيميد...',
      medicationNameLabel: 'اسم الدواء (للتوثيق المحلي)',
      sectionPrescription: '02. الجرعة الموصوفة',
      prescribedDose: 'الجرعة الموصوفة',
      amountUnit: 'الوحدة',
      weightScaling: 'الارتباط بالوزن',
      weightBased: 'لكل كغ (/kg)',
      fixedDose: 'جرعة ثابتة',
      timeBase: 'الأساس الزمني',
      perMinute: '/ دقيقة',
      perHour: '/ ساعة',
      per24Hours: '/ 24 ساعة',
      patientWeight: 'وزن المريض',
      kgUnit: 'كغ',
      sectionConcentration: '03. التحضير والتركيز',
      modeDilution: 'بالتخفيف (الكمية ÷ الحجم)',
      modeDirect: 'تركيز مباشر',
      drugQuantity: 'إجمالي كمية الدواء المضافة',
      diluentVolume: 'الحجم الكلي (محقنة / كيس)',
      mlUnit: 'مل',
      computedConcentration: 'التركيز المحسوب',
      directConcentration: 'تركيز المحلول الجاهز',
      concentrationUnit: 'الوحدة',
      sectionCalibration: '04. معايرة المضخة والأنبوب',
      pumpPrecision: 'دقة عرض المضخة',
      decimal0: 'عدد صحيح (1 mL/h)',
      decimal1: '0.1 mL/h (مضخة محقنة قياسية)',
      decimal2: '0.01 mL/h (حديثي الولادة / دقيق)',
      dropSetCalibration: 'معايرة جهاز التقطير بالجاذبية',
      drop15: '15 نقطة/مل (نقل الدم)',
      drop20: '20 نقطة/مل (قياسي)',
      drop60: '60 نقطة/مل (أطفال / دقيق)',
    },
    output: {
      rateHeader: 'معدل التسريب المبرمج',
      pumpProgramRate: 'المعدل الواجب ضبطه على المضخة',
      exactUnrounded: 'القيمة الدقيقة غير المقرّبة',
      incompletePrompt: 'أدخل جرعة ووزناً (عند اللزوم) وتركيزاً صالحين.',
      unitMismatchTitle: 'تم إيقاف الحساب: عدم توافق الوحدات',
      gravityDropRate: 'المكافئ بالتقطير اليدوي',
      dropsPerMinUnit: 'نقطة/دقيقة',
      hourlyMassDelivery: 'الجرعة الساعية الفعلية',
      volume24h: 'الحجم خلال 24 ساعة',
      containerDuration: 'مدة كفاية المحلول',
      notApplicableDirect: 'وضع التركيز المباشر',
      hoursShort: 'سا',
      minutesShort: 'د',
      safetyStatus: {
        nominal: 'طبيعي · المعطيات متوافقة',
        caution: 'تنبيه · يُنصح بالمراجعة الدقيقة',
        critical: 'تحذير حرج · يلزم تأكيد طبي',
        incomplete: 'بانتظار إدخال معطيات صالحة',
      },
      protocolGuidanceTitle: 'إرشادات البروتوكول السريري',
      diluentLabel: 'المحلول الممدد',
      routeLabel: 'مسار الإعطاء',
      clinicalNoteLabel: 'توصية تمريضية',
      auditTitle: 'التحقق الرياضي خطوة بخطوة',
      formulaLabel: 'المعادلة البُعدية',
    },
    verification: {
      title: 'قائمة التحقق الخماسية (5 Rights) والحفظ المحلي',
      subtitle: 'تأكد من بنود السلامة الطبية قبل تشغيل المضخة وتوثيق الحساب محلياً.',
      rightMedication: 'الدواء الصحيح والتخفيف مطابق للملصق والقارورة',
      rightDose: 'الجرعة الصحيحة مطابقة للوصفة الطبية المكتوبة',
      rightConcentration: 'التركيز الصحيح والحجم النهائي ممزوج جيداً',
      rightRouteAndPump: 'المسار الوريدي الصحيح، أنبوب مخصص، ومضخة معايرة',
      doubleCheckedByPeer: 'تم إجراء تدقيق مزدوج مستقل بواسطة ممرض/زميل آخر',
      patientRefLabel: 'مرجع السرير / الغرفة (دون هوية)',
      patientRefPlaceholder: 'مثال: عناية سرير 04',
      clinicalNoteLabel: 'ملاحظة سريرية',
      clinicalNotePlaceholder: 'مثال: خط مركزي، فحص السكر بعد ساعة...',
      saveButton: 'حفظ في السجل المحلي',
      savedConfirmation: 'تم حفظ الحساب محلياً بنجاح',
      highAlertWarning: 'دواء عالي الخطورة: يُوصى بشدة بالتدقيق المزدوج من ممرض ثانٍ قبل بدء التسريب.',
      privacyHint: 'الحفظ محلي حصراً على هذا الجهاز (لا يوجد إرسال لخوادم خارجية). تجنب إدخال الأسماء الكاملة.',
    },
    protocolsPage: {
      title: 'مرجع البروتوكولات الوريدية',
      subtitle: 'التخفيفات القياسية والحدود العلاجية الآمنة للتسريب الوريدي المستمر.',
      searchPlaceholder: 'ابحث عن دواء أو تصنيف...',
      filterAll: 'جميع البروتوكولات',
      filterHighAlert: 'أدوية عالية الخطورة (ISMP)',
      highAlertTag: 'عالي الخطورة (ISMP)',
      standardTag: 'بروتوكول قياسي',
      standardPrep: 'التحضير القياسي',
      usualRange: 'النطاق المعتاد',
      loadIntoCalculator: 'تحميل في الحاسبة',
      noResults: 'لا توجد بروتوكولات مطابقة للبحث.',
    },
    historyPage: {
      title: 'السجل المحلي للحسابات',
      subtitle: 'سجل محفوظ محلياً في المتصفح لمتابعة التسريب وإعادة التحقق التمريضي.',
      searchPlaceholder: 'تصفية حسب الدواء أو السرير أو الملاحظة...',
      filterAll: 'الكل',
      filterHighAlert: 'عالي الخطورة',
      filterVerified: 'تم التحقق الخماسي',
      exportCsv: 'تصدير CSV',
      clearAll: 'مسح السجل',
      confirmClearAll: 'تأكيد الحذف النهائي لجميع السجلات المحلية؟',
      cancel: 'إلغاء',
      confirm: 'حذف الكل',
      emptyTitle: 'لا توجد حسابات محفوظة محلياً',
      emptySubtitle: 'قم بإجراء حساب ثم احفظه لبناء سجل المناوبة المحلي الخاص بك.',
      goToCalculator: 'الانتقال إلى الحاسبة',
      colTime: 'التاريخ / الوقت',
      colMedication: 'الدواء والمرجع',
      colPrescription: 'الجرعة الموصوفة',
      colConcentration: 'التركيز',
      colRate: 'المعدل (mL/h)',
      colVerification: 'التحقق',
      colActions: 'إجراءات',
      verifiedLabel: 'تحقق مكتمل',
      doubleCheckedLabel: 'تدقيق مزدوج',
      unverifiedLabel: 'غير موثق',
      reloadAction: 'إعادة تحميل',
      deleteAction: 'حذف',
      recordsCount: 'سجل محفوظ',
    },
    safetyPage: {
      title: 'بروتوكولات السلامة الطبية ومنع الأخطاء الدوائية',
      subtitle: 'إرشادات الممارسة الآمنة لبرمجة مضخات المحقنة والمضخات الحجمية.',
      fiveRightsTitle: 'قاعدة التحقق الخماسية للتسريب المستمر',
      fiveRightsItems: [
        {
          title: '1. المريض الصحيح (والوزن الدقيق)',
          detail: 'تحقق من هوية المريض والوزن الفعلي المقاس، خصوصاً في أقسام الأطفال والعناية المركزة.',
        },
        {
          title: '2. الدواء الصحيح',
          detail: 'طابق الاسم العلمي والملح على العبوة. الأدوية عالية الخطورة (الكاتيكولامينات، الأنسولين، الهيبارين، البوتاسيوم) تتطلب تدقيقاً مزدوجاً مستقلاً.',
        },
        {
          title: '3. الجرعة الصحيحة والوحدات الدقيقة',
          detail: 'انتبه بشدة لعامل ×1000 بين الملليغرام (mg) والميكروغرام (µg)، وللأساس الزمني (دقيقة / ساعة / 24 ساعة).',
        },
        {
          title: '4. التركيز الصحيح والمحلول المتوافق',
          detail: 'تحقق من توافق الممدد (مثل الأميودارون في جلوكوز 5% فقط، والأنسولين في محلول ملحي 0.9%) وامزج المحلول جيداً.',
        },
        {
          title: '5. المعدل الصحيح والمسار الصحيح',
          detail: 'قارن الناتج مع التدقيق الرياضي خطوة بخطوة وتحقق من الرقم المبرمج (mL/h) على شاشة المضخة نفسها.',
        },
      ],
      pitfallsTitle: 'أخطاء شائعة يمنعها هذا النظام',
      pitfallsItems: [
        {
          title: 'تعارض الوحدات (mg مقابل µg، أو UI مقابل mg)',
          detail: 'يمنع المحرك الحسابي أي عملية عند اختلاف عائلة وحدة الجرعة عن عائلة وحدة التركيز.',
        },
        {
          title: 'التراكيز المئوية (%)',
          detail: 'التركيز 1% يعني دائماً 1 غرام في 100 مل، أي 10 ملغ/مل (مثل ليدوكائين 1% = 10 ملغ/مل).',
        },
        {
          title: 'حدود دقة المضخة والتدفق المفرط',
          detail: 'ينبّه النظام فوراً إذا كان المعدل أقل من 0.1 mL/h (دون دقة المضخة) أو أكبر من 999 mL/h.',
        },
      ],
      disclaimerTitle: 'إخلاء مسؤولية سريري',
      disclaimerBody:
        'Perfusio أداة مساعدة للحساب والتحقق مخصصة للكوادر التمريضية والطبية المؤهلة. لا تغني عن الوصفة الطبية الرسمية أو بروتوكولات المؤسسة الصحية أو التقييم السريري المباشر. تأكد دائماً من القيم المبرمجة على الجهاز الطبي.',
    },
    footer: {
      notice: 'أداة مساعدة سريرية · لا تغني عن بروتوكول المؤسسة الصحية',
      localOnly: 'البيانات محفوظة محلياً في المتصفح فقط',
    },
  },

  en: {
    brand: 'Perfusio',
    nav: {
      calculator: 'Calculator',
      protocols: 'Protocols',
      history: 'Local Log',
      safety: 'Medical Safety',
    },
    workspace: {
      title: 'Clinical IV Infusion Rate Calculator',
      subtitle: 'Verified dimensional conversion to mL/h · Therapeutic range guardrails · Local browser persistence',
      reset: 'Reset',
      printSheet: 'Print sheet',
    },
    inputs: {
      sectionProtocol: '01. Medication & Protocol',
      protocolLabel: 'Clinical protocol',
      customMedPlaceholder: 'e.g. Norepinephrine, Ketamine, Furosemide...',
      medicationNameLabel: 'Medication name (for local log)',
      sectionPrescription: '02. Prescribed Dose',
      prescribedDose: 'Prescribed dose',
      amountUnit: 'Unit',
      weightScaling: 'Weight scaling',
      weightBased: 'Per kg (/kg)',
      fixedDose: 'Fixed dose',
      timeBase: 'Time base',
      perMinute: '/ min',
      perHour: '/ hour',
      per24Hours: '/ 24 h',
      patientWeight: 'Patient weight',
      kgUnit: 'kg',
      sectionConcentration: '03. Preparation & Concentration',
      modeDilution: 'By dilution (Mass ÷ Volume)',
      modeDirect: 'Direct concentration',
      drugQuantity: 'Total drug amount diluted',
      diluentVolume: 'Total volume (syringe / bag)',
      mlUnit: 'mL',
      computedConcentration: 'Computed concentration',
      directConcentration: 'Solution concentration',
      concentrationUnit: 'Unit',
      sectionCalibration: '04. Pump & Tubing Calibration',
      pumpPrecision: 'Pump display precision',
      decimal0: 'Integer (1 mL/h)',
      decimal1: '0.1 mL/h (Standard Syringe Pump)',
      decimal2: '0.01 mL/h (NICU / Micro)',
      dropSetCalibration: 'Gravity drip set factor',
      drop15: '15 gtts/mL (Blood set)',
      drop20: '20 gtts/mL (Macrodrip)',
      drop60: '60 gtts/mL (Microdrip)',
    },
    output: {
      rateHeader: 'Programmed Infusion Rate',
      pumpProgramRate: 'Rate to program on infusion pump',
      exactUnrounded: 'Exact unrounded value',
      incompletePrompt: 'Enter a valid prescribed dose, weight (if required), and concentration.',
      unitMismatchTitle: 'Calculation blocked: unit incompatibility',
      gravityDropRate: 'Gravity drip equivalent',
      dropsPerMinUnit: 'gtts/min',
      hourlyMassDelivery: 'Hourly drug delivery',
      volume24h: '24-hour volume',
      containerDuration: 'Preparation duration',
      notApplicableDirect: 'Direct concentration mode',
      hoursShort: 'h',
      minutesShort: 'min',
      safetyStatus: {
        nominal: 'Nominal · Parameters coherent',
        caution: 'Caution · Verification advised',
        critical: 'Critical Alert · Prescriber check required',
        incomplete: 'Awaiting valid parameters',
      },
      protocolGuidanceTitle: 'Protocol Clinical Guidance',
      diluentLabel: 'Diluent',
      routeLabel: 'Access route',
      clinicalNoteLabel: 'Nursing directive',
      auditTitle: 'Step-by-Step Dimensional Audit',
      formulaLabel: 'Dimensional equation',
    },
    verification: {
      title: '5 Rights Verification & Local Save',
      subtitle: 'Confirm safety checks before programming the pump and saving locally.',
      rightMedication: 'Right drug & diluent verified directly on vial/ampoule',
      rightDose: 'Right dose matches written medical prescription',
      rightConcentration: 'Right concentration & final volume thoroughly mixed',
      rightRouteAndPump: 'Right venous access, dedicated line & calibrated pump',
      doubleCheckedByPeer: 'Independent double-check performed by a second clinician',
      patientRefLabel: 'Bed / room reference (anonymized)',
      patientRefPlaceholder: 'e.g. ICU Bed 04',
      clinicalNoteLabel: 'Monitoring note',
      clinicalNotePlaceholder: 'e.g. Central line, hourly glucose check...',
      saveButton: 'Save to local log',
      savedConfirmation: 'Calculation saved locally',
      highAlertWarning: 'High-Alert Medication: an independent double-check by a second clinician is strongly recommended.',
      privacyHint: 'Stored strictly locally on this device (no server transmission). Avoid full patient names.',
    },
    protocolsPage: {
      title: 'IV Infusion Protocol Reference',
      subtitle: 'Standard dilutions and clinical safety bounds for continuous IV infusions.',
      searchPlaceholder: 'Search drug or therapeutic class...',
      filterAll: 'All protocols',
      filterHighAlert: 'High-Alert Medications (ISMP)',
      highAlertTag: 'High-Alert (ISMP)',
      standardTag: 'Standard protocol',
      standardPrep: 'Standard preparation',
      usualRange: 'Usual range',
      loadIntoCalculator: 'Load into calculator',
      noResults: 'No protocols match your search.',
    },
    historyPage: {
      title: 'Local Calculation Log',
      subtitle: 'Records persisted locally in browser storage (localStorage) for nursing audit and recall.',
      searchPlaceholder: 'Filter by drug, bed ref, or note...',
      filterAll: 'All',
      filterHighAlert: 'High-Alert',
      filterVerified: '5 Rights verified',
      exportCsv: 'Export CSV',
      clearAll: 'Clear all',
      confirmClearAll: 'Confirm permanent deletion of all local calculation records?',
      cancel: 'Cancel',
      confirm: 'Delete all',
      emptyTitle: 'No calculations saved locally',
      emptySubtitle: 'Run a calculation and save it to build your local shift verification log.',
      goToCalculator: 'Open calculator',
      colTime: 'Date / Time',
      colMedication: 'Medication & Ref',
      colPrescription: 'Prescribed Dose',
      colConcentration: 'Concentration',
      colRate: 'Rate (mL/h)',
      colVerification: 'Verification',
      colActions: 'Actions',
      verifiedLabel: '5 Rights OK',
      doubleCheckedLabel: 'Double-checked',
      unverifiedLabel: 'Unverified',
      reloadAction: 'Reload',
      deleteAction: 'Delete',
      recordsCount: 'saved record(s)',
    },
    safetyPage: {
      title: 'Medical Safety Protocols & Error Prevention',
      subtitle: 'Clinical best practices for syringe pump and volumetric infusion programming.',
      fiveRightsTitle: 'The 5 Rights Applied to Continuous Infusions',
      fiveRightsItems: [
        {
          title: '1. Right Patient (and Accurate Weight)',
          detail: 'Verify patient identity and actual measured weight, especially in pediatric and critical care settings.',
        },
        {
          title: '2. Right Medication',
          detail: 'Confirm generic name and salt on the vial. ISMP High-Alert drugs (vasopressors, insulin, heparin, KCl) require an independent double-check.',
        },
        {
          title: '3. Right Dose & Exact Units',
          detail: 'Watch closely for 1000× errors between mg and µg (mcg), as well as time bases (/min vs /h vs /24h).',
        },
        {
          title: '4. Right Concentration & Compatible Diluent',
          detail: 'Verify diluent compatibility (e.g. Amiodarone in D5W only, Insulin in 0.9% NaCl) and mix the bag or syringe thoroughly.',
        },
        {
          title: '5. Right Rate & Access Route',
          detail: 'Cross-check the computed rate against the step-by-step dimensional audit and verify the exact mL/h programmed on the pump screen.',
        },
      ],
      pitfallsTitle: 'Common Clinical Pitfalls Prevented Here',
      pitfallsItems: [
        {
          title: 'Unit Family Mismatches (mg vs µg, IU vs mg)',
          detail: 'The dimensional engine hard-blocks calculation if the prescribed dose unit and concentration unit belong to incompatible families.',
        },
        {
          title: 'Percentage (%) Concentrations',
          detail: '1% w/v always equals 1 g per 100 mL, or 10 mg/mL (e.g. Lidocaine 1% = 10 mg/mL, Propofol 1% = 10 mg/mL).',
        },
        {
          title: 'Pump Minimum Resolution & Max Flow Limits',
          detail: 'Critical alerts trigger below 0.1 mL/h (below standard syringe pump resolution) or above 999 mL/h.',
        },
      ],
      disclaimerTitle: 'Clinical Decision Support Notice',
      disclaimerBody:
        'Perfusio is a clinical calculation and verification aid designed for qualified healthcare professionals. It does not replace medical prescriptions, institutional protocols, or professional clinical judgment. Always verify programmed settings directly on the infusion device.',
    },
    footer: {
      notice: 'Clinical verification aid · Follow institutional medical protocols',
      localOnly: 'All calculation history is stored locally in your browser',
    },
  },
};
