import type {
  CandidateProfile,
  EducationLevel,
  EvaluatedPosition,
  KpssDataset,
  Position,
  ScoreStat,
} from '../types/kpss';

const GENERAL_EDU_CODE: Record<EducationLevel, string> = {
  ortaogretim: '2001',
  onlisans: '3001',
  lisans: '4001',
};

const YDS_RANK: Record<string, number> = {
  yok: 0,
  E: 1,
  D: 2,
  C: 3,
  B: 4,
  A: 5,
};

export function isLearningCodeForLevel(code: string, level: EducationLevel): boolean {
  if (level === 'ortaogretim') return /^2\d{3}$/.test(code);
  if (level === 'onlisans') return /^3\d{3}$/.test(code);
  return /^4\d{3}$/.test(code);
}

export function isAnyLearningCode(code: string): boolean {
  return /^[234]\d{3}$/.test(code);
}

export function resolveCandidateLearningCodes(
  profile: CandidateProfile,
  dataset: KpssDataset
): Set<string> {
  const qualified = new Set<string>();
  for (const level of profile.levels) {
    qualified.add(GENERAL_EDU_CODE[level]);
    const levelProgs = profile.programsByLevel?.[level] || [];
    if (!levelProgs.length) continue;

    const progSet = new Set(levelProgs);
    const rules = dataset.nitelikler[level] || {};
    for (const [nitCode, rule] of Object.entries(rules)) {
      if (rule.programKodlari.some((p) => progSet.has(p))) {
        qualified.add(nitCode);
      }
    }
  }
  return qualified;
}

function checkSpecialCondition(
  code: string,
  desc: string,
  profile: CandidateProfile
): 'pass' | 'note' | 'missing' | 'fail_hard' {
  // Hard gender checks
  if (code === '1101') {
    if (profile.gender === 'belirtilmemis') return 'note';
    return profile.gender === 'erkek' ? 'pass' : 'fail_hard';
  }
  if (code === '1103') {
    if (profile.gender === 'belirtilmemis') return 'note';
    return profile.gender === 'kadin' ? 'pass' : 'fail_hard';
  }

  // User explicitly confirmed this code
  if (profile.acceptedSpecialCodes.includes(code)) return 'pass';

  // Private Security (ÖGG) checks
  if (code === '6551' || code === '7303') {
    return profile.securityCert === 'silahli' || profile.securityCert === 'silahsiz'
      ? 'pass'
      : 'missing';
  }
  if (code === '7304') {
    return profile.securityCert === 'silahli' ? 'note' : 'missing';
  }

  // Computer certificate
  if (code === '6225') {
    return profile.hasComputerCert ? 'pass' : 'missing';
  }

  const lower = desc.toLocaleLowerCase('tr-TR');

  // Driver's license check (e.g. "B Sınıfı Sürücü Belgesi sahibi olmak", "D Sınıfı Sürücü Belgesi...")
  if (lower.includes('sürücü belgesi')) {
    const match = desc.match(/\b(A1|A2|A|B1|BE|B|C1E|C1|CE|C|D1E|D1|DE|D|F|G)\s+Sınıfı\s+Sürücü\s+Belgesi/i);
    if (match) {
      const reqClass = match[1].toUpperCase();
      // If it also demands "en az X yıl" experience, mark as note if license matches, otherwise missing
      const hasLicense = profile.driverLicenses.includes(reqClass);
      if (!hasLicense) return 'missing';
      return lower.includes('yıl') ? 'note' : 'pass';
    }
    return 'missing';
  }

  // YDS English check
  if (lower.includes('yds') && lower.includes('ingilizce')) {
    const levelMatch = desc.match(/\(([A-E])\)\s*Seviyesinde/i);
    if (levelMatch) {
      const reqRank = YDS_RANK[levelMatch[1].toUpperCase()] || 0;
      const userRank = YDS_RANK[profile.ydsLevel] || 0;
      return userRank >= reqRank ? 'pass' : 'missing';
    }
    return 'missing';
  }

  // Age check if age is provided
  const ageMatch = lower.match(/(\d{2})\s*yaşından\s*gün\s*almamış|(\d{2})\s*yaşını\s*doldurmamış/);
  if (ageMatch && profile.age !== null) {
    const limit = Number(ageMatch[1] || ageMatch[2]);
    if (profile.age >= limit) return 'fail_hard';
  }

  // Certificate / Document / Experience / Bonservis / Lawyer license / Specific 6xxx certs
  if (
    code.startsWith('6') &&
    code !== '6262' // 6262 is general cleaning duty description ("Bakınız: Başvurma Özel Şartları - Temizlik")
  ) {
    return 'missing';
  }

  if (
    lower.includes('sertifika') ||
    lower.includes('belgesi sahibi') ||
    lower.includes('belgelendirmek') ||
    lower.includes('ruhsatname') ||
    lower.includes('bonservis') ||
    lower.includes('avukatlık ruhsat') ||
    lower.includes('deneyim') ||
    lower.includes('tecrübe')
  ) {
    return 'missing';
  }

  // General duty/institution informational conditions (e.g., 7248 vardiya, 7257 seyahat, 7348 destek, 7374 Türkşeker, 6262 temizlik)
  return 'note';
}

