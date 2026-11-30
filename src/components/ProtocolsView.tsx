import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, ShieldAlert } from 'lucide-react';
import { MEDICATION_PROTOCOLS } from '../data/protocols';
import { TranslationSchema } from '../i18n/translations';
import { Language } from '../types/infusion';
import { formatUnitDisplay } from '../utils/infusionMath';

interface ProtocolsViewProps {
  language: Language;
  t: TranslationSchema;
  onLoadProtocol: (protocolId: string) => void;
}

export const ProtocolsView: React.FC<ProtocolsViewProps> = ({
  language,
  t,
  onLoadProtocol,
}) => {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'high-alert'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MEDICATION_PROTOCOLS.filter((p) => p.id !== 'custom').filter((p) => {
      if (filterMode === 'high-alert' && !p.isHighAlert) return false;
      if (!q) return true;
      return (
        p.name[language].toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.category[language].toLowerCase().includes(q)
      );
    });
  }, [search, filterMode, language]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#BC986A]/40 pb-5 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[#2A261F]">
          {t.protocolsPage.title}
        </h1>
        <p className="text-sm text-[#6E6250]">{t.protocolsPage.subtitle}</p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8D8741] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.protocolsPage.searchPlaceholder}
            className="w-full ps-9 pe-3 py-2 text-sm bg-[#FFFDF7] border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#FBEEC1]/70 border border-[#DAAD86]/45 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterMode === 'all'
                ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                : 'text-[#6E5638] hover:text-[#2A261F]'
            }`}
          >
            {t.protocolsPage.filterAll}
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('high-alert')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filterMode === 'high-alert'
                ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                : 'text-[#6E5638] hover:text-[#2A261F]'
            }`}
          >
            {t.protocolsPage.filterHighAlert}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-10 text-center text-sm text-[#6E6250]">
          {t.protocolsPage.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((p) => {
            const unitSuffix = `${formatUnitDisplay(p.doseUnit)}${p.weightBased ? '/kg' : ''}/${p.timeBase}`;
            const prepLabel =
              p.defaultConcentrationMode === 'dilution'
                ? `${p.defaultDilutionAmount} ${formatUnitDisplay(p.defaultDilutionAmountUnit)} / ${p.defaultDilutionVolumeMl} mL`
                : `${p.defaultDirectConcentration} ${p.defaultDirectConcentrationUnit}`;

            return (
              <article
                key={p.id}
                className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E5638]">
                      <span>{p.category[language]}</span>
                      {p.isHighAlert && (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>{t.protocolsPage.highAlertTag}</span>
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-[#2A261F]">{p.name[language]}</h2>
                  </div>

                  <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[#BC986A]/25 text-xs">
                    <div>
                      <dt className="text-[#6E6250]">{t.protocolsPage.standardPrep}</dt>
                      <dd dir="ltr" className="font-mono-tabular font-semibold text-[#2A261F] mt-0.5">
                        {prepLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6E6250]">{t.protocolsPage.usualRange}</dt>
                      <dd dir="ltr" className="font-mono-tabular font-semibold text-[#2A261F] mt-0.5">
                        {p.minSafeDose !== undefined && p.maxSafeDose !== undefined
                          ? `${p.minSafeDose} – ${p.maxSafeDose} ${unitSuffix}`
                          : `${p.defaultDose} ${unitSuffix}`}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-xs text-[#4E4436] leading-relaxed pt-2 border-t border-[#BC986A]/25">
                    {p.clinicalNote[language]}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#BC986A]/35">
                  <span className="text-xs text-[#5C5827] font-medium truncate">
                    {p.diluentRecommendation[language]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onLoadProtocol(p.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#3E7291] bg-[#659DBD]/14 border border-[#659DBD]/45 rounded-lg hover:bg-[#659DBD]/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{t.protocolsPage.loadIntoCalculator}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
