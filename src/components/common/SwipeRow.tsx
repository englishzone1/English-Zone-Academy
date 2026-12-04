import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// شريط عرضي يُسحب بالإصبع (ومع أسهم على الكمبيوتر): ثلاث بطاقات ظاهرة على الشاشة الكبيرة
export const SwipeRow: React.FC<{ dir: 'rtl' | 'ltr'; children: React.ReactNode; itemClass?: string }> = ({ dir, children, itemClass }) => {
  const ref = useRef<HTMLDivElement>(null);
  const move = (forward: boolean) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = (card?.offsetWidth || el.clientWidth) + 20;
    const sign = dir === 'rtl' ? -1 : 1;
    el.scrollBy({ left: (forward ? step : -step) * sign, behavior: 'smooth' });
  };
  const Prev = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const Next = dir === 'rtl' ? ChevronLeft : ChevronRight;
  const items = React.Children.toArray(children);

  return (
    <div className="relative" dir={dir}>
      <div ref={ref} className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 px-1 [scrollbar-width:thin]">
        {items.map((c, i) => (
          <div key={i} className={`snap-start shrink-0 ${itemClass || 'w-[85%] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]'}`}>
            {c}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="hidden sm:flex justify-center gap-3 mt-2">
          <button type="button" onClick={() => move(false)} aria-label={dir === 'rtl' ? 'السابق' : 'Previous'} className="w-11 h-11 rounded-full bg-white text-[#0A192F] shadow-lg border border-[#D4AF37]/50 flex items-center justify-center hover:bg-[#D4AF37] transition-colors">
            <Prev className="w-6 h-6" />
          </button>
          <button type="button" onClick={() => move(true)} aria-label={dir === 'rtl' ? 'التالي' : 'Next'} className="w-11 h-11 rounded-full bg-white text-[#0A192F] shadow-lg border border-[#D4AF37]/50 flex items-center justify-center hover:bg-[#D4AF37] transition-colors">
            <Next className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
};
