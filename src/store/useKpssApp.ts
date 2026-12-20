import { useEffect, useMemo, useState } from 'react';
import type {
  CandidateProfile,
  EducationLevel,
  EvaluatedPosition,
  FilterState,
  KpssDataset,
} from '../types/kpss';
import { evaluateAllPositions, resolveCandidateLearningCodes } from '../engine/eligibility';

const PROFILE_STORAGE_KEY = 'kpss_tercih_robotu_profile_v2';
const BASKET_STORAGE_KEY = 'kpss_tercih_robotu_basket_v2';

export const EMPTY_PROFILE: CandidateProfile = {
  name: 'Aday Profili',
  levels: ['onlisans'],
  programsByLevel: {
    ortaogretim: [],
    onlisans: [],
    lisans: [],
  },
  gender: 'belirtilmemis',
  securityCert: 'yok',
  driverLicenses: [],
  hasComputerCert: false,
  ydsLevel: 'yok',
  age: null,
  acceptedSpecialCodes: [],
};

function normalizeSavedProfile(raw: Record<string, unknown>): CandidateProfile {
  const levels = Array.isArray(raw.levels) && raw.levels.length > 0
    ? (raw.levels as EducationLevel[])
    : typeof raw.level === 'string'
      ? [raw.level as EducationLevel]
      : EMPTY_PROFILE.levels;

  const basePrograms: Record<EducationLevel, string[]> = {
    ortaogretim: [],
    onlisans: [],
    lisans: [],
  };

  if (raw.programsByLevel && typeof raw.programsByLevel === 'object') {
    const pbl = raw.programsByLevel as Partial<Record<EducationLevel, string[]>>;
    basePrograms.ortaogretim = Array.isArray(pbl.ortaogretim) ? pbl.ortaogretim : [];
    basePrograms.onlisans = Array.isArray(pbl.onlisans) ? pbl.onlisans : [];
    basePrograms.lisans = Array.isArray(pbl.lisans) ? pbl.lisans : [];
  } else if (typeof raw.level === 'string' && Array.isArray(raw.programCodes)) {
    basePrograms[raw.level as EducationLevel] = raw.programCodes as string[];
  }

  return {
    ...EMPTY_PROFILE,
    ...(raw as Partial<CandidateProfile>),
    levels,
    programsByLevel: basePrograms,
  };
}

function istihdamPriority(istihdam: string): number {
  if (istihdam === 'MEMUR') return 0; // 657 Kadrolu
  if (istihdam.includes('KİT')) return 1; // 399 KİT
  return 2; // 4/B Sözleşmeli
}

export function smartCompare(a: EvaluatedPosition, b: EvaluatedPosition): number {
  if (a.isFieldMatch !== b.isFieldMatch) return a.isFieldMatch ? -1 : 1;
  const pa = istihdamPriority(a.position.istihdam);
  const pb = istihdamPriority(b.position.istihdam);
  if (pa !== pb) return pa - pb;
  if (a.position.adet !== b.position.adet) return b.position.adet - a.position.adet;
  return a.position.kod.localeCompare(b.position.kod);
}

export function useKpssApp() {
  const [dataset, setDataset] = useState<KpssDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState<CandidateProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? normalizeSavedProfile(JSON.parse(saved)) : EMPTY_PROFILE;
    } catch {
      return EMPTY_PROFILE;
    }
  });

  const [basketCodes, setBasketCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BASKET_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [filters, setFilters] = useState<FilterState>({
    mode: 'eligible',
    levelFilter: 'all',
    search: '',
    city: 'ALL',
    istihdam: 'ALL',
    onlyFieldMatch: false,
    sortBy: 'smart',
  });

  useEffect(() => {
    fetch('./data/kpss_2026_2.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Veri yüklenemedi (${res.status})`);
        return res.json();
      })
      .then((data: KpssDataset) => {
        setDataset(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basketCodes));
      window.postMessage({ type: 'KPSS_ROBOT_SYNC_BASKET', codes: basketCodes }, '*');
    } catch {
      // ignore
    }
  }, [basketCodes]);

  const qualifiedEduCodes = useMemo(() => {
    if (!dataset) return new Set<string>();
    return resolveCandidateLearningCodes(profile, dataset);
  }, [dataset, profile]);

  const evaluatedPositions = useMemo(() => {
    if (!dataset) return [];
    return evaluateAllPositions(dataset, profile);
  }, [dataset, profile]);

  const evaluatedByCode = useMemo(() => {
    const map = new Map<string, EvaluatedPosition>();
    for (const ep of evaluatedPositions) map.set(ep.position.kod, ep);
    return map;
  }, [evaluatedPositions]);

  const toggleBasket = (kod: string) => {
    setBasketCodes((prev) => {
      if (prev.includes(kod)) return prev.filter((c) => c !== kod);
      if (prev.length >= 30) return prev;
      return [...prev, kod];
    });
  };

  const moveBasket = (index: number, dir: -1 | 1) => {
    setBasketCodes((prev) => {
      const cur = [...prev];
      const target = index + dir;
      if (target < 0 || target >= cur.length) return cur;
      [cur[index], cur[target]] = [cur[target], cur[index]];
      return cur;
    });
  };

  const moveBasketToTop = (index: number) => {
    setBasketCodes((prev) => {
      const cur = [...prev];
      if (index <= 0 || index >= cur.length) return cur;
      const [item] = cur.splice(index, 1);
      cur.unshift(item);
      return cur;
    });
  };

  const fillBasketWithEligible = () => {
    const eligibleSorted = evaluatedPositions
      .filter((e) => e.status === 'eligible')
      .sort(smartCompare)
      .slice(0, 30)
      .map((e) => e.position.kod);
    setBasketCodes(eligibleSorted);
  };

  const autoSortBasket = () => {
    setBasketCodes((prev) => {
      const cur = [...prev];
      return cur.sort((ka, kb) => {
        const ea = evaluatedByCode.get(ka);
        const eb = evaluatedByCode.get(kb);
        if (!ea || !eb) return 0;
        return smartCompare(ea, eb);
      });
    });
  };

  const clearBasket = () => setBasketCodes([]);

  const toggleAcceptedSpecialCode = (code: string) => {
    setProfile((prev) => {
      const exists = prev.acceptedSpecialCodes.includes(code);
      return {
        ...prev,
        acceptedSpecialCodes: exists
          ? prev.acceptedSpecialCodes.filter((c) => c !== code)
          : [...prev.acceptedSpecialCodes, code],
      };
    });
  };

  return {
    dataset,
    loading,
    error,
    profile,
    setProfile,
    filters,
    setFilters,
    qualifiedEduCodes,
    evaluatedPositions,
    evaluatedByCode,
    basketCodes,
    toggleBasket,
    moveBasket,
    moveBasketToTop,
    fillBasketWithEligible,
    autoSortBasket,
    clearBasket,
    toggleAcceptedSpecialCode,
  };
}
