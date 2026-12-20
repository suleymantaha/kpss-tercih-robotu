import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type {
  CandidateProfile,
  EducationLevel,
  KpssDataset,
  SecurityCertType,
} from '../types/kpss';
import { EMPTY_PROFILE } from '../store/useKpssApp';

interface ProfileSidebarProps {
  dataset: KpssDataset;
  profile: CandidateProfile;
  qualifiedEduCodes: Set<string>;
  eligibleCount: number;
  onChangeProfile: (next: CandidateProfile) => void;
  onInspectCode: (code: string) => void;
  onContinue: () => void;
}

const LICENSE_CLASSES = ['B', 'BE', 'C', 'CE', 'D', 'DE', 'A2', 'G'];
const LEVEL_INFO: Record<EducationLevel, { title: string; desc: string }> = {
  ortaogretim: { title: 'Lise (Ortaöğretim)', desc: 'Tablo-1 kadroları' },
  onlisans: { title: 'Ön Lisans (2 Yıllık)', desc: 'Tablo-2 kadroları' },
  lisans: { title: 'Lisans (4 Yıllık)', desc: 'Tablo-3 kadroları' },
};
const LEVEL_SHORT: Record<EducationLevel, string> = {
  ortaogretim: 'Lise',
  onlisans: 'Ön Lisans',
  lisans: 'Lisans',
};

