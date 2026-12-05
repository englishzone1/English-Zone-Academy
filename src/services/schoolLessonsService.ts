import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

/* ------------------------------------------------------------------ */
/*  المناهج الدراسية والدروس الخصوصية                                   */
/*  school_lessons/config     المناهج والصفوف والأسعار والشروط (قراءة عامة) */
/*  school_bookings/{id}      طلبات الحجز (أي زائر ينشئ، الإدارة فقط تقرأ)  */
/* ------------------------------------------------------------------ */

export interface SLGrade {
  id: string;
  nameAr: string;
  nameEn: string;
  subjectsAr: string;
  subjectsEn: string;
  price: number; // سعر الحصة (ساعة)
  packagePrice: number; // سعر الباقة الشهرية
  sciencePrice?: number; // سعر حصة المواد العلمية (إن اختلف)
  sciencePackagePrice?: number;
}

export interface SLCurriculum {
  id: string;
  nameAr: string;
  nameEn: string;
  kind: 'national' | 'international';
  active: boolean;
  grades: SLGrade[];
}

export interface SLConfig {
  sloganAr: string;
  sloganEn: string;
  introAr: string;
  introEn: string;
  termsAr: string;
  termsEn: string;
  packageSessions: number;
  sessionMinutes: number;
  curricula: SLCurriculum[];
  updatedAt?: string;
}

export type SLBookingStatus = 'new' | 'contacted' | 'confirmed' | 'cancelled';

export interface SLBooking {
  id: string;
  parentName: string;
  whatsapp: string;
  country: string;
  curriculumId: string;
  curriculumName: string;
  gradeId: string;
  gradeName: string;
  subjects: string;
  preferredTimes: string;
  sessionsPerMonth: number;
  notes: string;
  agreed: boolean;
  status: SLBookingStatus;
  createdAt: string;
}

export const EMPTY_SL_CONFIG: SLConfig = {
  sloganAr: '',
  sloganEn: '',
  introAr: '',
  introEn: '',
  termsAr: '',
  termsEn: '',
  packageSessions: 8,
  sessionMinutes: 60,
  curricula: []
};

const rid = (n: number) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = new Uint32Array(n);
  crypto.getRandomValues(a);
  return Array.from(a, (v) => chars[v % chars.length]).join('');
};
export const newSLId = (prefix: string) => `${prefix}-${rid(8)}`;

const num = (v: any, d = 0) => (typeof v === 'number' && isFinite(v) ? v : Number(v) || d);
const str = (v: any) => (typeof v === 'string' ? v : '');

export const normalizeSLConfig = (d: any): SLConfig => ({
  sloganAr: str(d?.sloganAr),
  sloganEn: str(d?.sloganEn),
  introAr: str(d?.introAr),
  introEn: str(d?.introEn),
  termsAr: str(d?.termsAr),
  termsEn: str(d?.termsEn),
  packageSessions: num(d?.packageSessions, 8) || 8,
  sessionMinutes: num(d?.sessionMinutes, 60) || 60,
  updatedAt: str(d?.updatedAt),
  curricula: Array.isArray(d?.curricula)
    ? d.curricula.map((c: any) => ({
        id: str(c?.id) || newSLId('CUR'),
        nameAr: str(c?.nameAr),
        nameEn: str(c?.nameEn),
        kind: c?.kind === 'international' ? 'international' : 'national',
        active: c?.active !== false,
        grades: Array.isArray(c?.grades)
          ? c.grades.map((g: any) => ({
              id: str(g?.id) || newSLId('GR'),
              nameAr: str(g?.nameAr),
              nameEn: str(g?.nameEn),
              subjectsAr: str(g?.subjectsAr),
              subjectsEn: str(g?.subjectsEn),
              price: num(g?.price),
              packagePrice: num(g?.packagePrice),
              ...(num(g?.sciencePrice) > 0 ? { sciencePrice: num(g.sciencePrice), sciencePackagePrice: num(g?.sciencePackagePrice) } : {})
            }))
          : []
      }))
    : []
});

// قراءة واحدة مشتركة لكل الصفحات
let cached: Promise<SLConfig> | null = null;

