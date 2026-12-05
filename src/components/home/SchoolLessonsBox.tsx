import React from 'react';
import { GraduationCap, Gamepad2, ClipboardCheck, BarChart3, ChevronLeft, ChevronRight, School, Sparkles } from 'lucide-react';
import { useSchoolLessons } from '../../hooks/useSchoolLessons';

export const SL_SERVICES = [
  { icon: GraduationCap, ar: 'معلمون ومعلمات متخصصون', en: 'Specialist male & female teachers' },
  { icon: Gamepad2, ar: 'ألعاب تفاعلية', en: 'Interactive games' },
  { icon: ClipboardCheck, ar: 'متابعة على المنصة', en: 'Follow-up on the platform' },
  { icon: BarChart3, ar: 'تقارير لولي الأمر', en: 'Reports for parents' }
];

// السعر يبدأ من (للحصة، للمادة الواحدة) وما يعادله بعملات الخليج
export const SL_FROM_USD = 20;
export const SL_FROM_LOCAL: { ar: string; en: string }[] = [
  { ar: '75 ريالًا سعوديًا', en: 'SAR 75' },
  { ar: '73 درهمًا إماراتيًا', en: 'AED 73' },
  { ar: '73 ريالًا قطريًا', en: 'QAR 73' },
  { ar: '6 دنانير كويتية تقريبًا', en: 'about KWD 6' },
  { ar: '7.5 دنانير بحرينية', en: 'BHD 7.5' },
  { ar: '7.7 ريالات عُمانية', en: 'OMR 7.7' }
];
export const SL_MAIN_AR = 'اللغة الإنجليزية لكل المناهج الخليجية والدولية';
export const SL_MAIN_EN = 'English for every Gulf and international curriculum';
export const SL_SUPPORT_AR = 'ودعم مدرسي لباقي المواد: الرياضيات، العلوم، اللغة العربية، القرآن الكريم والتربية الإسلامية';
export const SL_SUPPORT_EN = 'Plus school support for other subjects: Maths, Science, Arabic, Holy Quran and Islamic studies';
export const SL_TRIAL_AR = 'حصة تجريبية مجانية مدتها 20 دقيقة لتحديد مستوى الطالب واختيار أنسب طريقة لتدريسه';
export const SL_TRIAL_EN = 'A free 20-minute trial lesson to assess the student’s level and choose the best way to teach them';
export const SL_HYPE_AR = 'منهج أبنائك كما هو في مدرستهم… لكن بطريقة تجعلهم يحبون الدراسة!';
export const SL_HYPE_EN = "Your child's school curriculum, exactly as it is… taught in a way that makes them love studying!";
export const SL_TEACHERS_AR = 'معلمون ومعلمات متخصصون في كل مادة، بجودة تعليم عالية، حصص فردية ومجموعات صغيرة';
export const SL_RELIGION_AR = 'والقرآن الكريم والتربية الإسلامية بسعر خاص أقل';
export const SL_RELIGION_EN = 'Holy Quran and Islamic studies at a special lower price';
export const SL_TEACHERS_EN = 'Specialist male and female teachers for every subject, high-quality teaching, private lessons and small groups';

// مربع «المناهج الدراسية» الظاهر دائمًا: المناهج والخدمات، وكل منهج يفتح صفحته
export const SchoolLessonsBox: React.FC<{ isAr: boolean; navigate: (r: string) => void; compact?: boolean }> = ({ isAr, navigate, compact }) => {
  const { config, active } = useSchoolLessons();
  if (!config || active.length === 0) return null;
  const Arrow = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className={`rounded-3xl border-2 border-red-600 bg-white shadow-[0_0_30px_rgba(220,38,38,0.18)] overflow-hidden ${compact ? '' : 'max-w-6xl mx-auto'}`} dir={isAr ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-700 text-white px-5 py-3 flex items-center justify-between gap-3 flex-wrap">
        <span className="flex items-center gap-2 font-bold text-lg">
          <School className="w-5 h-5" />
          {isAr ? 'المناهج الدراسية' : 'School curricula'}
        </span>
        <button onClick={() => navigate('school-lessons')} className="px-3 py-1.5 rounded-xl bg-white text-red-700 text-xs font-bold flex items-center gap-1 hover:bg-red-50">
          {isAr ? 'التفاصيل والأسعار' : 'Details & prices'}
          <Arrow className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {(isAr ? config.sloganAr : config.sloganEn) && (
          <p className="text-center font-extrabold text-[#0A192F] text-base sm:text-lg leading-relaxed">
            {isAr ? config.sloganAr : config.sloganEn}
          </p>
        )}

        <div className="text-center space-y-1">
          <p className="font-extrabold text-[#0A192F] text-lg sm:text-xl">🇬🇧 {isAr ? SL_MAIN_AR : SL_MAIN_EN}</p>
          <p className="text-xs sm:text-sm text-gray-600">{isAr ? SL_SUPPORT_AR : SL_SUPPORT_EN}</p>
        </div>

        <p className="text-center font-bold text-red-700 text-sm sm:text-base flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 shrink-0" />
          {isAr ? SL_HYPE_AR : SL_HYPE_EN}
        </p>

        <div className="flex flex-wrap gap-2 justify-center">
          {active.map((c) => (
            <button
              key={c.id}
              onClick={() => navigate(`school-lessons/${c.id}`)}
              className="px-3.5 py-2 rounded-xl text-sm font-bold border-2 border-red-200 bg-red-50 text-red-800 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
            >
              {isAr ? c.nameAr : c.nameEn}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-center">
          <p className="font-extrabold text-[#0A192F] text-base">
            {isAr ? `الأسعار تبدأ من ${SL_FROM_USD} دولارًا للحصة` : `Prices start from $${SL_FROM_USD} per lesson`}
            <span className="text-xs font-bold text-gray-600"> {isAr ? '(للمادة الواحدة) أو ما يعادلها بعملة بلدك' : '(one subject), or the equivalent in your currency'}</span>
          </p>
          <p className="mt-2 rounded-xl bg-red-600 text-white font-extrabold text-sm sm:text-base px-3 py-2">🎁 {isAr ? SL_TRIAL_AR : SL_TRIAL_EN}</p>
          <p className="text-xs text-gray-600 mt-1">{isAr ? SL_TEACHERS_AR : SL_TEACHERS_EN}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SL_SERVICES.map((s) => (
            <div key={s.en} className="flex items-center gap-2 rounded-xl bg-[#FAF8F5] border border-[#D4AF37]/40 px-3 py-2 text-xs font-bold text-[#0A192F]">
              <s.icon className="w-4 h-4 text-red-600 shrink-0" />
              <span>{isAr ? s.ar : s.en}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
