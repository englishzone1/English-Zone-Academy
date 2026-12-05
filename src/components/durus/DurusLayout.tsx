import React, { useEffect } from 'react';
import { LogIn, UserRound, MessageCircle, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useAcademySettings } from '../../hooks/useAcademySettings';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

// شعار «دروس زون»: كتاب مفتوح ونجمة داخل دائرة
export const DurusEmblem: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="dzg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#EF4444" />
        <stop offset="1" stopColor="#B91C1C" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#dzg)" />
    <circle cx="32" cy="32" r="26.5" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" />
    <path d="M14 22c6-2 12-1 18 3v20c-6-4-12-5-18-3z" fill="#fff" />
    <path d="M50 22c-6-2-12-1-18 3v20c6-4 12-5 18-3z" fill="#FDE2E2" />
    <path d="M32 25v20" stroke="#B91C1C" strokeWidth="1.5" />
    <path d="M32 8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#FDE68A" />
  </svg>
);

// إطار منصة «دروس زون»: رأس وتذييل خاصان بها، وبياناتها وإدارتها من English Zone
export const DurusLayout: React.FC<{ navigate: (r: string) => void; children: React.ReactNode }> = ({ navigate, children }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { isAuthenticated } = useAuth();
  const settings: any = useAcademySettings();
  const wa: string = settings?.whatsapp || '';

  useEffect(() => {
    const old = document.title;
    document.title = isAr ? 'دروس زون | دروس خصوصية أونلاين لكل المواد' : 'Durus Zone | Online tutoring for every school subject';
    return () => {
      document.title = old;
    };
  }, [isAr]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F7F8FC]" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="sticky top-0 z-50 bg-[#13224F] border-b-4 border-red-600 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2 min-w-0">
          <button onClick={() => navigate('durus')} className="flex items-center gap-2.5 min-w-0">
            <DurusEmblem size={42} />
            <span className="text-start min-w-0">
              <span className="block font-extrabold text-lg sm:text-xl text-white leading-tight">{tr('Durus Zone', 'دروس زون')}</span>
              <span className="block text-[10px] sm:text-[11px] font-bold text-red-200 truncate min-w-0">
                {tr('Online tutoring for every school subject', 'دروس خصوصية أونلاين لكل المواد الدراسية')}
              </span>
            </span>
          </button>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                {tr('WhatsApp', 'واتساب')}
              </a>
            )}
            <button
              onClick={() => navigate('portal')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#13224F] text-xs font-bold whitespace-nowrap"
            >
              {isAuthenticated ? <UserRound className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {isAuthenticated ? tr('My account', 'حسابي') : tr('Student login', 'دخول الطالب')}
            </button>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="flex-grow">{children}</main>

      <footer className="bg-[#13224F] text-white border-t-4 border-red-600">
        <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 sm:grid-cols-3 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <DurusEmblem size={34} />
              <span className="font-extrabold text-lg">{tr('Durus Zone', 'دروس زون')}</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {tr(
                'Online private lessons that follow your child’s school curriculum, with specialist male and female teachers.',
                'دروس خصوصية أونلاين تتبع منهج مدرسة أبنائك، مع معلمين ومعلمات متخصصين.'
              )}
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-red-200">{tr('Quick links', 'روابط سريعة')}</p>
            <button onClick={() => navigate('durus')} className="flex items-center gap-1.5 text-xs text-gray-200 hover:text-white">
              <BookOpen className="w-3.5 h-3.5" />
              {tr('School curricula', 'المناهج الدراسية')}
            </button>
            <button onClick={() => navigate('portal')} className="flex items-center gap-1.5 text-xs text-gray-200 hover:text-white">
              <LogIn className="w-3.5 h-3.5" />
              {tr('Student login', 'دخول الطالب')}
            </button>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-gray-200 hover:text-white">
                <MessageCircle className="w-3.5 h-3.5" />
                {tr('Contact us on WhatsApp', 'تواصل معنا على واتساب')}
              </a>
            )}
          </div>
          <div className="space-y-2">
            <p className="font-bold text-red-200">{tr('Our sister platforms', 'منصاتنا الأخرى')}</p>
            <button onClick={() => navigate('home')} className="block text-xs text-gray-200 hover:text-white">
              English Zone Academy
            </button>
            <a href="https://fushazone.com" target="_blank" rel="noopener noreferrer" className="block text-xs text-gray-200 hover:text-white">
              {tr('Fusha Zone', 'فصحى زون')}
            </a>
          </div>
        </div>
        <p className="text-center text-[11px] text-gray-400 pb-5">© {new Date().getFullYear()} {tr('Durus Zone', 'دروس زون')}</p>
      </footer>
    </div>
  );
};
