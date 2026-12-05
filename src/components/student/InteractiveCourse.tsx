import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { courseProgressService } from '../../services/courseProgressService';

const VER = Date.now().toString(36);

// مقرر تفاعلي (صفحة مستقلة داخل المنصة): يُفتح باسم الطالب من حسابه، ونجومه تُحفظ في حسابه
export const InteractiveCourse: React.FC<{ courseId: string; src: string; uid?: string; name: string; isAr: boolean; title: string }> = ({ courseId, src, uid, name, isAr, title }) => {
  const ref = useRef<HTMLIFrameElement | null>(null);
  // على الهاتف يُفتح المقرر بملء الشاشة مباشرة حتى يظهر واضحًا وكاملًا
  const [full, setFull] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const starsRef = useRef(0);
  const saveT = useRef<number | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    const send = () =>
      ref.current?.contentWindow?.postMessage({ src: 'ezplat', type: 'init', name, stars: starsRef.current }, window.location.origin);
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow) return;
      const d: any = e.data || {};
      if (d.src !== 'ezg4') return;
      if (d.type === 'ready') send();
      if (d.type === 'stars' && uid) {
        starsRef.current = Number(d.stars) || 0;
        window.clearTimeout(saveT.current);
        saveT.current = window.setTimeout(() => courseProgressService.setStars(uid, courseId, starsRef.current).catch(() => undefined), 800);
      }
    };
    window.addEventListener('message', onMsg);
    if (uid)
      courseProgressService
        .getStars(uid, courseId)
        .then((n) => {
          if (!alive) return;
          starsRef.current = n;
          send();
        })
        .catch(() => undefined);
    return () => {
      alive = false;
      window.removeEventListener('message', onMsg);
      if (uid && saveT.current) {
        window.clearTimeout(saveT.current);
        courseProgressService.setStars(uid, courseId, starsRef.current).catch(() => undefined);
      }
    };
  }, [uid, courseId, name]);

  return (
    <div className={full ? 'fixed inset-0 z-[90] h-[100dvh] bg-[#0b1026] flex flex-col' : 'space-y-3'}>
      <div className={`flex items-center justify-between gap-2 ${full ? 'px-3 py-2' : ''}`}>
        <h3 className={`font-bold text-sm sm:text-lg truncate min-w-0 ${full ? 'text-white' : 'text-[#0A192F]'}`}>{title}</h3>
        <button
          onClick={() => setFull((f) => !f)}
          className="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5 border border-[#D4AF37]/50"
        >
          {full ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          {full ? (isAr ? 'تصغير' : 'Exit full screen') : isAr ? 'ملء الشاشة' : 'Full screen'}
        </button>
      </div>
      <iframe
        ref={ref}
        src={`${src}?v=${VER}`}
        title={title}
        allow="autoplay; fullscreen"
        className={full ? 'flex-1 w-full border-0' : 'w-full rounded-2xl border border-gray-200'}
        style={full ? undefined : { height: 'calc(100dvh - 110px)', minHeight: 520 }}
      />
    </div>
  );
};
