import React, { useState } from 'react';
import { School, ChevronDown, CheckCircle2, MessageCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAcademySettings, whatsappWithText } from '../../hooks/useAcademySettings';

// زر «المناهج الدراسية» في English Zone: يفتح هنا شرحًا عن الإنجليزي للمناهج المدرسية فقط (بلا أسعار)،
// وزرًا ينقل إلى «دروس زون» للدعم الدراسي الكامل وباقي المواد
export const SchoolEnglishToggle: React.FC<{ isAr: boolean; navigate: (r: string) => void }> = ({ isAr, navigate }) => {
  const [open, setOpen] = useState(false);
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const settings: any = useAcademySettings();
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const points = [
    tr('We teach the English book of your child’s school exactly as it is.', 'نشرح كتاب الإنجليزي في مدرسة {طفلك|طفلكِ} كما هو.'),
    tr('Strong foundations in reading, pronunciation, vocabulary and grammar.', 'تأسيس قوي في القراءة والنطق والمفردات والقواعد.'),
    tr('Homework follow-up and preparation for school tests.', 'متابعة الواجبات والتحضير لاختبارات المدرسة.'),
    tr('Specialist male and female teachers, private lessons and small groups.', 'معلمون ومعلمات متخصصون، حصص فردية ومجموعات صغيرة.')
  ];
  const curricula = isAr
    ? ['السعودي', 'الإماراتي', 'القطري', 'الكويتي', 'البحريني', 'العُماني', 'الأمريكي', 'البريطاني', 'IGCSE', 'IB']
    : ['Saudi', 'UAE', 'Qatari', 'Kuwaiti', 'Bahraini', 'Omani', 'American', 'British', 'IGCSE', 'IB'];

  return (
    <div className="w-full max-w-xl mx-auto" dir={isAr ? 'rtl' : 'ltr'}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-[0_0_18px_rgba(220,38,38,0.5)] flex items-center justify-center gap-2 transition-all"
      >
        <School className="w-5 h-5" />
        {tr('School curricula', 'المناهج الدراسية')}
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <p className="mt-1.5 text-xs font-semibold text-[#F3E5AB]/90 text-center">{tr('English for every Gulf and international curriculum', 'اللغة الإنجليزية لكل المناهج الخليجية والدولية')}</p>

      {open && (
        <div className="mt-3 rounded-2xl bg-white text-[#0A192F] border-2 border-red-600 shadow-xl p-5 space-y-4 text-start">
          <h3 className="font-bold text-lg text-red-700">{tr('English for school curricula', 'اللغة الإنجليزية للمناهج المدرسية')}</h3>
          <ul className="space-y-2">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-1.5">
            {curricula.map((c) => (
              <span key={c} className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {c}
              </span>
            ))}
          </div>
          {settings?.whatsapp && (
            <a
              href={whatsappWithText(settings.whatsapp, tr('Hello, I would like English lessons for my child’s school curriculum.', 'مرحبًا، أريد دروس إنجليزي لمنهج مدرسة طفلي.'))}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl bg-[#25D366] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {tr('Ask about English lessons on WhatsApp', '{اسأل|اسألي} عن دروس الإنجليزي على واتساب')}
            </a>
          )}
          <button
            onClick={() => navigate('durus')}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7F1414] to-[#B91C1C] border-2 border-[#D4AF37] text-[#F3E5AB] font-bold text-sm flex items-center justify-center gap-2"
          >
            {tr('Click here for full school support or other subjects', '{اضغط|اضغطي} هنا للدعم الدراسي الكامل أو لباقي المواد')}
            <Arrow className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
