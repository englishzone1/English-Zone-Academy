import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// كتاب التأسيس «الإنجليزية من الصفر» من إعداد الأكاديمية (دروسه التفاعلية في /foundation)
export const FOUNDATION_ID = 'fz-a0';
// دورة المحادثة «Speak with Confidence»: 12 درسًا (دروسها التفاعلية في /conversation)
export const CONVERSATION_ID = 'cv-a1';
// دورة المحادثة لأسبوعين: 4 محاضرات
export const TWO_WEEKS_ID = 'cv-2w';
// مناهج دروسها صفحات تفاعلية داخل «المنهج»، وواجباتها داخل «الواجبات»
export const LESSON_PAGES: Record<string, string> = { [FOUNDATION_ID]: 'foundation', [CONVERSATION_ID]: 'conversation', [TWO_WEEKS_ID]: 'conversation/?c=2w' };

// الفتح بالتسلسل: مفتاح تقدّم الطالب في صفحة الدروس، وبداية معرّف الواجب، وعدد خطوات كل درس.
// الدرس ينتهي عند إكمال كل خطواته أو تسليم واجبه، وعندها يُفتح الذي بعده.
// (عدد الخطوات كما في steps داخل صفحة الدروس: يُحدَّث هنا إن تغيّر هناك)
export const LESSON_FLOW: Record<string, { key: string; hw: string; steps: number[] }> = {
  [FOUNDATION_ID]: { key: 'ez_fz_', hw: 'fz-hw-', steps: [8, 9, 9, 9, 9, 10, 10, 10] },
  [CONVERSATION_ID]: { key: 'ez_cv_', hw: 'cv-hw-', steps: [6, 6, 7, 6, 6, 8, 6, 6, 7, 6, 7, 7] },
  [TWO_WEEKS_ID]: { key: 'ez_cw_', hw: 'cw-hw-', steps: [10, 10, 10, 10] }
};

// المناهج الثابتة التي تختارها الإدارة للطالب (الأسماء فقط؛ الملفات في قاعدة البيانات)
export const CURRICULA: { id: string; titleAr: string; titleEn: string }[] = [
  { id: 'ef5-a1', titleAr: 'منهج أكسفورد — المستوى A1 (Beginner)', titleEn: 'Oxford — Level A1 (Beginner)' },
  { id: 'ef5-a2', titleAr: 'منهج أكسفورد — المستوى A2 (Elementary)', titleEn: 'Oxford — Level A2 (Elementary)' },
  { id: FOUNDATION_ID, titleAr: 'كتاب التأسيس — الإنجليزية من الصفر (Pre-A1)', titleEn: 'Foundation — English from Zero (Pre-A1)' },
  { id: CONVERSATION_ID, titleAr: 'المحادثة — Speak with Confidence (12 درسًا)', titleEn: 'Conversation — Speak with Confidence (12 lessons)' },
  { id: TWO_WEEKS_ID, titleAr: 'المحادثة — دورة الأسبوعين (4 محاضرات)', titleEn: 'Conversation — Two-week course (4 lectures)' },
  { id: 'g4-t1', titleAr: 'اللغة الإنجليزية — الصف الرابع (الترم الأول)', titleEn: 'English — Grade 4 (Term 1)' }
];

// المناهج الأخرى التي تظهر مقفلة للطالب (بلا المناهج المدرسية)
export const otherCurricula = (mine: string) => CURRICULA.filter((c) => c.id !== mine && !INTERACTIVE_COURSES[c.id]);

// مقررات تفاعلية كاملة في صفحة مستقلة داخل المنصة (لا مراحل ولا كتب)
export const INTERACTIVE_COURSES: Record<string, { src: string; titleAr: string; titleEn: string }> = {
  'g4-t1': { src: '/grade4/index.html', titleAr: 'اللغة الإنجليزية — الصف الرابع (الترم الأول)', titleEn: 'English — Grade 4 (Term 1)' }
};

