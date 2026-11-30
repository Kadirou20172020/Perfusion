import {
  AmountUnit,
  CalculationResult,
  CalculatorInput,
  ConcentrationUnit,
  LocalizedText,
  MedicationProtocol,
  SafetyAlert,
  SafetyLevel,
  TimeBase,
  UnitFamily,
} from '../types/infusion';

/**
 * Returns the physical dimension family of an amount unit so incompatible
 * units (e.g. UI vs mg or mmol vs mg) are explicitly caught as a safety block.
 */
export function getAmountUnitFamily(unit: AmountUnit): UnitFamily {
  switch (unit) {
    case 'ng':
    case 'mcg':
    case 'mg':
    case 'g':
      return 'mass';
    case 'UI':
      return 'activity';
    case 'mmol':
      return 'molar_mmol';
    case 'mEq':
      return 'molar_mEq';
  }
}

export function getConcentrationUnitFamily(unit: ConcentrationUnit): UnitFamily {
  switch (unit) {
    case 'ng/mL':
    case 'mcg/mL':
    case 'mg/mL':
    case 'g/mL':
    case '%':
      return 'mass';
    case 'UI/mL':
      return 'activity';
    case 'mmol/mL':
      return 'molar_mmol';
    case 'mEq/mL':
      return 'molar_mEq';
  }
}

/**
 * Converts a value in AmountUnit to the family's canonical base unit:
 * - mass -> mg
 * - activity -> UI
 * - molar_mmol -> mmol
 * - molar_mEq -> mEq
 */
export function toCanonicalUnitFactor(unit: AmountUnit): number {
  switch (unit) {
    case 'ng':
      return 1e-6; // 1 ng = 0.000001 mg
    case 'mcg':
      return 1e-3; // 1 mcg = 0.001 mg
    case 'mg':
      return 1;
    case 'g':
      return 1000;
    case 'UI':
      return 1;
    case 'mmol':
      return 1;
    case 'mEq':
      return 1;
  }
}

/**
 * Converts a concentration value in ConcentrationUnit to canonical base/mL:
 * - mass -> mg/mL (note: 1% w/v = 1 g / 100 mL = 10 mg/mL)
 * - activity -> UI/mL
 * - molar_mmol -> mmol/mL
 * - molar_mEq -> mEq/mL
 */
export function concentrationToCanonicalPerMl(value: number, unit: ConcentrationUnit): number {
  switch (unit) {
    case 'ng/mL':
      return value * 1e-6;
    case 'mcg/mL':
      return value * 1e-3;
    case 'mg/mL':
      return value;
    case 'g/mL':
      return value * 1000;
    case '%':
      return value * 10; // 1% = 1 g / 100 mL = 10 mg/mL
    case 'UI/mL':
      return value;
    case 'mmol/mL':
      return value;
    case 'mEq/mL':
      return value;
  }
}

export function getCanonicalBaseLabel(family: UnitFamily): string {
  switch (family) {
    case 'mass':
      return 'mg';
    case 'activity':
      return 'UI';
    case 'molar_mmol':
      return 'mmol';
    case 'molar_mEq':
      return 'mEq';
  }
}

export function getTimeFactorToHour(timeBase: TimeBase): number {
  switch (timeBase) {
    case 'min':
      return 60;
    case 'h':
      return 1;
    case '24h':
      return 1 / 24;
  }
}

export function formatUnitDisplay(unit: AmountUnit): string {
  return unit === 'mcg' ? 'µg' : unit;
}

export function formatConcentrationUnitDisplay(unit: ConcentrationUnit): string {
  return unit === 'mcg/mL' ? 'µg/mL' : unit;
}

export function formatNumberClean(value: number, decimals = 4): string {
  if (!Number.isFinite(value)) return '—';
  const factor = Math.pow(10, decimals);
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  // Remove trailing insignificant zeros only after decimal precision up to 4
  return Number(rounded.toFixed(decimals)).toString();
}

