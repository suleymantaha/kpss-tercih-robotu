import { useEffect, useState } from 'react';
import { Check, Copy, Download, Filter, Puzzle, Terminal, X } from 'lucide-react';
import {
  generateEdgeAutofillScript,
  generateKendoPopupFilterScript,
} from '../engine/autofillGenerator';

export type AutofillTab = 'console' | 'extension' | 'popupfilter';

interface AutofillModalProps {
  open: boolean;
  initialTab?: AutofillTab;
  basketCodes: string[];
  eligibleCodes: string[];
  onClose: () => void;
}

export function AutofillModal({
  open,
  initialTab = 'console',
  basketCodes,
  eligibleCodes,
  onClose,
}: AutofillModalProps) {
  const [tab, setTab] = useState<AutofillTab>(initialTab);
  const [clearRest, setClearRest] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const consoleScript = generateEdgeAutofillScript(basketCodes, clearRest);
  const popupFilterScript = generateKendoPopupFilterScript(
    eligibleCodes.length > 0 ? eligibleCodes : basketCodes
  );

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">
              ÖSYM AİS Otomatik Doldurma & Tarayıcı Eklentisi ({basketCodes.length} Tercih)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Açık ÖSYM AİS tercih sekmesine (ais.osym.gov.tr) tek seferde aktarmak için yöntemi seçin.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Method Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => setTab('extension')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'extension'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5" />
            1. Edge / Chrome Eklentisi
          </button>
          <button
            onClick={() => setTab('console')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'console'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            2. Hızlı Konsol Kodu (10 sn)
          </button>
          <button
            onClick={() => setTab('popupfilter')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === 'popupfilter'
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            3. 1822'lik Tabloyu Filtrele
          </button>
        </div>

        {tab === 'extension' && (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-emerald-300 text-sm">
                  Edge & Chrome Tarayıcı Eklentisi — 30 Saniyede Kurulum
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

              <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                <li>
                  Yukarıdaki <strong>"Eklentiyi İndir (.zip)"</strong> butonundan ZIP dosyasını indirip bir klasöre çıkartın (kaynak koddan çalıştırıyorsanız doğrudan proje içindeki <code className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300">browser-extension</code> klasörünü kullanabilirsiniz).
                </li>
                <li>
                  Tarayıcı adres çubuğuna Edge için{' '}
                  <button
                    onClick={() => copy('edge://extensions', 'exturl')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono font-semibold cursor-pointer"
                  >
                    edge://extensions {copiedKey === 'exturl' ? '✓' : '⧉'}
                  </button>{' '}
                  veya Chrome için{' '}
                  <button
                    onClick={() => copy('chrome://extensions', 'chrurl')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono font-semibold cursor-pointer"
                  >
                    chrome://extensions {copiedKey === 'chrurl' ? '✓' : '⧉'}
                  </button>{' '}
                  yazıp açın.
                </li>
                <li>
                  <strong>Geliştirici modu (Developer mode)</strong> anahtarını açıp <strong>Paketlenmemiş öğe yükle (Load unpacked)</strong> butonundan çıkarttığınız klasörü seçin.
                </li>
              </ol>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="font-semibold text-white">Nasıl Kullanılır?</div>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                <li>
                  Aşağıdaki butonla tercih sepetinizdeki kodları kopyalayın.
                </li>
                <li>
                  ÖSYM AİS tercih sayfasındayken sağ üstteki <strong>🧩 Uzantılar</strong> menüsünden veya sayfanın sağ alt köşesinde açılan <strong>🎯 KPSS Tercih Doldurucu</strong> kutusuna kodları yapıştırıp <strong>"ÖSYM Formunu Doldur"</strong> butonuna basın.
                </li>
              </ul>
            </div>

            <button
              onClick={() => copy(basketCodes.join('\n'), 'rawcodes')}
              disabled={basketCodes.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedKey === 'rawcodes' ? (
                <>
                  <Check className="w-4 h-4" /> {basketCodes.length} Adet ÖSYM Kodu Kopyalandı!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Sepetteki Kod Listesini Kopyala ({basketCodes.length} Adet)
                </>
              )}
            </button>
          </div>
        )}

        {tab === 'console' && (
          <div className="space-y-3 text-xs">
            <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={clearRest}
                onChange={(e) => setClearRest(e.target.checked)}
                className="accent-indigo-500 w-4 h-4"
              />
              <span>Kalan boş satırları ({basketCodes.length + 1}..30) otomatik temizle</span>
            </label>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5 text-slate-300">
              <div className="font-bold text-white">Eklenti Kurmadan 10 Saniyede Nasıl Doldurulur?</div>
              <ol className="list-decimal list-inside space-y-1">
                <li>Aşağıdaki <strong>"Otomatik Doldurma Kodunu Kopyala"</strong> butonuna basın.</li>
                <li>Açık olan ÖSYM AİS sekmesinde <strong>F12</strong> tuşuna basıp <strong>Console (Konsol)</strong> sekmesini açın.</li>
                <li>
                  Kodu yapıştırıp <strong>Enter</strong>'a basın.{' '}
                  <span className="text-amber-300">
                    (Tarayıcı ilk kez yapıştırırken uyarı verirse konsola <code className="px-1 bg-slate-800 rounded">allow pasting</code> yazıp Enter'a basın, ardından yapıştırın.)
                  </span>
                </li>
              </ol>
            </div>

            <button
              onClick={() => copy(consoleScript, 'console')}
              disabled={basketCodes.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedKey === 'console' ? (
                <>
                  <Check className="w-4 h-4" /> Kopyalandı! Şimdi F12 Console'a Yapıştırın
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Otomatik Doldurma Kodunu Kopyala ({basketCodes.length} Kod)
                </>
              )}
            </button>

            <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 overflow-x-auto max-h-40">
              {consoleScript}
            </pre>
          </div>
        )}

        {tab === 'popupfilter' && (
          <div className="space-y-3 text-xs text-slate-300">
            <p>
              ÖSYM sayfasındaki <strong>Tercih Seçme Ekranı (1822 öğe)</strong> penceresini açtıktan sonra bu kodu F12 Console'da çalıştırırsanız, Kendo tablosundaki tüm satırlar anında filtrelenir ve ekranda sadece profilinize uyumlu <strong>{eligibleCodes.length}</strong> kadro kalır:
            </p>
            <button
              onClick={() => copy(popupFilterScript, 'popup')}
              disabled={eligibleCodes.length === 0 && basketCodes.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedKey === 'popup' ? (
                <>
                  <Check className="w-4 h-4" /> Tablo Filtreleme Kodu Kopyalandı!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> 1822 Satırlık Popup Filtreleme Kodunu Kopyala
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
