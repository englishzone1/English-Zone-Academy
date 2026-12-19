import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowLeft, School, X, CheckCircle2, Loader2, MessageCircle, ShieldCheck, FileText, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useSchoolLessons } from '../hooks/useSchoolLessons';
import { useAcademySettings, whatsappWithText, DURUS_WHATSAPP } from '../hooks/useAcademySettings';
import { SL_SERVICES, SL_FROM_USD, SL_FROM_LOCAL, SL_HYPE_AR, SL_HYPE_EN, SL_TEACHERS_AR, SL_TEACHERS_EN, SL_RELIGION_AR, SL_RELIGION_EN, SL_MAIN_AR, SL_MAIN_EN, SL_SUPPORT_AR, SL_SUPPORT_EN, SL_TRIAL_AR, SL_TRIAL_EN } from '../components/home/SchoolLessonsBox';
import { schoolLessonsService, SLCurriculum, SLGrade } from '../services/schoolLessonsService';
import { SL_COUNTRIES, SL_COUNTRY_ORDER, SLCountry, slPrice, gradeNumber, cleanLocal, fmtPrice, SL_PACKAGE_LESSONS, slReligionPrice, SL_RELIGION, isReligion, isScience, slSubjectPrice, slGroupPrice } from '../services/schoolPricing';


