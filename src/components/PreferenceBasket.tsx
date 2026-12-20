import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpToLine,
  Check,
  Copy,
  Download,
  Laptop,
  Smartphone,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import type { EvaluatedPosition } from '../types/kpss';
import {
  exportBasketToCsv,
  generateBookmarkletUrl,
  generateEdgeAutofillScript,
} from '../engine/autofillGenerator';

interface PreferenceBasketProps {
  basketCodes: string[];
  evaluatedByCode: Map<string, EvaluatedPosition>;
  onMove: (index: number, dir: -1 | 1) => void;
  onMoveTop: (index: number) => void;
  onRemove: (kod: string) => void;
  onFillEligible: () => void;
  onAutoSort: () => void;
  onClear: () => void;
  onBackToExplorer: () => void;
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
  onBackToExplorer,
}: PreferenceBasketProps) {
  const [deviceTab, setDeviceTab] = useState<'pc' | 'phone' | 'advanced'>('pc');
  const [stepIdx, setStepIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const bookmarkletRef = useRef<HTMLAnchorElement | null>(null);

  const basketItems = basketCodes
    .map((kod) => evaluatedByCode.get(kod))
    .filter((x): x is EvaluatedPosition => Boolean(x));

  const totalQuota = basketItems.reduce((sum, x) => sum + x.position.adet, 0);
  const warningItems = basketItems.filter((x) => x.status !== 'eligible');
  const distinctLevels = new Set(basketItems.map((x) => x.position.level));

  const bookmarkletUrl = generateBookmarkletUrl(basketCodes, true);
  const consoleScript = generateEdgeAutofillScript(basketCodes, true);

  useEffect(() => {
    if (deviceTab === 'pc' && bookmarkletRef.current && basketCodes.length > 0) {
      bookmarkletRef.current.setAttribute('href', bookmarkletUrl);
    }
  }, [deviceTab, bookmarkletUrl, basketCodes.length]);

  useEffect(() => {
    if (stepIdx >= basketCodes.length) {
      setStepIdx(Math.max(0, basketCodes.length - 1));
    }
  }, [basketCodes.length, stepIdx]);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const copyStepAndNext = () => {
    if (!basketCodes.length) return;
    copy(basketCodes[stepIdx], `step-${stepIdx}`);
    if (stepIdx < basketCodes.length - 1) setStepIdx((s) => s + 1);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBackToExplorer}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kadro Listesine Dön
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onFillEligible}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Uygun Kadroları Otomatik Doldur
          </button>
          <button
            onClick={onAutoSort}
            disabled={basketItems.length < 2}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Önerilen Sıraya Diz
          </button>
          <button
            onClick={() => exportBasketToCsv(basketItems.map((x) => x.position))}
            disabled={basketItems.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Excel İndir
          </button>
        </div>
      </div>

      {basketItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3 shadow-xs">
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Tercih listen henüz boş
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            2. adımdan beğendiğin kadroların yanındaki "Listeme Ekle" butonuna basabilir veya tüm uygun kadroları tek tıkla buraya getirebilirsin.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              onClick={onBackToExplorer}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
            >
              Kadroları İncele
            </button>
            <button
              onClick={onFillEligible}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold cursor-pointer"
            >
              Uygun Kadroları Otomatik Ekle
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* STEP 3A: EASY TRANSFER TO OSYM */}
          <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/70 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  ÖSYM Sayfasına Nasıl Aktaracaksın?
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Hiçbir eklenti veya program kurmadan aşağıdaki yöntemle ÖSYM kutucuklarını doldurabilirsin.
                </p>
              </div>

              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  onClick={() => setDeviceTab('pc')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    deviceTab === 'pc'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  Bilgisayardayım
                </button>
                <button
                  onClick={() => setDeviceTab('phone')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    deviceTab === 'phone'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Telefondayım / Tek Tek
                </button>
                <button
                  onClick={() => setDeviceTab('advanced')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    deviceTab === 'advanced'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Diğer
                </button>
              </div>
            </div>

            {deviceTab === 'pc' && (
              <div className="bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col items-center text-center gap-2 py-2">
                  <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <strong>1. Adım:</strong> Aşağıdaki yeşil butonu farenle basılı tutup tarayıcının en üstündeki{' '}
                    <strong>Yer İmleri (Favoriler) Çubuğuna</strong> sürükleyip bırak:
                  </span>
                  <a
                    ref={bookmarkletRef}
                    onClick={(e) => {
                      e.preventDefault();
                      alert(
                        'Bu butona burada tıklamayın; farenizle basılı tutup tarayıcınızın en üstündeki Yer İmleri çubuğuna sürükleyip bırakın. Ardından ÖSYM sekmesine geçip oradan tıklayın.'
                      );
                    }}
                    className="my-1 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md cursor-grab active:cursor-grabbing select-none"
                  >
                    🎯 ÖSYM Tercihlerimi Doldur ({basketItems.length})
                  </a>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    (Üstte yer imleri çubuğu görünmüyorsa klavyeden{' '}
                    <code className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200">
                      Ctrl + Shift + B
                    </code>{' '}
                    tuşlarına basınca açılır.)
                  </span>
                </div>

                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 border-t border-emerald-200/70 dark:border-emerald-800/60 pt-3 text-center">
                  <strong>2. Adım:</strong> Açık olan <strong>ÖSYM AİS Başvuru Kayıt</strong> sekmesine geç ve yukarı bıraktığın{' '}
                  <strong>"🎯 ÖSYM Tercihlerimi Doldur"</strong> butonuna 1 kez tıkla — tüm satırlar otomatik dolacaktır!
                </div>
              </div>
            )}

            {deviceTab === 'phone' && (
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  ÖSYM ekranında 1.822 satırlık{' '}
                  <code className="px-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded">
                    ...
                  </code>{' '}
                  penceresini açmana hiç gerek yok. Kodu kopyalayıp doğrudan ÖSYM'deki <strong>Kod</strong> kutusuna yapıştırıp yan kutuya dokunduğunda kurum adı otomatik gelir:
                </p>

                <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Sıradaki Tercih ({stepIdx + 1} / {basketItems.length})
                    </div>
                    <div className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100">
                      {stepIdx + 1}. Sıra: {basketCodes[stepIdx]}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {evaluatedByCode.get(basketCodes[stepIdx])?.position.kurum}
                    </div>
                  </div>
                  <button
                    onClick={copyStepAndNext}
                    className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    {stepIdx + 1}. Kodu Kopyala & Sıradakine Geç
                  </button>
                </div>
              </div>
            )}

            {deviceTab === 'advanced' && (
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="text-slate-600 dark:text-slate-300">
                  İstersen tek tık F12 konsol kodunu kopyalayabilir veya tarayıcı eklentisi ZIP paketini indirebilirsin:
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => copy(consoleScript, 'console')}
                    className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white font-semibold cursor-pointer"
                  >
                    {copiedKey === 'console' ? '✓ Konsol Kodu Kopyalandı' : 'F12 Konsol Kodunu Kopyala'}
                  </button>
                  <a
                    href="./kpss-edge-eklentisi.zip"
                    download="kpss-tercih-eklentisi.zip"
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold"
                  >
                    Eklenti İndir (.zip)
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Warnings if any */}
          {distinctLevels.size > 1 && (
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80 text-blue-900 dark:text-blue-200 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                Listende birden fazla öğrenim düzeyinden (örn. Lise + Ön Lisans) kadro bir arada bulunuyor. ÖSYM tek başvuruda tek KPSS puan düzeyini kabul eder; karşılaştırmanı tamamladıktan sonra başvuracağın düzeyi bırakmayı unutma.
              </div>
            </div>
          )}

          {warningItems.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                Listende <strong>{warningItems.length}</strong> adet ek belge/şart isteyen kadro var. ÖSYM onayından önce bu şartları sağladığından emin ol.
              </div>
            </div>
          )}

          {/* STEP 3B: FULL-WIDTH READABLE PREFERENCE LIST */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Tercih Sıralaman ({basketItems.length} / 30)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toplam {totalQuota} kişilik kontenjan · Oklarla sıralamayı değiştirebilirsin (sürükle-tıkla butonu anında güncellenir)
                </p>
              </div>
              <button
                onClick={onClear}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Tüm Listeyi Temizle
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {basketItems.map((ep, idx) => {
                const p = ep.position;
                return (
                  <div
                    key={p.kod}
                    className="px-4 sm:px-5 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {p.kurum}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-semibold text-blue-700 dark:text-blue-400">{p.unvan}</span>
                          <span>•</span>
                          <span>
                            {p.il} {p.ilce !== 'MERKEZ' ? `/ ${p.ilce}` : ''}
                          </span>
                          <span>•</span>
                          <span>Kontenjan: {p.adet}</span>
                          <span>•</span>
                          <button
                            onClick={() => copy(p.kod, `kod-${p.kod}`)}
                            className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                            title="ÖSYM Kodunu Kopyala"
                          >
                            {p.kod}
                            {copiedKey === `kod-${p.kod}` ? (
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-400" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onMoveTop(idx)}
                        disabled={idx === 0}
                        title="1. Sıraya Taşı"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUpToLine className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onMove(idx, -1)}
                        disabled={idx === 0}
                        title="Yukarı Taşı"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onMove(idx, 1)}
                        disabled={idx === basketItems.length - 1}
                        title="Aşağı Taşı"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onRemove(p.kod)}
                        title="Listeden Çıkar"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:border-rose-200 dark:hover:border-rose-800 text-rose-600 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
