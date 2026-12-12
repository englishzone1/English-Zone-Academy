import React, { useEffect, useState } from 'react';
import { msUntilQuotaReset, resetTimeMecca } from '../../utils/quota';
import { EnglishZoneEmblem } from './Logo';

const pad = (n: number) => String(n).padStart(2, '0');

// رسالة «ضغط كبير على المنصة» مع عدّاد تنازلي حتى تتجدد الحصة، ثم تُعاد تحميل الصفحة وحدها
export const QuotaNotice: React.FC<{ isAr: boolean; compact?: boolean }> = ({ isAr, compact }) => {
  const [left, setLeft] = useState(() => msUntilQuotaReset());
  useEffect(() => {
    let last = msUntilQuotaReset();
    const t = setInterval(() => {
      const ms = msUntilQuotaReset();
      // وصل العدّاد إلى الصفر (بدأ يوم جديد): نعيد تحميل الصفحة مرة واحدة بعد ثوانٍ
      if (ms > last) {
        clearInterval(t);
        setLeft(0);
        setTimeout(() => window.location.reload(), 15000);
        return;
      }
      last = ms;
      setLeft(ms);
    }, 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor(left / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const box = (v: number, label: string) => (
    <div className="flex flex-col items-center min-w-[64px] px-2 py-2 rounded-2xl bg-[#0A192F] text-[#F3E5AB]">
      <span className="text-2xl font-extrabold tabular-nums" dir="ltr">{pad(v)}</span>
      <span className="text-[10px] opacity-80">{label}</span>
    </div>
  );
  const card = (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#D4AF37]/40 shadow-2xl max-w-lg w-full text-center space-y-4" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="flex justify-center">
        <EnglishZoneEmblem sizeClass="w-16 h-16" glow={true} />
      </div>
      <h2 className="font-bold text-xl text-[#0A192F]">{isAr ? 'يوجد ضغط كبير على المنصة حاليًا 🙏' : 'The platform is very busy right now 🙏'}</h2>
      <p className="text-sm text-gray-600 leading-relaxed">
        {isAr
          ? 'بسبب الإقبال الكبير توقفت المنصة مؤقتًا. حسابك وبياناتك محفوظة.'
          : 'Because of very high demand, the platform has paused for a while. Your account and data are safe.'}
      </p>
      <p className="text-sm font-bold text-[#0A192F]">
        {isAr ? `ستعود المنصة للعمل الساعة ${resetTimeMecca(true)} بتوقيت مكة` : `The platform will be back at ${resetTimeMecca(false)} (Makkah time)`}
      </p>
      <div className="flex justify-center gap-2" dir="ltr">
        {box(h, isAr ? 'ساعة' : 'hours')}
        {box(m, isAr ? 'دقيقة' : 'minutes')}
        {box(sec, isAr ? 'ثانية' : 'seconds')}
      </div>
      <button onClick={() => window.location.reload()} className="px-6 py-3 rounded-xl border border-[#0A192F] text-[#0A192F] font-bold text-sm">
        {isAr ? 'إعادة المحاولة' : 'Try again'}
      </button>
    </div>
  );
  if (compact) return card;
  return <div className="min-h-screen bg-[#FAF8F5] py-16 flex items-center justify-center px-4">{card}</div>;
};
