export type Language = 'fr' | 'ar' | 'en';

export type AmountUnit = 'ng' | 'mcg' | 'mg' | 'g' | 'UI' | 'mmol' | 'mEq';

export type UnitFamily = 'mass' | 'activity' | 'molar_mmol' | 'molar_mEq';

export type TimeBase = 'min' | 'h' | '24h';

export type ConcentrationInputMode = 'direct' | 'dilution';

export type ConcentrationUnit =
  | 'mg/mL'
  | 'mcg/mL'
  | 'g/mL'
  | 'ng/mL'
  | 'UI/mL'
  | 'mmol/mL'
  | 'mEq/mL'
  | '%';

export type DropFactor = 15 | 20 | 60;

export type RoundingPrecision = 0 | 1 | 2;

export type SafetyLevel = 'nominal' | 'caution' | 'critical' | 'incomplete';

export interface LocalizedText {
  fr: string;
  ar: string;
  en: string;
}

export interface SafetyAlert {
  id: string;
  level: 'caution' | 'critical' | 'info';
  code: string;
  message: LocalizedText;
}

export interface MedicationProtocol {
  id: string;
  name: LocalizedText;
  category: LocalizedText;
  isHighAlert: boolean;
  defaultDose: number;
  doseUnit: AmountUnit;
  weightBased: boolean;
  timeBase: TimeBase;
  defaultWeightKg: number;
  defaultConcentrationMode: ConcentrationInputMode;
  defaultDirectConcentration: number;
  defaultDirectConcentrationUnit: ConcentrationUnit;
  defaultDilutionAmount: number;
  defaultDilutionAmountUnit: AmountUnit;
  defaultDilutionVolumeMl: number;
  minSafeDose?: number;
  maxSafeDose?: number;
  /** Optional absolute hourly max regardless of weight (e.g., KCl 20 mEq/h or Vancomycin 600 mg/h) */
  maxHourlyAmount?: number;
  maxHourlyUnit?: AmountUnit;
  clinicalNote: LocalizedText;
  diluentRecommendation: LocalizedText;
  routeNote: LocalizedText;
}

export interface CalculatorInput {
  protocolId: string;
  medicationLabel: string;
  doseValue: string;
  doseUnit: AmountUnit;
  weightBased: boolean;
  timeBase: TimeBase;
  weightKg: string;
  concentrationMode: ConcentrationInputMode;
  directConcentrationValue: string;
  directConcentrationUnit: ConcentrationUnit;
  dilutionAmountValue: string;
  dilutionAmountUnit: AmountUnit;
  dilutionVolumeMl: string;
  precision: RoundingPrecision;
  dropFactor: DropFactor;
}

export interface DimensionalAudit {
  dosePerHourDisplay: string;
  dosePerHourNumeric: number;
  effectiveConcentrationDisplay: string;
  effectiveConcentrationBasePerMl: number;
  baseUnitLabel: string;
  formulaNumerator: string;
  formulaDenominator: string;
  stepByStepLines: {
    label: LocalizedText;
    expression: string;
  }[];
}

export interface CalculationResult {
  valid: boolean;
  unitMismatch: boolean;
  rateMlPerHourExact: number;
  rateMlPerHourRounded: number;
  dropsPerMinute: number;
  volume24hMl: number;
  containerDurationHours: number | null;
  safetyLevel: SafetyLevel;
  alerts: SafetyAlert[];
  audit: DimensionalAudit | null;
}

export interface FiveRightsChecklist {
  rightMedication: boolean;
  rightDose: boolean;
  rightConcentration: boolean;
  rightRouteAndPump: boolean;
  doubleCheckedByPeer: boolean;
}

export interface SavedCalculation {
  id: string;
  createdAt: string;
  protocolId: string;
  medicationName: string;
  patientRef: string;
  clinicalNote: string;
  isHighAlert: boolean;
  verifiedFiveRights: boolean;
  doubleChecked: boolean;
  inputSnapshot: CalculatorInput;
  rateMlPerHourRounded: number;
  rateMlPerHourExact: number;
  dropsPerMinute: number;
  effectiveConcentrationDisplay: string;
  safetyLevel: SafetyLevel;
}
