import React, { useEffect } from 'react';
import { Loader2, Target } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAcademySettings } from '../hooks/useAcademySettings';

// رابط ثابت للاختبار يُرسل للطلاب: #/level-test — يفتح اختبار تحديد المستوى مباشرة (بعد تسجيل الدخول)
export const LevelTestPage: React.FC<{ navigate: (r: string) => void }> = ({ navigate }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const { placementTestUrl } = useAcademySettings();
  useEffect(() => {
    if (placementTestUrl) {
      const t = setTimeout(() => (window.location.href = placementTestUrl), 600);
      return () => clearTimeout(t);
    }
  }, [placementTestUrl]);
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#D4AF37]/40 p-6 text-center space-y-4 shadow">
        <Target className="w-12 h-12 text-[#D4AF37] mx-auto" />
        <h1 className="font-bold text-xl text-[#0A192F]">{isAr ? 'اختبار تحديد المستوى المجاني' : 'Free placement test'}</h1>
        {placementTestUrl ? (
          <>
            <p className="text-sm text-gray-600 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {isAr ? 'جارٍ فتح الاختبار…' : 'Opening the test…'}
            </p>
            <a href={placementTestUrl} className="block w-full py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] font-bold">
              {isAr ? '{ابدأ|ابدئي} الاختبار' : 'Start the test'}
            </a>
          </>
        ) : (
          <p className="text-sm text-gray-600">{isAr ? 'سيُتاح الاختبار قريبًا.' : 'The test will be available soon.'}</p>
        )}
        <button onClick={() => navigate('portal')} className="text-xs font-bold text-gray-500 underline">
          {isAr ? 'الذهاب إلى حسابي' : 'Go to my account'}
        </button>
      </div>
    </div>
  );
};
