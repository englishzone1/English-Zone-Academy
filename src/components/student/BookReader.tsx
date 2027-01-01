import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Maximize2, X } from 'lucide-react';
import { bookRoute } from '../../pages/BookPage';
import { bookPageSrc } from '../../services/curriculumService';

interface Props {
  folder: string; // e.g. /curriculum/ef5-a1/books/<token>/stage1
  count: number;
  title: string;
  pdf?: string;
  plain?: number[]; // صفحات تُعرض بنسختها التي بلا روابط تواصل
  isAr: boolean;
  onClose: () => void;
}

// قارئ الكتاب داخل الموقع: صفحة بصفحة (صور)، يعمل على كل الهواتف دون عارض PDF
export const BookReader: React.FC<Props> = ({ folder, count, title, pdf, plain, isAr, onClose }) => {
  const src = (f: string, n: number) => `${bookPageSrc(f, n, plain)}?v=4`;
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const key = `ez_book_page_${folder}`;
  const [page, setPage] = useState(() => {
    try {
      const n = Number(localStorage.getItem(key));
      return n >= 1 && n <= count ? n : 1;
    } catch {
      return 1;
    }
  });
  const [loading, setLoading] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  const go = (n: number) => {
    const p = Math.min(count, Math.max(1, n));
    if (p === page) return;
    setLoading(true);
    setPage(p);
    box.current?.scrollTo({ top: 0 });
  };

  useEffect(() => {
    try {
      localStorage.setItem(key, String(page));
    } catch {
      /* ignore */
    }
    // تحميل الصفحة التالية مسبقًا
    if (page < count) new Image().src = src(folder, page + 1);
  }, [page, folder, count, key]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(isAr ? page - 1 : page + 1);
      if (e.key === 'ArrowLeft') go(isAr ? page + 1 : page - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // فتح الكتاب في صفحة منفصلة بحجم كامل (ككتاب عادي)
  const openBig = () => {
    const url = `${window.location.origin}${window.location.pathname}#/${bookRoute({ f: folder, c: count, t: title, p: pdf, n: page, ...(plain ? { x: plain } : {}) })}`;
    const w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
  };

  const btn = 'px-3 py-1.5 rounded-lg text-[11px] font-bold';
  return (
    <div id="book-reader" className="rounded-2xl border-2 border-[#D4AF37] bg-[#0A192F] p-2 sm:p-3 space-y-2">
      <div className="flex items-center justify-between text-[#F3E5AB] text-xs font-bold gap-2">
        <span className="truncate min-w-0">📖 {title}</span>
        <button onClick={onClose} title={tr('Close', 'إغلاق')}>
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={box}
        className="relative bg-white rounded-xl overflow-hidden flex items-center justify-center py-2"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 60) go(dx < 0 ? page + 1 : page - 1);
        }}
      >
        <button onClick={openBig} title={tr('Open the book full size', 'فتح الكتاب بحجم كامل')} className="absolute top-2 end-2 z-10 w-9 h-9 rounded-full bg-[#0A192F]/85 text-[#F3E5AB] border border-[#D4AF37] flex items-center justify-center shadow">
          <Maximize2 className="w-4 h-4" />
        </button>
        {loading && <p className="absolute inset-x-0 top-6 text-center text-xs text-gray-400">{tr('Loading page…', 'جارٍ تحميل الصفحة…')}</p>}
        <img
          key={page}
          src={src(folder, page)}
          alt={`${title} – ${page}`}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
          onClick={openBig}
          style={{ maxHeight: '62vh', maxWidth: '100%', width: 'auto', height: 'auto' }}
          className="block mx-auto select-none cursor-zoom-in shadow"
          draggable={false}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2" dir="ltr">
        <button onClick={() => go(page - 1)} disabled={page <= 1} className={`${btn} bg-white text-[#0A192F] disabled:opacity-40 flex items-center`}>
          <ChevronLeft className="w-4 h-4" />
          {tr('Previous', 'السابقة')}
        </button>
        <span className="text-[#F3E5AB] text-xs font-bold flex items-center gap-1">
          <input
            type="number"
            min={1}
            max={count}
            value={page}
            onChange={(e) => go(Number(e.target.value) || 1)}
            className="w-14 px-1 py-1 rounded bg-white text-[#0A192F] text-center"
          />
          / {count}
        </span>
        <button onClick={() => go(page + 1)} disabled={page >= count} className={`${btn} bg-white text-[#0A192F] disabled:opacity-40 flex items-center`}>
          {tr('Next', 'التالية')}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button onClick={openBig} className="px-4 py-3 rounded-xl bg-white text-[#0A192F] text-sm font-bold flex items-center justify-center gap-2">
          <Maximize2 className="w-4 h-4" />
          {tr('Open the book full size', 'فتح الكتاب بحجم كامل')}
        </button>
        {pdf && (
          <a href={pdf} download target="_blank" rel="noopener noreferrer" className="px-4 py-3 rounded-xl bg-[#D4AF37] text-[#0A192F] text-sm font-bold flex items-center justify-center gap-2 shadow">
            <Download className="w-5 h-5" />
            {tr('Download the book (PDF)', 'تحميل الكتاب كاملًا PDF')}
          </a>
        )}
      </div>
    </div>
  );
};
