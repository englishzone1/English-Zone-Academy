import React from 'react';
import { Target } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAcademySettings } from '../hooks/useAcademySettings';

// رابط ثابت للاختبار يُرسل للطلاب: #/level-test — غير المسجّل يسجّل أولًا، ثم صفحة فيها زر «اضغط هنا للاختبار»
export const LevelTestPage: React.FC<{ navigate: (r: string) => void }> = ({ navigate }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const { placementTestUrl } = useAcademySettings();
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#D4AF37]/40 p-6 text-center space-y-4 shadow">
        <Target className="w-12 h-12 text-[#D4AF37] mx-auto" />
        <h1 className="font-bold text-xl text-[#0A192F]">{isAr ? 'اختبار تحديد المستوى' : 'Placement test'}</h1>
        {placementTestUrl ? (
          <>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="px-3 py-1.5 rounded-full bg-[#0A192F] text-[#F3E5AB] text-xs font-bold">⏱ {isAr ? 'المدة: 90 دقيقة' : 'Duration: 90 minutes'}</span>
              <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">✅ {isAr ? 'اختبار معتمد ورسمي' : 'Official, accredited test'}</span>
            </div>
            <div className="text-start rounded-2xl bg-[#FFF8E6] border border-[#D4AF37]/40 p-4 space-y-2">
              <p className="font-bold text-sm text-[#0A192F]">{isAr ? 'تعليمات مهمة قبل البدء:' : 'Important before you start:'}</p>
              <ul className="text-sm text-gray-700 leading-relaxed space-y-1.5">
                <li>🔋 {isAr ? '{اشحن|اشحني} الموبايل جيدًا قبل البدء.' : 'Charge your phone well before you start.'}</li>
                <li>📱 {isAr ? 'لا {تغلق|تغلقي} الهاتف ولا {تغلق|تغلقي} صفحة الاختبار حتى نهايته.' : 'Do not turn off your phone or close the test until you finish.'}</li>
                <li>📋 {isAr ? '{اتبع|اتبعي} كل التعليمات المكتوبة في الاختبار.' : 'Follow all the instructions in the test.'}</li>
              </ul>
            </div>
            <a href={placementTestUrl} className="block w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] font-extrabold text-lg shadow">
              {isAr ? '{اضغط|اضغطي} هنا للاختبار' : 'Tap here to take the test'}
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
