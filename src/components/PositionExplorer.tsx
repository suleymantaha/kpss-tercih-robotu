import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  MapPin,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { EvaluatedPosition, FilterState, KpssDataset } from '../types/kpss';
import { smartCompare } from '../store/useKpssApp';

interface PositionExplorerProps {
  dataset: KpssDataset;
  evaluatedPositions: EvaluatedPosition[];
  filters: FilterState;
  basketCodes: string[];
  onChangeFilters: (next: FilterState) => void;
  onToggleBasket: (kod: string) => void;
  onInspectCode: (code: string) => void;
  onToggleSpecialCode: (code: string) => void;
}

const PAGE_SIZE = 35;

export function PositionExplorer({
  dataset,
  evaluatedPositions,
  filters,
  basketCodes,
  onChangeFilters,
  onToggleBasket,
  onInspectCode,
  onToggleSpecialCode,
}: PositionExplorerProps) {
  const [page, setPage] = useState(1);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [filters, evaluatedPositions]);

  const countsByMode = useMemo(() => {
    let eligible = 0;
    let conditional = 0;
    for (const e of evaluatedPositions) {
      if (e.status === 'eligible') eligible++;
      else if (e.status === 'conditional') conditional++;
    }
    return { eligible, conditional, all: evaluatedPositions.length };
  }, [evaluatedPositions]);

  const modeFiltered = useMemo(() => {
    return evaluatedPositions.filter((ep) => {
      if (filters.mode === 'eligible' && ep.status !== 'eligible') return false;
      if (filters.mode === 'conditional' && ep.status !== 'conditional') return false;
      if (filters.levelFilter !== 'all' && ep.position.level !== filters.levelFilter) {
        return false;
      }
      if (filters.onlyFieldMatch && !ep.isFieldMatch) return false;
      if (filters.istihdam !== 'ALL' && ep.position.istihdam !== filters.istihdam) return false;
      return true;
    });
  }, [evaluatedPositions, filters.mode, filters.levelFilter, filters.onlyFieldMatch, filters.istihdam]);

  const cityCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const ep of modeFiltered) {
      map.set(ep.position.il, (map.get(ep.position.il) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'tr-TR'));
  }, [modeFiltered]);

  const finalList = useMemo(() => {
    const q = filters.search.trim().toLocaleLowerCase('tr-TR');
    const filtered = modeFiltered.filter((ep) => {
      if (filters.city !== 'ALL' && ep.position.il !== filters.city) return false;
      if (!q) return true;
      const p = ep.position;
      return (
        p.kod.includes(q) ||
        p.kurum.toLocaleLowerCase('tr-TR').includes(q) ||
        p.unvan.toLocaleLowerCase('tr-TR').includes(q) ||
        p.il.toLocaleLowerCase('tr-TR').includes(q) ||
        p.ilce.toLocaleLowerCase('tr-TR').includes(q) ||
        p.nitelikler.some((n) => n.includes(q))
      );
    });

    return filtered.sort((a, b) => {
      if (filters.sortBy === 'adet_desc') return b.position.adet - a.position.adet;
      if (filters.sortBy === 'city_asc') return a.position.il.localeCompare(b.position.il, 'tr-TR');
      if (filters.sortBy === 'kod_asc') return a.position.kod.localeCompare(b.position.kod);
      if (filters.sortBy === 'score_asc') {
        const sa = a.refScore?.min ?? 999;
        const sb = b.refScore?.min ?? 999;
        return sa - sb;
      }
      return smartCompare(a, b);
    });
  }, [modeFiltered, filters.city, filters.search, filters.sortBy]);

  const totalPages = Math.max(1, Math.ceil(finalList.length / PAGE_SIZE));
  const pagedItems = finalList.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const copyKod = (kod: string) => {
    navigator.clipboard.writeText(kod);
    setCopiedCode(kod);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  const getNitelikLabel = (code: string, level: EvaluatedPosition['position']['level']) => {
    const edu = dataset.nitelikler[level]?.[code];
    if (edu) return edu.aciklama;
    return dataset.ozelKosullar[code]?.ad || `Nitelik Kodu ${code}`;
  };

  const istihdamBadgeClass = (ist: string) => {
    if (ist === 'MEMUR') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    if (ist.includes('KİT')) return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
  };

  return (
    <section className="space-y-3 min-w-0">
      {/* Mode Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onChangeFilters({ ...filters, mode: 'eligible', city: 'ALL' })}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              filters.mode === 'eligible'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/20'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            ✅ Tam Uyumlu Kadrolar ({countsByMode.eligible})
          </button>
          <button
            onClick={() => onChangeFilters({ ...filters, mode: 'conditional', city: 'ALL' })}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              filters.mode === 'conditional'
                ? 'bg-amber-600 text-white border-amber-500 shadow-lg shadow-amber-600/20'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            ⚠️ Ek Belge/Ehliyet İsteyenler ({countsByMode.conditional})
          </button>
          <button
            onClick={() => onChangeFilters({ ...filters, mode: 'all', city: 'ALL' })}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              filters.mode === 'all'
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            🌐 Tüm Kılavuz ({countsByMode.all.toLocaleString('tr-TR')})
          </button>
        </div>

        {/* Search & Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
          <div className="relative sm:col-span-2 xl:col-span-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="Kurum, unvan, şehir, 9 haneli kod veya nitelik ara..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={filters.city}
            onChange={(e) => onChangeFilters({ ...filters, city: e.target.value })}
            className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          >
            <option value="ALL">Tüm Şehirler ({modeFiltered.length})</option>
            {cityCounts.map(([il, cnt]) => (
              <option key={il} value={il}>
                {il} ({cnt})
              </option>
            ))}
          </select>

          <select
            value={filters.istihdam}
            onChange={(e) => onChangeFilters({ ...filters, istihdam: e.target.value })}
            className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          >
            <option value="ALL">Tüm İstihdam Türleri</option>
            <option value="MEMUR">657 Kadrolu Memur</option>
            <option value="KİT SÖZLEŞMELİ PERSONEL">399 KİT Sözleşmeli</option>
            <option value="SÖZLEŞMELİ PERSONEL">4/B Sözleşmeli Personel</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChangeFilters({ ...filters, sortBy: e.target.value as FilterState['sortBy'] })
            }
            className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          >
            <option value="smart">Sıralama: Akıllı Öneri (Alan & Kadrolu Üstte)</option>
            <option value="adet_desc">Kontenjan (Çoktan Aza)</option>
            <option value="score_asc">2026/1 Referans Puan (Düşükten Yükseğe)</option>
            <option value="city_asc">Şehir (A → Z)</option>
            <option value="kod_asc">ÖSYM Kodu</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.onlyFieldMatch}
                onChange={(e) => onChangeFilters({ ...filters, onlyFieldMatch: e.target.checked })}
                className="accent-indigo-500 w-3.5 h-3.5"
              />
              <span>Sadece Kendi Bölüm/Alan Kadrolarım (2001/3001/4001 Hariç)</span>
            </label>

            <select
              value={filters.levelFilter}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  levelFilter: e.target.value as FilterState['levelFilter'],
                })
              }
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-xs text-slate-200"
            >
              <option value="all">Tablo Filtresi: Seçili Tüm Düzeyler</option>
              <option value="ortaogretim">Sadece Tablo-1 (Lise)</option>
              <option value="onlisans">Sadece Tablo-2 (Ön Lisans)</option>
              <option value="lisans">Sadece Tablo-3 (Lisans)</option>
            </select>
          </div>
          <span className="text-slate-400">
            Gösterilen: <strong className="text-white">{finalList.length}</strong> kadro
          </span>
        </div>
      </div>

      {/* Results List */}
      {pagedItems.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
          <div className="text-sm font-semibold text-slate-200">Bu filtreye uygun kadro bulunamadı.</div>
          <div className="text-xs text-slate-400">
            Şehir/arama filtresini temizleyebilir veya üstten diğer sekmelere geçebilirsin.
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {pagedItems.map((ep) => {
            const p = ep.position;
            const basketIdx = basketCodes.indexOf(p.kod);
            const inBasket = basketIdx !== -1;
            const missingSet = new Set(ep.missingConditions.map((m) => m.kod));

            return (
              <div
                key={p.kod}
                className={`bg-slate-900 border rounded-2xl p-3.5 transition ${
                  inBasket
                    ? 'border-indigo-500/70 ring-1 ring-indigo-500/30'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    {/* Meta badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => copyKod(p.kod)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 font-mono font-bold text-xs text-indigo-300 hover:border-indigo-400 cursor-pointer"
                        title="ÖSYM Kodunu Kopyala"
                      >
                        {p.kod}
                        {copiedCode === p.kod ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-slate-400" />
                        )}
                      </button>

                      <span className="px-2 py-0.5 rounded-md bg-indigo-950/70 border border-indigo-500/30 text-indigo-200 text-[11px] font-semibold">
                        {p.level === 'ortaogretim' ? 'Lise' : p.level === 'onlisans' ? 'Ön Lisans' : 'Lisans'}
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${istihdamBadgeClass(
                          p.istihdam
                        )}`}
                      >
                        {p.istihdam === 'MEMUR'
                          ? `657 Kadrolu (${p.sinif || 'GİH'}${p.derece ? `/${p.derece}` : ''})`
                          : p.istihdam}
                      </span>

                      {ep.isFieldMatch && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/40 text-purple-200 text-[11px] font-semibold">
                          <Sparkles className="w-3 h-3" /> Alan Kadrosu
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 text-xs font-semibold">
                        <MapPin className="w-3 h-3 text-rose-400" />
                        {p.il} / {p.ilce}
                      </span>

                      <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-white text-xs font-bold">
                        Kontenjan: {p.adet}
                      </span>

                      {ep.refScore && (
                        <span
                          title={`KPSS-2026/1 yerleştirmesinde benzer kadro taban-tavan puan aralığı (${ep.refScore.count} kadro verisi)`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-[11px] font-medium"
                        >
                          <TrendingUp className="w-3 h-3" />
                          2026/1 Ref: {ep.refScore.min.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <div className="text-sm font-bold text-white leading-snug">
                      {p.kurum}{' '}
                      <span className="text-indigo-300 font-semibold">— {p.unvan}</span>
                      {p.birim ? (
                        <span className="text-xs font-normal text-slate-400 ml-1.5">({p.birim})</span>
                      ) : null}
                    </div>

                    {/* Nitelikler */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {p.nitelikler.map((nit) => {
                        const isMissing = missingSet.has(nit);
                        const isMatchedEdu = ep.matchedEduCodes.includes(nit);
                        const label = getNitelikLabel(nit, p.level);
                        return (
                          <span
                            key={nit}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] ${
                              isMissing
                                ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                                : isMatchedEdu
                                  ? 'bg-emerald-950/40 border-emerald-500/35 text-emerald-200'
                                  : 'bg-slate-950 border-slate-800 text-slate-300'
                            }`}
                          >
                            <button
                              onClick={() => onInspectCode(nit)}
                              className="font-mono font-bold hover:underline cursor-pointer"
                              title={label}
                            >
                              {nit}
                            </button>
                            <span
                              onClick={() => onInspectCode(nit)}
                              className="truncate max-w-[230px] cursor-pointer"
                              title={label}
                            >
                              · {label}
                            </span>
                            {isMissing && (
                              <button
                                onClick={() => onToggleSpecialCode(nit)}
                                className="ml-1 px-1.5 py-0.2 rounded bg-rose-500/30 hover:bg-emerald-600 text-[10px] font-semibold text-white cursor-pointer"
                                title="Bu belge/şart bende var olarak işaretle"
                              >
                                Bende Var ✓
                              </button>
                            )}
                          </span>
                        );
                      })}
                    </div>

                    {ep.missingConditions.length > 0 && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-300 pt-0.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Eksik görünen şart:{' '}
                          {ep.missingConditions.map((m) => `${m.kod} (${m.ad})`).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Add to basket */}
                  <button
                    onClick={() => onToggleBasket(p.kod)}
                    disabled={!inBasket && basketCodes.length >= 30}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-40 ${
                      inBasket
                        ? 'bg-indigo-600 text-white hover:bg-rose-600'
                        : 'bg-slate-800 hover:bg-indigo-600 text-slate-100 border border-slate-700'
                    }`}
                  >
                    {inBasket ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        {basketIdx + 1}. Tercih
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Tercihe Ekle
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            ← Önceki Sayfa
          </button>
          <span className="text-slate-300">
            Sayfa <strong>{page}</strong> / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            Sonraki Sayfa →
          </button>
        </div>
      )}
    </section>
  );
}
