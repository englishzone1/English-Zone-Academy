import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { studentHubService } from '../../services/studentHubService';
import { listPublicWorkshopReviews } from '../../services/workshopReviewsService';

// آراء حضور الورش السابقة (التي نشرتها الإدارة) في صفحة تسجيل الورشة
export const WorkshopReviewsStrip: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    // من مشروع الفعاليات أولًا (لا يستهلك حصة المنصة)، وإن كان فارغًا فمن المنصة
    listPublicWorkshopReviews()
      .then((l) => (l.length ? l : studentHubService.getApprovedTestimonials()))
      .then((l: any[]) => setItems(l.filter((x) => x.source === 'workshop' && x.isApproved !== false).slice(0, 8)))
      .catch(() => {});
  }, []);
  if (!items.length) return null;

  return (
    <div className="relative z-10 max-w-5xl mx-auto mt-8 space-y-3" dir="rtl">
      <h2 className="text-center text-xl font-extrabold text-[var(--ink)]">ماذا قال حضور ورشاتنا السابقة؟</h2>
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
        {items.map((w) => (
          <div key={w.id} className="snap-start shrink-0 w-[260px] sm:w-[300px] bg-[var(--card)] backdrop-blur-md rounded-2xl p-4 border border-[var(--line)] shadow-lg space-y-2 flex flex-col">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={`w-4 h-4 ${n <= (w.rating || 0) ? 'text-[#D4AF37] fill-current' : 'text-gray-300'}`} />
              ))}
            </div>
            <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line flex-1" dir="auto">
              {w.quoteAr || w.quoteEn}
            </p>
            <p className="text-xs font-bold text-[var(--ink)]">
              {w.studentNameAr}
              {w.country ? <span className="font-normal text-[var(--muted)]"> – {w.country}</span> : null}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
