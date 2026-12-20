import { useMemo, useState } from 'react';
import { Check, GraduationCap, Plus, RotateCcw, Search, ShieldCheck, UserCheck, X } from 'lucide-react';
import type { CandidateProfile, EducationLevel, KpssDataset, SecurityCertType } from '../types/kpss';
import { EMPTY_PROFILE } from '../store/useKpssApp';

interface ProfileSidebarProps {
  dataset: KpssDataset;
  profile: CandidateProfile;
  qualifiedEduCodes: Set<string>;
  onChangeProfile: (next: CandidateProfile) => void;
  onInspectCode: (code: string) => void;
}

const LICENSE_CLASSES = ['B', 'BE', 'C', 'CE', 'D', 'DE', 'A2', 'G'];
const LEVEL_SHORT: Record<EducationLevel, string> = {
  ortaogretim: 'Lise',
  onlisans: 'Ön Lisans',
  lisans: 'Lisans',
};

export function ProfileSidebar({
  dataset,
  profile,
  qualifiedEduCodes,
  onChangeProfile,
  onInspectCode,
}: ProfileSidebarProps) {
  const [progQuery, setProgQuery] = useState('');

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
    if (!q) return combinedPrograms.slice(0, 25);
    return combinedPrograms
      .filter(
        (p) =>
          p.kod.includes(q) ||
          p.ad.toLocaleLowerCase('tr-TR').includes(q)
      )
      .slice(0, 40);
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
    if (exists && profile.levels.length === 1) return; // En az 1 düzey seçili kalsın
    const order: EducationLevel[] = ['ortaogretim', 'onlisans', 'lisans'];
    const nextLevels = exists
      ? profile.levels.filter((l) => l !== level)
      : order.filter((l) => l === level || profile.levels.includes(l));

    onChangeProfile({
      ...profile,
      levels: nextLevels,
    });
  };

  const applyLevelCombo = (levels: EducationLevel[]) => {
    onChangeProfile({ ...profile, levels });
  };

  const addProgram = (level: EducationLevel, kod: string) => {
    const cur = profile.programsByLevel[level] || [];
    if (cur.includes(kod)) return;
    onChangeProfile({
      ...profile,
      programsByLevel: {
        ...profile.programsByLevel,
        [level]: [...cur, kod],
      },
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
    <aside className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-white">Aday Profili & Belgeler</h2>
        </div>
        <button
          onClick={() => onChangeProfile(EMPTY_PROFILE)}
          title="Tüm filtreleri ve profil seçimlerini sıfırla"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Sıfırla
        </button>
      </div>

      {/* Öğrenim Düzeyi - Çoklu Seçim */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300">
            1. Öğrenim Düzeyi (Çoklu Seçilebilir)
          </label>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(['ortaogretim', 'onlisans', 'lisans'] as EducationLevel[]).map((lvl) => {
            const active = profile.levels.includes(lvl);
            return (
              <button
                key={lvl}
                onClick={() => toggleLevel(lvl)}
                className={`px-2 py-2 rounded-lg text-xs font-semibold border transition flex items-center justify-center gap-1 cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                {active && <Check className="w-3 h-3 shrink-0" />}
                <span>{LEVEL_SHORT[lvl]}</span>
              </button>
            );
          })}
        </div>

        {/* Hızlı Kombinasyon Kısa Yolları */}
        <div className="flex flex-wrap gap-1 pt-0.5">
          <button
            onClick={() => applyLevelCombo(['ortaogretim', 'onlisans'])}
            className={`px-2 py-0.5 rounded text-[11px] border cursor-pointer ${
              profile.levels.length === 2 &&
              profile.levels.includes('ortaogretim') &&
              profile.levels.includes('onlisans')
                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200 font-semibold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Lise + Ön Lisans
          </button>
          <button
            onClick={() => applyLevelCombo(['ortaogretim', 'lisans'])}
            className={`px-2 py-0.5 rounded text-[11px] border cursor-pointer ${
              profile.levels.length === 2 &&
              profile.levels.includes('ortaogretim') &&
              profile.levels.includes('lisans')
                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200 font-semibold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Lise + Lisans
          </button>
          <button
            onClick={() => applyLevelCombo(['ortaogretim', 'onlisans', 'lisans'])}
            className={`px-2 py-0.5 rounded text-[11px] border cursor-pointer ${
              profile.levels.length === 3
                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200 font-semibold'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Üçü Birden
          </button>
        </div>
      </div>

      {/* Mezun Olunan Bölümler */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
          2. Mezun Olunan Alan / Bölüm(ler)
        </label>

        {selectedProgramObjs.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedProgramObjs.map((prog) => (
              <span
                key={`${prog.level}-${prog.kod}`}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-indigo-950/60 border border-indigo-500/40 text-indigo-200 text-xs"
              >
                <span className="px-1.5 py-0.2 rounded bg-indigo-600/40 text-[10px] font-semibold">
                  {LEVEL_SHORT[prog.level]}
                </span>
                <strong className="font-mono text-indigo-300">{prog.kod}</strong>
                <span className="truncate max-w-[140px]">{prog.ad}</span>
                <button
                  onClick={() => removeProgram(prog.level, prog.kod)}
                  className="text-indigo-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={progQuery}
            onChange={(e) => setProgQuery(e.target.value)}
            placeholder="Seçili düzeylerde bölüm/alan adı veya kodu ara..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {progQuery.trim().length > 0 && (
          <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 divide-y divide-slate-800/80">
            {filteredPrograms.length === 0 ? (
              <div className="p-2.5 text-xs text-slate-500">Eşleşen bölüm bulunamadı.</div>
            ) : (
              filteredPrograms.map((p) => {
                const isAdded = (profile.programsByLevel[p.level] || []).includes(p.kod);
                return (
                  <button
                    key={`${p.level}-${p.kod}`}
                    disabled={isAdded}
                    onClick={() => addProgram(p.level, p.kod)}
                    className="w-full text-left px-2.5 py-2 text-xs hover:bg-slate-900 flex items-center justify-between gap-2 disabled:opacity-40 cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="inline-block px-1.5 py-0.2 mr-1.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold">
                        {LEVEL_SHORT[p.level]}
                      </span>
                      <strong className="font-mono text-indigo-400 mr-1.5">{p.kod}</strong>
                      <span className="text-slate-200">{p.ad}</span>
                    </span>
                    <Plus className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Otomatik Eşleşen ÖSYM Nitelik Kodları */}
        <div className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-2.5 space-y-1.5">
          <div className="text-[11px] text-slate-400">Sağladığın Öğrenim Nitelik Kodları:</div>
          <div className="flex flex-wrap gap-1">
            {Array.from(qualifiedEduCodes)
              .sort()
              .map((code) => (
                <button
                  key={code}
                  onClick={() => onInspectCode(code)}
                  className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs hover:bg-emerald-500/25 cursor-pointer"
                  title="Resmi ÖSYM açıklamasını gör"
                >
                  {code}
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Cinsiyet */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-300 block">3. Cinsiyet (1101 / 1103 Filtresi)</label>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => onChangeProfile({ ...profile, gender: 'belirtilmemis' })}
            className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              profile.gender === 'belirtilmemis'
                ? 'bg-indigo-600/25 text-indigo-200 border-indigo-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            Tümü
          </button>
          <button
            onClick={() => onChangeProfile({ ...profile, gender: 'kadin' })}
            className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              profile.gender === 'kadin'
                ? 'bg-pink-600/25 text-pink-200 border-pink-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            Kadın
          </button>
          <button
            onClick={() => onChangeProfile({ ...profile, gender: 'erkek' })}
            className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              profile.gender === 'erkek'
                ? 'bg-sky-600/25 text-sky-200 border-sky-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            Erkek
          </button>
        </div>
      </div>

      {/* Özel Güvenlik */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          4. Özel Güvenlik Görevlisi Kartı (6551 / 7303 / 7304)
        </label>
        <select
          value={profile.securityCert}
          onChange={(e) =>
            onChangeProfile({ ...profile, securityCert: e.target.value as SecurityCertType })
          }
          className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
        >
          <option value="yok">Özel Güvenlik Belgem Yok</option>
          <option value="silahsiz">Silahsız ÖGG Kimlik Kartım Var</option>
          <option value="silahli">Silahlı (& Silahsız) ÖGG Kimlik Kartım Var</option>
        </select>
      </div>

      {/* Ehliyet ve Sertifikalar */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 block">5. Sürücü Belgesi (Ehliyet Sınıfı)</label>
        <div className="flex flex-wrap gap-1.5">
          {LICENSE_CLASSES.map((cls) => {
            const active = profile.driverLicenses.includes(cls);
            return (
              <button
                key={cls}
                onClick={() => toggleLicense(cls)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border cursor-pointer ${
                  active
                    ? 'bg-emerald-600/25 text-emerald-200 border-emerald-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                {cls}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bilgisayar & YDS */}
      <div className="space-y-2.5 pt-1 border-t border-slate-800">
        <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={profile.hasComputerCert}
            onChange={(e) => onChangeProfile({ ...profile, hasComputerCert: e.target.checked })}
            className="rounded accent-indigo-500 w-4 h-4"
          />
          <span>6225 Bilgisayar İşletmenliği Sertifikası / Dersi Var</span>
        </label>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-300">YDS İngilizce:</span>
          <select
            value={profile.ydsLevel}
            onChange={(e) =>
              onChangeProfile({
                ...profile,
                ydsLevel: e.target.value as CandidateProfile['ydsLevel'],
              })
            }
            className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
          >
            <option value="yok">Yok</option>
            <option value="E">E Seviyesi (50+)</option>
            <option value="D">D Seviyesi (60+)</option>
            <option value="C">C Seviyesi (70+)</option>
            <option value="B">B Seviyesi (80+)</option>
            <option value="A">A Seviyesi (90+)</option>
          </select>
        </div>

        {profile.acceptedSpecialCodes.length > 0 && (
          <div className="space-y-1">
            <div className="text-[11px] text-slate-400">Manuel Onayladığın Özel Şartlar:</div>
            <div className="flex flex-wrap gap-1">
              {profile.acceptedSpecialCodes.map((code) => (
                <button
                  key={code}
                  onClick={() =>
                    onChangeProfile({
                      ...profile,
                      acceptedSpecialCodes: profile.acceptedSpecialCodes.filter((c) => c !== code),
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs cursor-pointer"
                >
                  {code} <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 leading-relaxed">
        🔒 Tüm seçimleriniz yalnızca kendi tarayıcınızda (yerel olarak) çalışır; hiçbir veri sunucuya gönderilmez.
      </div>
    </aside>
  );
}
