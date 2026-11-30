import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { Language, SavedCalculation } from '../types/infusion';
import { formatNumberClean, formatUnitDisplay } from '../utils/infusionMath';

interface HistoryViewProps {
  language: Language;
  t: TranslationSchema;
  items: SavedCalculation[];
  onReloadCalculation: (record: SavedCalculation) => void;
  onDeleteCalculation: (id: string) => void;
  onClearAll: () => void;
  onGoToCalculator: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  language,
  t,
  items,
  onReloadCalculation,
  onDeleteCalculation,
  onClearAll,
  onGoToCalculator,
}) => {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'high-alert' | 'verified'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterMode === 'high-alert' && !item.isHighAlert) return false;
      if (filterMode === 'verified' && !item.verifiedFiveRights) return false;
      if (!q) return true;
      return (
        item.medicationName.toLowerCase().includes(q) ||
        item.patientRef.toLowerCase().includes(q) ||
        item.clinicalNote.toLowerCase().includes(q)
      );
    });
  }, [items, search, filterMode]);

  const formatTimestamp = (iso: string) => {
    try {
      const date = new Date(iso);
      const locale = language === 'ar' ? 'ar-EG' : language === 'fr' ? 'fr-FR' : 'en-GB';
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return iso;
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      'Timestamp',
      'Medication',
      'PatientRef',
      'PrescribedDose',
      'WeightKg',
      'Concentration',
      'Rate_mL_h_Rounded',
      'Rate_mL_h_Exact',
      'Drops_min',
      'HighAlert',
      'FiveRightsVerified',
      'DoubleChecked',
      'Note',
    ];
    const escapeCell = (val: string | number | boolean) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const rows = filtered.map((item) => {
      const s = item.inputSnapshot;
      const doseDesc = `${s.doseValue} ${formatUnitDisplay(s.doseUnit)}${s.weightBased ? '/kg' : ''}/${s.timeBase}`;
      return [
        item.createdAt,
        item.medicationName,
        item.patientRef || '-',
        doseDesc,
        s.weightBased ? s.weightKg : 'N/A',
        item.effectiveConcentrationDisplay,
        item.rateMlPerHourRounded.toFixed(s.precision),
        formatNumberClean(item.rateMlPerHourExact, 4),
        Math.round(item.dropsPerMinute),
        item.isHighAlert,
        item.verifiedFiveRights,
        item.doubleChecked,
        item.clinicalNote || '',
      ]
        .map(escapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `perfusio-log-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#BC986A]/40 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#2A261F]">
            {t.historyPage.title}
          </h1>
          <p className="text-sm text-[#6E6250]">{t.historyPage.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono-tabular text-[#5C5827] me-2">
            {items.length} {t.historyPage.recordsCount}
          </span>
          {items.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5E4B35] bg-[#FFFDF7] border border-[#BC986A]/50 rounded-lg hover:bg-[#FBEEC1]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.historyPage.exportCsv}</span>
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-[#FFFDF7] border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.historyPage.clearAll}</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-2 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 whitespace-nowrap cursor-pointer"
                  >
                    {t.historyPage.confirm}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-2 text-xs font-medium text-[#5E4B35] bg-[#FFFDF7] border border-[#BC986A]/50 rounded-lg hover:bg-[#FBEEC1]/60 whitespace-nowrap cursor-pointer"
                  >
                    {t.historyPage.cancel}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {confirmClear && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-medium text-rose-900">
          {t.historyPage.confirmClearAll}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-12 text-center space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#2A261F]">{t.historyPage.emptyTitle}</h2>
            <p className="text-sm text-[#6E6250] max-w-md mx-auto">
              {t.historyPage.emptySubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCalculator}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#3E7291] rounded-lg hover:bg-[#325E79] transition-colors cursor-pointer"
          >
            {t.historyPage.goToCalculator}
          </button>
        </div>
      ) : (
        <>
          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#8D8741] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.historyPage.searchPlaceholder}
                className="w-full ps-9 pe-3 py-2 text-sm bg-[#FFFDF7] border border-[#BC986A]/50 rounded-lg text-[#2A261F] focus:outline-none focus:ring-2 focus:ring-[#659DBD]/30 focus:border-[#659DBD]"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#FBEEC1]/70 border border-[#DAAD86]/45 rounded-lg self-start sm:self-auto">
              {(
                [
                  ['all', t.historyPage.filterAll],
                  ['high-alert', t.historyPage.filterHighAlert],
                  ['verified', t.historyPage.filterVerified],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilterMode(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === mode
                      ? 'bg-white text-[#2A261F] shadow-xs border border-[#BC986A]/30'
                      : 'text-[#6E5638] hover:text-[#2A261F]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Clinical Ledger Table */}
          <div className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#BC986A]/40 bg-[#FBEEC1]/55 text-xs font-semibold text-[#5E4B35]">
                    <th className="py-3 px-4 text-start">{t.historyPage.colTime}</th>
                    <th className="py-3 px-4 text-start">{t.historyPage.colMedication}</th>
                    <th className="py-3 px-4 text-start">{t.historyPage.colPrescription}</th>
                    <th className="py-3 px-4 text-start">{t.historyPage.colConcentration}</th>
                    <th className="py-3 px-4 text-start">{t.historyPage.colRate}</th>
                    <th className="py-3 px-4 text-start">{t.historyPage.colVerification}</th>
                    <th className="py-3 px-4 text-end">{t.historyPage.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BC986A]/25 text-xs">
                  {filtered.map((item) => {
                    const s = item.inputSnapshot;
                    return (
                      <tr key={item.id} className="hover:bg-[#FBEEC1]/25 transition-colors">
                        <td className="py-3.5 px-4 font-mono-tabular text-[#6E6250] whitespace-nowrap">
                          {formatTimestamp(item.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#2A261F] flex items-center gap-1.5">
                            <span>{item.medicationName}</span>
                            {item.isHighAlert && (
                              <ShieldAlert
                                className="w-3.5 h-3.5 text-rose-600 shrink-0"
                                aria-label="High-Alert"
                              />
                            )}
                          </div>
                          {(item.patientRef || item.clinicalNote) && (
                            <div className="text-[#6E6250] mt-0.5">
                              {item.patientRef}
                              {item.patientRef && item.clinicalNote ? ' · ' : ''}
                              {item.clinicalNote}
                            </div>
                          )}
                        </td>
                        <td dir="ltr" className="py-3.5 px-4 font-mono-tabular text-[#2A261F] whitespace-nowrap">
                          {s.doseValue} {formatUnitDisplay(s.doseUnit)}
                          {s.weightBased ? `/kg` : ''}/{s.timeBase}
                          {s.weightBased ? ` (${s.weightKg} kg)` : ''}
                        </td>
                        <td dir="ltr" className="py-3.5 px-4 font-mono-tabular text-[#4E4436] whitespace-nowrap">
                          {item.effectiveConcentrationDisplay}
                        </td>
                        <td dir="ltr" className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-sm font-mono-tabular font-bold text-[#3E7291]">
                            {item.rateMlPerHourRounded.toFixed(s.precision)} mL/h
                          </span>
                          <span className="block text-[11px] font-mono-tabular text-[#6E6250]">
                            {Math.round(item.dropsPerMinute)} gttes/min
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-0.5">
                            {item.verifiedFiveRights ? (
                              <span className="inline-flex items-center gap-1 font-medium text-[#5C5827]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{t.historyPage.verifiedLabel}</span>
                              </span>
                            ) : (
                              <span className="text-[#6E6250]">{t.historyPage.unverifiedLabel}</span>
                            )}
                            {item.doubleChecked && (
                              <span className="text-[11px] text-[#3E7291] font-medium">
                                {t.historyPage.doubleCheckedLabel}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onReloadCalculation(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#3E7291] bg-[#659DBD]/14 border border-[#659DBD]/45 rounded-md hover:bg-[#659DBD]/25 transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>{t.historyPage.reloadAction}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteCalculation(item.id)}
                              aria-label={t.historyPage.deleteAction}
                              className="inline-flex items-center justify-center p-1.5 text-[#6E6250] hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
