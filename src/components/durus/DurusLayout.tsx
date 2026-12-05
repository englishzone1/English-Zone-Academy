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
        <stop offset="0" stopColor="#B91C1C" />
        <stop offset="1" stopColor="#5C0F0F" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#dzg)" />
    <circle cx="32" cy="32" r="29" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
    <circle cx="32" cy="32" r="25.5" fill="none" stroke="#F3E5AB" strokeOpacity=".6" strokeWidth="1" />
    <path d="M14 22c6-2 12-1 18 3v20c-6-4-12-5-18-3z" fill="#fff" />
    <path d="M50 22c-6-2-12-1-18 3v20c6-4 12-5 18-3z" fill="#F3E5AB" />
    <path d="M32 25v20" stroke="#B8892A" strokeWidth="1.5" />
    <path d="M32 8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#D4AF37" />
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
    <div className="flex flex-col min-h-screen bg-white" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="sticky top-0 z-50 bg-gradient-to-r from-[#3B0909] via-[#7F1414] to-[#3B0909] border-b-[3px] border-[#D4AF37] shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2 min-w-0">
          <button onClick={() => navigate('durus')} className="flex items-center gap-2 shrink-0">
            <img src="/durus/logo-sm.jpg" alt="" className="w-11 h-11 rounded-xl border-2 border-[#D4AF37] object-cover shrink-0" />
            <span className="text-start shrink-0">
              <span className="block font-extrabold text-xl sm:text-2xl leading-tight text-[#F3E5AB] whitespace-nowrap drop-shadow">{tr('Durus Zone', 'دروس زون')}</span>
              <span className="hidden sm:block text-[11px] font-bold text-[#F3E5AB]/90 whitespace-nowrap">
                {tr('Online tutoring for every school subject', 'دروس خصوصية أونلاين لكل المواد الدراسية')}
              </span>
            </span>
          </button>
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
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
              onClick={() => navigate(isAuthenticated ? 'durus-account' : 'durus-login')}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#4A0D0D] text-xs font-bold whitespace-nowrap"
            >
              {isAuthenticated ? <UserRound className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {isAuthenticated ? (
                tr('My account', 'حسابي')
              ) : (
                <>
                  <span className="sm:hidden">{tr('Log in', 'دخول')}</span>
                  <span className="hidden sm:inline">{tr('Student login', 'دخول الطالب')}</span>
                </>
              )}
            </button>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="flex-grow">{children}</main>

      <footer className="bg-gradient-to-b from-[#3B0909] to-[#1F0404] text-white border-t-[3px] border-[#D4AF37]">
        <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 sm:grid-cols-3 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <img src="/durus/logo-sm.jpg" alt="" className="w-9 h-9 rounded-lg border border-[#D4AF37] object-cover" />
              <span className="font-extrabold text-lg text-[#F3E5AB]">{tr('Durus Zone', 'دروس زون')}</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              {tr(
                'Online private lessons that follow your child’s school curriculum, with specialist male and female teachers.',
                'دروس خصوصية أونلاين تتبع منهج مدرسة أبنائك، مع معلمين ومعلمات متخصصين.'
              )}
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-[#F3E5AB]">{tr('Quick links', 'روابط سريعة')}</p>
            <button onClick={() => navigate('durus')} className="flex items-center gap-1.5 text-xs text-gray-200 hover:text-white">
              <BookOpen className="w-3.5 h-3.5" />
              {tr('School curricula', 'المناهج الدراسية')}
            </button>
            <button onClick={() => navigate(isAuthenticated ? 'durus-account' : 'durus-login')} className="flex items-center gap-1.5 text-xs text-gray-200 hover:text-white">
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
            <p className="font-bold text-[#F3E5AB]">{tr('Our English academy', 'أكاديميتنا للغة الإنجليزية')}</p>
            <button onClick={() => navigate('home')} className="block text-xs text-gray-200 hover:text-white">
              English Zone Academy
            </button>
          </div>
        </div>
        <p className="text-center text-[11px] text-gray-400 pb-5">© {new Date().getFullYear()} {tr('Durus Zone', 'دروس زون')}</p>
      </footer>
    </div>
  );
};
