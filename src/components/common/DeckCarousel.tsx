import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// عرض بطاقات مثل «مميزات وفوائد الأكاديمية»: بطاقة في الوسط وجزء من جارتيها، تُسحب بالإصبع أو بالأسهم
export const DeckCarousel: React.FC<{
  count: number;
  ar: boolean;
  height: (w: number, wide: boolean) => number;
  render: (i: number, active: boolean) => React.ReactNode;
  onActiveClick?: (i: number) => void;
}> = ({ count, ar, height, render, onActiveClick }) => {
  const n = count;
  const [idx, setIdx] = useState(0);
  const [w, setW] = useState(320);
  const [wide, setWide] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const fit = () => {
      const big = window.innerWidth >= 768;
      setWide(big);
      setW(big ? 420 : Math.min(330, Math.round(window.innerWidth * 0.74)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    if (idx >= n) setIdx(0);
  }, [n, idx]);

  if (!n) return null;
  const go = (to: number) => setIdx(((to % n) + n) % n);
  const next = () => go(idx + 1);
  const prev = () => go(idx - 1);
  const rel = (i: number) => {
    let d = (i - idx) % n;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };
  const H = height(w, wide);
  const gap = 18;
  const PrevIcon = ar ? ChevronRight : ChevronLeft;
  const NextIcon = ar ? ChevronLeft : ChevronRight;

  return (
    <div dir={ar ? 'rtl' : 'ltr'}>
      <div
        className="relative mx-auto select-none overflow-hidden"
        style={{ height: H + 20 }}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const s = touch.current;
          touch.current = null;
          if (!s) return;
          const dx = e.changedTouches[0].clientX - s.x;
          const dy = e.changedTouches[0].clientY - s.y;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
          if ((dx > 0) === ar) next();
          else prev();
        }}
      >
        {Array.from({ length: n }, (_, i) => {
          const d = rel(i);
          const visible = Math.abs(d) <= 1;
          const active = d === 0;
          const x = d * (w + gap) * (ar ? -1 : 1);
          return (
            <div
              key={i}
              onClick={() => (active ? onActiveClick?.(i) : visible && go(i))}
              className={`absolute top-0 rounded-3xl overflow-hidden border-2 shadow-2xl text-white bg-gradient-to-br from-[#0A192F] via-[#102445] to-[#0A192F] transition-all duration-500 ${
                active ? 'border-[#D4AF37]' : 'border-[#D4AF37]/40 cursor-pointer'
              } ${active && onActiveClick ? 'cursor-zoom-in' : ''}`}
              style={{
                width: w,
                height: H,
                left: '50%',
                transform: `translateX(calc(-50% + ${x}px)) scale(${active ? 1 : 0.9})`,
                opacity: visible ? (active ? 1 : 0.55) : 0,
                zIndex: active ? 3 : visible ? 2 : 1,
                pointerEvents: visible ? 'auto' : 'none'
              }}
            >
              {render(i, active)}
            </div>
          );
        })}
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={ar ? 'السابق' : 'Previous'}
              className="absolute z-10 w-11 h-11 rounded-full bg-white text-[#0A192F] shadow-xl border border-[#D4AF37]/50 flex items-center justify-center hover:bg-[#D4AF37] transition-colors"
              style={{ top: Math.round(H / 2) - 22, [ar ? 'right' : 'left']: `max(4px, calc(50% - ${w / 2 + 22}px))` }}
            >
              <PrevIcon className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={ar ? 'التالي' : 'Next'}
              className="absolute z-10 w-11 h-11 rounded-full bg-white text-[#0A192F] shadow-xl border border-[#D4AF37]/50 flex items-center justify-center hover:bg-[#D4AF37] transition-colors"
              style={{ top: Math.round(H / 2) - 22, [ar ? 'left' : 'right']: `max(4px, calc(50% - ${w / 2 + 22}px))` }}
            >
              <NextIcon className="w-6 h-6" />
            </button>
          </>
        )}
      </div>
      {n > 1 && (
        // عدّاد بدل النقاط (النقاط كانت تملأ الشاشة مع كثرة التقييمات)
        <div className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-[#0A192F]" dir={ar ? 'rtl' : 'ltr'}>
          <span className="px-4 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50">
            {ar ? `${idx + 1} من ${n}` : `${idx + 1} of ${n}`}
          </span>
          <span className="text-xs font-normal text-gray-500">{ar ? `عدد التقييمات: ${n}` : `${n} reviews`}</span>
        </div>
      )}
    </div>
  );
};
