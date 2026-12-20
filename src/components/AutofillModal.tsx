import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Puzzle,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import {
  generateBookmarkletUrl,
  generateEdgeAutofillScript,
  generateKendoPopupFilterScript,
} from '../engine/autofillGenerator';
import type { EvaluatedPosition } from '../types/kpss';

export type AutofillTab = 'bookmarklet' | 'mobile' | 'extension' | 'console';

interface AutofillModalProps {
  open: boolean;
  initialTab?: AutofillTab;
  basketCodes: string[];
  evaluatedByCode: Map<string, EvaluatedPosition>;
  eligibleCodes: string[];
  onClose: () => void;
}

export function AutofillModal({
  open,
  initialTab = 'bookmarklet',
  basketCodes,
  evaluatedByCode,
  eligibleCodes,
  onClose,
}: AutofillModalProps) {
  const [tab, setTab] = useState<AutofillTab>(initialTab);
  const [clearRest, setClearRest] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const bookmarkletRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setStepIdx(0);
    }
  }, [open, initialTab]);

  const bookmarkletUrl = generateBookmarkletUrl(basketCodes, clearRest);

  // Set javascript: href directly on DOM node so React 19 JSX sanitizer does not block it
  useEffect(() => {
    if (open && tab === 'bookmarklet' && bookmarkletRef.current) {
      bookmarkletRef.current.setAttribute('href', bookmarkletUrl);
    }
  }, [open, tab, bookmarkletUrl]);

  if (!open) return null;

  const consoleScript = generateEdgeAutofillScript(basketCodes, clearRest);
  const popupFilterScript = generateKendoPopupFilterScript(
    eligibleCodes.length > 0 ? eligibleCodes : basketCodes
  );

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const copyCurrentAndAdvance = () => {
    if (!basketCodes.length) return;
    const code = basketCodes[stepIdx];
    navigator.clipboard.writeText(code);
    setCopiedKey(`step-${stepIdx}`);
    setTimeout(() => setCopiedKey(null), 1500);
    if (stepIdx < basketCodes.length - 1) {
      setStepIdx((s) => s + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">
              ÖSYM AİS'e Aktar — Tüm Tarayıcılar İçin Kurulumsuz Çözüm ({basketCodes.length} Tercih)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Chrome, Edge, Safari, Firefox, Opera, Brave ve Mobil cihazlarda Geliştirici Modu gerektirmeden çalışır.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Universal Method Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <button
            onClick={() => setTab('bookmarklet')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'bookmarklet'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0" />
            <span>1. Sürükle-Tıkla (Önerilen)</span>
          </button>
          <button
            onClick={() => setTab('mobile')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'mobile'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>2. Mobil / Sıralı Kopyala</span>
          </button>
          <button
            onClick={() => setTab('extension')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'extension'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5 shrink-0" />
            <span>3. Eklenti Paketi</span>
          </button>
          <button
            onClick={() => setTab('console')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'console'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 shrink-0" />
            <span>4. F12 Konsol</span>
          </button>
        </div>

        {/* TAB 1: BOOKMARKLET (ZERO INSTALL, ALL BROWSERS) */}
        {tab === 'bookmarklet' && (
          <div className="space-y-3.5 text-xs text-slate-300">
            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 space-y-3">
              <div className="font-bold text-emerald-300 text-sm">
                ⭐ Eklenti Yok, Geliştirici Modu Yok, F12 Yok! (Chrome · Edge · Safari · Firefox · Opera · Brave)
              </div>

              {basketCodes.length === 0 ? (
                <div className="p-3 rounded-lg bg-slate-950 text-amber-300">
                  Önce listeden tercih sepetinize en az 1 kadro ekleyin; sihirli buton otomatik oluşacaktır.
                </div>
              ) : (
                <>
                  <div className="flex flex-col items-center justify-center gap-2 py-4 px-3 rounded-xl bg-slate-950 border border-dashed border-emerald-500/50 text-center">
                    <span className="text-[11px] text-slate-400">
                      Aşağıdaki yeşil butonu farenizle basılı tutup tarayıcınızın en üstündeki{' '}
                      <strong className="text-white">Yer İmleri / Favoriler Çubuğuna</strong> sürükleyip bırakın:
                    </span>
                    <a
                      ref={bookmarkletRef}
                      onClick={(e) => {
                        e.preventDefault();
                        alert(
                          'Bu butona burada tıklamayın; farenizle basılı tutup tarayıcınızın üstündeki Yer İmleri (Favoriler) çubuğuna sürükleyip bırakın. Sonra ÖSYM sekmesine geçip oradan tıklayın!'
                        );
                      }}
                      className="mt-1 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 cursor-grab active:cursor-grabbing select-none"
                    >
                      🎯 ÖSYM Tercihlerimi Doldur ({basketCodes.length})
                    </a>
                    <span className="text-[11px] text-slate-500">
                      (Üstte yer imleri çubuğu kapalıysa klavyeden{' '}
                      <code className="px-1.5 py-0.5 bg-slate-800 text-slate-200 rounded">Ctrl + Shift + B</code>{' '}
                      — Mac'te <code className="px-1.5 py-0.5 bg-slate-800 text-slate-200 rounded">Cmd + Shift + B</code>{' '}
                      tuşlarına basınca açılır.)
                    </span>
                  </div>

                  <ol className="list-decimal list-inside space-y-1.5 text-slate-200 leading-relaxed">
                    <li>
                      Yukarıdaki yeşil butonu tarayıcınızın üst çubuğuna <strong>sürükleyip bırakın</strong>.
                    </li>
                    <li>
                      Açık olan <strong>ÖSYM AİS Başvuru Kayıt</strong> sekmesine geçin.
                    </li>
                    <li>
                      Üst çubuğa bıraktığınız <strong>"🎯 ÖSYM Tercihlerimi Doldur ({basketCodes.length})"</strong> yer imine <strong>1 kez tıklayın</strong> — tüm satırlar otomatik dolacaktır!
                    </li>
                  </ol>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MOBILE & SEQUENTIAL 1-TAP COPY */}
        {tab === 'mobile' && (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="font-bold text-white text-sm">
                📱 Telefon / Tablet / Her Cihaz İçin Sıralı Tek-Tık Kopyalayıcı
              </div>
              <p className="text-slate-400 leading-relaxed">
                ÖSYM sayfasında 1.822 satırlık <code className="px-1 bg-slate-800 rounded">...</code> penceresini hiç açmanıza gerek yoktur! ÖSYM'nin <strong>Kod</strong> kutusuna 9 haneli kodu yapıştırıp yan kutuya dokunduğunuzda <strong>Program Adı</strong> otomatik gelir.
              </p>

              {basketCodes.length > 0 && (
                <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/40 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-indigo-300">Sıradaki Tercih ({stepIdx + 1} / {basketCodes.length}):</div>
                    <div className="text-base font-mono font-bold text-white">
                      {stepIdx + 1}. Sıra → {basketCodes[stepIdx]}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate max-w-xs">
                      {evaluatedByCode.get(basketCodes[stepIdx])?.position.kurum}
                    </div>
                  </div>
                  <button
                    onClick={copyCurrentAndAdvance}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {stepIdx + 1}. Kodu Kopyala & Sıradakine Geç
                  </button>
                </div>
              )}

              <div className="max-h-52 overflow-y-auto divide-y divide-slate-800 border border-slate-800 rounded-lg">
                {basketCodes.map((kod, idx) => {
                  const ep = evaluatedByCode.get(kod);
                  const isCur = idx === stepIdx;
                  return (
                    <div
                      key={kod}
                      onClick={() => {
                        setStepIdx(idx);
                        copy(kod, `row-${idx}`);
                      }}
                      className={`px-3 py-2 flex items-center justify-between gap-2 cursor-pointer ${
                        isCur ? 'bg-indigo-950/50' : 'hover:bg-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-indigo-300 mr-2">
                          {idx + 1}. {kod}
                        </span>
                        <span className="text-slate-300 truncate">{ep?.position.kurum}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-400 shrink-0">
                        {copiedKey === `row-${idx}` || copiedKey === `step-${idx}` ? '✓ Kopyalandı' : 'Kopyala'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EXTENSION */}
        {tab === 'extension' && (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-white text-sm">
                  Edge / Chrome / Brave / Opera Tarayıcı Eklentisi (Otomatik Senkronizasyonlu)
                </div>
                <a
                  href="./kpss-edge-eklentisi.zip"
                  download="kpss-tercih-eklentisi.zip"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Eklentiyi İndir (.zip)
                </a>
              </div>
              <p className="text-slate-400">
                Eklenti kuruluysa bu sitede sepetinize eklediğiniz kodlar <strong>kopyala-yapıştır bile yapmadan otomatik olarak</strong> eklentiye aktarılır. Mağaza onayı tamamlanana kadar ZIP'i klasöre çıkartıp <code className="px-1 bg-slate-800 rounded">edge://extensions</code> veya <code className="px-1 bg-slate-800 rounded">chrome://extensions</code> üzerinden <em>Paketlenmemiş öğe yükle</em> ile ekleyebilirsiniz.
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: F12 CONSOLE + POPUP FILTER */}
        {tab === 'console' && (
          <div className="space-y-3 text-xs text-slate-300">
            <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={clearRest}
                onChange={(e) => setClearRest(e.target.checked)}
                className="accent-indigo-500 w-4 h-4"
              />
              <span>Kalan boş satırları otomatik temizle</span>
            </label>

            <button
              onClick={() => copy(consoleScript, 'console')}
              disabled={basketCodes.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedKey === 'console' ? (
                <>
                  <Check className="w-4 h-4" /> Kopyalandı! ÖSYM Sekmesinde F12 → Console'a Yapıştırın
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> F12 Otomatik Doldurma Kodunu Kopyala ({basketCodes.length} Kod)
                </>
              )}
            </button>

            <button
              onClick={() => copy(popupFilterScript, 'popup')}
              disabled={eligibleCodes.length === 0 && basketCodes.length === 0}
              className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 font-semibold flex items-center justify-center gap-2 cursor-pointer border border-slate-700"
            >
              {copiedKey === 'popup' ? (
                <>
                  <Check className="w-4 h-4" /> 1822'lik Tablo Filtreleme Kodu Kopyalandı!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> ÖSYM 1822'lik Seçme Tablosunu Filtreleme Kodunu Kopyala
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
