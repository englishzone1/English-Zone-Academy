import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from 'lucide-react';
import { bookPageSrc } from '../services/curriculumService';
import { useLanguage } from '../context/LanguageContext';

// بيانات الكتاب في الرابط نفسه: #/book/<base64>
export interface BookLink {
  f: string; // مجلد الصور
  c: number; // عدد الصفحات
  t: string; // العنوان
  p?: string; // رابط PDF
  n?: number; // الصفحة الحالية
  x?: number[]; // صفحات بلا روابط تواصل
}
export const bookRoute = (b: BookLink) => 'book/' + btoa(unescape(encodeURIComponent(JSON.stringify(b)))).replace(/=+$/, '');
const parse = (s: string): BookLink | null => {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(s))));
  } catch {
    return null;
  }
};

// صفحة الكتاب الكاملة: تُفتح في نافذة منفصلة وتُقرأ ككتاب عادي (صفحتان متقابلتان على الشاشة العريضة)
export const BookPage: React.FC<{ data: string; navigate: (r: string) => void }> = ({ data, navigate }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const b = parse(data);
  const img = (folder: string, n: number) => `${bookPageSrc(folder, n, b?.x)}?v=2`;
  const [wide, setWide] = useState(() => window.innerWidth > window.innerHeight * 1.05 && window.innerWidth >= 900);
  const [page, setPage] = useState(() => Math.min(b?.c || 1, Math.max(1, b?.n || 1)));
  const [zoom, setZoom] = useState(1);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const r = () => setWide(window.innerWidth > window.innerHeight * 1.05 && window.innerWidth >= 900);
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);
  useEffect(() => {
    if (b) document.title = b.t;
    try {
      if (b) localStorage.setItem(`ez_book_page_${b.f}`, String(page));
    } catch {
      /* ignore */
    }
  }, [page]);

  const count = b?.c || 1;
  // الصفحة الأولى (الغلاف) وحدها، ثم صفحتان متقابلتان
  const left = wide ? (page === 1 ? 1 : page % 2 === 0 ? page : page - 1) : page;
  const right = wide && left > 1 && left + 1 <= count ? left + 1 : 0;
  const step = wide && left > 1 ? 2 : 1;
  const go = (dir: 1 | -1) => {
    setZoom(1);
    if (dir > 0) setPage(Math.min(count, wide ? (left === 1 ? 2 : left + 2) : page + 1));
    else setPage(Math.max(1, wide ? (left <= 2 ? 1 : left - 2) : page - 1));
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  useEffect(() => {
    // تحميل الصفحات التالية مسبقًا
    if (b) [left + step, left + step + 1].forEach((n) => n <= count && (new Image().src = img(b.f, n)));
  }, [left]);

  if (!b) return <p className="p-10 text-center text-gray-500">{tr('The book link is not valid.', 'رابط الكتاب غير صحيح.')}</p>;
  const close = () => {
    window.close();
    setTimeout(() => navigate('portal'), 150);
  };
  const bar = 'px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5';
  const pageImg = (n: number) => (
    <img
      key={n}
      src={img(b.f, n)}
      alt={`${b.t} – ${n}`}
      draggable={false}
      className="select-none bg-white shadow-2xl"
      style={zoom === 1 ? { maxHeight: 'calc(100vh - 120px)', maxWidth: wide && right ? '48vw' : '96vw', width: 'auto', height: 'auto' } : { width: wide && right ? `${48 * zoom}vw` : `${96 * zoom}vw`, maxWidth: 'none' }}
    />
  );

  return (
    <div className="fixed inset-0 bg-[#0b1220] flex flex-col" dir="ltr">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-[#0A192F] border-b border-[#D4AF37]/40">
        <button onClick={close} className={`${bar} bg-white/10 text-[#F3E5AB]`} title={tr('Close', 'إغلاق')}>
          <X className="w-4 h-4" />
        </button>
        <span className="text-[#F3E5AB] text-sm font-bold truncate max-w-[40vw] min-w-0">📖 {b.t}</span>
        <span className="text-gray-300 text-xs font-bold flex items-center gap-1 ms-auto">
          <input type="number" min={1} max={count} value={page} onChange={(e) => setPage(Math.min(count, Math.max(1, Number(e.target.value) || 1)))} className="w-14 px-1 py-1 rounded bg-white text-[#0A192F] text-center" />
          / {count}
        </span>
        <button onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1} className={`${bar} bg-white/10 text-[#F3E5AB] disabled:opacity-40`} title={tr('Zoom out', 'تصغير')}>
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={() => setZoom((z) => Math.min(3, z + 0.5))} className={`${bar} bg-white/10 text-[#F3E5AB]`} title={tr('Zoom in', 'تكبير')}>
          <ZoomIn className="w-4 h-4" />
        </button>
        {b.p && (
          <a href={b.p} download target="_blank" rel="noopener noreferrer" className={`${bar} bg-[#D4AF37] text-[#0A192F]`}>
            <Download className="w-4 h-4" />
            {tr('Download PDF', 'تحميل الكتاب PDF')}
          </a>
        )}
      </div>

      <div
        className={`flex-1 overflow-auto flex ${zoom === 1 ? 'items-center justify-center' : 'items-start justify-start'} gap-1 p-2`}
        onTouchStart={(e) => (touch.current = zoom === 1 ? e.touches[0].clientX : null)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
        }}
      >
        {pageImg(left)}
        {right ? pageImg(right) : null}
      </div>

      <button onClick={() => go(-1)} disabled={page <= 1} className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0A192F]/80 border border-[#D4AF37]/60 text-[#F3E5AB] flex items-center justify-center disabled:opacity-30" title={tr('Previous', 'السابقة')}>
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button onClick={() => go(1)} disabled={(right || left) >= count} className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0A192F]/80 border border-[#D4AF37]/60 text-[#F3E5AB] flex items-center justify-center disabled:opacity-30" title={tr('Next', 'التالية')}>
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  );
};
