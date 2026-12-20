export type EducationLevel = 'ortaogretim' | 'onlisans' | 'lisans';

export type Gender = 'belirtilmemis' | 'kadin' | 'erkek';

export type SecurityCertType = 'yok' | 'silahsiz' | 'silahli';

export interface Position {
  kod: string;
  sbbNo: string;
  level: EducationLevel;
  kurum: string;
  istihdam: string;
  unvan: string;
  il: string;
  ilce: string;
  birim: string;
  teskilat: string;
  sinif: string;
  derece: number | null;
  adet: number;
  nitelikler: string[];
}

export interface AlanDalRule {
  alanKodu: string;
  dalKodu: string;
  ad: string;
}

export interface QualificationRule {
  kod: string;
  aciklama: string;
  programKodlari: string[];
  alanDalKurallari?: AlanDalRule[];
}

export interface ProgramOption {
  kod: string;
  ad: string;
  dallar?: { kod: string; ad: string }[];
}

export interface SpecialCondition {
  kod: string;
  ad: string;
  detay: string;
}

export interface ScoreStat {
  min: number;
  max: number;
  count: number;
}

export interface KpssDataset {
  meta: {
    kilavuz: string;
    tercihTarihleri: string;
    aisUrl: string;
    counts: {
      ortaogretim: number;
      onlisans: number;
      lisans: number;
      toplam: number;
    };
  };
  positions: Position[];
  nitelikler: Record<EducationLevel, Record<string, QualificationRule>>;
  programs: Record<EducationLevel, ProgramOption[]>;
  ozelKosullar: Record<string, SpecialCondition>;
  tabanPuanlar2026_1: Record<string, ScoreStat>;
}

export interface CandidateProfile {
  name: string;
  levels: EducationLevel[];
  programsByLevel: Record<EducationLevel, string[]>;
  gender: Gender;
  securityCert: SecurityCertType;
  driverLicenses: string[]; // e.g. ['B', 'D', 'CE']
  hasComputerCert: boolean; // 6225
  ydsLevel: 'yok' | 'E' | 'D' | 'C' | 'B' | 'A';
  age: number | null;
  acceptedSpecialCodes: string[]; // Extra 6xxx/7xxx user manually confirms having
}

export type EligibilityStatus = 'eligible' | 'conditional' | 'ineligible';

export interface EvaluatedPosition {
  position: Position;
  status: EligibilityStatus;
  isFieldMatch: boolean; // Matched specific department vs general 2001/3001/4001
  matchedEduCodes: string[];
  missingConditions: { kod: string; ad: string }[];
  notes: { kod: string; ad: string }[];
  refScore: ScoreStat | null;
}

export interface FilterState {
  mode: 'eligible' | 'conditional' | 'all';
  levelFilter: EducationLevel | 'all';
  search: string;
  city: string;
  istihdam: string;
  onlyFieldMatch: boolean;
  sortBy: 'smart' | 'adet_desc' | 'score_asc' | 'city_asc' | 'kod_asc';
}