export const schoolLessonsService = {
  async getConfig(fresh = false): Promise<SLConfig> {
    if (!cached || fresh) {
      cached = getDoc(doc(db, 'school_lessons', 'config'))
        // لم تُحفظ إعدادات بعد: نعرض المناهج والأسعار والشروط المتفق عليها مع الإدارة
        .then((s) => (s.exists() ? normalizeSLConfig(s.data()) : buildAgreedSLConfig()))
        .catch(() => {
          cached = null;
          return buildAgreedSLConfig();
        });
    }
    return cached;
  },

  async saveConfig(cfg: SLConfig): Promise<void> {
    const clean = normalizeSLConfig(cfg);
    clean.updatedAt = new Date().toISOString();
    await setDoc(doc(db, 'school_lessons', 'config'), JSON.parse(JSON.stringify(clean)));
    cached = Promise.resolve(clean);
  },

  async createBooking(b: Omit<SLBooking, 'id' | 'status' | 'createdAt'>): Promise<string> {
    const id = newSLId('SB');
    const data: SLBooking = { ...b, id, status: 'new', createdAt: new Date().toISOString() };
    await setDoc(doc(db, 'school_bookings', id), data);
    return id;
  },

  async listBookings(): Promise<SLBooking[]> {
    const snap = await getDocs(collection(db, 'school_bookings'));
    return snap.docs
      .map((d) => d.data() as SLBooking)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  },

  async setBookingStatus(id: string, status: SLBookingStatus): Promise<void> {
    await updateDoc(doc(db, 'school_bookings', id), { status });
  },

  async deleteBooking(id: string): Promise<void> {
    await deleteDoc(doc(db, 'school_bookings', id));
  }
};

export const money = (v?: number) => (typeof v === 'number' && v > 0 ? `$${Number.isInteger(v) ? v : v.toFixed(2)}` : '');

/* ------------------------------------------------------------------ */
/*  المحتوى المتفق عليه مع الإدارة: يُضاف بزر من لوحة الإدارة فقط      */
/* ------------------------------------------------------------------ */

const ORD_AR = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
const stageAr = (g: number) => (g <= 6 ? 'ابتدائي' : g <= 9 ? 'متوسط' : 'ثانوي');
const stageEn = (g: number) => (g <= 6 ? 'Primary' : g <= 9 ? 'Middle' : 'Secondary');

const NATIONAL_PRICES: Record<number, [number, number]> = {
  1: [20, 145], 2: [20, 145], 3: [21, 150], 4: [21, 150], 5: [22, 160], 6: [22, 160],
  7: [24, 175], 8: [25, 180], 9: [26, 185], 10: [28, 200], 11: [29, 210], 12: [32, 230]
};
const NATIONAL_SCIENCE: Record<number, [number, number]> = { 10: [32, 230], 11: [33, 240], 12: [36, 260] };
const INTL_PRICES = (g: number): [number, number] => (g <= 5 ? [30, 215] : g <= 8 ? [35, 250] : g <= 10 ? [40, 290] : [45, 325]);

const nationalSubjects = (g: number): [string, string] =>
  g <= 3
    ? ['اللغة الإنجليزية، الرياضيات، العلوم، اللغة العربية', 'English, Maths, Science, Arabic']
    : g <= 9
    ? ['اللغة الإنجليزية، الرياضيات، العلوم، اللغة العربية، الدراسات الاجتماعية', 'English, Maths, Science, Arabic, Social studies']
    : ['اللغة الإنجليزية، الرياضيات، الفيزياء، الكيمياء، الأحياء، اللغة العربية، التاريخ، الجغرافيا', 'English, Maths, Physics, Chemistry, Biology, Arabic, History, Geography'];

const intlSubjects = (g: number): [string, string] =>
  g <= 8
    ? ['English، Maths، Science', 'English, Maths, Science']
    : ['English، Maths، Physics، Chemistry، Biology', 'English, Maths, Physics, Chemistry, Biology'];