export function roundToPrecision(value: number, precision: 0 | 1 | 2): number {
  const factor = Math.pow(10, precision);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function calculateInfusionRate(
  input: CalculatorInput,
  protocol?: MedicationProtocol
): CalculationResult {
  const alerts: SafetyAlert[] = [];

  const doseRaw = parseFloat(input.doseValue.replace(',', '.'));
  const weightRaw = parseFloat(input.weightKg.replace(',', '.'));

  const doseValid = Number.isFinite(doseRaw) && doseRaw > 0;
  const weightValid = !input.weightBased || (Number.isFinite(weightRaw) && weightRaw > 0);

  let concentrationCanonical = NaN;
  let concentrationUnitFamily: UnitFamily;
  let effectiveConcentrationDisplay = '';
  let containerVolumeMl: number | null = null;

  if (input.concentrationMode === 'direct') {
    const directVal = parseFloat(input.directConcentrationValue.replace(',', '.'));
    concentrationUnitFamily = getConcentrationUnitFamily(input.directConcentrationUnit);
    if (Number.isFinite(directVal) && directVal > 0) {
      concentrationCanonical = concentrationToCanonicalPerMl(
        directVal,
        input.directConcentrationUnit
      );
      const baseLbl = getCanonicalBaseLabel(concentrationUnitFamily);
      effectiveConcentrationDisplay = `${formatNumberClean(concentrationCanonical, 4)} ${baseLbl}/mL`;
      if (input.directConcentrationUnit === '%') {
        effectiveConcentrationDisplay += ` (${directVal}%)`;
      }
    }
  } else {
    const dilAmt = parseFloat(input.dilutionAmountValue.replace(',', '.'));
    const dilVol = parseFloat(input.dilutionVolumeMl.replace(',', '.'));
    concentrationUnitFamily = getAmountUnitFamily(input.dilutionAmountUnit);
    if (Number.isFinite(dilAmt) && dilAmt > 0 && Number.isFinite(dilVol) && dilVol > 0) {
      const canonicalTotal = dilAmt * toCanonicalUnitFactor(input.dilutionAmountUnit);
      concentrationCanonical = canonicalTotal / dilVol;
      containerVolumeMl = dilVol;
      const baseLbl = getCanonicalBaseLabel(concentrationUnitFamily);
      effectiveConcentrationDisplay = `${formatNumberClean(concentrationCanonical, 4)} ${baseLbl}/mL`;
    }
  }

  const doseFamily = getAmountUnitFamily(input.doseUnit);
  const unitMismatch = doseFamily !== concentrationUnitFamily;

  if (unitMismatch) {
    alerts.push({
      id: 'unit-mismatch',
      level: 'critical',
      code: 'UNIT_MISMATCH',
      message: {
        fr: `Incompatibilité d'unités : la dose prescrite (${formatUnitDisplay(input.doseUnit)}) et la concentration (${getCanonicalBaseLabel(concentrationUnitFamily)}/mL) appartiennent à des familles différentes.`,
        ar: `عدم توافق الوحدات: الجرعة الموصوفة (${formatUnitDisplay(input.doseUnit)}) والتركيز (${getCanonicalBaseLabel(concentrationUnitFamily)}/mL) ينتميان إلى عائلتين مختلفتين.`,
        en: `Unit incompatibility: prescribed dose (${formatUnitDisplay(input.doseUnit)}) and concentration (${getCanonicalBaseLabel(concentrationUnitFamily)}/mL) belong to incompatible unit families.`,
      },
    });
  }

  const concentrationValid = Number.isFinite(concentrationCanonical) && concentrationCanonical > 0;

  if (!doseValid || !weightValid || !concentrationValid || unitMismatch) {
    return {
      valid: false,
      unitMismatch,
      rateMlPerHourExact: 0,
      rateMlPerHourRounded: 0,
      dropsPerMinute: 0,
      volume24hMl: 0,
      containerDurationHours: null,
      safetyLevel: unitMismatch ? 'critical' : 'incomplete',
      alerts,
      audit: null,
    };
  }

  // Weight plausibility checks
  if (input.weightBased) {
    if (weightRaw < 1 || weightRaw > 250) {
      alerts.push({
        id: 'weight-extreme',
        level: 'caution',
        code: 'WEIGHT_EXTREME',
        message: {
          fr: `Poids patient inhabituel (${weightRaw} kg). Vérifiez qu'il ne s'agit pas d'une erreur de saisie.`,
          ar: `وزن المريض غير اعتيادي (${weightRaw} كغ). يرجى التحقق من عدم وجود خطأ إدخال.`,
          en: `Unusual patient weight (${weightRaw} kg). Verify there is no data-entry error.`,
        },
      });
    }
  }

  // Convert prescribed dose to canonical units per hour
  const doseFactorToCanonical = toCanonicalUnitFactor(input.doseUnit);
  const timeFactorToHour = getTimeFactorToHour(input.timeBase);
  const weightMultiplier = input.weightBased ? weightRaw : 1;

  const dosePerHourCanonical = doseRaw * doseFactorToCanonical * weightMultiplier * timeFactorToHour;
  const rateMlPerHourExact = dosePerHourCanonical / concentrationCanonical;
  const rateMlPerHourRounded = roundToPrecision(rateMlPerHourExact, input.precision);
  const dropsPerMinute = (rateMlPerHourExact * input.dropFactor) / 60;
  const volume24hMl = rateMlPerHourExact * 24;
  const containerDurationHours =
    containerVolumeMl !== null && rateMlPerHourExact > 0
      ? containerVolumeMl / rateMlPerHourExact
      : null;

  const baseUnitLabel = getCanonicalBaseLabel(doseFamily);

  // Pump hardware & clinical rate bounds checks
  if (rateMlPerHourExact < 0.1) {
    alerts.push({
      id: 'rate-too-low',
      level: 'critical',
      code: 'RATE_SUB_THRESHOLD',
      message: {
        fr: `Débit très faible (${formatNumberClean(rateMlPerHourExact, 3)} mL/h < 0,1 mL/h) : inférieur à la précision minimale de la majorité des pousse-seringues. Envisagez une dilution plus faible.`,
        ar: `معدل تسريب منخفض جداً (${formatNumberClean(rateMlPerHourExact, 3)} mL/h < 0.1): أقل من دقة معظم مضخات المحقنة. يُنصح بتقليل التركيز.`,
        en: `Very low rate (${formatNumberClean(rateMlPerHourExact, 3)} mL/h < 0.1 mL/h): below minimum resolution of most syringe pumps. Consider a lower concentration.`,
      },
    });
  } else if (rateMlPerHourExact > 999) {
    alerts.push({
      id: 'rate-too-high',
      level: 'critical',
      code: 'RATE_EXCEEDS_PUMP',
      message: {
        fr: `Débit supérieur à 999 mL/h (${formatNumberClean(rateMlPerHourExact, 1)} mL/h) : dépasse la capacité maximale standard des pompes volumétriques. Vérifiez dose et unités (risque d'erreur ×1000 mg/µg).`,
        ar: `معدل التسريب يتجاوز 999 مل/ساعة (${formatNumberClean(rateMlPerHourExact, 1)} mL/h): يتجاوز الحد الأقصى للمضخات القياسية. تحقق من الوحدات (خطر خطأ ×1000 بين mg و µg).`,
        en: `Rate exceeds 999 mL/h (${formatNumberClean(rateMlPerHourExact, 1)} mL/h): exceeds standard volumetric pump max. Verify dose and units (check for mg vs µg 1000× error).`,
      },
    });
  } else if (rateMlPerHourExact > 200 && input.concentrationMode === 'dilution' && (containerVolumeMl ?? 0) <= 60) {
    alerts.push({
      id: 'syringe-empties-fast',
      level: 'caution',
      code: 'FAST_SYRINGE_DEPLETION',
      message: {
        fr: `La seringue de ${containerVolumeMl} mL sera vide en moins de ${Math.round((containerDurationHours ?? 0) * 60)} min à ce débit.`,
        ar: `ستفرغ المحقنة (${containerVolumeMl} مل) في أقل من ${Math.round((containerDurationHours ?? 0) * 60)} دقيقة بهذا المعدل.`,
        en: `The ${containerVolumeMl} mL syringe will empty in under ${Math.round((containerDurationHours ?? 0) * 60)} min at this rate.`,
      },
    });
  }

  // Protocol therapeutic range checks
  if (protocol && protocol.id !== 'custom') {
    if (protocol.isHighAlert) {
      alerts.push({
        id: 'high-alert-protocol',
        level: 'info',
        code: 'HIGH_ALERT_MED',
        message: {
          fr: 'Médicament à Haut Risque (ISMP) : double contrôle indépendant requis avant administration.',
          ar: 'دواء عالي الخطورة (ISMP): يلزم تدقيق مزدوج مستقل قبل بدء التسريب.',
          en: 'ISMP High-Alert Medication: independent double-check required prior to administration.',
        },
      });
    }

    // Check dose against protocol bounds if units/timebase/weight match protocol definition
    const protocolMatch =
      protocol.doseUnit === input.doseUnit &&
      protocol.weightBased === input.weightBased &&
      protocol.timeBase === input.timeBase;

    if (protocolMatch) {
      if (protocol.maxSafeDose !== undefined && doseRaw > protocol.maxSafeDose) {
        alerts.push({
          id: 'dose-above-protocol',
          level: 'critical',
          code: 'DOSE_EXCEEDS_PROTOCOL',
          message: {
            fr: `Dose prescrite (${doseRaw} ${formatUnitDisplay(input.doseUnit)}${input.weightBased ? '/kg' : ''}/${input.timeBase}) supérieure au seuil usuel du protocole (${protocol.maxSafeDose}). Confirmation médicale requise.`,
            ar: `الجرعة الموصوفة (${doseRaw}) تتجاوز الحد المعتاد في البروتوكول (${protocol.maxSafeDose}). يلزم تأكيد طبي مباشر.`,
            en: `Prescribed dose (${doseRaw} ${formatUnitDisplay(input.doseUnit)}${input.weightBased ? '/kg' : ''}/${input.timeBase}) exceeds typical protocol upper limit (${protocol.maxSafeDose}). Prescriber verification required.`,
          },
        });
      } else if (protocol.minSafeDose !== undefined && doseRaw < protocol.minSafeDose) {
        alerts.push({
          id: 'dose-below-protocol',
          level: 'caution',
          code: 'DOSE_BELOW_PROTOCOL',
          message: {
            fr: `Dose prescrite (${doseRaw}) inférieure à la borne usuelle du protocole (${protocol.minSafeDose}).`,
            ar: `الجرعة الموصوفة (${doseRaw}) أقل من الحد المعتاد في البروتوكول (${protocol.minSafeDose}).`,
            en: `Prescribed dose (${doseRaw}) is below the typical protocol lower bound (${protocol.minSafeDose}).`,
          },
        });
      }
    }

    if (protocol.maxHourlyAmount && protocol.maxHourlyUnit) {
      const protocolMaxCanonicalHour =
        protocol.maxHourlyAmount * toCanonicalUnitFactor(protocol.maxHourlyUnit);
      if (getAmountUnitFamily(protocol.maxHourlyUnit) === doseFamily && dosePerHourCanonical > protocolMaxCanonicalHour) {
        alerts.push({
          id: 'hourly-cap-exceeded',
          level: 'critical',
          code: 'HOURLY_CAP_EXCEEDED',
          message: {
            fr: `Débit massique horaire (${formatNumberClean(dosePerHourCanonical, 2)} ${baseUnitLabel}/h) supérieur à la limite de sécurité (${protocol.maxHourlyAmount} ${formatUnitDisplay(protocol.maxHourlyUnit)}/h).`,
            ar: `الجرعة الساعية (${formatNumberClean(dosePerHourCanonical, 2)} ${baseUnitLabel}/h) تتجاوز سقف الأمان (${protocol.maxHourlyAmount} ${formatUnitDisplay(protocol.maxHourlyUnit)}/h).`,
            en: `Hourly mass delivery (${formatNumberClean(dosePerHourCanonical, 2)} ${baseUnitLabel}/h) exceeds safety cap (${protocol.maxHourlyAmount} ${formatUnitDisplay(protocol.maxHourlyUnit)}/h).`,
          },
        });
      }
    }
  }

  // Determine overall safety level
  let safetyLevel: SafetyLevel = 'nominal';
  if (alerts.some((a) => a.level === 'critical')) {
    safetyLevel = 'critical';
  } else if (alerts.some((a) => a.level === 'caution')) {
    safetyLevel = 'caution';
  }

  // Build transparent dimensional formula audit
  const weightTerm = input.weightBased ? ` × ${weightRaw} kg` : '';
  const timeTerm =
    input.timeBase === 'min' ? ' × 60 min/h' : input.timeBase === '24h' ? ' ÷ 24 h' : '';
  const convTerm =
    doseFactorToCanonical !== 1
      ? ` × ${doseFactorToCanonical} (${baseUnitLabel}/${formatUnitDisplay(input.doseUnit)})`
      : '';

  const formulaNumerator = `${doseRaw} ${formatUnitDisplay(input.doseUnit)}${input.weightBased ? '/kg' : ''}/${input.timeBase}${weightTerm}${timeTerm}${convTerm}`;
  const formulaDenominator = `${formatNumberClean(concentrationCanonical, 4)} ${baseUnitLabel}/mL`;

  const stepByStepLines: { label: LocalizedText; expression: string }[] = [
    {
      label: {
        fr: '1. Dose horaire totale',
        ar: '1. إجمالي الجرعة في الساعة',
        en: '1. Total hourly dose',
      },
      expression: `${formulaNumerator} = ${formatNumberClean(dosePerHourCanonical, 4)} ${baseUnitLabel}/h`,
    },
    {
      label: {
        fr: '2. Concentration effective',
        ar: '2. التركيز الفعلي للمحلول',
        en: '2. Effective concentration',
      },
      expression:
        input.concentrationMode === 'dilution'
          ? `${input.dilutionAmountValue} ${formatUnitDisplay(input.dilutionAmountUnit)} ÷ ${input.dilutionVolumeMl} mL = ${formulaDenominator}`
          : `${input.directConcentrationValue} ${formatConcentrationUnitDisplay(input.directConcentrationUnit)} = ${formulaDenominator}`,
    },
    {
      label: {
        fr: '3. Débit exact (Dose/h ÷ Conc.)',
        ar: '3. معدل التسريب الدقيق',
        en: '3. Exact flow rate (Dose/h ÷ Conc.)',
      },
      expression: `${formatNumberClean(dosePerHourCanonical, 4)} ${baseUnitLabel}/h ÷ ${formulaDenominator} = ${formatNumberClean(rateMlPerHourExact, 4)} mL/h`,
    },
  ];

  return {
    valid: true,
    unitMismatch: false,
    rateMlPerHourExact,
    rateMlPerHourRounded,
    dropsPerMinute,
    volume24hMl,
    containerDurationHours,
    safetyLevel,
    alerts,
    audit: {
      dosePerHourDisplay: `${formatNumberClean(dosePerHourCanonical, 4)} ${baseUnitLabel}/h`,
      dosePerHourNumeric: dosePerHourCanonical,
      effectiveConcentrationDisplay,
      effectiveConcentrationBasePerMl: concentrationCanonical,
      baseUnitLabel,
      formulaNumerator,
      formulaDenominator,
      stepByStepLines,
    },
  };
}
