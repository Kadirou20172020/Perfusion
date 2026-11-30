import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';

interface SafetyProtocolViewProps {
  t: TranslationSchema;
}

export const SafetyProtocolView: React.FC<SafetyProtocolViewProps> = ({ t }) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#BC986A]/40 pb-5 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[#2A261F]">
          {t.safetyPage.title}
        </h1>
        <p className="text-sm text-[#6E6250]">{t.safetyPage.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 5 Rights */}
        <section className="lg:col-span-7 bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#3E7291] shrink-0" />
            <h2 className="text-base font-semibold text-[#5C5827]">
              {t.safetyPage.fiveRightsTitle}
            </h2>
          </div>

          <div className="divide-y divide-[#BC986A]/25">
            {t.safetyPage.fiveRightsItems.map((item, index) => (
              <div key={index} className="py-3.5 first:pt-1 last:pb-0 space-y-1">
                <h3 className="text-sm font-semibold text-[#2A261F]">{item.title}</h3>
                <p className="text-xs text-[#4E4436] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Common Pitfalls & Disclaimer */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-[#FFFDF7] border border-[#BC986A]/45 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#5C5827]">
              {t.safetyPage.pitfallsTitle}
            </h2>
            <div className="divide-y divide-[#BC986A]/25">
              {t.safetyPage.pitfallsItems.map((item, index) => (
                <div key={index} className="py-3 first:pt-1 last:pb-0 space-y-1">
                  <h3 className="text-xs font-semibold text-[#2A261F]">{item.title}</h3>
                  <p className="text-xs text-[#4E4436] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#FBEEC1]/70 border border-[#DAAD86] rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#5D4427]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <h2 className="text-sm font-semibold">{t.safetyPage.disclaimerTitle}</h2>
            </div>
            <p className="text-xs text-[#4E3A22] leading-relaxed">
              {t.safetyPage.disclaimerBody}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
