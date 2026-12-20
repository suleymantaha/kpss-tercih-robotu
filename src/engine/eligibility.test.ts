import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { evaluateAllPositions, resolveCandidateLearningCodes } from './eligibility';
import { generateBookmarkletUrl } from './autofillGenerator';
import type { CandidateProfile, KpssDataset } from '../types/kpss';

const mockDataset: KpssDataset = {
  meta: {
    kilavuz: 'KPSS-2026/2',
    tercihTarihleri: '17 - 24 Aralık 2026',
    aisUrl: 'https://ais.osym.gov.tr/KPSSTERCIH/2026/2/BasvuruKayit',
    counts: { ortaogretim: 1, onlisans: 4, lisans: 0, toplam: 5 },
  },
  positions: [
    {
      kod: '102010150',
      sbbNo: '1',
      level: 'ortaogretim',
      kurum: 'ÖRNEK ÜNİVERSİTE',
      istihdam: 'SÖZLEŞMELİ PERSONEL',
      unvan: 'TEKNİSYEN',
      il: 'ANKARA',
      ilce: 'MERKEZ',
      birim: '',
      teskilat: 'MERKEZ',
      sinif: '',
      derece: null,
      adet: 1,
      nitelikler: ['2001'],
    },
    {
      kod: '202010122',
      sbbNo: '76293',
      level: 'onlisans',
      kurum: 'ÖRNEK KURUM A',
      istihdam: 'MEMUR',
      unvan: 'PROGRAMCI',
      il: 'ANKARA',
      ilce: 'MERKEZ',
      birim: '',
      teskilat: 'MERKEZ',
      sinif: 'TH',
      derece: 9,
      adet: 1,
      nitelikler: ['3248', '3249'],
    },
    {
      kod: '202012481',
      sbbNo: '77183',
      level: 'onlisans',
      kurum: 'ÖRNEK KURUM B',
      istihdam: 'SÖZLEŞMELİ PERSONEL',
      unvan: 'KORUMA VE GÜVENLİK GÖREVLİSİ',
      il: 'ANKARA',
      ilce: 'MERKEZ',
      birim: '',
      teskilat: 'MERKEZ',
      sinif: '',
      derece: null,
      adet: 4,
      nitelikler: ['3001', '6551', '7304'],
    },
    {
      kod: '202010101',
      sbbNo: '78293',
      level: 'onlisans',
      kurum: 'ÖRNEK KURUM C',
      istihdam: 'SÖZLEŞMELİ PERSONEL',
      unvan: 'KORUMA VE GÜVENLİK GÖREVLİSİ',
      il: 'İZMİR',
      ilce: 'MERKEZ',
      birim: '',
      teskilat: 'MERKEZ',
      sinif: '',
      derece: null,
      adet: 1,
      nitelikler: ['1101', '3001', '6551', '7303'],
    },
    {
      kod: '202012488',
      sbbNo: '76989',
      level: 'onlisans',
      kurum: 'ÖRNEK KURUM D',
      istihdam: 'SÖZLEŞMELİ PERSONEL',
      unvan: 'DESTEK PERSONELİ',
      il: 'KIRŞEHİR',
      ilce: 'MERKEZ',
      birim: '',
      teskilat: 'MERKEZ',
      sinif: '',
      derece: null,
      adet: 2,
      nitelikler: ['3001', '6514', '7302', '7348'],
    },
  ],
  nitelikler: {
    ortaogretim: {},
    onlisans: {
      '3001': { kod: '3001', aciklama: 'Herhangi bir önlisans programından mezun olmak.', programKodlari: [] },
      '3003': { kod: '3003', aciklama: 'Adalet önlisans', programKodlari: ['1102'] },
      '3248': { kod: '3248', aciklama: 'Bilgisayar Teknolojisi önlisans', programKodlari: ['4227'] },
      '3249': { kod: '3249', aciklama: 'Bilgisayar Programcılığı önlisans', programKodlari: ['1123'] },
    },
    lisans: {},
  },
  programs: { ortaogretim: [], onlisans: [], lisans: [] },
  ozelKosullar: {
    '1101': { kod: '1101', ad: 'Cinsiyeti erkek olmak.', detay: '' },
    '1103': { kod: '1103', ad: 'Cinsiyeti kadın olmak.', detay: '' },
    '6514': { kod: '6514', ad: 'D Sınıfı Sürücü Belgesi sahibi olmak.', detay: '' },
    '6551': { kod: '6551', ad: 'Özel Güvenlik Görevlisi Kimlik Kartı sahibi olmak.', detay: '' },
    '7302': { kod: '7302', ad: 'Bakınız: Başvurma Özel Şartları - Şoför', detay: '' },
    '7303': { kod: '7303', ad: 'Bakınız: Başvurma Özel Şartları - Koruma Ve Güvenlik Görevlisi', detay: '' },
    '7304': { kod: '7304', ad: 'Bakınız: Başvurma Özel Şartları - Koruma Ve Güvenlik Görevlisi-Silahlı', detay: '' },
    '7348': { kod: '7348', ad: 'Bakınız: Başvurma Özel Şartları - Destek Personeli', detay: '' },
  },
  tabanPuanlar2026_1: {},
};