export function lookupReferenceScore(
  pos: Position,
  scoresMap: Record<string, ScoreStat>
): ScoreStat | null {
  const exactKey = `${pos.level}|${pos.kurum}|${pos.unvan}`;
  if (scoresMap[exactKey]) return scoresMap[exactKey];
  const unvanKey = `UNVAN:${pos.level}|${pos.unvan}`;
  return scoresMap[unvanKey] || null;
}

export function evaluatePosition(
  pos: Position,
  profile: CandidateProfile,
  qualifiedEduCodes: Set<string>,
  dataset: KpssDataset
): EvaluatedPosition {
  const refScore = lookupReferenceScore(pos, dataset.tabanPuanlar2026_1);

  if (!profile.levels.includes(pos.level)) {
    return {
      position: pos,
      status: 'ineligible',
      isFieldMatch: false,
      matchedEduCodes: [],
      missingConditions: [],
      notes: [],
      refScore,
    };
  }

  const rowEduCodes = pos.nitelikler.filter((c) => isAnyLearningCode(c));
  const rowSpecialCodes = pos.nitelikler.filter((c) => !isAnyLearningCode(c));

  const matchedEduCodes = rowEduCodes.filter((c) => qualifiedEduCodes.has(c));
  if (rowEduCodes.length > 0 && matchedEduCodes.length === 0) {
    return {
      position: pos,
      status: 'ineligible',
      isFieldMatch: false,
      matchedEduCodes: [],
      missingConditions: [],
      notes: [],
      refScore,
    };
  }

  const generalCode = GENERAL_EDU_CODE[pos.level];
  const isFieldMatch = matchedEduCodes.some((c) => c !== generalCode);

  const missingConditions: { kod: string; ad: string }[] = [];
  const notes: { kod: string; ad: string }[] = [];

  for (const sc of rowSpecialCodes) {
    const scObj = dataset.ozelKosullar[sc];
    const desc = scObj?.ad || `Özel Koşul (${sc})`;
    const result = checkSpecialCondition(sc, desc, profile);

    if (result === 'fail_hard') {
      return {
        position: pos,
        status: 'ineligible',
        isFieldMatch,
        matchedEduCodes,
        missingConditions: [],
        notes: [],
        refScore,
      };
    }
    if (result === 'missing') {
      missingConditions.push({ kod: sc, ad: desc });
    } else if (result === 'note') {
      notes.push({ kod: sc, ad: desc });
    }
  }

  return {
    position: pos,
    status: missingConditions.length === 0 ? 'eligible' : 'conditional',
    isFieldMatch,
    matchedEduCodes,
    missingConditions,
    notes,
    refScore,
  };
}

export function evaluateAllPositions(
  dataset: KpssDataset,
  profile: CandidateProfile
): EvaluatedPosition[] {
  const qualifiedEduCodes = resolveCandidateLearningCodes(profile, dataset);
  return dataset.positions.map((pos) =>
    evaluatePosition(pos, profile, qualifiedEduCodes, dataset)
  );
}