// منهج أكسفورد: مستويات داخل منهج واحد
export const OXFORD_LEVELS: { id: string; level: string; bookAr: string; bookEn: string }[] = [
  { id: 'ef5-a1', level: 'A1', bookAr: 'English File Beginner', bookEn: 'English File Beginner' },
  { id: 'ef5-a2', level: 'A2', bookAr: 'English File Elementary', bookEn: 'English File Elementary' }
];

// كتب المراحل وملحق الكتاب (ملفات PDF داخل الموقع)
// كل كتاب: مجلد صور الصفحات (يُقرأ داخل الموقع) + ملف PDF للتحميل
export interface CurriculumBook {
  folder: string;
  count: number;
  pdf: string;
  // نسخة بلا روابط التواصل الاجتماعي: الصفحات المعدّلة في مجلد plain داخل مجلد الكتاب، وملف PDF خاص بها
  plain?: { pages: number[]; pdf: string };
}
// لطالب اختارت له الإدارة «بدون روابط التواصل»: تُستبدل الصفحات التي فيها روابط وملف التحميل
export const plainBook = (b: CurriculumBook): CurriculumBook => (b.plain ? { ...b, pdf: b.plain.pdf } : b);
export const bookPageSrc = (folder: string, n: number, plain?: number[]) => `${folder}/${plain?.includes(n) ? 'plain/' : ''}${String(n).padStart(3, '0')}.jpg`;
const efBook = (name: string, count: number): CurriculumBook => ({
  folder: `/curriculum/ef5-a1/books/888b3c80cf9c/${name}`,
  count,
  pdf: `/curriculum/ef5-a1/books/888b3c80cf9c-${name}.pdf?v=4`
});
// كتب A2: الصور داخل الموقع، وملف PDF بحجمه الأصلي من GitHub (أكبر من حد ملفات الموقع)
const a2Book = (name: string, count: number): CurriculumBook => ({
  folder: `/curriculum/ef5-a2/books/f46e504bd5a6/${name}`,
  count,
  pdf: `https://raw.githubusercontent.com/englishzone1/English-Zone-Academy/main/downloads/ef5-a2/f46e504bd5a6-${name}.pdf?v=2`
});
export const CURRICULUM_BOOKS: Record<string, { stages: CurriculumBook[]; appendix?: CurriculumBook }> = {
  'ef5-a1': {
    stages: [efBook('stage1', 92), efBook('stage2', 88), efBook('stage3', 80)],
    appendix: efBook('appendix', 61)
  },
  'ef5-a2': {
    stages: [a2Book('stage1', 102), a2Book('stage2', 90), a2Book('stage3', 85)]
  },
  [FOUNDATION_ID]: {
    stages: [{ folder: '/curriculum/fz-a0/books/c41e7b90d2/stage1', count: 92, pdf: '/foundation/dl/English_from_Zero_Month_1.pdf?v=7', plain: { pages: [2, 92], pdf: '/foundation/dl/English_from_Zero_Month_1_Student.pdf?v=1' } }]
  },
  [CONVERSATION_ID]: {
    stages: [{ folder: '/curriculum/cv-a1/books/7d2f90ab41/stage1', count: 74, pdf: '/conversation/dl/Speak_with_Confidence.pdf?v=1', plain: { pages: [2, 74], pdf: '/conversation/dl/Speak_with_Confidence_Student.pdf?v=1' } }]
  },
  [TWO_WEEKS_ID]: {
    stages: [{ folder: '/curriculum/cv-2w/books/3b58c1de07/stage1', count: 69, pdf: '/conversation/dl/Two_Week_Course.pdf?v=1', plain: { pages: [2, 17, 19, 34, 36, 51, 53, 69], pdf: '/conversation/dl/Two_Week_Course_Student.pdf?v=1' } }]
  }
};

// ملحقات وتمارين إضافية: مفتوحة لكل من يدرس المنهج، بلا مراحل ولا أقفال
export interface CurriculumExtra extends CurriculumBook {
  key: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}