describe('KPSS Eligibility Engine', () => {
  const sampleProfile: CandidateProfile = {
    name: 'Örnek Aday',
    levels: ['onlisans'],
    programsByLevel: {
      ortaogretim: [],
      onlisans: ['1123', '1102'],
      lisans: [],
    },
    gender: 'kadin',
    securityCert: 'silahli',
    driverLicenses: [],
    hasComputerCert: false,
    ydsLevel: 'yok',
    age: null,
    acceptedSpecialCodes: [],
  };

  it('resolves multiple graduation programs plus general 3001 code', () => {
    const codes = resolveCandidateLearningCodes(sampleProfile, mockDataset);
    expect(Array.from(codes).sort()).toEqual(['3001', '3003', '3249']);
  });

  it('supports selecting Lise + Ön Lisans simultaneously', () => {
    const multiLevelProfile: CandidateProfile = {
      ...sampleProfile,
      levels: ['ortaogretim', 'onlisans'],
    };
    const codes = resolveCandidateLearningCodes(multiLevelProfile, mockDataset);
    expect(codes.has('2001')).toBe(true);
    expect(codes.has('3001')).toBe(true);

    const evaluated = evaluateAllPositions(mockDataset, multiLevelProfile);
    const byCode = Object.fromEntries(evaluated.map((e) => [e.position.kod, e]));
    expect(byCode['102010150'].status).toBe('eligible');
    expect(byCode['202010122'].status).toBe('eligible');
  });

  it('correctly classifies field match, armed security, gender filter, level filter, and driver license', () => {
    const evaluated = evaluateAllPositions(mockDataset, sampleProfile);
    const byCode = Object.fromEntries(evaluated.map((e) => [e.position.kod, e]));

    expect(byCode['102010150'].status).toBe('ineligible');
    expect(byCode['202010122'].status).toBe('eligible');
    expect(byCode['202010122'].isFieldMatch).toBe(true);
    expect(byCode['202012481'].status).toBe('eligible');
    expect(byCode['202010101'].status).toBe('ineligible');
    expect(byCode['202012488'].status).toBe('conditional');
    expect(byCode['202012488'].missingConditions.map((m) => m.kod)).toEqual(['6514']);
  });

  it('marks 7304 armed security position as conditional if candidate only has unarmed security cert', () => {
    const unarmedProfile: CandidateProfile = { ...sampleProfile, securityCert: 'silahsiz' };
    const evaluated = evaluateAllPositions(mockDataset, unarmedProfile);
    const armedPos = evaluated.find((e) => e.position.kod === '202012481')!;
    expect(armedPos.status).toBe('conditional');
    expect(armedPos.missingConditions.map((m) => m.kod)).toEqual(['7304']);
  });

  it('verifies full official KPSS-2026/2 dataset integrity (1822 positions across 3 levels)', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/data/kpss_2026_2.json'), 'utf-8');
    const realDataset: KpssDataset = JSON.parse(raw);
    expect(realDataset.positions.length).toBe(1822);
    expect(realDataset.meta.counts).toEqual({
      ortaogretim: 184,
      onlisans: 656,
      lisans: 982,
      toplam: 1822,
    });
  });

  it('generates valid CSP-safe cross-browser bookmarklet URL encoding selected codes', () => {
    const url = generateBookmarkletUrl(['202010122', '202012481'], true);
    expect(url.startsWith('javascript:')).toBe(true);
    const decoded = decodeURIComponent(url.slice('javascript:'.length));
    expect(decoded).toContain('202010122');
    expect(decoded).toContain('202012481');
  });
});
