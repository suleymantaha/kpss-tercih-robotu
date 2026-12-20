import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useKpssApp } from './store/useKpssApp';
import { useTheme } from './store/useTheme';
import { HeaderBar, type WizardStep } from './components/HeaderBar';
import { ProfileSidebar } from './components/ProfileSidebar';
import { PositionExplorer } from './components/PositionExplorer';
import { PreferenceBasket } from './components/PreferenceBasket';
import { ConditionModal } from './components/ConditionModal';

export default function App() {
  const {
    dataset,
    loading,
    error,
    profile,
    setProfile,
    filters,
    setFilters,
    qualifiedEduCodes,
    evaluatedPositions,
    evaluatedByCode,
    basketCodes,
    toggleBasket,
    moveBasket,
    moveBasketToTop,
    fillBasketWithEligible,
    autoSortBasket,
    clearBasket,
    toggleAcceptedSpecialCode,
  } = useKpssApp();

  const { theme, toggleTheme } = useTheme();
  const [step, setStep] = useState<WizardStep>(1);
  const [dictionaryOpen, setDictionaryOpen] = useState(false);
  const [inspectedCode, setInspectedCode] = useState<string | null>(null);

  const eligibleCount = useMemo(
    () => evaluatedPositions.filter((ep) => ep.status === 'eligible').length,
    [evaluatedPositions]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
        <Loader2 className="w-7 h-7 animate-spin text-blue-600 dark:text-blue-400" />
        <div className="text-sm font-medium">KPSS-2026/2 Kılavuz Verileri Yükleniyor...</div>
      </div>
    );
  }

  if (error || !dataset) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 max-w-md text-center space-y-2 shadow-xs">
          <div className="text-base font-bold text-rose-700 dark:text-rose-400">Veri Seti Yüklenemedi</div>
          <div className="text-xs text-slate-600 dark:text-slate-400">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <HeaderBar
        dataset={dataset}
        activeStep={step}
        eligibleCount={eligibleCount}
        basketCount={basketCodes.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectStep={setStep}
        onOpenDictionary={() => {
          setInspectedCode(null);
          setDictionaryOpen(true);
        }}
      />

      <main className="w-full px-4 py-6 flex-1">
        {step === 1 && (
          <ProfileSidebar
            dataset={dataset}
            profile={profile}
            qualifiedEduCodes={qualifiedEduCodes}
            eligibleCount={eligibleCount}
            onChangeProfile={setProfile}
            onInspectCode={(code) => setInspectedCode(code)}
            onContinue={() => {
              setStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {step === 2 && (
          <PositionExplorer
            dataset={dataset}
            profile={profile}
            evaluatedPositions={evaluatedPositions}
            filters={filters}
            basketCodes={basketCodes}
            onChangeFilters={setFilters}
            onToggleBasket={toggleBasket}
            onInspectCode={(code) => setInspectedCode(code)}
            onToggleSpecialCode={toggleAcceptedSpecialCode}
            onEditProfile={() => {
              setStep(1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToBasket={() => {
              setStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {step === 3 && (
          <PreferenceBasket
            basketCodes={basketCodes}
            evaluatedByCode={evaluatedByCode}
            onMove={moveBasket}
            onMoveTop={moveBasketToTop}
            onRemove={toggleBasket}
            onFillEligible={fillBasketWithEligible}
            onAutoSort={autoSortBasket}
            onClear={clearBasket}
            onBackToExplorer={() => {
              setStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <ConditionModal
        dataset={dataset}
        inspectedCode={inspectedCode}
        openDictionary={dictionaryOpen}
        onClose={() => {
          setInspectedCode(null);
          setDictionaryOpen(false);
        }}
        onSelectCode={(code) => setInspectedCode(code)}
      />
    </div>
  );
}