const efExtra = (key: string, count: number, titleAr: string, titleEn: string, descAr: string, descEn: string): CurriculumExtra => ({
  ...efBook(key, count), key, titleAr, titleEn, descAr, descEn
});
const a2Extra = (key: string, count: number, titleAr: string, titleEn: string, descAr: string, descEn: string): CurriculumExtra => ({
  folder: `/curriculum/ef5-a2/books/f46e504bd5a6/${key}`,
  count,
  pdf: `/curriculum/ef5-a2/books/f46e504bd5a6-${key}.pdf?v=1`,
  key, titleAr, titleEn, descAr, descEn
});
export const CURRICULUM_EXTRAS: Record<string, CurriculumExtra[]> = {
  'ef5-a2': [
    { ...a2Extra('workbook', 89, 'كتاب التمارين', 'Workbook', 'تمارين لكل درس من دروس الكتاب', 'Practice for every lesson of the book'), pdf: 'https://raw.githubusercontent.com/englishzone1/English-Zone-Academy/main/downloads/ef5-a2/f46e504bd5a6-workbook.pdf?v=1' },
    a2Extra('wbkey', 10, 'إجابات كتاب التمارين', 'Workbook answer key', 'لتصحيح تمارينك بنفسك', 'Check your workbook answers'),
    a2Extra('tbgram', 39, 'تمارين قواعد إضافية', 'Extra grammar practice', 'ورقة قواعد لكل درس مع الإجابات', 'A grammar worksheet for each lesson, with answers'),
    a2Extra('tbvoc', 23, 'تمارين مفردات إضافية', 'Extra vocabulary practice', 'أوراق مفردات للدروس', 'Vocabulary worksheets for the lessons'),
    a2Extra('tbcomm', 49, 'أنشطة المحادثة', 'Communicative activities', 'أنشطة كلام مع زميل أو في المجموعة', 'Speaking activities with a partner or group')
  ],
  'ef5-a1': [
    efExtra('appendix', 61, 'ملحق الكتاب', 'Book appendix', 'القواعد والمفردات والتواصل والاستماع ونطق الأصوات', 'Grammar, vocabulary, communication, listening and sounds'),
    efExtra('workbook', 65, 'كتاب التمارين', 'Workbook', 'تمارين لكل درس من دروس الكتاب', 'Practice for every lesson of the book'),
    efExtra('wbkey', 8, 'إجابات كتاب التمارين', 'Workbook answer key', 'لتصحيح تمارينك بنفسك', 'Check your workbook answers'),
    efExtra('tbgram', 26, 'تمارين قواعد إضافية', 'Extra grammar practice', 'ورقة قواعد لكل درس', 'A grammar worksheet for each lesson'),
    efExtra('tbvoc', 24, 'تمارين مفردات إضافية', 'Extra vocabulary practice', 'ورقة مفردات لكل درس', 'A vocabulary worksheet for each lesson'),
    efExtra('tbcomm', 42, 'أنشطة المحادثة', 'Communicative activities', 'أنشطة كلام مع زميل أو في المجموعة', 'Speaking activities with a partner or group')
  ]
};

