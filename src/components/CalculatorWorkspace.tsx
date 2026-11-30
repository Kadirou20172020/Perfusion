import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Printer,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { MEDICATION_PROTOCOLS } from '../data/protocols';
import { TranslationSchema } from '../i18n/translations';
import {
  AmountUnit,
  CalculationResult,
  CalculatorInput,
  ConcentrationUnit,
  DropFactor,
  FiveRightsChecklist,
  Language,
  RoundingPrecision,
  SavedCalculation,
  TimeBase,
} from '../types/infusion';
import {
  calculateInfusionRate,
  formatConcentrationUnitDisplay,
  formatNumberClean,
  formatUnitDisplay,
  getAmountUnitFamily,
  toCanonicalUnitFactor,
} from '../utils/infusionMath';

interface CalculatorWorkspaceProps {
  language: Language;
  t: TranslationSchema;
  input: CalculatorInput;
  onChangeInput: (next: CalculatorInput) => void;
  onSelectProtocol: (protocolId: string) => void;
  onReset: () => void;
  onSaveCalculation: (record: SavedCalculation) => void;
}

const AMOUNT_UNITS: AmountUnit[] = ['mcg', 'mg', 'g', 'ng', 'UI', 'mmol', 'mEq'];
const CONCENTRATION_UNITS: ConcentrationUnit[] = [
  'mg/mL',
  'mcg/mL',
  'g/mL',
  'ng/mL',
  '%',
  'UI/mL',
  'mmol/mL',
  'mEq/mL',
];