export function ProfileSidebar({
  dataset,
  profile,
  qualifiedEduCodes,
  eligibleCount,
  onChangeProfile,
  onInspectCode,
  onContinue,
}: ProfileSidebarProps) {
  const [progQuery, setProgQuery] = useState('');
  const [showExtras, setShowExtras] = useState(
    profile.driverLicenses.length > 0 ||
      profile.hasComputerCert ||
      profile.ydsLevel !== 'yok' ||
      profile.acceptedSpecialCodes.length > 0
  );

  const combinedPrograms = useMemo(() => {
    const out: { level: EducationLevel; kod: string; ad: string }[] = [];
    for (const lvl of profile.levels) {
      for (const p of dataset.programs[lvl] || []) {
        out.push({ level: lvl, kod: p.kod, ad: p.ad });
      }
    }
    return out;
  }, [dataset.programs, profile.levels]);

  const filteredPrograms = useMemo(() => {
    const q = progQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return [];
    return combinedPrograms
      .filter(
        (p) =>
          p.kod.includes(q) || p.ad.toLocaleLowerCase('tr-TR').includes(q)
      )
      .slice(0, 30);
  }, [combinedPrograms, progQuery]);

  const selectedProgramObjs = useMemo(() => {
    const list: { level: EducationLevel; kod: string; ad: string }[] = [];
    for (const lvl of profile.levels) {
      const map = new Map((dataset.programs[lvl] || []).map((p) => [p.kod, p.ad]));
      for (const code of profile.programsByLevel[lvl] || []) {
        list.push({
          level: lvl,
          kod: code,
          ad: map.get(code) || `Program (${code})`,
        });
      }
    }
    return list;
  }, [dataset.programs, profile.levels, profile.programsByLevel]);

  const toggleLevel = (level: EducationLevel) => {
    const exists = profile.levels.includes(level);
    if (exists && profile.levels.length === 1) return;
    const order: EducationLevel[] = ['ortaogretim', 'onlisans', 'lisans'];
    const nextLevels = exists
      ? profile.levels.filter((l) => l !== level)
      : order.filter((l) => l === level || profile.levels.includes(l));
    onChangeProfile({ ...profile, levels: nextLevels });
  };

  const addProgram = (level: EducationLevel, kod: string) => {
    const cur = profile.programsByLevel[level] || [];
    if (cur.includes(kod)) return;
    onChangeProfile({
      ...profile,
      programsByLevel: { ...profile.programsByLevel, [level]: [...cur, kod] },
    });
    setProgQuery('');
  };

  const removeProgram = (level: EducationLevel, kod: string) => {
    const cur = profile.programsByLevel[level] || [];
    onChangeProfile({
      ...profile,
      programsByLevel: {
        ...profile.programsByLevel,
        [level]: cur.filter((c) => c !== kod),
      },
    });
  };

  const toggleLicense = (cls: string) => {
    const exists = profile.driverLicenses.includes(cls);
    onChangeProfile({
      ...profile,
      driverLicenses: exists
        ? profile.driverLicenses.filter((c) => c !== cls)
        : [...profile.driverLicenses, cls],
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Mezuniyet ve Belge Bilgilerin</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Bilgilerini işaretle; sistem 1.822 kadro içinden sadece başvurabileceklerini ayıklasın.
            </p>
          </div>
          <button
            onClick={() => onChangeProfile(EMPTY_PROFILE)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Seçimleri Temizle
          </button>
        </div>

        {/* 1. Öğrenim Düzeyi */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label className="text-sm font-bold text-slate-900">
              1. Hangi öğrenim düzeyindeki kadrolara bakıyorsun?
            </label>
            <span className="text-xs text-slate-500">Birden fazla seçebilirsin (Örn: Lise + Ön Lisans)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['ortaogretim', 'onlisans', 'lisans'] as EducationLevel[]).map((lvl) => {
              const active = profile.levels.includes(lvl);
              return (
                <button
                  key={lvl}
                  onClick={() => toggleLevel(lvl)}
                  className={`p-3.5 rounded-xl border text-left transition flex items-start justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-blue-50/80 border-blue-600 ring-1 ring-blue-600'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className={`text-sm font-bold ${active ? 'text-blue-900' : 'text-slate-800'}`}>
                      {LEVEL_INFO[lvl].title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{LEVEL_INFO[lvl].desc}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      active ? 'bg-blue-600 text-white' : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Mezun Olunan Bölüm */}
        <div className="space-y-2.5">
          <div>
            <label className="text-sm font-bold text-slate-900 block">
              2. Mezun olduğun bölüm veya lise alanı nedir?
            </label>
            <p className="text-xs text-slate-500 mt-0.5">
              İki bölüm bitirdiysen ikisini de ekleyebilirsin. Bölüm seçmezsen sadece genel (düz memurluk/destek) kadrolar gösterilir.
            </p>
          </div>

          {selectedProgramObjs.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedProgramObjs.map((prog) => (
                <span
                  key={`${prog.level}-${prog.kod}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium"
                >
                  <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                    {LEVEL_SHORT[prog.level]}
                  </span>
                  <span>{prog.ad}</span>
                  <span className="text-blue-500 font-mono">({prog.kod})</span>
                  <button
                    onClick={() => removeProgram(prog.level, prog.kod)}
                    className="text-blue-500 hover:text-blue-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={progQuery}
              onChange={(e) => setProgQuery(e.target.value)}
              placeholder="Bölüm adını yazıp listeden seçin (Örn: Bilgisayar, Adalet, Hemşirelik, Grafik)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          {progQuery.trim().length > 0 && (
            <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
              {filteredPrograms.length === 0 ? (
                <div className="p-3.5 text-xs text-slate-500">Eşleşen bölüm bulunamadı.</div>
              ) : (
                filteredPrograms.map((p) => {
                  const isAdded = (profile.programsByLevel[p.level] || []).includes(p.kod);
                  return (
                    <button
                      key={`${p.level}-${p.kod}`}
                      disabled={isAdded}
                      onClick={() => addProgram(p.level, p.kod)}
                      className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-blue-50/60 flex items-center justify-between gap-2 disabled:opacity-40 cursor-pointer"
                    >
                      <div>
                        <span className="inline-block px-2 py-0.5 mr-2 rounded bg-slate-100 text-slate-600 text-xs font-semibold">
                          {LEVEL_SHORT[p.level]}
                        </span>
                        <span className="font-medium text-slate-900">{p.ad}</span>
                        <span className="text-xs font-mono text-slate-400 ml-1.5">({p.kod})</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 shrink-0">
                        <Plus className="w-4 h-4" /> Ekle
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* 3. Cinsiyet & Özel Güvenlik (2-col clean grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-900 block">3. Cinsiyet</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['belirtilmemis', 'Fark Etmez'],
                  ['kadin', 'Kadın'],
                  ['erkek', 'Erkek'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => onChangeProfile({ ...profile, gender: val })}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    profile.gender === val
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-900 block">
              4. Özel Güvenlik Kimlik Kartı
            </label>
            <select
              value={profile.securityCert}
              onChange={(e) =>
                onChangeProfile({ ...profile, securityCert: e.target.value as SecurityCertType })
              }
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="yok">Yok</option>
              <option value="silahsiz">Silahsız Özel Güvenlik Kartım Var</option>
              <option value="silahli">Silahlı (& Silahsız) Özel Güvenlik Kartım Var</option>
            </select>
          </div>
        </div>

        {/* 5. Collapsible Extra Certificates */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowExtras((s) => !s)}
            className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/80 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <span className="text-sm font-semibold text-slate-800">
                5. Ek Ehliyet, Bilgisayar Sertifikası veya YDS Puanın Var mı?
              </span>
              <span className="text-xs text-slate-500 ml-2">(İsteğe bağlı)</span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform ${showExtras ? 'rotate-180' : ''}`}
            />
          </button>

          {showExtras && (
            <div className="p-4 bg-white space-y-4 border-t border-slate-200">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">Sürücü Belgesi (Ehliyet Sınıfı):</div>
                <div className="flex flex-wrap gap-1.5">
                  {LICENSE_CLASSES.map((cls) => {
                    const active = profile.driverLicenses.includes(cls);
                    return (
                      <button
                        key={cls}
                        onClick={() => toggleLicense(cls)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {cls} Sınıfı
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profile.hasComputerCert}
                    onChange={(e) =>
                      onChangeProfile({ ...profile, hasComputerCert: e.target.checked })
                    }
                    className="rounded accent-blue-600 w-4 h-4"
                  />
                  <span>MEB Bilgisayar İşletmenliği Sertifikası (veya okulda bilgisayar dersi)</span>
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">YDS İngilizce:</span>
                  <select
                    value={profile.ydsLevel}
                    onChange={(e) =>
                      onChangeProfile({
                        ...profile,
                        ydsLevel: e.target.value as CandidateProfile['ydsLevel'],
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-800"
                  >
                    <option value="yok">Yok</option>
                    <option value="E">E (50+)</option>
                    <option value="D">D (60+)</option>
                    <option value="C">C (70+)</option>
                    <option value="B">B (80+)</option>
                    <option value="A">A (90+)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Matched Nitelik Summary + Big Next Step Button */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Eşleşen ÖSYM nitelik kodların:{' '}
            {Array.from(qualifiedEduCodes)
              .sort()
              .map((code) => (
                <button
                  key={code}
                  onClick={() => onInspectCode(code)}
                  className="inline-block ml-1 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-semibold cursor-pointer"
                >
                  {code}
                </button>
              ))}
          </div>

          <button
            onClick={onContinue}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition cursor-pointer shrink-0"
          >
            <span>Sana Uygun {eligibleCount} Kadroyu Gör</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        🔒 Seçtiğin hiçbir bilgi sunucuya gönderilmez; tamamen kendi cihazında çalışır.
      </p>
    </div>
  );
}
