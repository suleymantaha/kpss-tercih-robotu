import { BookOpen, CheckCircle2, ListOrdered, Moon, Search, Sun, User } from 'lucide-react';
import type { KpssDataset } from '../types/kpss';
import type { ThemeMode } from '../store/useTheme';

export type WizardStep = 1 | 2 | 3;

interface HeaderBarProps {
  dataset: KpssDataset;
  activeStep: WizardStep;
  eligibleCount: number;
  basketCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectStep: (step: WizardStep) => void;
  onOpenDictionary: () => void;
}

export function HeaderBar({
  dataset,
  activeStep,
  eligibleCount,
  basketCount,
  theme,
  onToggleTheme,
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
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
            KPSS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {dataset.meta.kilavuz} Tercih Robotu
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                {dataset.meta.tercihTarihleri}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ÖSYM kılavuzundaki {dataset.meta.counts.toplam.toLocaleString('tr-TR')} kadrodan sana uyanları 3 adımda bul ve aktar
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Açık Mod</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600" />
                <span>Koyu Mod</span>
              </>
            )}
          </button>

          <button
            onClick={onOpenDictionary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Nitelik Kodu Sözlüğü</span>
          </button>
        </div>
      </div>

      {/* Clean 1 -> 2 -> 3 Stepper */}
      <div className="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800">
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
                    ? 'bg-blue-600 border-blue-600 dark:border-blue-500 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-500/60 hover:bg-blue-50/40 dark:hover:bg-slate-800/80'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : isDone
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate">{s.title}</div>
                  <div
                    className={`text-[11px] truncate hidden sm:block ${
                      isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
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
