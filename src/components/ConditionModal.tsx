import { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import type { EducationLevel, KpssDataset } from '../types/kpss';

interface ConditionModalProps {
  dataset: KpssDataset;
  inspectedCode: string | null;
  openDictionary: boolean;
  onClose: () => void;
  onSelectCode: (code: string) => void;
}

export function ConditionModal({
  dataset,
  inspectedCode,
  openDictionary,
  onClose,
  onSelectCode,
}: ConditionModalProps) {
  const [query, setQuery] = useState('');

  const allEntries = useMemo(() => {
    const list: { kod: string; tur: string; baslik: string; detay: string; programlar: string[] }[] = [];

    for (const [kod, sc] of Object.entries(dataset.ozelKosullar)) {
      list.push({
        kod,
        tur: 'Özel Koşul',
        baslik: sc.ad,
        detay: sc.detay,
        programlar: [],
      });
    }

    const levelNames: Record<EducationLevel, string> = {
      ortaogretim: 'Ortaöğretim Nitelik',
      onlisans: 'Ön Lisans Nitelik',
      lisans: 'Lisans Nitelik',
    };

    for (const lvl of ['ortaogretim', 'onlisans', 'lisans'] as EducationLevel[]) {
      const progMap = new Map(dataset.programs[lvl].map((p) => [p.kod, p.ad]));
      for (const [kod, rule] of Object.entries(dataset.nitelikler[lvl])) {
        list.push({
          kod,
          tur: levelNames[lvl],
          baslik: rule.aciklama,
          detay: '',
          programlar: rule.programKodlari.map((pk) => `${pk} - ${progMap.get(pk) || ''}`),
        });
      }
    }

    return list.sort((a, b) => a.kod.localeCompare(b.kod));
  }, [dataset]);

  if (!inspectedCode && !openDictionary) return null;

  const selectedEntry = inspectedCode
    ? allEntries.find((e) => e.kod === inspectedCode) || null
    : null;

  const filtered = query.trim()
    ? allEntries
        .filter(
          (e) =>
            e.kod.includes(query.trim()) ||
            e.baslik.toLocaleLowerCase('tr-TR').includes(query.trim().toLocaleLowerCase('tr-TR'))
        )
        .slice(0, 50)
    : allEntries.slice(0, 40);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <h3 className="text-base font-bold text-white">
              {selectedEntry
                ? `Nitelik / Özel Koşul Kodu: ${selectedEntry.kod}`
                : 'Resmi ÖSYM Nitelik ve Özel Koşul Sözlüğü'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {selectedEntry && (
          <div className="bg-slate-950 border border-indigo-500/40 rounded-xl p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-indigo-600 text-white font-mono font-bold">
                {selectedEntry.kod}
              </span>
              <span className="text-indigo-300 font-semibold">{selectedEntry.tur}</span>
            </div>
            <div className="text-sm font-semibold text-white leading-relaxed">
              {selectedEntry.baslik}
            </div>
            {selectedEntry.detay && (
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedEntry.detay}
              </div>
            )}
            {selectedEntry.programlar.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-slate-400 font-medium">
                  Kapsadığı YÖKSİS / e-Okul Mezuniyet Alan Kodları:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedEntry.programlar.map((pr) => (
                    <span
                      key={pr}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-300 font-mono text-[11px]"
                    >
                      {pr}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dictionary Search */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tüm nitelik ve özel koşul kodlarında ara (örn: 3239, 7304, güvenlik, sürücü)..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
            />
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950">
            {filtered.map((item) => (
              <button
                key={`${item.tur}-${item.kod}`}
                onClick={() => onSelectCode(item.kod)}
                className="w-full text-left px-3 py-2.5 hover:bg-slate-900 flex items-start gap-2.5 text-xs cursor-pointer"
              >
                <span className="font-mono font-bold text-indigo-400 shrink-0">{item.kod}</span>
                <div className="min-w-0">
                  <div className="text-slate-200">{item.baslik}</div>
                  <div className="text-[10px] text-slate-500">{item.tur}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
