import { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useKpssApp } from './store/useKpssApp';
import { HeaderBar } from './components/HeaderBar';
import { ProfileSidebar } from './components/ProfileSidebar';
import { PositionExplorer } from './components/PositionExplorer';
import { PreferenceBasket } from './components/PreferenceBasket';
import { AutofillModal, type AutofillTab } from './components/AutofillModal';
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

  const [autofillOpen, setAutofillOpen] = useState(false);
  const [autofillTab, setAutofillTab] = useState<AutofillTab>('bookmarklet');
  const [dictionaryOpen, setDictionaryOpen] = useState(false);
  const [inspectedCode, setInspectedCode] = useState<string | null>(null);

  const stats = useMemo(() => {
    let eligibleCount = 0;
    let eligibleQuota = 0;
    let conditionalCount = 0;
    const eligibleCodes: string[] = [];
    for (const ep of evaluatedPositions) {
      if (ep.status === 'eligible') {
        eligibleCount++;
        eligibleQuota += ep.position.adet;
        eligibleCodes.push(ep.position.kod);
      } else if (ep.status === 'conditional') {
        conditionalCount++;
      }
    }
    return { eligibleCount, eligibleQuota, conditionalCount, eligibleCodes };
  }, [evaluatedPositions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-300">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
        <div className="text-sm font-medium">
          Resmi ÖSYM KPSS-2026/2 Kılavuz Veri Seti (1.822 Kadro) Yükleniyor...
        </div>
      </div>
    );
  }

  if (error || !dataset) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-6 max-w-md text-center space-y-2">
          <div className="text-base font-bold text-rose-200">Veri Seti Yüklenemedi</div>
          <div className="text-xs text-rose-300">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <HeaderBar
        dataset={dataset}
        eligibleCount={stats.eligibleCount}
        eligibleQuota={stats.eligibleQuota}
        conditionalCount={stats.conditionalCount}
        basketCount={basketCodes.length}
        onOpenAutofill={() => {
          setAutofillTab('bookmarklet');
          setAutofillOpen(true);
        }}
        onOpenExtension={() => {
          setAutofillTab('mobile');
          setAutofillOpen(true);
        }}
        onOpenDictionary={() => {
          setInspectedCode(null);
          setDictionaryOpen(true);
        }}
      />

      <main className="max-w-[1600px] w-full mx-auto px-4 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start flex-1">
        <div className="lg:col-span-3 lg:sticky lg:top-36">
          <ProfileSidebar
            dataset={dataset}
            profile={profile}
            qualifiedEduCodes={qualifiedEduCodes}
            onChangeProfile={setProfile}
            onInspectCode={(code) => setInspectedCode(code)}
          />
        </div>

        <div className="lg:col-span-6 min-w-0">
          <PositionExplorer
            dataset={dataset}
            evaluatedPositions={evaluatedPositions}
            filters={filters}
            basketCodes={basketCodes}
            onChangeFilters={setFilters}
            onToggleBasket={toggleBasket}
            onInspectCode={(code) => setInspectedCode(code)}
            onToggleSpecialCode={toggleAcceptedSpecialCode}
          />
        </div>

        <div className="lg:col-span-3 lg:sticky lg:top-36">
          <PreferenceBasket
            basketCodes={basketCodes}
            evaluatedByCode={evaluatedByCode}
            onMove={moveBasket}
            onMoveTop={moveBasketToTop}
            onRemove={toggleBasket}
            onFillEligible={fillBasketWithEligible}
            onAutoSort={autoSortBasket}
            onClear={clearBasket}
            onOpenAutofill={() => setAutofillOpen(true)}
          />
        </div>
      </main>

      <AutofillModal
        open={autofillOpen}
        initialTab={autofillTab}
        basketCodes={basketCodes}
        evaluatedByCode={evaluatedByCode}
        eligibleCodes={stats.eligibleCodes}
        onClose={() => setAutofillOpen(false)}
      />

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