// مراحل كل منهج لاختيار مرحلة الطالبة في إدارة الطلاب
export const CURRICULUM_STAGES: Record<string, { ar: string; en: string }[]> = {
  [FOUNDATION_ID]: [
    { ar: 'الكتاب كامل (الدروس 1–8)', en: 'Full book (Lessons 1–8)' }
  ],
  [CONVERSATION_ID]: [
    { ar: 'الدورة كاملة (الدروس 1–12)', en: 'Full course (Lessons 1–12)' }
  ],
  [TWO_WEEKS_ID]: [
    { ar: 'الدورة كاملة (المحاضرات 1–4)', en: 'Full course (Lectures 1–4)' }
  ],
  'ef5-a2': [
    { ar: 'المرحلة الأولى (الوحدات 1–4)', en: 'Stage 1 (Units 1–4)' },
    { ar: 'المرحلة الثانية (الوحدات 5–8)', en: 'Stage 2 (Units 5–8)' },
    { ar: 'المرحلة الثالثة (الوحدات 9–12)', en: 'Stage 3 (Units 9–12)' }
  ],
  'ef5-a1': [
    { ar: 'المرحلة الأولى (الوحدات 1–4)', en: 'Stage 1 (Units 1–4)' },
    { ar: 'المرحلة الثانية (الوحدات 5–8)', en: 'Stage 2 (Units 5–8)' },
    { ar: 'المرحلة الثالثة (الوحدات 9–12)', en: 'Stage 3 (Units 9–12)' }
  ]
};

export interface CurriculumVideo {
  en: string;
  ar: string;
  id: string;
}

// درس داخل الوحدة: 1A / 1B / Practical English / Revise and Check
export interface CurriculumLesson {
  key: string;
  code: string;
  codeAr: string;
  title: string;
  tracks: [string, string][];
  videos: CurriculumVideo[];
  // التأسيس والمحادثة: رقم الدرس التفاعلي وملف صفحاته
  interactive?: number;
  pdf?: string;
}

export interface CurriculumDoc {
  id: string;
  titleAr: string;
  titleEn: string;
  stages: { key: string; titleAr: string; titleEn: string; units: number[]; bookId?: string }[];
  units: Record<string, { lessons: CurriculumLesson[] }>;
  updatedAt?: string;
}

// معرّف ملف Drive من رابط أو معرّف مباشر
export const driveId = (s: string) => {
  const t = String(s || '').trim();
  const m = t.match(/\/d\/([A-Za-z0-9_-]{20,})/) || t.match(/[?&]id=([A-Za-z0-9_-]{20,})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{20,}$/.test(t) ? t : '';
};
export const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

// ما تراه المعلمة من المنهج (تتحكم فيه الإدارة). غير محدد = كل شيء ظاهر
export interface TeacherAccess {
  stages: boolean[];
  extras: Record<string, boolean>;
}

export const curriculumService = {
  async getTeacherAccess(id: string): Promise<TeacherAccess | null> {
    const s = await getDoc(doc(db, 'curricula', id));
    return s.exists() ? ((s.data() as any).teacherAccess as TeacherAccess) || null : null;
  },
  async saveTeacherAccess(id: string, acc: TeacherAccess): Promise<void> {
    await setDoc(doc(db, 'curricula', id), { teacherAccess: acc }, { merge: true });
  },

  async get(id: string): Promise<CurriculumDoc | null> {
    const s = await getDoc(doc(db, 'curricula', id));
    if (!s.exists()) return null;
    const d: any = s.data();
    // Firestore لا يقبل المصفوفات المتداخلة، فالتسجيلات محفوظة كنص JSON
    Object.values(d.units || {}).forEach((u: any) => {
      (u.lessons || []).forEach((l: any) => {
        if (typeof l.tracks === 'string') l.tracks = JSON.parse(l.tracks);
      });
      if (!u.lessons) u.lessons = [];
    });
    return { ...d, id: s.id } as CurriculumDoc;
  },

  async save(c: CurriculumDoc): Promise<void> {
    const units: any = {};
    Object.entries(c.units).forEach(([k, u]) => (units[k] = { lessons: u.lessons.map((l) => ({ ...l, tracks: JSON.stringify(l.tracks) })) }));
    const stages = c.stages.map((s) => ({ key: s.key, titleAr: s.titleAr, titleEn: s.titleEn, units: s.units, ...(s.bookId ? { bookId: s.bookId } : {}) }));
    await setDoc(doc(db, 'curricula', c.id), { id: c.id, titleAr: c.titleAr, titleEn: c.titleEn, stages, units, updatedAt: new Date().toISOString() });
  }
};