const nationalGrades = (): SLGrade[] =>
  Array.from({ length: 12 }, (_, i) => {
    const g = i + 1;
    const [price, packagePrice] = NATIONAL_PRICES[g];
    const [sAr, sEn] = nationalSubjects(g);
    const sci = NATIONAL_SCIENCE[g];
    return {
      id: `g${g}`,
      nameAr: `الصف ${ORD_AR[i]} (${stageAr(g)})`,
      nameEn: `Grade ${g} (${stageEn(g)})`,
      subjectsAr: sAr,
      subjectsEn: sEn,
      price,
      packagePrice,
      ...(sci ? { sciencePrice: sci[0], sciencePackagePrice: sci[1] } : {})
    };
  });

const intlGrades = (): SLGrade[] =>
  Array.from({ length: 12 }, (_, i) => {
    const g = i + 1;
    const [price, packagePrice] = INTL_PRICES(g);
    const [sAr, sEn] = intlSubjects(g);
    const tag = g >= 11 ? ' — IB / A-Level / AP' : g >= 9 ? ' — IGCSE / MYP' : '';
    return {
      id: `g${g}`,
      nameAr: `الصف ${ORD_AR[i]}${tag}`,
      nameEn: `Grade ${g}${tag}`,
      subjectsAr: sAr,
      subjectsEn: sEn,
      price,
      packagePrice
    };
  });

const NATIONAL_LIST: [string, string, string][] = [
  ['sa', 'المنهج السعودي', 'Saudi curriculum'],
  ['qa', 'المنهج القطري', 'Qatari curriculum'],
  ['ae', 'المنهج الإماراتي', 'Emirati curriculum'],
  ['bh', 'المنهج البحريني', 'Bahraini curriculum'],
  ['om', 'المنهج العُماني', 'Omani curriculum'],
  ['kw', 'المنهج الكويتي', 'Kuwaiti curriculum']
];

const TERMS_AR = `أولاً: الحجز والدفع
1. يتم الحجز عبر نموذج المنصة، ولا يُعتمد إلا بعد تأكيد الأكاديمية وسداد الرسوم.
2. تُدفع رسوم الباقة مقدّماً قبل بدء الحصة الأولى.
3. الباقة الشهرية صالحة لمدة 30 يوماً من تاريخ أول حصة، ولا تُرحَّل الحصص غير المستخدمة بعد انتهائها إلا بعذر تقبله الأكاديمية.

ثانياً: المواعيد والحصص
4. تُحدَّد مواعيد ثابتة أسبوعياً بالاتفاق بين ولي الأمر والأكاديمية.
5. مدة الحصة 60 دقيقة، وتُقدَّم أونلاين عبر المنصة.
6. يحق لولي الأمر تغيير موعد الحصة مرتين كحد أقصى في الشهر، بشرط الإبلاغ قبل 6 ساعات على الأقل.

ثالثاً: الإلغاء والغياب والتأخير
7. يجب الاعتذار عن الحصة قبل 6 ساعات على الأقل، وإلا تُحتسب الحصة.
8. إذا لم يحضر الطالب/الطالبة دون إبلاغ مسبق، تُحتسب الحصة.
9. التأخر يُخصم من وقت الحصة نفسها، وإذا تجاوز 15 دقيقة دون إبلاغ تُعتبر الحصة غياباً.
10. إذا تغيّبت المعلمة أو تأخرت، تُعوَّض الحصة كاملة في موعد يُتفق عليه.

رابعاً: التزامات ولي الأمر
11. الالتزام التام بالمواعيد المتفق عليها، والتأكد من جاهزية الطالب/الطالبة قبل الحصة.
12. توفير مكان هادئ وجهاز مناسب واتصال إنترنت جيد.
13. متابعة الواجبات والتقارير على المنصة، والتواصل مع الأكاديمية عند أي ملاحظة.
14. التواصل يكون عبر الأكاديمية فقط، ولا يجوز الاتفاق المباشر مع المعلمة خارج المنصة.

خامساً: التزامات الطالب/الطالبة
15. الحضور في الموعد، وإحضار الكتب والأدوات المطلوبة.
16. حل الواجبات والمشاركة في الحصة والالتزام بالأدب والاحترام.

سادساً: التزامات الأكاديمية
17. توفير معلمة مؤهلة ومتخصصة في المادة والمنهج.
18. متابعة مستوى الطالب/الطالبة، وتقديم تقرير شهري لولي الأمر على المنصة.
19. توفير الألعاب التفاعلية والأنشطة والواجبات على المنصة ضمن الاشتراك.

سابعاً: الاسترداد
20. يمكن استرداد كامل المبلغ إذا أُلغي الحجز قبل بدء الحصة الأولى.
21. بعد بدء الباقة لا تُسترد قيمة الحصص المستخدمة، وتُسترد قيمة الحصص المتبقية فقط في حالات تقبلها الأكاديمية.

ثامناً: أحكام عامة
22. يحق للأكاديمية تغيير المعلمة عند الحاجة، مع إبلاغ ولي الأمر.
23. لا يجوز تسجيل الحصص أو نشرها دون إذن الأكاديمية.
24. يحق للأكاديمية إيقاف الاشتراك في حال تكرار مخالفة هذه الشروط.
25. الحجز يعني الموافقة الكاملة على جميع هذه الشروط.`;

