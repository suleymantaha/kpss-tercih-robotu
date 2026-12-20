import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  CandidateProfile,
  EducationLevel,
  EvaluatedPosition,
  FilterState,
  KpssDataset,
} from '../types/kpss';
import { smartCompare } from '../store/useKpssApp';

interface PositionExplorerProps {
  dataset: KpssDataset;
  profile: CandidateProfile;
  evaluatedPositions: EvaluatedPosition[];
  filters: FilterState;
  basketCodes: string[];
  onChangeFilters: (next: FilterState) => void;
  onToggleBasket: (kod: string) => void;
  onInspectCode: (code: string) => void;
  onToggleSpecialCode: (code: string) => void;
  onEditProfile: () => void;
  onGoToBasket: () => void;
}

const PAGE_SIZE = 25;
const LEVEL_SHORT: Record<EducationLevel, string> = {
  ortaogretim: 'Lise',
  onlisans: 'Ön Lisans',
  lisans: 'Lisans',
};

export function PositionExplorer({
  dataset,
  profile,
  evaluatedPositions,
  filters,
  basketCodes,
  onChangeFilters,
  onToggleBasket,
  onInspectCode,
  onToggleSpecialCode,
  onEditProfile,
  onGoToBasket,
}: PositionExplorerProps) {
  const [page, setPage] = useState(1);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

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
      if (filters.levelFilter !== 'all' && ep.position.level !== filters.levelFilter) return false;
      if (filters.onlyFieldMatch && !ep.isFieldMatch) return false;
      if (filters.istihdam !== 'ALL' && ep.position.istihdam !== filters.istihdam) return false;
      return true;
    });
  }, [evaluatedPositions, filters]);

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
        return (a.refScore?.min ?? 999) - (b.refScore?.min ?? 999);
      }
      return smartCompare(a, b);
    });
  }, [modeFiltered, filters.city, filters.search, filters.sortBy]);

  const totalPages = Math.max(1, Math.ceil(finalList.length / PAGE_SIZE));
  const pagedItems = finalList.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getNitelikLabel = (code: string, level: EducationLevel) => {
    const edu = dataset.nitelikler[level]?.[code];
    if (edu) return edu.aciklama;
    return dataset.ozelKosullar[code]?.ad || `Nitelik Kodu ${code}`;
  };

  const istihdamLabel = (ist: string) => {
    if (ist === 'MEMUR') return '657 Kadrolu Memur';
    if (ist.includes('KİT')) return '399 KİT Sözleşmeli';
    return '4/B Sözleşmeli';
  };

  const istihdamStyle = (ist: string) => {
    if (ist === 'MEMUR') {
      return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70';
    }
    if (ist.includes('KİT')) {
      return 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70';
    }
    return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  };

  const profileSummary = useMemo(() => {
    const parts: string[] = [profile.levels.map((l) => LEVEL_SHORT[l]).join(' + ')];
    const progs: string[] = [];
    for (const lvl of profile.levels) {
      const map = new Map((dataset.programs[lvl] || []).map((p) => [p.kod, p.ad]));
      for (const c of profile.programsByLevel[lvl] || []) {
        progs.push(map.get(c) || c);
      }
    }
    parts.push(progs.length ? progs.join(', ') : 'Genel Mezuniyet (Bölüm Seçilmedi)');
    if (profile.gender !== 'belirtilmemis') {
      parts.push(profile.gender === 'kadin' ? 'Kadın' : 'Erkek');
    }
    if (profile.securityCert !== 'yok') {
      parts.push(profile.securityCert === 'silahli' ? 'Silahlı ÖGG' : 'Silahsız ÖGG');
    }
    return parts.join(' · ');
  }, [dataset.programs, profile]);

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-20">
      {/* Active Profile Strip */}
      <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/70 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="text-slate-700 dark:text-slate-300">
          <span className="font-semibold text-slate-900 dark:text-slate-100">Seçili Profilin: </span>
          <span>{profileSummary}</span>
        </div>
        <button
          onClick={onEditProfile}
          className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Bilgilerimi Düzenle
        </button>
      </div>

      {/* Simple Filter Box */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3.5">
        {/* 3 Main Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <button
            onClick={() => onChangeFilters({ ...filters, mode: 'eligible', city: 'ALL' })}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              filters.mode === 'eligible'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            Sana Uygun Kadrolar ({countsByMode.eligible})
          </button>
          <button
            onClick={() => onChangeFilters({ ...filters, mode: 'conditional', city: 'ALL' })}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              filters.mode === 'conditional'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            Ek Belge İsteyenler ({countsByMode.conditional})
          </button>
          <button
            onClick={() => onChangeFilters({ ...filters, mode: 'all', city: 'ALL' })}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              filters.mode === 'all'
                ? 'bg-slate-800 dark:bg-slate-700 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            Tüm Kılavuz ({countsByMode.all.toLocaleString('tr-TR')})
          </button>
        </div>

        {/* Clean Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="Kurum, unvan veya kod ara..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>

          <select
            value={filters.city}
            onChange={(e) => onChangeFilters({ ...filters, city: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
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
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
          >
            <option value="ALL">Tüm Kadro Türleri</option>
            <option value="MEMUR">657 Kadrolu Memur</option>
            <option value="KİT SÖZLEŞMELİ PERSONEL">399 KİT Sözleşmeli</option>
            <option value="SÖZLEŞMELİ PERSONEL">4/B Sözleşmeli</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              onChangeFilters({ ...filters, sortBy: e.target.value as FilterState['sortBy'] })
            }
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
          >
            <option value="smart">Önerilen Sıralama</option>
            <option value="adet_desc">Kontenjan (Çoktan Aza)</option>
            <option value="score_asc">Taban Puan (Düşükten Yükseğe)</option>
            <option value="city_asc">Şehir (A - Z)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.onlyFieldMatch}
                onChange={(e) => onChangeFilters({ ...filters, onlyFieldMatch: e.target.checked })}
                className="accent-blue-600 w-3.5 h-3.5"
              />
              <span>Sadece kendi bölümümün özel kadrolarını göster</span>
            </label>

            {(profile.levels.length > 1 || filters.mode === 'all') && (
              <select
                value={filters.levelFilter}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    levelFilter: e.target.value as FilterState['levelFilter'],
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="all">Tüm Düzeyler</option>
                <option value="ortaogretim">Sadece Lise</option>
                <option value="onlisans">Sadece Ön Lisans</option>
                <option value="lisans">Sadece Lisans</option>
              </select>
            )}
          </div>
          <span>
            Toplam <strong className="text-slate-900 dark:text-slate-100">{finalList.length}</strong> kadro listeleniyor
          </span>
        </div>
      </div>

      {/* Calm, Spacious Kadro Cards */}
      {pagedItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
          <div className="text-base font-bold text-slate-800 dark:text-slate-200">
            Uygun kadro bulunamadı
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Arama veya şehir filtresini değiştirebilir ya da 1. adımdan bölüm/düzey seçimini güncelleyebilirsin.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pagedItems.map((ep) => {
            const p = ep.position;
            const basketIdx = basketCodes.indexOf(p.kod);
            const inBasket = basketIdx !== -1;
            const isExpanded = Boolean(expandedCards[p.kod]);

            return (
              <div
                key={p.kod}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-5 transition ${
                  inBasket
                    ? 'border-emerald-500 dark:border-emerald-500/80 ring-1 ring-emerald-500/30 bg-emerald-50/15 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    {/* Quiet Top Meta */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        {p.il} {p.ilce && p.ilce !== 'MERKEZ' ? `/ ${p.ilce}` : ''}
                      </span>

                      <span className="text-slate-300 dark:text-slate-700">•</span>

                      <span
                        className={`px-2 py-0.5 rounded-md border font-semibold ${istihdamStyle(
                          p.istihdam
                        )}`}
                      >
                        {istihdamLabel(p.istihdam)}
                      </span>

                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                        {LEVEL_SHORT[p.level]}
                      </span>

                      {ep.isFieldMatch && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80 font-semibold">
                          Bölüm Kadrosu
                        </span>
                      )}

                      <span className="font-semibold text-slate-600 dark:text-slate-400">
                        Kontenjan: <strong className="text-slate-900 dark:text-slate-100">{p.adet}</strong>
                      </span>

                      {ep.refScore && (
                        <span className="text-slate-500 dark:text-slate-400">
                          (2026/1 Taban:{' '}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {ep.refScore.min.toFixed(1)}
                          </strong>
                          )
                        </span>
                      )}
                    </div>

                    {/* Main Readable Title */}
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {p.kurum}
                    </div>
                    <div className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                      {p.unvan}
                      {p.birim ? (
                        <span className="text-slate-500 dark:text-slate-400 font-normal">
                          {' '}
                          — {p.birim}
                        </span>
                      ) : null}
                    </div>

                    {/* Missing Condition Banner (only when conditional) */}
                    {ep.missingConditions.length > 0 && (
                      <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
                        <div className="flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>
                            <strong>Aranan Ek Belge:</strong>{' '}
                            {ep.missingConditions.map((m) => m.ad).join(' · ')}
                          </span>
                        </div>
                        {ep.missingConditions.map((m) => (
                          <button
                            key={m.kod}
                            onClick={() => onToggleSpecialCode(m.kod)}
                            className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                          >
                            Bu Belge Bende Var ✓
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Quiet Expandable Details Row */}
                    <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono">ÖSYM Kodu: {p.kod}</span>
                      <button
                        onClick={() =>
                          setExpandedCards((prev) => ({ ...prev, [p.kod]: !prev[p.kod] }))
                        }
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer"
                      >
                        <span>Şart ve nitelik kodlarını gör ({p.nitelikler.join(', ')})</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                        {p.nitelikler.map((nit) => (
                          <div
                            key={nit}
                            className="flex items-start gap-2 text-slate-700 dark:text-slate-300"
                          >
                            <button
                              onClick={() => onInspectCode(nit)}
                              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-mono font-bold shrink-0 cursor-pointer"
                            >
                              {nit}
                            </button>
                            <span>{getNitelikLabel(nit, p.level)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Single Clean Action Button */}
                  <button
                    onClick={() => onToggleBasket(p.kod)}
                    disabled={!inBasket && basketCodes.length >= 30}
                    className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer disabled:opacity-40 ${
                      inBasket
                        ? 'bg-emerald-600 hover:bg-rose-600 text-white shadow-xs'
                        : 'bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-600 dark:hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white dark:hover:text-white border border-blue-200 dark:border-blue-800 hover:border-blue-600'
                    }`}
                  >
                    {inBasket ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{basketIdx + 1}. Tercihim</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Listeme Ekle</span>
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
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 font-medium cursor-pointer"
          >
            ← Önceki
          </button>
          <span className="text-slate-600 dark:text-slate-400">
            Sayfa <strong className="text-slate-900 dark:text-slate-100">{page}</strong> / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40 font-medium cursor-pointer"
          >
            Sonraki →
          </button>
        </div>
      )}

      {/* Sticky Bottom Bar When Preferences Are Selected */}
      {basketCodes.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-20 pointer-events-none">
          <div className="max-w-3xl mx-auto bg-slate-900 dark:bg-slate-800 border border-slate-800 dark:border-slate-700 text-white rounded-2xl px-5 py-3.5 shadow-xl flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            <div className="text-sm">
              Tercih listende <strong className="text-emerald-400">{basketCodes.length} / 30</strong> kadro seçili.
            </div>
            <button
              onClick={onGoToBasket}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm cursor-pointer"
            >
              <span>Listemi Sırala & ÖSYM'ye Aktar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
