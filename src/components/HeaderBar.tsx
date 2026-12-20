import { BookOpen, CheckCircle2, Layers, ListChecks, Puzzle, Rocket, ShieldAlert } from 'lucide-react';
import type { KpssDataset } from '../types/kpss';

interface HeaderBarProps {
  dataset: KpssDataset;
  eligibleCount: number;
  eligibleQuota: number;
  conditionalCount: number;
  basketCount: number;
  onOpenAutofill: () => void;
  onOpenExtension: () => void;
  onOpenDictionary: () => void;
}

export function HeaderBar({
  dataset,
  eligibleCount,
  eligibleQuota,
  conditionalCount,
  basketCount,
  onOpenAutofill,
  onOpenExtension,
  onOpenDictionary,
}: HeaderBarProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-30">
      <div className="max-w-[1600px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold">
            ÖSYM
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {dataset.meta.kilavuz} Akıllı Tercih Robotu & AİS Otomatik Doldurucu
              </h1>
              <span className="hidden md:inline-block text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                {dataset.meta.tercihTarihleri}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Tüm {dataset.meta.counts.toplam.toLocaleString('tr-TR')} resmi kadro ({dataset.meta.counts.ortaogretim} Lise ·{' '}
              {dataset.meta.counts.onlisans} Ön Lisans · {dataset.meta.counts.lisans} Lisans), nitelik sözlüğü, 2026/1 taban puanlar ve Edge otomasyonu
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenDictionary}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            Nitelik Sözlüğü
          </button>
          <button
            onClick={onOpenExtension}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-500/40 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 text-xs font-semibold transition cursor-pointer"
          >
            <Puzzle className="w-3.5 h-3.5 text-emerald-400" />
            Edge Eklentisi Kur / İndir
          </button>
          <button
            onClick={onOpenAutofill}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            ÖSYM Sayfasına Otomatik Doldur ({basketCount}/30)
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="max-w-[1600px] mx-auto px-4 pb-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2.5 flex items-center gap-3">
          <Layers className="w-5 h-5 text-slate-400 shrink-0" />
          <div>
            <div className="text-[11px] text-slate-400">Kılavuzdaki Toplam Satır</div>
            <div className="text-sm font-bold text-white">
              {dataset.meta.counts.toplam.toLocaleString('tr-TR')} Kadro
              <span className="text-xs font-normal text-slate-400 ml-1.5">(AİS'teki tüm liste)</span>
            </div>
          </div>
        </div>

        <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="text-[11px] text-emerald-300/80">Profiline %100 Tam Uyumlu</div>
            <div className="text-sm font-bold text-emerald-300">
              {eligibleCount} Kadro
              <span className="text-xs font-normal text-emerald-400/80 ml-1.5">({eligibleQuota} Kontenjan)</span>
            </div>
          </div>
        </div>

        <div className="bg-amber-950/20 border border-amber-500/25 rounded-xl px-3.5 py-2.5 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <div className="text-[11px] text-amber-300/80">Ek Ehliyet / Sertifika İsteyen</div>
            <div className="text-sm font-bold text-amber-300">{conditionalCount} Kadro</div>
          </div>
        </div>

        <div className="bg-indigo-950/25 border border-indigo-500/30 rounded-xl px-3.5 py-2.5 flex items-center gap-3">
          <ListChecks className="w-5 h-5 text-indigo-400 shrink-0" />
          <div>
            <div className="text-[11px] text-indigo-300/80">Tercih Sepetindeki Sıra</div>
            <div className="text-sm font-bold text-indigo-300">{basketCount} / 30 Tercih Hazır</div>
          </div>
        </div>
      </div>
    </header>
  );
}
