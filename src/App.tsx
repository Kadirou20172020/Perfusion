import { useEffect, useState } from 'react';
import { CalculatorWorkspace } from './components/CalculatorWorkspace';
import { HistoryView } from './components/HistoryView';
import { ProtocolsView } from './components/ProtocolsView';
import { SafetyProtocolView } from './components/SafetyProtocolView';
import { MEDICATION_PROTOCOLS } from './data/protocols';
import { TRANSLATIONS } from './i18n/translations';
import {
  CalculatorInput,
  DropFactor,
  Language,
  MedicationProtocol,
  RoundingPrecision,
  SavedCalculation,
} from './types/infusion';
import {
  loadPreferences,
  loadSavedCalculations,
  persistSavedCalculations,
  savePreferences,
} from './utils/storage';

type ActiveTab = 'calculator' | 'protocols' | 'history' | 'safety';

function buildInputFromProtocol(
  protocol: MedicationProtocol,
  precision: RoundingPrecision,
  dropFactor: DropFactor
): CalculatorInput {
  return {
    protocolId: protocol.id,
    medicationLabel: '',
    doseValue: String(protocol.defaultDose),
    doseUnit: protocol.doseUnit,
    weightBased: protocol.weightBased,
    timeBase: protocol.timeBase,
    weightKg: String(protocol.defaultWeightKg),
    concentrationMode: protocol.defaultConcentrationMode,
    directConcentrationValue: String(protocol.defaultDirectConcentration),
    directConcentrationUnit: protocol.defaultDirectConcentrationUnit,
    dilutionAmountValue: String(protocol.defaultDilutionAmount),
    dilutionAmountUnit: protocol.defaultDilutionAmountUnit,
    dilutionVolumeMl: String(protocol.defaultDilutionVolumeMl),
    precision,
    dropFactor,
  };
}

export default function App() {
  const initialPrefs = loadPreferences();
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');
  const [savedItems, setSavedItems] = useState<SavedCalculation[]>(() =>
    loadSavedCalculations()
  );

  const defaultProtocol = MEDICATION_PROTOCOLS[0]; // Norepinephrine clinical preset
  const [calculatorInput, setCalculatorInput] = useState<CalculatorInput>(() =>
    buildInputFromProtocol(defaultProtocol, initialPrefs.precision, initialPrefs.dropFactor)
  );

  const t = TRANSLATIONS[language];

  useEffect(() => {
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    document.title =
      language === 'ar'
        ? 'Perfusio — حاسبة معدل التسريب الوريدي (mL/h)'
        : language === 'en'
        ? 'Perfusio — Clinical IV Infusion Rate Calculator (mL/h)'
        : 'Perfusio — Calculateur de Débit de Perfusion (mL/h)';
  }, [language]);

  useEffect(() => {
    savePreferences({
      language,
      precision: calculatorInput.precision,
      dropFactor: calculatorInput.dropFactor,
    });
  }, [language, calculatorInput.precision, calculatorInput.dropFactor]);

  const handleSelectProtocol = (protocolId: string) => {
    const protocol =
      MEDICATION_PROTOCOLS.find((p) => p.id === protocolId) ??
      MEDICATION_PROTOCOLS[MEDICATION_PROTOCOLS.length - 1];
    setCalculatorInput(
      buildInputFromProtocol(
        protocol,
        calculatorInput.precision,
        calculatorInput.dropFactor
      )
    );
  };

  const handleLoadProtocolFromLibrary = (protocolId: string) => {
    handleSelectProtocol(protocolId);
    setActiveTab('calculator');
  };

  const handleReset = () => {
    const protocol =
      MEDICATION_PROTOCOLS.find((p) => p.id === calculatorInput.protocolId) ??
      defaultProtocol;
    setCalculatorInput(
      buildInputFromProtocol(
        protocol,
        calculatorInput.precision,
        calculatorInput.dropFactor
      )
    );
  };

  const handleSaveCalculation = (record: SavedCalculation) => {
    setSavedItems((prev) => {
      const next = [record, ...prev];
      persistSavedCalculations(next);
      return next;
    });
  };

  const handleReloadCalculation = (record: SavedCalculation) => {
    setCalculatorInput({ ...record.inputSnapshot });
    setActiveTab('calculator');
  };

  const handleDeleteCalculation = (id: string) => {
    setSavedItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistSavedCalculations(next);
      return next;
    });
  };

  const handleClearAllHistory = () => {
    setSavedItems([]);
    persistSavedCalculations([]);
  };

  const navItems: { id: ActiveTab; label: string; count?: number }[] = [
    { id: 'calculator', label: t.nav.calculator },
    { id: 'protocols', label: t.nav.protocols },
    { id: 'history', label: t.nav.history, count: savedItems.length },
    { id: 'safety', label: t.nav.safety },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9EC] text-[#2A261F]">
      {/* Top Bar: Strict 3-zone contract */}
      <header className="bg-[#FFFDF7] border-b border-[#BC986A]/40 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('calculator')}
            className="text-lg font-bold tracking-tight text-[#2A261F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#659DBD] rounded"
          >
            <span className="text-[#3E7291]">Per</span>
            <span className="text-[#5C5827]">fusio</span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#3E7291] border-[#659DBD]'
                      : 'text-[#6E6250] border-transparent hover:text-[#2A261F]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="ms-1.5 text-xs font-mono-tabular text-[#8D8741]">
                      ({item.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Language Selector */}
          <div
            role="group"
            aria-label="Language"
            className="flex items-center gap-0.5 p-1 bg-[#FBEEC1]/70 border border-[#DAAD86]/45 rounded-lg shrink-0"
          >
            {(
              [
                ['fr', 'FR'],
                ['ar', 'العربية'],
                ['en', 'EN'],
              ] as [Language, string][]
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === code
                    ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                    : 'text-[#6E5638] hover:text-[#2A261F]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#BC986A]/30 px-4 py-2 flex items-center gap-4 overflow-x-auto bg-[#FBEEC1]/30"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-[#3E7291] border-[#659DBD]'
                    : 'text-[#6E6250] border-transparent'
                }`}
              >
                {item.label}
                {item.count !== undefined && item.count > 0 ? ` (${item.count})` : ''}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'calculator' && (
          <CalculatorWorkspace
            language={language}
            t={t}
            input={calculatorInput}
            onChangeInput={setCalculatorInput}
            onSelectProtocol={handleSelectProtocol}
            onReset={handleReset}
            onSaveCalculation={handleSaveCalculation}
          />
        )}

        {activeTab === 'protocols' && (
          <ProtocolsView
            language={language}
            t={t}
            onLoadProtocol={handleLoadProtocolFromLibrary}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            language={language}
            t={t}
            items={savedItems}
            onReloadCalculation={handleReloadCalculation}
            onDeleteCalculation={handleDeleteCalculation}
            onClearAll={handleClearAllHistory}
            onGoToCalculator={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'safety' && <SafetyProtocolView t={t} />}
      </main>

      {/* Quiet Clinical Footer */}
      <footer className="border-t border-[#BC986A]/40 bg-[#FFFDF7] mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6E6250]">
          <span>{t.footer.notice}</span>
          <span>{t.footer.localOnly}</span>
        </div>
      </footer>
    </div>
  );
}
