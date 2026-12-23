import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { LEGAL_TABS, LegalPolicyContent, LegalTab } from './LegalPoliciesModal';

interface LegalPolicyPageProps {
  activeTab: LegalTab;
  onNavigate: (path: string) => void;
}

export const LegalPolicyPage: React.FC<LegalPolicyPageProps> = ({ activeTab, onNavigate }) => {
  return (
    <section className="py-10 sm:py-14 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-stone-100 text-stone-900 text-xs font-semibold rounded-xl border border-stone-200 shadow-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ana Sayfaya &amp; Çiçeklere Dön</span>
          </a>

          <span className="text-xs text-stone-300">
            velvetrose.com.tr · Yasal Bilgilendirme
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200 bg-stone-50">
            <h1 className="text-base sm:text-lg font-bold text-stone-900">
              Velvet Rose · Sözleşmeler ve Politikalar
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              6502 Sayılı Tüketicinin Korunması Hakkında Kanun ve 6698 Sayılı KVKK Uyarınca
            </p>
          </div>

          <div className="px-5 py-3 bg-white border-b border-stone-200 flex flex-wrap gap-2">
            {LEGAL_TABS.map((tab) => (
              <a
                key={tab.id}
                href={tab.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(tab.path);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-rose-700 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </a>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            <LegalPolicyContent activeTab={activeTab} />
          </div>
        </div>
      </div>
    </section>
  );
};
