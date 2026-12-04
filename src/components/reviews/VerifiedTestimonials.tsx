import React, { useEffect, useState } from 'react';
import { Star, BadgeCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { studentHubService } from '../../services/studentHubService';
import { DeckCarousel } from '../common/DeckCarousel';

// آراء الطلاب المكتوبة التي وافقت عليها الإدارة، مع علامة «تقييم موثّق» لمن كتبها طالب مشترك
// only: «students» آراء الطلاب المشتركين، «workshop» آراء متدربي الورش (تنشرها الإدارة)
export const VerifiedTestimonials: React.FC<{ limit?: number; title?: boolean; onMore?: () => void; only?: 'students' | 'workshop' | 'all'; plain?: boolean; swipe?: boolean }> = ({ limit, title = false, onMore, only = 'students', plain = false, swipe = false }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    studentHubService
      .getApprovedTestimonials()
      .then((all) => {
        const list = only === 'all' ? all : all.filter((x) => (only === 'workshop' ? x.source === 'workshop' : x.source !== 'workshop'));
        setItems(limit ? list.slice(0, limit) : list);
      })
      .catch((err) => console.error('Error loading testimonials:', err));
  }, [limit, only]);

  if (!items.length) return null;
  const Wrap = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">{children}</div>;
  const stars = (r: number, size = 'w-4 h-4') =>
    [1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${size} ${n <= (r || 0) ? 'text-[#D4AF37] fill-current' : 'text-white/20'}`} />);

  return (
    <div className={`${plain ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'} py-10 space-y-6`} dir={isAr ? 'rtl' : 'ltr'}>
      {title && (
        <div className="text-center space-y-1">
          <h2 className="font-serif-luxury font-bold text-2xl sm:text-3xl text-[#0A192F]">
            {only === 'students' ? (isAr ? 'ماذا يقول طلابنا' : 'What our students say') : isAr ? 'ماذا يقول متدربونا' : 'What our trainees say'}
          </h2>
          <p className="text-sm text-gray-500">
            {only === 'all'
              ? isAr
                ? 'آراء مكتوبة من داخل المنصة: طلابنا وحضور ورشاتنا'
                : 'Written reviews from inside the platform: our students and workshop attendees'
              : only === 'workshop'
              ? isAr
                ? 'آراء حقيقية من حضور ورشات الأكاديمية'
                : 'Real reviews from our workshop attendees'
              : isAr
              ? 'تقييمات حقيقية من طلاب مشتركين في الأكاديمية'
              : 'Real reviews from enrolled academy students'}
          </p>
        </div>
      )}
      {swipe ? (
        <DeckCarousel
          count={items.length}
          ar={isAr}
          height={(w, wide) => (wide ? Math.round(w * 0.78) : Math.round(w * 1.05))}
          render={(i) => {
            const w = items[i];
            return (
              <div className="h-full p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">{stars(w.rating, 'w-5 h-5')}</div>
                  {w.studentId ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-300/40 text-emerald-200 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      {isAr ? 'طالب مشترك' : 'Enrolled student'}
                    </span>
                  ) : w.source === 'workshop' ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#0A192F] text-[10px] font-bold whitespace-nowrap">{isAr ? 'متدرب ورشة' : 'Workshop trainee'}</span>
                  ) : null}
                </div>
                <p className="flex-1 min-h-0 overflow-y-auto text-[15px] sm:text-base text-white leading-relaxed whitespace-pre-line" dir="auto">
                  «{(isAr ? w.quoteAr : w.quoteEn) || w.quoteAr || w.quoteEn}»
                </p>
                <div className="pt-3 border-t border-[#D4AF37]/30">
                  <p className="font-bold text-[#F3E5AB]">
                    {(isAr ? w.studentNameAr : w.studentNameEn) || w.studentNameAr}
                    {w.country ? <span className="font-normal text-gray-300"> – {w.country}</span> : null}
                  </p>
                  {(isAr ? w.roleAr : w.roleEn) && <p className="text-[11px] text-gray-400 mt-0.5">{isAr ? w.roleAr : w.roleEn}</p>}
                </div>
              </div>
            );
          }}
        />
      ) : (
      <Wrap>
        {items.map((w) => (
          <div key={w.id} className="h-full bg-white rounded-3xl p-6 border border-[#D4AF37]/30 shadow-sm space-y-3 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={`w-4 h-4 ${n <= (w.rating || 0) ? 'text-[#D4AF37] fill-current' : 'text-gray-200'}`} />
                ))}
              </div>
              {w.studentId && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  {isAr ? 'تقييم موثّق من طالب مشترك' : 'Verified review from an enrolled student'}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line flex-1">
              {(isAr ? w.quoteAr : w.quoteEn) || w.quoteAr || w.quoteEn}
            </p>
            <div className="text-xs font-bold text-[#0A192F]">
              {(isAr ? w.studentNameAr : w.studentNameEn) || w.studentNameAr}
              {w.country ? <span className="text-gray-500 font-normal"> – {w.country}</span> : null}
              {w.level ? <span className="text-gray-400 font-normal"> • {w.level}</span> : null}
              {w.source === 'workshop' && (isAr ? w.roleAr : w.roleEn) ? (
                <span className="block text-[11px] font-normal text-[#AA820A] mt-0.5">{isAr ? w.roleAr : w.roleEn}</span>
              ) : null}
            </div>
          </div>
        ))}
      </Wrap>
      )}
      {onMore && (
        <div className="text-center">
          <button onClick={onMore} className="px-5 py-2.5 rounded-xl border-2 border-[#D4AF37] text-[#0A192F] text-sm font-bold hover:bg-[#D4AF37]/10">
            {isAr ? 'عرض كل الآراء' : 'See all reviews'}
          </button>
        </div>
      )}
    </div>
  );
};
