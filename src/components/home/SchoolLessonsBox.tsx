import React from 'react';
import { GraduationCap, Gamepad2, ClipboardCheck, BarChart3, ChevronLeft, ChevronRight, School } from 'lucide-react';
import { useSchoolLessons } from '../../hooks/useSchoolLessons';

export const SL_SERVICES = [
  { icon: GraduationCap, ar: 'دروس خصوصية', en: 'Private lessons' },
  { icon: Gamepad2, ar: 'ألعاب تفاعلية', en: 'Interactive games' },
  { icon: ClipboardCheck, ar: 'متابعة على المنصة', en: 'Follow-up on the platform' },
  { icon: BarChart3, ar: 'تقارير لولي الأمر', en: 'Reports for parents' }
];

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
