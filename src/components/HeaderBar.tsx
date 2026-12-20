import { BookOpen, CheckCircle2, ListOrdered, Search, User } from 'lucide-react';
import type { KpssDataset } from '../types/kpss';

export type WizardStep = 1 | 2 | 3;

interface HeaderBarProps {
  dataset: KpssDataset;
  activeStep: WizardStep;
  eligibleCount: number;
  basketCount: number;
  onSelectStep: (step: WizardStep) => void;
  onOpenDictionary: () => void;
}

export function HeaderBar({
  dataset,
  activeStep,
  eligibleCount,
  basketCount,
  onSelectStep,
  onOpenDictionary,
}: HeaderBarProps) {
  const steps: { id: WizardStep; title: string; subtitle: string; icon: typeof User }[] = [
    {
      id: 1,
      title: '1. Bilgilerini Seç',
      subtitle: 'Mezuniyet ve belgelerin',
      icon: User,
    },
    {
      id: 2,
      title: '2. Kadroları İncele',
      subtitle: `${eligibleCount} uygun kadro`,
      icon: Search,
    },
    {
      id: 3,
      title: '3. Tercih Listem & Aktar',
      subtitle: `${basketCount} / 30 tercih seçildi`,
      icon: ListOrdered,
    },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            KPSS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">
                {dataset.meta.kilavuz} Tercih Robotu
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                {dataset.meta.tercihTarihleri}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              ÖSYM kılavuzundaki {dataset.meta.counts.toplam.toLocaleString('tr-TR')} kadrodan sana uyanları 3 adımda bul ve aktar
            </p>
          </div>
        </div>

        <button
          onClick={onOpenDictionary}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
          Nitelik Kodu Sözlüğü
        </button>
      </div>

      {/* Clean 1 -> 2 -> 3 Stepper */}
      <div className="bg-slate-50/80 border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 py-2.5 grid grid-cols-3 gap-2 sm:gap-3">
          {steps.map((s) => {
            const Icon = s.icon;
            const isActive = activeStep === s.id;
            const isDone = activeStep > s.id;
            return (
              <button
                key={s.id}
                onClick={() => onSelectStep(s.id)}
                className={`text-left px-3 py-2.5 rounded-xl border transition flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : isDone
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{s.title}</div>
                  <div
                    className={`text-[11px] truncate hidden sm:block ${
                      isActive ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {s.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
