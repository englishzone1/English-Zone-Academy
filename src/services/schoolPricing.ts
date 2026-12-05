// أسعار المناهج الدراسية حسب الدولة وبعملتها (سعر الحصة الواحدة، ساعة، لمادة واحدة)
// تُعرض لولي الأمر فقط بعد أن يكتب بياناته برقم من نفس الدولة

export type SLCountry = 'sa' | 'ae' | 'qa' | 'kw' | 'bh' | 'om';

export interface SLCountryInfo {
  ar: string;
  en: string;
  dial: string; // رمز الدولة
  len: number; // عدد أرقام الرقم المحلي
  starts: string[]; // أول رقم مسموح (للهواتف المحمولة)
  curAr: string;
  curEn: string;
  small: boolean; // عملة كبيرة القيمة (تقريب لأقرب نصف)
}

export const SL_COUNTRIES: Record<SLCountry, SLCountryInfo> = {
  sa: { ar: 'السعودية', en: 'Saudi Arabia', dial: '966', len: 9, starts: ['5'], curAr: 'ريال سعودي', curEn: 'SAR', small: false },
  ae: { ar: 'الإمارات', en: 'UAE', dial: '971', len: 9, starts: ['5'], curAr: 'درهم إماراتي', curEn: 'AED', small: false },
  qa: { ar: 'قطر', en: 'Qatar', dial: '974', len: 8, starts: ['3', '5', '6', '7'], curAr: 'ريال قطري', curEn: 'QAR', small: false },
  kw: { ar: 'الكويت', en: 'Kuwait', dial: '965', len: 8, starts: ['4', '5', '6', '9'], curAr: 'دينار كويتي', curEn: 'KWD', small: true },
  bh: { ar: 'البحرين', en: 'Bahrain', dial: '973', len: 8, starts: ['3', '6'], curAr: 'دينار بحريني', curEn: 'BHD', small: true },
  om: { ar: 'عُمان', en: 'Oman', dial: '968', len: 8, starts: ['7', '9'], curAr: 'ريال عُماني', curEn: 'OMR', small: true }
};
export const SL_COUNTRY_ORDER: SLCountry[] = ['sa', 'ae', 'qa', 'kw', 'bh', 'om'];

// الصفوف 1..12
const rep = (a: number, n: number) => Array(n).fill(a);
interface Table { national: number[]; intl: number[]; science: number }
const AE_QA: Table = {
  national: [110, 110, 120, 120, 125, 125, 130, 140, 145, 155, 160, 175],
  intl: [...rep(165, 5), ...rep(185, 3), 200, 200, 220, 220],
  science: 20
};
const KW: Table = {
  national: [9, 9, 10, 10, 10.5, 10.5, 11, 11.5, 12.5, 13, 13.5, 15],
  intl: [...rep(14, 5), ...rep(15.5, 3), 17, 17, 18.5, 18.5],
  science: 1.5
};
const SA: Table = {
  national: [75, 75, 80, 80, 85, 85, 90, 95, 100, 105, 115, 120],
  intl: [...rep(120, 5), ...rep(140, 3), 160, 160, 175, 175],
  science: 15
};
const BH_OM: Table = {
  national: [7.5, 7.5, 8, 8, 8.5, 8.5, 9, 9.5, 10, 10.5, 11.5, 12],
  intl: [...rep(12, 5), ...rep(14, 3), 16, 16, 17.5, 17.5],
  science: 1.5
};
const TABLES: Record<SLCountry, Table> = { sa: SA, ae: AE_QA, qa: AE_QA, kw: KW, bh: BH_OM, om: BH_OM };

export const SL_PACKAGE_LESSONS = 8;
const roundTo = (v: number, small: boolean) => (small ? Math.round(v * 2) / 2 : Math.round(v / 5) * 5);

export interface SLPrice {
  lesson: number;
  pack: number;
  scienceLesson?: number;
  sciencePack?: number;
}

// gradeNo: 1..12 ، kind: وطني / دولي
export const slPrice = (country: SLCountry, kind: 'national' | 'international', gradeNo: number): SLPrice | null => {
  const t = TABLES[country];
  if (!t || gradeNo < 1 || gradeNo > 12) return null;
  const small = SL_COUNTRIES[country].small;
  const lesson = (kind === 'international' ? t.intl : t.national)[gradeNo - 1];
  const out: SLPrice = { lesson, pack: roundTo(lesson * SL_PACKAGE_LESSONS * 0.9, small) };
  if (kind === 'national' && gradeNo >= 10) {
    out.scienceLesson = lesson + t.science;
    out.sciencePack = roundTo(out.scienceLesson * SL_PACKAGE_LESSONS * 0.9, small);
  }
  return out;
};

export const gradeNumber = (gradeId: string): number => {
  const m = /^g(\d{1,2})$/.exec(gradeId);
  return m ? Number(m[1]) : 0;
};

// رقم محلي صحيح لهذه الدولة (بدون رمز الدولة وبدون الصفر الأول)
export const cleanLocal = (country: SLCountry, raw: string): string | null => {
  const c = SL_COUNTRIES[country];
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('00' + c.dial)) d = d.slice(2 + c.dial.length);
  else if (d.startsWith(c.dial) && d.length > c.len) d = d.slice(c.dial.length);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length !== c.len || !c.starts.includes(d[0])) return null;
  return d;
};

export const fmtPrice = (v: number, country: SLCountry, isAr: boolean) => {
  const c = SL_COUNTRIES[country];
  const n = Number.isInteger(v) ? String(v) : v.toFixed(1);
  return isAr ? `${n} ${c.curAr}` : `${c.curEn} ${n}`;
};

// القرآن الكريم والتربية الإسلامية: سعر خاص أرخص، واحد لكل الصفوف
const RELIGION: Record<SLCountry, number> = { sa: 55, ae: 80, qa: 80, kw: 6.5, bh: 5.5, om: 5.5 };
export const slReligionPrice = (country: SLCountry): SLPrice => {
  const lesson = RELIGION[country];
  return { lesson, pack: roundTo(lesson * SL_PACKAGE_LESSONS * 0.9, SL_COUNTRIES[country].small) };
};
export const SL_RELIGION = [
  { ar: 'القرآن الكريم', en: 'Holy Quran' },
  { ar: 'التربية الإسلامية', en: 'Islamic studies' }
];
export const isReligion = (en: string) => SL_RELIGION.some((r) => r.en === en);
export const isScience = (en: string) => /physics|chemistry|biology/i.test(en);
