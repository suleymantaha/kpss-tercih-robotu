import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpToLine,
  Download,
  ListOrdered,
  Rocket,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import type { EvaluatedPosition } from '../types/kpss';
import { exportBasketToCsv } from '../engine/autofillGenerator';

interface PreferenceBasketProps {
  basketCodes: string[];
  evaluatedByCode: Map<string, EvaluatedPosition>;
  onMove: (index: number, dir: -1 | 1) => void;
  onMoveTop: (index: number) => void;
  onRemove: (kod: string) => void;
  onFillEligible: () => void;
  onAutoSort: () => void;
  onClear: () => void;
  onOpenAutofill: () => void;
}

export function PreferenceBasket({
  basketCodes,
  evaluatedByCode,
  onMove,
  onMoveTop,
  onRemove,
  onFillEligible,
  onAutoSort,
  onClear,
  onOpenAutofill,
}: PreferenceBasketProps) {
  const basketItems = basketCodes
    .map((kod) => evaluatedByCode.get(kod))
    .filter((x): x is EvaluatedPosition => Boolean(x));

  const totalQuota = basketItems.reduce((sum, x) => sum + x.position.adet, 0);
  const warningItems = basketItems.filter((x) => x.status !== 'eligible');
  const distinctLevels = new Set(basketItems.map((x) => x.position.level));

  return (
    <aside className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <ListOrdered className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-white">
            Tercih Sepetim ({basketItems.length} / 30)
          </h2>
        </div>
        <span className="text-xs text-emerald-300 font-semibold">
          Toplam {totalQuota} Kontenjan
        </span>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={onFillEligible}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
          title="Profiline tam uyumlu kadroları sepete doldur"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          Uyumluları Doldur
        </button>
        <button
          onClick={onAutoSort}
          disabled={basketItems.length < 2}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium disabled:opacity-40 cursor-pointer"
          title="Alan kadroları ve 657 kadrolu memurlukları en üste sırala"
        >
          <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
          Akıllı Sırala
        </button>
      </div>

      {distinctLevels.size > 1 && (
        <div className="p-2.5 rounded-xl bg-indigo-950/50 border border-indigo-500/40 text-indigo-200 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            Sepetinizde birden fazla öğrenim düzeyinden (örn. Lise + Ön Lisans/Lisans) kadro bir arada bulunuyor. Karşılaştırma sonrası ÖSYM onayında geçerli KPSS puan düzeyinize ait kadroları bırakmayı unutmayın.
          </div>
        </div>
      )}

      {warningItems.length > 0 && (
        <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            Sepetinde <strong>{warningItems.length}</strong> adet ek şart isteyen veya uyumsuz kadro var. ÖSYM onayından önce kontrol et!
          </div>
        </div>
      )}

      {/* Basket Items */}
      {basketItems.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400 space-y-2">
          <div>Tercih sepetin henüz boş.</div>
          <div>Ortadaki listeden kadroları ekleyebilir veya üstten "Uyumluları Doldur"a basabilirsin.</div>
        </div>
      ) : (
        <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
          {basketItems.map((ep, idx) => {
            const p = ep.position;
            return (
              <div
                key={p.kod}
                className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                  ep.status === 'eligible'
                    ? 'bg-slate-950/90 border-slate-800'
                    : 'bg-amber-950/20 border-amber-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-indigo-600 text-white font-mono font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-bold text-indigo-300">{p.kod}</span>
                        <span className="text-[11px] font-semibold text-slate-300">
                          {p.il} ({p.adet})
                        </span>
                      </div>
                      <div className="font-semibold text-slate-100 truncate max-w-[195px]" title={p.kurum}>
                        {p.kurum}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[195px]">
                        {p.unvan} · {p.istihdam === 'MEMUR' ? '657 Kadrolu' : p.istihdam}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      onClick={() => onMoveTop(idx)}
                      disabled={idx === 0}
                      title="1. Sıraya Taşı"
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUpToLine className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onMove(idx, -1)}
                      disabled={idx === 0}
                      title="Yukarı"
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onMove(idx, 1)}
                      disabled={idx === basketItems.length - 1}
                      title="Aşağı"
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onRemove(p.kod)}
                      title="Sepetten Çıkar"
                      className="p-1 rounded hover:bg-rose-600/30 text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Export & Autofill */}
      <div className="pt-2.5 border-t border-slate-800 space-y-2">
        <button
          onClick={onOpenAutofill}
          disabled={basketItems.length === 0}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 cursor-pointer"
        >
          <Rocket className="w-4 h-4" />
          ÖSYM AİS'e Tek Tıkla Aktar ({basketItems.length})
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => exportBasketToCsv(basketItems.map((x) => x.position))}
            disabled={basketItems.length === 0}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Excel (CSV)
          </button>
          <button
            onClick={onClear}
            disabled={basketItems.length === 0}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-rose-950/40 disabled:opacity-40 text-rose-300 text-xs cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Sepeti Boşalt
          </button>
        </div>
      </div>
    </aside>
  );
}
