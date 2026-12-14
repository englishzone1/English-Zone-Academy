import React, { useState } from 'react';

// صفحات الورش والشهادات: عربي دائمًا لكل الزوار (حتى لو كان حسابهم بالإنجليزية)،
// مع زر في الأعلى لمن يريد الإنجليزية. الاختيار يُحفظ في الجهاز.
const KEY = 'ez_ws_lang';
export const useWsLang = () => {
  const [lang, setLang] = useState<'ar' | 'en'>(() => {
    try {
      return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });
  const toggle = () => {
    const n = lang === 'ar' ? 'en' : 'ar';
    setLang(n);
    try {
      localStorage.setItem(KEY, n);
    } catch {
      /* ignore */
    }
  };
  return { isAr: lang === 'ar', toggle };
};

export const WsLangToggle: React.FC<{ isAr: boolean; onToggle: () => void }> = ({ isAr, onToggle }) => (
  <div className="relative z-20 max-w-5xl mx-auto flex justify-end px-1 mb-3" dir="ltr">
    <button
      type="button"
      onClick={onToggle}
      className="px-4 py-1.5 rounded-full bg-white/90 border border-gray-300 text-xs font-bold text-[#0A192F] shadow-sm hover:border-[#D4AF37]"
    >
      🌐 {isAr ? 'English' : 'العربية'}
    </button>
  </div>
);