const TERMS_EN = `1. Booking and payment
1. Bookings are made through the platform form and are only confirmed after the academy approves them and the fees are paid.
2. Package fees are paid in advance, before the first lesson.
3. The monthly package is valid for 30 days from the first lesson. Unused lessons do not carry over after it ends, unless the academy accepts an excuse.

2. Schedule and lessons
4. Fixed weekly times are agreed between the parent and the academy.
5. Each lesson is 60 minutes, held online through the platform.
6. The parent may reschedule a lesson up to twice a month, with at least 6 hours' notice.

3. Cancellation, absence and lateness
7. Lessons must be cancelled at least 6 hours in advance, otherwise the lesson is counted.
8. If the student does not attend without prior notice, the lesson is counted.
9. Lateness is deducted from the lesson time. More than 15 minutes late without notice counts as an absence.
10. If the teacher is absent or late, the full lesson is made up at an agreed time.

4. Parent's commitments
11. Full commitment to the agreed times, and making sure the student is ready before the lesson.
12. Providing a quiet place, a suitable device and a good internet connection.
13. Following homework and reports on the platform, and contacting the academy about any concern.
14. All communication goes through the academy; private arrangements with the teacher outside the platform are not allowed.

5. Student's commitments
15. Attending on time and bringing the required books and materials.
16. Doing homework, taking part in the lesson and behaving respectfully.

6. Academy's commitments
17. Providing a qualified teacher specialised in the subject and curriculum.
18. Following the student's progress and giving the parent a monthly report on the platform.
19. Providing interactive games, activities and homework on the platform as part of the subscription.

7. Refunds
20. A full refund is available if the booking is cancelled before the first lesson.
21. Once the package has started, used lessons are not refunded; remaining lessons are refunded only in cases the academy accepts.

8. General
22. The academy may change the teacher when needed, informing the parent.
23. Lessons may not be recorded or shared without the academy's permission.
24. The academy may suspend the subscription if these terms are repeatedly broken.
25. Booking means full acceptance of all these terms.`;

export const buildAgreedSLConfig = (): SLConfig => ({
  sloganAr: 'إن أردتَ لفلذةِ كبدِك التفوّق، فابدأ بتعويده على الالتزامِ والانضباط.',
  sloganEn: 'If you want your child to excel, start by teaching them commitment and discipline.',
  introAr: 'دروس خصوصية أونلاين لجميع المناهج الخليجية والدولية، مع معلمين ومعلمات متخصصين بجودة عالية، وألعاب تفاعلية، ومتابعة وتقارير لولي الأمر على المنصة.',
  introEn: 'Online private lessons for all Gulf and international curricula, with specialist male and female teachers, interactive games, and follow-up and reports for parents on the platform.',
  termsAr: TERMS_AR,
  termsEn: TERMS_EN,
  packageSessions: 8,
  sessionMinutes: 60,
  curricula: [
    ...NATIONAL_LIST.map(([id, ar, en]) => ({ id, nameAr: ar, nameEn: en, kind: 'national' as const, active: true, grades: nationalGrades() })),
    { id: 'intl', nameAr: 'المناهج الدولية (أمريكي، بريطاني، IGCSE، IB)', nameEn: 'International curricula (American, British, IGCSE, IB)', kind: 'international', active: true, grades: intlGrades() }
  ]
});