export const CalculatorWorkspace: React.FC<CalculatorWorkspaceProps> = ({
  language,
  t,
  input,
  onChangeInput,
  onSelectProtocol,
  onReset,
  onSaveCalculation,
}) => {
  const [checklist, setChecklist] = useState<FiveRightsChecklist>({
    rightMedication: false,
    rightDose: false,
    rightConcentration: false,
    rightRouteAndPump: false,
    doubleCheckedByPeer: false,
  });
  const [patientRef, setPatientRef] = useState('');
  const [clinicalNote, setClinicalNote] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const activeProtocol = useMemo(
    () =>
      MEDICATION_PROTOCOLS.find((p) => p.id === input.protocolId) ??
      MEDICATION_PROTOCOLS[MEDICATION_PROTOCOLS.length - 1],
    [input.protocolId]
  );

  const result: CalculationResult = useMemo(
    () => calculateInfusionRate(input, activeProtocol),
    [input, activeProtocol]
  );

  const updateField = <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => {
    setJustSaved(false);
    onChangeInput({ ...input, [field]: value });
  };

  const dilutionConcentrationPreview = useMemo(() => {
    const amt = parseFloat(input.dilutionAmountValue.replace(',', '.'));
    const vol = parseFloat(input.dilutionVolumeMl.replace(',', '.'));
    if (!Number.isFinite(amt) || amt <= 0 || !Number.isFinite(vol) || vol <= 0) {
      return null;
    }
    const perMlRaw = amt / vol;
    const perMlCanonical = (amt * toCanonicalUnitFactor(input.dilutionAmountUnit)) / vol;
    const family = getAmountUnitFamily(input.dilutionAmountUnit);
    if (family === 'mass') {
      return `${formatNumberClean(perMlCanonical, 4)} mg/mL (${formatNumberClean(perMlRaw, 4)} ${formatUnitDisplay(input.dilutionAmountUnit)}/mL)`;
    }
    return `${formatNumberClean(perMlRaw, 4)} ${formatUnitDisplay(input.dilutionAmountUnit)}/mL`;
  }, [input.dilutionAmountValue, input.dilutionAmountUnit, input.dilutionVolumeMl]);

  const formatDuration = (hours: number | null) => {
    if (hours === null || !Number.isFinite(hours)) return t.output.notApplicableDirect;
    const totalMinutes = Math.round(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h} ${t.output.hoursShort} ${m.toString().padStart(2, '0')} ${t.output.minutesShort}`;
  };

  const allFourRightsChecked =
    checklist.rightMedication &&
    checklist.rightDose &&
    checklist.rightConcentration &&
    checklist.rightRouteAndPump;

  const handleSave = () => {
    if (!result.valid || !result.audit) return;
    const medTitle =
      input.protocolId === 'custom'
        ? input.medicationLabel.trim() || activeProtocol.name[language]
        : activeProtocol.name[language];

    const record: SavedCalculation = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      protocolId: input.protocolId,
      medicationName: medTitle,
      patientRef: patientRef.trim(),
      clinicalNote: clinicalNote.trim(),
      isHighAlert: activeProtocol.isHighAlert,
      verifiedFiveRights: allFourRightsChecked,
      doubleChecked: checklist.doubleCheckedByPeer,
      inputSnapshot: { ...input },
      rateMlPerHourRounded: result.rateMlPerHourRounded,
      rateMlPerHourExact: result.rateMlPerHourExact,
      dropsPerMinute: result.dropsPerMinute,
      effectiveConcentrationDisplay: result.audit.effectiveConcentrationDisplay,
      safetyLevel: result.safetyLevel,
    };

    onSaveCalculation(record);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 3500);
  };

  const statusStyles = {
    nominal: 'bg-[#8D8741]/15 border-[#8D8741]/35 text-[#4A471E]',
    caution: 'bg-[#DAAD86]/30 border-[#BC986A]/60 text-[#5D4427]',
    critical: 'bg-rose-50 border-rose-200 text-rose-900',
    incomplete: 'bg-[#FBEEC1]/55 border-[#BC986A]/40 text-[#6E5638]',
  }[result.safetyLevel];

  const StatusIcon = {
    nominal: ShieldCheck,
    caution: AlertTriangle,
    critical: ShieldAlert,
    incomplete: ShieldCheck,
  }[result.safetyLevel];

  return (
    <div className="space-y-6">
      {/* Workspace Header Toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#BC986A]/40 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#2A261F] text-balance">
            {t.workspace.title}
          </h1>
          <p className="text-sm text-[#6E6250]">{t.workspace.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#5E4B35] bg-[#FFFDF7] border border-[#BC986A]/50 rounded-lg hover:bg-[#FBEEC1]/60 hover:text-[#2A261F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.workspace.reset}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#5E4B35] bg-[#FFFDF7] border border-[#BC986A]/50 rounded-lg hover:bg-[#FBEEC1]/60 hover:text-[#2A261F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.workspace.printSheet}</span>
          </button>
        </div>
      </div>

      {/* Asymmetric Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Parameters */}
        <section
          aria-label="Infusion parameters"
          className="lg:col-span-5 bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl divide-y divide-[#BC986A]/30"
        >
          {/* 01. Protocol & Medication */}
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#5C5827]">{t.inputs.sectionProtocol}</h2>
              {activeProtocol.isHighAlert && (
                <span className="text-xs font-semibold text-rose-700">
                  {t.protocolsPage.highAlertTag}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="protocol-select" className="block text-xs font-medium text-[#6E5638]">
                {t.inputs.protocolLabel}
              </label>
              <select
                id="protocol-select"
                value={input.protocolId}
                onChange={(e) => onSelectProtocol(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#FBEEC1]/35 border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
              >
                {MEDICATION_PROTOCOLS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name[language]} {p.isHighAlert ? '· ISMP' : ''}
                  </option>
                ))}
              </select>
              <p className="text-xs text-[#6E6250]">{activeProtocol.category[language]}</p>
            </div>

            {input.protocolId === 'custom' && (
              <div className="space-y-1.5">
                <label htmlFor="custom-med-name" className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.medicationNameLabel}
                </label>
                <input
                  id="custom-med-name"
                  type="text"
                  value={input.medicationLabel}
                  onChange={(e) => updateField('medicationLabel', e.target.value)}
                  placeholder={t.inputs.customMedPlaceholder}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                />
              </div>
            )}
          </div>

          {/* 02. Prescribed Dose */}
          <div className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#5C5827]">{t.inputs.sectionPrescription}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7 space-y-1.5">
                <label htmlFor="dose-input" className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.prescribedDose}
                </label>
                <input
                  id="dose-input"
                  type="number"
                  step="any"
                  min="0"
                  dir="ltr"
                  value={input.doseValue}
                  onChange={(e) => updateField('doseValue', e.target.value)}
                  className="w-full px-3 py-2.5 text-base font-mono-tabular font-semibold bg-white border border-[#BC986A]/55 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                />
              </div>

              <div className="sm:col-span-5 space-y-1.5">
                <label htmlFor="dose-unit" className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.amountUnit}
                </label>
                <select
                  id="dose-unit"
                  dir="ltr"
                  value={input.doseUnit}
                  onChange={(e) => updateField('doseUnit', e.target.value as AmountUnit)}
                  className="w-full px-3 py-2.5 text-sm font-mono-tabular bg-[#FBEEC1]/35 border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                >
                  {AMOUNT_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {formatUnitDisplay(u)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Weight Scaling & Time Base */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.weightScaling}
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBEEC1]/65 border border-[#DAAD86]/45 rounded-lg">
                  <button
                    type="button"
                    onClick={() => updateField('weightBased', true)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      input.weightBased
                        ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                        : 'text-[#6E5638] hover:text-[#2A261F]'
                    }`}
                  >
                    {t.inputs.weightBased}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('weightBased', false)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      !input.weightBased
                        ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                        : 'text-[#6E5638] hover:text-[#2A261F]'
                    }`}
                  >
                    {t.inputs.fixedDose}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.timeBase}
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 bg-[#FBEEC1]/65 border border-[#DAAD86]/45 rounded-lg">
                  {(['min', 'h', '24h'] as TimeBase[]).map((tb) => {
                    const label =
                      tb === 'min'
                        ? t.inputs.perMinute
                        : tb === 'h'
                        ? t.inputs.perHour
                        : t.inputs.per24Hours;
                    return (
                      <button
                        key={tb}
                        type="button"
                        onClick={() => updateField('timeBase', tb)}
                        className={`px-2 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          input.timeBase === tb
                            ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                            : 'text-[#6E5638] hover:text-[#2A261F]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {input.weightBased && (
              <div className="space-y-1.5">
                <label htmlFor="weight-input" className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.patientWeight}
                </label>
                <div className="relative">
                  <input
                    id="weight-input"
                    type="number"
                    step="0.1"
                    min="0.1"
                    dir="ltr"
                    value={input.weightKg}
                    onChange={(e) => updateField('weightKg', e.target.value)}
                    className="w-full px-3 py-2.5 pe-14 text-base font-mono-tabular font-semibold bg-white border border-[#BC986A]/55 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                  />
                  <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs font-mono-tabular text-[#6E5638]">
                    {t.inputs.kgUnit}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 03. Concentration & Dilution */}
          <div className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#5C5827]">
              {t.inputs.sectionConcentration}
            </h2>

            <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBEEC1]/65 border border-[#DAAD86]/45 rounded-lg">
              <button
                type="button"
                onClick={() => updateField('concentrationMode', 'dilution')}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  input.concentrationMode === 'dilution'
                    ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                    : 'text-[#6E5638] hover:text-[#2A261F]'
                }`}
              >
                {t.inputs.modeDilution}
              </button>
              <button
                type="button"
                onClick={() => updateField('concentrationMode', 'direct')}
                className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  input.concentrationMode === 'direct'
                    ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                    : 'text-[#6E5638] hover:text-[#2A261F]'
                }`}
              >
                {t.inputs.modeDirect}
              </button>
            </div>

            {input.concentrationMode === 'dilution' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7 space-y-1.5">
                    <label htmlFor="dil-amt" className="block text-xs font-medium text-[#6E5638]">
                      {t.inputs.drugQuantity}
                    </label>
                    <input
                      id="dil-amt"
                      type="number"
                      step="any"
                      min="0"
                      dir="ltr"
                      value={input.dilutionAmountValue}
                      onChange={(e) => updateField('dilutionAmountValue', e.target.value)}
                      className="w-full px-3 py-2.5 text-base font-mono-tabular font-semibold bg-white border border-[#BC986A]/55 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                    />
                  </div>
                  <div className="sm:col-span-5 space-y-1.5">
                    <label htmlFor="dil-unit" className="block text-xs font-medium text-[#6E5638]">
                      {t.inputs.amountUnit}
                    </label>
                    <select
                      id="dil-unit"
                      dir="ltr"
                      value={input.dilutionAmountUnit}
                      onChange={(e) =>
                        updateField('dilutionAmountUnit', e.target.value as AmountUnit)
                      }
                      className="w-full px-3 py-2.5 text-sm font-mono-tabular bg-[#FBEEC1]/35 border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                    >
                      {AMOUNT_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {formatUnitDisplay(u)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dil-vol" className="block text-xs font-medium text-[#6E5638]">
                    {t.inputs.diluentVolume}
                  </label>
                  <div className="relative">
                    <input
                      id="dil-vol"
                      type="number"
                      step="any"
                      min="0.1"
                      dir="ltr"
                      value={input.dilutionVolumeMl}
                      onChange={(e) => updateField('dilutionVolumeMl', e.target.value)}
                      className="w-full px-3 py-2.5 pe-14 text-base font-mono-tabular font-semibold bg-white border border-[#BC986A]/55 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                    />
                    <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs font-mono-tabular text-[#6E5638]">
                      {t.inputs.mlUnit}
                    </span>
                  </div>
                </div>

                {dilutionConcentrationPreview && (
                  <div className="flex items-center justify-between gap-3 px-3 py-2 bg-[#FBEEC1]/45 border border-[#DAAD86]/50 rounded-lg text-xs">
                    <span className="text-[#6E5638]">{t.inputs.computedConcentration}</span>
                    <span dir="ltr" className="font-mono-tabular font-semibold text-[#2A261F]">
                      {dilutionConcentrationPreview}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7 space-y-1.5">
                  <label htmlFor="direct-conc" className="block text-xs font-medium text-[#6E5638]">
                    {t.inputs.directConcentration}
                  </label>
                  <input
                    id="direct-conc"
                    type="number"
                    step="any"
                    min="0"
                    dir="ltr"
                    value={input.directConcentrationValue}
                    onChange={(e) => updateField('directConcentrationValue', e.target.value)}
                    className="w-full px-3 py-2.5 text-base font-mono-tabular font-semibold bg-white border border-[#BC986A]/55 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                  />
                </div>
                <div className="sm:col-span-5 space-y-1.5">
                  <label
                    htmlFor="direct-conc-unit"
                    className="block text-xs font-medium text-[#6E5638]"
                  >
                    {t.inputs.concentrationUnit}
                  </label>
                  <select
                    id="direct-conc-unit"
                    dir="ltr"
                    value={input.directConcentrationUnit}
                    onChange={(e) =>
                      updateField('directConcentrationUnit', e.target.value as ConcentrationUnit)
                    }
                    className="w-full px-3 py-2.5 text-sm font-mono-tabular bg-[#FBEEC1]/35 border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                  >
                    {CONCENTRATION_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {formatConcentrationUnitDisplay(u)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* 04. Calibration & Precision */}
          <div className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#5C5827]">{t.inputs.sectionCalibration}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="precision-select" className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.pumpPrecision}
                </label>
                <select
                  id="precision-select"
                  value={input.precision}
                  onChange={(e) =>
                    updateField('precision', Number(e.target.value) as RoundingPrecision)
                  }
                  className="w-full px-3 py-2 text-xs bg-[#FBEEC1]/35 border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                >
                  <option value={0}>{t.inputs.decimal0}</option>
                  <option value={1}>{t.inputs.decimal1}</option>
                  <option value={2}>{t.inputs.decimal2}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="drop-factor-select" className="block text-xs font-medium text-[#6E5638]">
                  {t.inputs.dropSetCalibration}
                </label>
                <select
                  id="drop-factor-select"
                  value={input.dropFactor}
                  onChange={(e) => updateField('dropFactor', Number(e.target.value) as DropFactor)}
                  className="w-full px-3 py-2 text-xs bg-[#FBEEC1]/35 border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                >
                  <option value={20}>{t.inputs.drop20}</option>
                  <option value={60}>{t.inputs.drop60}</option>
                  <option value={15}>{t.inputs.drop15}</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Dominant Clinical Readout, Safety Alerts, Dimensional Audit, and Save */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary Readout Panel */}
          <section
            aria-label="Calculated infusion rate"
            className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl overflow-hidden"
          >
            {/* Non-hue-only Safety Status Header Strip */}
            <div className={`flex items-center justify-between gap-3 px-5 py-3 border-b ${statusStyles}`}>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <StatusIcon className="w-4 h-4 shrink-0" />
                <span>{t.output.safetyStatus[result.safetyLevel]}</span>
              </div>
              <span className="text-xs font-mono-tabular opacity-85">
                {activeProtocol.name[language]}
              </span>
            </div>

            <div className="p-6 space-y-6">
              {result.unitMismatch ? (
                <div className="p-5 bg-rose-50 border border-rose-200 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-rose-900">
                    <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" />
                    <span>{t.output.unitMismatchTitle}</span>
                  </div>
                  {result.alerts.map((alert) => (
                    <p key={alert.id} className="text-sm text-rose-800">
                      {alert.message[language]}
                    </p>
                  ))}
                </div>
              ) : !result.valid || !result.audit ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-3xl font-mono-tabular font-semibold text-[#BC986A]">--.- mL/h</p>
                  <p className="text-sm text-[#6E6250]">{t.output.incompletePrompt}</p>
                </div>
              ) : (
                <>
                  {/* Dominant Focal Anchor: Calculated mL/h */}
                  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#6E6250]">{t.output.rateHeader}</p>
                      <div className="flex items-baseline gap-2.5" dir="ltr">
                        <span className="text-5xl sm:text-6xl font-mono-tabular font-bold tracking-tight text-[#3E7291]">
                          {result.rateMlPerHourRounded.toFixed(input.precision)}
                        </span>
                        <span className="text-xl font-mono-tabular font-semibold text-[#659DBD]">
                          mL/h
                        </span>
                      </div>
                      <p className="text-xs text-[#6E6250]">{t.output.pumpProgramRate}</p>
                    </div>

                    <div className="text-start sm:text-end space-y-1">
                      <span className="block text-xs text-[#6E6250]">{t.output.exactUnrounded}</span>
                      <span
                        dir="ltr"
                        className="inline-block text-base font-mono-tabular font-semibold text-[#2A261F]"
                      >
                        {formatNumberClean(result.rateMlPerHourExact, 4)} mL/h
                      </span>
                    </div>
                  </div>

                  {/* Secondary Calibrated Metrics Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[#BC986A]/30">
                    <div className="space-y-1">
                      <span className="block text-xs text-[#6E6250]">
                        {t.output.gravityDropRate}
                      </span>
                      <div dir="ltr" className="text-lg font-mono-tabular font-semibold text-[#2A261F]">
                        {Math.round(result.dropsPerMinute)}{' '}
                        <span className="text-xs font-normal text-[#6E5638]">
                          {t.output.dropsPerMinUnit}
                        </span>
                      </div>
                      <span className="block text-[11px] text-[#8D8741] font-mono-tabular">
                        ({input.dropFactor} gttes/mL)
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-xs text-[#6E6250]">
                        {t.output.hourlyMassDelivery}
                      </span>
                      <div dir="ltr" className="text-lg font-mono-tabular font-semibold text-[#2A261F]">
                        {result.audit.dosePerHourDisplay}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-xs text-[#6E6250]">{t.output.volume24h}</span>
                      <div dir="ltr" className="text-lg font-mono-tabular font-semibold text-[#2A261F]">
                        {formatNumberClean(result.volume24hMl, 1)}{' '}
                        <span className="text-xs font-normal text-[#6E5638]">mL</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-xs text-[#6E6250]">
                        {t.output.containerDuration}
                      </span>
                      <div className="text-base font-mono-tabular font-semibold text-[#2A261F]">
                        {formatDuration(result.containerDurationHours)}
                      </div>
                    </div>
                  </div>

                  {/* Clinical Safety Alerts */}
                  {result.alerts.length > 0 && (
                    <div className="space-y-2 pt-4 border-t border-[#BC986A]/30">
                      {result.alerts.map((alert) => {
                        const alertBox =
                          alert.level === 'critical'
                            ? 'bg-rose-50 border-rose-200 text-rose-900'
                            : alert.level === 'caution'
                            ? 'bg-[#DAAD86]/25 border-[#BC986A] text-[#5D4427]'
                            : 'bg-[#659DBD]/12 border-[#659DBD]/40 text-[#264D64]';
                        const Icon =
                          alert.level === 'critical'
                            ? ShieldAlert
                            : alert.level === 'caution'
                            ? AlertTriangle
                            : CheckCircle2;
                        return (
                          <div
                            key={alert.id}
                            className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs leading-relaxed ${alertBox}`}
                          >
                            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{alert.message[language]}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Step-by-Step Dimensional Audit & Protocol Guidance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Audit */}
            <section className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#5C5827]">{t.output.auditTitle}</h3>
              {result.valid && result.audit ? (
                <div className="space-y-3">
                  {result.audit.stepByStepLines.map((step, idx) => (
                    <div
                      key={idx}
                      className="space-y-1 pb-2.5 border-b border-[#BC986A]/20 last:border-b-0 last:pb-0"
                    >
                      <p className="text-xs font-medium text-[#6E5638]">{step.label[language]}</p>
                      <p
                        dir="ltr"
                        className="text-xs font-mono-tabular text-[#2A261F] bg-[#FBEEC1]/40 px-2.5 py-1.5 rounded border border-[#DAAD86]/45 break-all"
                      >
                        {step.expression}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6E6250]">{t.output.incompletePrompt}</p>
              )}
            </section>

            {/* Protocol Guidance */}
            <section className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#5C5827]">
                {t.output.protocolGuidanceTitle}
              </h3>
              <dl className="space-y-2.5 text-xs">
                <div className="pb-2 border-b border-[#BC986A]/20">
                  <dt className="text-[#6E6250] mb-0.5">{t.output.diluentLabel}</dt>
                  <dd className="font-medium text-[#2A261F]">
                    {activeProtocol.diluentRecommendation[language]}
                  </dd>
                </div>
                <div className="pb-2 border-b border-[#BC986A]/20">
                  <dt className="text-[#6E6250] mb-0.5">{t.output.routeLabel}</dt>
                  <dd className="font-medium text-[#2A261F]">
                    {activeProtocol.routeNote[language]}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6E6250] mb-0.5">{t.output.clinicalNoteLabel}</dt>
                  <dd className="text-[#3E372D] leading-relaxed">
                    {activeProtocol.clinicalNote[language]}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          {/* 5 Rights Double-Check & Save Locally */}
          <section
            aria-label="5 Rights verification and local save"
            className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-5 space-y-4 no-print"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#5C5827]">{t.verification.title}</h3>
                <p className="text-xs text-[#6E6250]">{t.verification.subtitle}</p>
              </div>
              {justSaved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5827]">
                  <BookmarkCheck className="w-4 h-4" />
                  <span>{t.verification.savedConfirmation}</span>
                </span>
              )}
            </div>

            {activeProtocol.isHighAlert && (
              <p className="text-xs text-[#5D4427] bg-[#FBEEC1]/70 border border-[#DAAD86] rounded-lg px-3 py-2">
                {t.verification.highAlertWarning}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  ['rightMedication', t.verification.rightMedication],
                  ['rightDose', t.verification.rightDose],
                  ['rightConcentration', t.verification.rightConcentration],
                  ['rightRouteAndPump', t.verification.rightRouteAndPump],
                  ['doubleCheckedByPeer', t.verification.doubleCheckedByPeer],
                ] as [keyof FiveRightsChecklist, string][]
              ).map(([key, label]) => (
                <label
                  key={key}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                    checklist[key]
                      ? 'bg-[#659DBD]/14 border-[#659DBD]/60 text-[#2A261F]'
                      : 'bg-[#FBEEC1]/30 border-[#BC986A]/35 text-[#4E4436] hover:bg-[#FBEEC1]/60'
                  } ${key === 'doubleCheckedByPeer' ? 'sm:col-span-2' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checklist[key]}
                    onChange={(e) =>
                      setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-[#BC986A] accent-[#3E7291]"
                  />
                  <span className="leading-snug">{label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label htmlFor="patient-ref" className="block text-xs font-medium text-[#6E5638]">
                  {t.verification.patientRefLabel}
                </label>
                <input
                  id="patient-ref"
                  type="text"
                  value={patientRef}
                  onChange={(e) => setPatientRef(e.target.value)}
                  placeholder={t.verification.patientRefPlaceholder}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="clinical-note-save"
                  className="block text-xs font-medium text-[#6E5638]"
                >
                  {t.verification.clinicalNoteLabel}
                </label>
                <input
                  id="clinical-note-save"
                  type="text"
                  value={clinicalNote}
                  onChange={(e) => setClinicalNote(e.target.value)}
                  placeholder={t.verification.clinicalNotePlaceholder}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-[#BC986A]/30">
              <p className="text-[11px] text-[#6E6250]">{t.verification.privacyHint}</p>
              <button
                type="button"
                disabled={!result.valid}
                onClick={handleSave}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#3E7291] rounded-lg hover:bg-[#325E79] disabled:bg-[#BC986A]/45 disabled:text-white/80 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {justSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{t.verification.saveButton}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