export const SchoolLessonsPage: React.FC<{ navigate: (r: string) => void; curriculumId?: string }> = ({ navigate, curriculumId }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { config, active, ready } = useSchoolLessons();
  const settings = useAcademySettings();
  const Back = isAr ? ArrowRight : ArrowLeft;

  const cur: SLCurriculum | undefined = useMemo(() => active.find((c) => c.id === curriculumId), [active, curriculumId]);
  const [grade, setGrade] = useState<SLGrade | null>(null);
  const [booking, setBooking] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    setGrade(null);
    setBooking(false);
  }, [curriculumId]);

  const name = (x: { nameAr: string; nameEn: string }) => (isAr ? x.nameAr : x.nameEn);
  const terms = config ? (isAr ? config.termsAr : config.termsEn) : '';
  const slogan = config ? (isAr ? config.sloganAr : config.sloganEn) : '';
  const intro = config ? (isAr ? config.introAr : config.introEn) : '';
  const sessions = config?.packageSessions || 8;
  const minutes = config?.sessionMinutes || 60;

  if (!ready) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-16" dir={isAr ? 'rtl' : 'ltr'}>
      {/* الرأس */}
      <section className="bg-gradient-to-b from-[#2A0606] via-[#6B1010] to-[#8E1616] text-white px-4 pt-5 pb-8 border-b-4 border-[#D4AF37]">
        <div className="max-w-3xl mx-auto space-y-5">
          {cur ? (
            <>
              <button
                onClick={() => navigate('durus')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-bold hover:bg-white/20"
              >
                <Back className="w-4 h-4" />
                {tr('All curricula', 'كل المناهج')}
              </button>
              <div className="text-center space-y-2">
                <h1 className="font-extrabold text-2xl sm:text-3xl text-[#F3E5AB]">{name(cur)}</h1>
                <p className="text-sm sm:text-base font-bold text-white/90">{tr('Choose your child’s grade to see the subjects and book.', '{اختر|اختاري} صف {ابنك|ابنك أو ابنتك}، ثم المواد، ثم احجز.')}</p>
                <p className="inline-block rounded-xl bg-white text-[#8E1616] font-extrabold text-sm sm:text-base px-4 py-2">🎁 {isAr ? SL_TRIAL_AR : SL_TRIAL_EN}</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-center">
                <img src="/durus/logo.jpg" alt={tr('Durus Zone', 'دروس زون')} className="w-40 h-40 sm:w-52 sm:h-52 rounded-3xl border-4 border-[#D4AF37] shadow-[0_12px_40px_rgba(0,0,0,0.5)] object-cover" />
              </div>
              <div className="text-center space-y-2">
                <h1 className="font-extrabold text-2xl sm:text-4xl text-[#F3E5AB] leading-snug">{tr('Private online lessons for your child, in every school subject', 'دروس خصوصية أونلاين لأبنائك في كل المواد الدراسية')}</h1>
                <p className="text-sm sm:text-lg font-bold text-white/90">{isAr ? SL_HYPE_AR : SL_HYPE_EN}</p>
              </div>
              {/* ثلاث خطوات بسيطة لولي الأمر */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
                {[
                  { n: '1', ar: '{اختر|اختاري} منهج بلدك', en: 'Choose your country’s curriculum' },
                  { n: '2', ar: '{اختر|اختاري} الصف والمواد', en: 'Choose the grade and subjects' },
                  { n: '3', ar: '{احجز|احجزي} وتواصل معنا على واتساب', en: 'Book, then chat with us on WhatsApp' }
                ].map((st) => (
                  <div key={st.n} className="rounded-2xl bg-white/10 border border-[#D4AF37]/50 px-2 py-3">
                    <span className="mx-auto mb-1.5 w-8 h-8 rounded-full bg-gradient-to-br from-[#F3E5AB] to-[#D4AF37] text-[#4A0D0D] font-extrabold flex items-center justify-center">{st.n}</span>
                    <p className="text-[11px] sm:text-sm font-bold leading-snug">{isAr ? st.ar : st.en}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-white text-center px-4 py-4 shadow-lg border-2 border-[#D4AF37] space-y-1.5">
                <p className="font-extrabold text-lg sm:text-xl text-[#8E1616]">🎁 {isAr ? SL_TRIAL_AR : SL_TRIAL_EN}</p>
                <p className="text-sm font-bold text-[#4A0D0D]">
                  {isAr ? `الأسعار تبدأ من ${SL_FROM_USD} دولارًا للحصة أو ما يعادلها بعملة بلدك` : `Prices start from $${SL_FROM_USD} per lesson, or the equivalent in your currency`}
                </p>
                <p className="text-xs text-gray-600">👩‍🏫👨‍🏫 {isAr ? SL_TEACHERS_AR : SL_TEACHERS_EN}</p>
              </div>
              <div className="text-center">
                <button
                  onClick={() => document.getElementById('dz-curricula')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  className="px-8 py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#4A0D0D] font-extrabold text-base shadow-[0_8px_24px_rgba(212,175,55,0.45)]"
                >
                  {tr('Start: choose the curriculum ↓', '{ابدأ|ابدئي} الآن: {اختر|اختاري} المنهج ↓')}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 mt-8 space-y-8">
        {active.length === 0 && (
          <p className="text-center text-sm text-gray-500">{tr('Curricula will be announced soon.', 'ستُعلن المناهج قريبًا.')}</p>
        )}

        {/* قائمة المناهج */}
        {/* كيف نعمل: نظام واضح لولي الأمر */}
        {!cur && (
          <section className="rounded-3xl border-2 border-[#D4AF37] bg-gradient-to-b from-[#FFFBF0] to-white p-5 sm:p-7 space-y-4">
            <div className="text-center space-y-1">
              <h2 className="font-extrabold text-xl sm:text-2xl text-[#8E1616]">{tr('How we work', 'كيف نعمل؟')}</h2>
              <p className="text-sm text-gray-600">{tr('A clear plan for every child, from the first lesson.', 'خطة واضحة لكل طفل من أول حصة.')}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { n: '1', t: tr('Free trial lesson', 'حصة تجريبية مجانية'), d: tr('20 minutes to know your child’s level and the best way to teach them.', '20 دقيقة نتعرّف فيها على مستوى طفلك وأنسب طريقة لتدريسه.') },
                { n: '2', t: tr('A personal plan', 'خطة خاصة بطفلك'), d: tr('Lessons that follow his school curriculum, step by step.', 'دروس تسير مع منهج مدرسته خطوة بخطوة.') },
                { n: '3', t: tr('Fixed times', 'مواعيد ثابتة'), d: tr('A specialist teacher and regular times that suit you.', 'معلم أو معلمة متخصصة، ومواعيد منتظمة تناسبكم.') },
                { n: '4', t: tr('Follow-up and reports', 'متابعة وتقارير'), d: tr('Homework follow-up and regular reports for parents.', 'متابعة للواجبات وتقارير منتظمة لولي الأمر.') }
              ].map((st) => (
                <div key={st.n} className="rounded-2xl bg-white border border-[#E9D9A6] p-4 space-y-1.5 shadow-sm">
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#B91C1C] to-[#7F1D1D] text-[#F3E5AB] font-extrabold flex items-center justify-center border-2 border-[#D4AF37]">{st.n}</span>
                  <h3 className="font-extrabold text-[#4A0D0D]">{st.t}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{st.d}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-sm font-bold text-[#8E1616]">
              {tr('We are committed to times and follow-up, and we help your child build the same commitment, so the results show.', 'نلتزم بالمواعيد والمتابعة، ونساعد طفلك على الالتزام نفسه، فتظهر النتيجة بوضوح.')}
            </p>
          </section>
        )}
        {!cur && active.length > 0 && (
          <h2 className="text-center font-extrabold text-xl sm:text-2xl text-[#8E1616]">{tr('Choose your country’s curriculum', '{اختر|اختاري} منهج بلدك')}</h2>
        )}
        {!cur && active.length > 0 && (
          <div id="dz-curricula" className="scroll-mt-24 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {active.map((c) => {
              return (
                <button
                  key={c.id}
                  onClick={() => navigate(`durus/${c.id}`)}
                  className={`text-start rounded-3xl p-5 border-2 bg-white shadow-sm hover:shadow-lg transition-all space-y-2 ${c.kind === 'international' ? 'border-[#D4AF37]' : 'border-red-200 hover:border-red-600'}`}
                >
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${c.kind === 'international' ? 'bg-[#D4AF37] text-[#4A0D0D]' : 'bg-red-600 text-white'}`}>
                    {c.kind === 'international' ? tr('International', 'دولي') : tr('National', 'وطني')}
                  </span>
                  <h2 className="font-bold text-lg text-[#4A0D0D]">{name(c)}</h2>
                  <p className="text-xs text-gray-500">{tr(`${c.grades.length} grades`, `${c.grades.length} صفًا دراسيًا`)}</p>
                  <p className="text-xs font-bold text-red-700">{tr('Choose the grade and book', 'اختر الصف واحجز')}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* صفوف المنهج */}
        {cur && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cur.grades.map((g) => (
              <button
                key={g.id}
                onClick={() => setGrade(g)}
                className="text-start rounded-2xl p-4 bg-white border-2 border-red-100 hover:border-red-600 hover:shadow-md transition-all space-y-1.5"
              >
                <h3 className="font-bold text-[#4A0D0D]">{name(g)}</h3>
                <p className="text-xs font-bold text-red-700">{tr('English + school support', 'الإنجليزي + دعم مدرسي')}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-bold text-red-700">{tr(`${minutes}-minute lessons`, `حصص ${minutes} دقيقة`)}</span>
                  <span className="text-[11px] font-bold text-[#AA820A]">{tr('Details', 'التفاصيل')}</span>
                </div>
              </button>
            ))}
          </div>
        )}
        {cur === undefined && curriculumId && active.length > 0 && (
          <p className="text-center text-sm text-gray-500">{tr('This curriculum is not available.', 'هذا المنهج غير متاح.')}</p>
        )}

        {/* الشروط */}
        {terms && (
          <div className="rounded-3xl bg-white border-2 border-[#D4AF37]/50 p-5 space-y-3">
            <button onClick={() => setShowTerms((v) => !v)} className="w-full flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-bold text-[#4A0D0D]">
                <FileText className="w-5 h-5 text-red-600" />
                {tr('Terms & conditions', 'الشروط والأحكام')}
              </span>
              <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${showTerms ? 'rotate-180' : ''}`} />
            </button>
            <p className="text-sm font-bold text-red-700 flex items-start gap-2">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              {tr('Booking requires the parent’s full commitment to the lesson terms.', 'الحجز يتطلب التزامًا تامًا من ولي الأمر بشروط الحصص.')}
            </p>
            {showTerms && <div className="text-sm text-gray-700 leading-loose whitespace-pre-line border-t border-gray-100 pt-3">{terms}</div>}
          </div>
        )}
      </div>

      {/* تفاصيل الصف */}
      {cur && grade && !booking && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setGrade(null)}>
          <div className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-red-700">{name(cur)}</p>
                <h2 className="font-bold text-xl text-[#4A0D0D]">{name(grade)}</h2>
              </div>
              <button onClick={() => setGrade(null)} className="p-2 rounded-xl hover:bg-gray-100" aria-label={tr('Close', 'إغلاق')}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-gray-200 p-3 text-sm">
              <p className="font-bold text-[#4A0D0D] mb-1">{tr('Subjects', 'المواد')}</p>
              <p className="text-[#4A0D0D] font-bold">🇬🇧 {tr('English (our specialty)', 'اللغة الإنجليزية (تخصصنا)')}</p>
              <p className="text-gray-700 text-xs mt-1">
                {tr('School support:', 'دعم مدرسي:')} {(isAr ? grade.subjectsAr : grade.subjectsEn).split(/[،,]/).map((x) => x.trim()).filter((x) => !/english|الإنجليزية/i.test(x)).join(isAr ? '، ' : ', ')}
                {isAr ? '، القرآن الكريم والتربية الإسلامية' : ', Holy Quran and Islamic studies'}
              </p>
            </div>

            <p className="text-xs text-gray-600 text-center">
              {isAr
                ? `الحصة ${minutes} دقيقة، والباقة الشهرية ${sessions} حصص للمادة الواحدة. يظهر السعر بعد كتابة بياناتك واختيار المادة.`
                : `Lessons are ${minutes} minutes; the monthly package is ${sessions} lessons per subject. The price shows after you enter your details and choose the subject.`}
            </p>

            <div className="space-y-1.5">
              <p className="font-bold text-sm text-[#4A0D0D]">{tr('Included', 'يشمل الاشتراك')}</p>
              <div className="grid grid-cols-2 gap-2">
                {SL_SERVICES.map((s) => (
                  <div key={s.en} className="flex items-center gap-2 text-xs font-bold text-[#4A0D0D] bg-red-50 border border-red-100 rounded-xl px-2.5 py-2">
                    <s.icon className="w-4 h-4 text-red-600 shrink-0" />
                    {isAr ? s.ar : s.en}
                  </div>
                ))}
              </div>
            </div>

            {terms && (
              <details className="rounded-2xl border-2 border-red-200 p-3">
                <summary className="cursor-pointer text-sm font-bold text-red-700">{tr('Terms: full commitment from the parent is required', 'الشروط: الالتزام التام من ولي الأمر شرط للحجز')}</summary>
                <div className="text-xs text-gray-700 leading-loose whitespace-pre-line mt-2">{terms}</div>
              </details>
            )}

            <button onClick={() => setBooking(true)} className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-base">
              {tr('See the price and book', '{اعرض|اعرضي} السعر {واحجز|واحجزي}')}
            </button>
          </div>
        </div>
      )}

      {/* نموذج الحجز */}
      {cur && grade && booking && (
        <BookingForm
          isAr={isAr}
          curriculum={cur}
          grade={grade}
          terms={terms}
          whatsapp={DURUS_WHATSAPP}
          onClose={() => {
            setBooking(false);
            setGrade(null);
          }}
        />
      )}
    </div>
  );
};

const DAYS = [
  { k: 'sat', ar: 'السبت', short: 'سبت', en: 'Saturday', enShort: 'Sat' },
  { k: 'sun', ar: 'الأحد', short: 'أحد', en: 'Sunday', enShort: 'Sun' },
  { k: 'mon', ar: 'الاثنين', short: 'اثنين', en: 'Monday', enShort: 'Mon' },
  { k: 'tue', ar: 'الثلاثاء', short: 'ثلاثاء', en: 'Tuesday', enShort: 'Tue' },
  { k: 'wed', ar: 'الأربعاء', short: 'أربعاء', en: 'Wednesday', enShort: 'Wed' },
  { k: 'thu', ar: 'الخميس', short: 'خميس', en: 'Thursday', enShort: 'Thu' }
];
// من 12 ظهرًا حتى 9 مساءً، والجمعة إجازة
const HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const hourLabel = (h: number, isAr: boolean) => {
  const x = h > 12 ? h - 12 : h;
  if (h === 12) return isAr ? '12 ظ' : '12 pm';
  return isAr ? `${x} م` : `${x} pm`;
};
const EN_AR: Record<string, string> = { 'Social studies': 'الدراسات الاجتماعية', History: 'التاريخ', Geography: 'الجغرافيا', English: 'اللغة الإنجليزية', Maths: 'الرياضيات', Science: 'العلوم', Physics: 'الفيزياء', Chemistry: 'الكيمياء', Biology: 'الأحياء', Arabic: 'اللغة العربية' };

const BookingForm: React.FC<{
  isAr: boolean;
  curriculum: SLCurriculum;
  grade: SLGrade;
  terms: string;
  whatsapp: string;
  onClose: () => void;
}> = ({ isAr, curriculum, grade, terms, whatsapp, onClose }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { user } = useAuth();
  const curName = isAr ? curriculum.nameAr : curriculum.nameEn;
  const gradeName = isAr ? grade.nameAr : grade.nameEn;
  // المنهج الوطني مرتبط بدولته، والدولي يختار ولي الأمر دولته
  const fixed = (SL_COUNTRY_ORDER as string[]).includes(curriculum.id) ? (curriculum.id as SLCountry) : null;
  const [country, setCountry] = useState<SLCountry | ''>(fixed || '');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [f, setF] = useState({
    parentName: String((user as any)?.fullName || ''),
    phone: '',
    subjects: '',
    preferredTimes: '',
    sessionsPerMonth: 8,
    notes: ''
  });
  const [agreed, setAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  // المواد: اختيار بالضغط (مواد الصف + القرآن الكريم والتربية الإسلامية)
  const subjectOptions = useMemo(() => {
    const ar = (grade.subjectsAr || '').split(/[،,]/).map((x) => x.trim()).filter(Boolean);
    const en = (grade.subjectsEn || '').split(/[،,]/).map((x) => x.trim()).filter(Boolean);
    const list = ar.map((a, i) => ({ ar: /^[A-Za-z]/.test(a) ? (EN_AR[en[i] || a] || a) : a, en: en[i] || a }));
    if (!list.some((x) => /arabic/i.test(x.en))) list.push({ ar: 'اللغة العربية', en: 'Arabic' });
    const gn = gradeNumber(grade.id);
    if (curriculum.kind === 'national' && gn >= 4 && gn <= 9 && !list.some((x) => /social/i.test(x.en))) list.push({ ar: 'الدراسات الاجتماعية', en: 'Social studies' });
    if (curriculum.kind === 'national' && gn >= 10) {
      if (!list.some((x) => /history/i.test(x.en))) list.push({ ar: 'التاريخ', en: 'History' });
      if (!list.some((x) => /geograph/i.test(x.en))) list.push({ ar: 'الجغرافيا', en: 'Geography' });
    }
    SL_RELIGION.forEach((r) => !list.some((x) => x.en === r.en) && list.push(r));
    return list;
  }, [grade]);
  const [picked, setPicked] = useState<string[]>([]);
  const [slots, setSlots] = useState<string[]>([]); // "day|hour"
  const togglePick = (en: string) => setPicked((p) => (p.includes(en) ? p.filter((x) => x !== en) : [...p, en]));
  const toggleSlot = (k: string) => setSlots((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  const set = (k: keyof typeof f, v: any) => setF((p) => ({ ...p, [k]: v }));
  const inp = 'w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:border-red-500';
  const info = country ? SL_COUNTRIES[country] : null;
  const local = country ? cleanLocal(country, f.phone) : null;
  const fullPhone = info && local ? `+${info.dial}${local}` : '';
  const gNo = gradeNumber(grade.id);
  const [group, setGroup] = useState(false);
  const priceOf = (en: string) => {
    if (!country) return null;
    const p = slSubjectPrice(country, curriculum.kind, gNo, en);
    return p && group ? slGroupPrice(country, p) : p;
  };
  const canPrice = !!country && gNo > 0;
  const countryName = info ? (isAr ? info.ar : info.en) : '';

  const showPrice = () => {
    setErr('');
    if (f.parentName.trim().length < 2) return setErr(tr('Please enter the parent’s name.', 'يرجى كتابة اسم ولي الأمر.'));
    if (!country || !info) return setErr(tr('Please choose the country.', 'يرجى اختيار الدولة.'));
    if (!local)
      return setErr(
        tr(
          `Please enter a valid ${info.en} mobile number (${info.len} digits after +${info.dial}).`,
          `يرجى كتابة رقم جوال صحيح من ${info.ar} (${info.len} أرقام بعد ‎+${info.dial}).`
        )
      );
    setStep(2);
  };

  const priceLine = (v: number) => (country ? fmtPrice(v, country, isAr) : '');
  const pickedRows = subjectOptions.filter((o) => picked.includes(o.en)).map((o) => ({ o, p: priceOf(o.en) }));
  const totLesson = pickedRows.reduce((a, r) => a + (r.p?.lesson || 0), 0);
  // السعر الأصلي للباقة = 8 حصص بدون خصم
  const fullOf = (r: { p: any }) => (r.p ? r.p.lesson * SL_PACKAGE_LESSONS : 0);
  const totFull = pickedRows.reduce((a, r) => a + fullOf(r), 0);
  // حجز جديد: خصم 10% لأول شهرين (سعر الباقة المخفّض لكل مادة)
  const totPack = pickedRows.reduce((a, r) => a + (r.p?.pack || 0), 0);
  // 4 مواد أو أكثر: خصم 15% من السعر الأصلي لأول 3 أشهر (بدل خصم 10%، لا يُجمعان)
  const multi = pickedRows.length >= 4;
  const small = country ? SL_COUNTRIES[country].small : false;
  const discPack = multi ? (small ? Math.round(totFull * 0.85 * 2) / 2 : Math.round((totFull * 0.85) / 5) * 5) : totPack;
  const priceNote = pickedRows.length && canPrice
    ? (group ? (isAr ? 'مجموعة صغيرة (2–4 طلاب). ' : 'Small group (2–4 students). ') : isAr ? 'حصص فردية. ' : 'Private lessons. ') +
      (isAr ? 'الأسعار المعروضة: ' : 'Prices shown: ') +
      pickedRows.map((r) => `${isAr ? r.o.ar : r.o.en} ${r.p ? priceLine(r.p.lesson) : ''}`).join(isAr ? '، ' : ', ') +
      (isAr ? ` (للحصة). مجموع الباقات بالسعر الأصلي: ${priceLine(totFull)}` : ` (per lesson). Packages total (full price): ${priceLine(totFull)}`) +
      (multi
        ? isAr
          ? `، وبعد خصم 15% من السعر الأصلي لأول 3 أشهر: ${priceLine(discPack)}`
          : `, after 15% off the full price for the first 3 months: ${priceLine(discPack)}`
        : isAr
          ? `، وبعد خصم 10% للحجز الجديد لأول شهرين: ${priceLine(totPack)}`
          : `, after 10% new-booking discount for the first 2 months: ${priceLine(totPack)}`)
    : '';

  const subjectsText = subjectOptions
    .filter((o) => picked.includes(o.en))
    .map((o) => (isAr ? o.ar : o.en))
    .join(isAr ? '، ' : ', ');
  const timesText = DAYS.filter((d) => slots.some((k) => k.startsWith(d.k + '|')))
    .map((d) => `${isAr ? d.ar : d.en}: ${HOURS.filter((h) => slots.includes(`${d.k}|${h}`)).map((h) => hourLabel(h, isAr)).join(isAr ? '، ' : ', ')}`)
    .join(isAr ? ' | ' : ' | ');

  const waText = isAr
    ? `مرحبًا، أرسلت طلب حجز دروس خصوصية من المنصة:\nالاسم: ${f.parentName}\nالدولة: ${countryName}\nالمنهج: ${curName}\nالصف: ${gradeName}\nالمواد: ${subjectsText}\nالمواعيد المناسبة: ${timesText}${priceNote ? `\n${priceNote}` : ''}`
    : `Hello, I sent a private lessons booking from the platform:\nName: ${f.parentName}\nCountry: ${countryName}\nCurriculum: ${curName}\nGrade: ${gradeName}\nSubjects: ${subjectsText}\nPreferred times: ${timesText}${priceNote ? `\n${priceNote}` : ''}`;

  const submit = async () => {
    setErr('');
    if (picked.length === 0) return setErr(tr('Please choose the subjects you need.', 'يرجى اختيار المواد المطلوبة.'));
    if (slots.length === 0) return setErr(tr('Please choose suitable days and times.', 'يرجى اختيار الأيام والأوقات المناسبة.'));
    if (!agreed) return setErr(tr('Please agree to the terms to continue.', 'يرجى الموافقة على الشروط للمتابعة.'));
    setBusy(true);
    try {
      await schoolLessonsService.createBooking({
        parentName: f.parentName.trim().slice(0, 80),
        whatsapp: fullPhone.slice(0, 30),
        country: countryName.slice(0, 60),
        curriculumId: curriculum.id,
        curriculumName: curName.slice(0, 120),
        gradeId: grade.id,
        gradeName: gradeName.slice(0, 120),
        subjects: subjectsText.slice(0, 300),
        preferredTimes: timesText.slice(0, 300),
        sessionsPerMonth: Math.max(1, Math.min(40, Math.round(Number(f.sessionsPerMonth) || 8))),
        notes: [priceNote, f.notes.trim()].filter(Boolean).join('\n').slice(0, 1000),
        agreed: true
      });
      setStep(3);
      // بعد استلام الحجز: تحويل مباشر إلى واتساب الأكاديمية برسالة جاهزة
      if (whatsapp) window.location.href = whatsappWithText(whatsapp, waText);
    } catch (e: any) {
      setErr(tr('Could not send the booking. Please try again.', 'تعذر إرسال الحجز. يرجى المحاولة مرة أخرى.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 space-y-4" onClick={(e) => e.stopPropagation()} dir={isAr ? 'rtl' : 'ltr'}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-red-700">{curName}</p>
            <h2 className="font-bold text-lg text-[#4A0D0D]">
              {step === 3 ? tr('Booking received', 'تم استلام طلب الحجز') : step === 2 ? tr('Your price', 'السعر') : tr(`Book: ${gradeName}`, `حجز: ${gradeName}`)}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100" aria-label={tr('Close', 'إغلاق')}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 3 && (
          <div className="text-center space-y-4 py-2">
            <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
            <p className="text-sm text-gray-700 leading-relaxed">
              {tr('Opening WhatsApp… If it does not open, tap the button.', 'جارٍ فتح واتساب… إن لم يُفتح {اضغط|اضغطي} الزر.')}
            </p>
            {whatsapp && (
              <a href={whatsappWithText(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="w-full py-3 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5a] text-white font-bold flex items-center justify-center gap-2">
                <MessageCircle className="w-5 h-5" />
                {tr('Complete the booking on WhatsApp', '{أكمل|أكملي} الحجز عبر واتساب')}
              </a>
            )}
            <button onClick={onClose} className="w-full py-2.5 rounded-2xl border border-gray-300 text-sm font-bold text-gray-700">
              {tr('Back', 'رجوع')}
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600 leading-relaxed">{tr('Enter your details to see the price for your country.', '{اكتب|اكتبي} بياناتك لعرض السعر الخاص ببلدك.')}</p>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-gray-700">{tr('Parent’s name', 'اسم ولي الأمر')}</span>
              <input className={inp} value={f.parentName} onChange={(e) => set('parentName', e.target.value)} maxLength={80} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-gray-700">{tr('Country', 'الدولة')}</span>
              {fixed ? (
                <div className={`${inp} bg-[#FAF8F5] font-bold`}>{countryName}</div>
              ) : (
                <select className={inp} value={country} onChange={(e) => setCountry(e.target.value as SLCountry)}>
                  <option value="">{tr('Choose…', '{اختر|اختاري}…')}</option>
                  {SL_COUNTRY_ORDER.map((k) => (
                    <option key={k} value={k}>
                      {isAr ? SL_COUNTRIES[k].ar : SL_COUNTRIES[k].en}
                    </option>
                  ))}
                </select>
              )}
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-gray-700">
                {info ? tr(`WhatsApp number from ${info.en} only`, `رقم واتساب من ${info.ar} فقط`) : tr('WhatsApp number', 'رقم الواتساب')}
              </span>
              <div className="flex gap-2" dir="ltr">
                <span className="px-3 py-2.5 rounded-xl bg-gray-100 border border-gray-300 text-sm font-bold text-gray-700 whitespace-nowrap">{info ? `+${info.dial}` : '+…'}</span>
                <input
                  className={inp}
                  dir="ltr"
                  inputMode="tel"
                  value={f.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  maxLength={20}
                  disabled={!info}
                  placeholder={info ? `${info.starts[0]}${'x'.repeat(info.len - 1)}` : ''}
                />
              </div>
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#FAF8F5] border border-gray-200 px-3 py-2">
                <span className="text-gray-500 block">{tr('Curriculum', 'المنهج')}</span>
                <span className="font-bold text-[#4A0D0D]">{curName}</span>
              </div>
              <div className="rounded-xl bg-[#FAF8F5] border border-gray-200 px-3 py-2">
                <span className="text-gray-500 block">{tr('Grade', 'الصف')}</span>
                <span className="font-bold text-[#4A0D0D]">{gradeName}</span>
              </div>
            </div>
            {err && <p className="text-sm font-bold text-red-700">{err}</p>}
            <button onClick={showPrice} className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold">
              {tr('Show the price', '{اعرض|اعرضي} السعر')}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-700">{tr('Lesson type', 'نوع الحصص')}</span>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setGroup(false)} className={`py-2.5 rounded-xl text-sm font-bold border-2 ${!group ? 'bg-[#4A0D0D] border-[#4A0D0D] text-white' : 'bg-white border-gray-200 text-[#4A0D0D]'}`}>
                  {tr('Private (one student)', 'فردي (طالب واحد)')}
                </button>
                <button type="button" onClick={() => setGroup(true)} className={`py-2.5 rounded-xl text-sm font-bold border-2 ${group ? 'bg-[#4A0D0D] border-[#4A0D0D] text-white' : 'bg-white border-gray-200 text-[#4A0D0D]'}`}>
                  {tr('Small group (2–4)', 'مجموعة صغيرة (2–4 طلاب)')}
                </button>
              </div>
              {group && <p className="text-[11px] text-gray-500">{tr('Students from the same grade and curriculum. Price per student.', 'طلاب من نفس الصف والمنهج. السعر للطالب الواحد.')}</p>}
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-700">{tr('Subjects needed (tap to choose)', 'المواد المطلوبة ({اضغط|اضغطي} للاختيار)')}</span>
              {subjectOptions.filter((o) => /english/i.test(o.en)).map((o) => (
                <button
                  key={o.en}
                  type="button"
                  onClick={() => togglePick(o.en)}
                  className={`w-full px-3 py-3 rounded-xl text-base font-extrabold border-2 ${picked.includes(o.en) ? 'bg-red-600 border-red-600 text-white' : 'bg-red-50 border-red-300 text-red-800'}`}
                >
                  {picked.includes(o.en) ? '✓ ' : '🇬🇧 '}
                  {isAr ? o.ar : o.en} <span className="text-[11px] font-bold opacity-80">{tr('(our specialty)', '(تخصصنا)')}</span>
                </button>
              ))}
              <span className="block text-[11px] font-bold text-gray-500 pt-1">{tr('School support for other subjects', 'الدعم المدرسي لباقي المواد')}</span>
              <div className="flex flex-wrap gap-2">
                {subjectOptions.filter((o) => !/english/i.test(o.en)).map((o) => {
                  const on = picked.includes(o.en);
                  const relig = isReligion(o.en);
                  return (
                    <button
                      key={o.en}
                      type="button"
                      onClick={() => togglePick(o.en)}
                      className={`px-3 py-2 rounded-xl text-sm font-bold border-2 transition-colors ${on ? (relig ? 'bg-green-600 border-green-600 text-white' : 'bg-red-600 border-red-600 text-white') : relig ? 'bg-green-50 border-green-200 text-green-800' : 'bg-white border-gray-200 text-[#4A0D0D]'}`}
                    >
                      {on ? '✓ ' : ''}
                      {isAr ? o.ar : o.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {canPrice && (
              <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-3 space-y-2">
                <p className="text-xs font-bold text-gray-600">
                  {gradeName} · {countryName} · {group ? tr('small group, per student', 'مجموعة صغيرة، للطالب الواحد') : tr('private', 'فردي')}
                </p>
                {pickedRows.length === 0 ? (
                  <p className="text-sm font-bold text-red-700 text-center py-2">{tr('Tap a subject to see its price.', '{اضغط|اضغطي} على المادة ليظهر سعرها.')}</p>
                ) : (
                  <>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[11px] text-gray-500">
                          <th className="text-start p-1">{tr('Subject', 'المادة')}</th>
                          <th className="p-1">{tr('Lesson (60 min)', 'الحصة (60 دقيقة)')}</th>
                          <th className="p-1">{tr(`Package (${SL_PACKAGE_LESSONS})`, `الباقة (${SL_PACKAGE_LESSONS} حصص)`)}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pickedRows.map((r) => (
                          <tr key={r.o.en} className="border-t border-red-100">
                            <td className="p-1 font-bold text-[#4A0D0D]">{isAr ? r.o.ar : r.o.en}</td>
                            <td className="p-1 text-center font-extrabold text-red-700">{r.p ? priceLine(r.p.lesson) : '—'}</td>
                            <td className="p-1 text-center font-extrabold text-red-700">{r.p ? priceLine(fullOf(r)) : '—'}</td>
                          </tr>
                        ))}
                        {pickedRows.length > 1 && (
                          <tr className="border-t-2 border-red-300">
                            <td className="p-1 font-extrabold text-[#4A0D0D]">{tr('Total', 'المجموع')}</td>
                            <td className="p-1 text-center font-extrabold text-[#4A0D0D]">{priceLine(totLesson)}</td>
                            <td className="p-1 text-center font-extrabold text-[#4A0D0D]">{priceLine(totFull)}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    {multi ? (
                      <div className="rounded-xl bg-green-600 text-white text-center px-3 py-2">
                        <p className="text-xs font-bold">{tr('4 subjects or more: 15% off the full price for the first 3 months', '4 مواد أو أكثر: خصم 15% من السعر الأصلي لأول 3 أشهر')}</p>
                        <p className="text-lg font-extrabold">
                          <s className="opacity-70 text-sm">{priceLine(totFull)}</s> {priceLine(discPack)} <span className="text-xs font-bold">{tr('per month', 'شهريًا')}</span>
                        </p>
                        <p className="text-[10px] opacity-90">{tr('Instead of the 10% discount (discounts are not combined).', 'بدل خصم 10% (الخصمان لا يُجمعان).')}</p>
                      </div>
                    ) : (
                      <>
                        <div className="rounded-xl bg-green-600 text-white text-center px-3 py-2">
                          <p className="text-xs font-bold">{tr('New booking: 10% off the monthly package for the first 2 months', 'حجز جديد: خصم 10% على الباقة الشهرية لأول شهرين')}</p>
                          <p className="text-lg font-extrabold">
                            <s className="opacity-70 text-sm">{priceLine(totFull)}</s> {priceLine(totPack)} <span className="text-xs font-bold">{tr('per month', 'شهريًا')}</span>
                          </p>
                        </div>
                        <p className="text-[11px] font-bold text-[#4A0D0D] text-center bg-white rounded-lg border border-green-200 px-2 py-1">
                          {tr('Choose 4 subjects or more and get 15% off the full price for the first 3 months.', '{اختر|اختاري} 4 مواد أو أكثر {واحصل|واحصلي} على خصم 15% من السعر الأصلي لأول 3 أشهر.')}
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-700">{tr('Suitable days and times (tap the boxes)', 'الأيام والأوقات المناسبة ({اضغط|اضغطي} على المربعات)')}</span>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-center text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-[#4A0D0D] text-[#F3E5AB]">
                      <th className="p-1.5"></th>
                      {DAYS.map((d) => (
                        <th key={d.k} className="p-1.5 font-bold">{isAr ? d.short : d.enShort}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {HOURS.map((h) => (
                      <tr key={h} className="border-t border-gray-100">
                        <td className="p-1 font-bold text-gray-600 whitespace-nowrap">{hourLabel(h, isAr)}</td>
                        {DAYS.map((d) => {
                          const k = `${d.k}|${h}`;
                          const on = slots.includes(k);
                          return (
                            <td key={k} className="p-0.5">
                              <button type="button" onClick={() => toggleSlot(k)} aria-label={`${isAr ? d.ar : d.en} ${hourLabel(h, isAr)}`} className={`w-full h-7 rounded-md border ${on ? 'bg-red-600 border-red-600 text-white' : 'bg-white border-gray-200 hover:border-red-300'}`}>
                                {on ? '✓' : ''}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-gray-500">{tr('Times are in your local time.', 'الأوقات بتوقيت بلدك.')}</p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-700">{tr('Lessons per month (per subject)', 'عدد الحصص شهريًا (للمادة الواحدة)')}</span>
              <div className="grid grid-cols-4 gap-2">
                {[4, 8, 12, 16].map((n) => (
                  <button key={n} type="button" onClick={() => set('sessionsPerMonth', n)} className={`py-2 rounded-xl text-sm font-bold border-2 ${f.sessionsPerMonth === n ? 'bg-red-600 border-red-600 text-white' : 'bg-white border-gray-200 text-[#4A0D0D]'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-bold text-gray-700">{tr('Notes', 'ملاحظات')}</span>
              <textarea className={inp} rows={2} value={f.notes} onChange={(e) => set('notes', e.target.value)} maxLength={800} />
            </label>

            <div className="rounded-2xl border-2 border-red-200 bg-red-50/50 p-3 space-y-2">
              <label className="flex items-start gap-2 text-sm font-bold text-[#4A0D0D] cursor-pointer">
                <input type="checkbox" className="mt-1 w-4 h-4 accent-red-600" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span>{tr('I agree to all the terms and commit fully to the lesson times.', 'أوافق على جميع الشروط وألتزم التزامًا تامًا بمواعيد الحصص.')}</span>
              </label>
              {terms && (
                <button onClick={() => setShowTerms((v) => !v)} className="text-xs font-bold text-red-700 underline">
                  {showTerms ? tr('Hide the terms', 'إخفاء الشروط') : tr('Read the terms', 'قراءة الشروط')}
                </button>
              )}
              {showTerms && <div className="text-xs text-gray-700 leading-loose whitespace-pre-line max-h-60 overflow-y-auto">{terms}</div>}
            </div>

            {err && <p className="text-sm font-bold text-red-700">{err}</p>}

            <button onClick={submit} disabled={busy} className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {tr('Send the booking', 'إرسال الحجز')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
