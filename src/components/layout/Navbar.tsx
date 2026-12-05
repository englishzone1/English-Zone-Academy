import React, { useState, useEffect } from 'react';
import { usePlacementLink } from '../../hooks/usePlacementLink';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../common/Logo';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useAcademySettings } from '../../hooks/useAcademySettings';
import { useSchoolLessons } from '../../hooks/useSchoolLessons';
import {
  Gift, 
  Menu, 
  X, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  FileText, 
  Phone, 
  ChevronDown,
  UserCheck,
  GraduationCap,
  User,
  MessageSquare,
  School
} from 'lucide-react';

interface NavbarProps {
  currentRoute: string;
  navigate: (route: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, navigate }) => {
  const contacts = useAcademySettings();
  const pt = usePlacementLink();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { active: schoolCurricula } = useSchoolLessons();
  const showSchool = schoolCurricula.length > 0 && (user as any)?.role !== 'teacher';
  // زر «المناهج الدراسية» الأحمر: ظاهر دائمًا في الشريط العلوي
  const schoolBtn = (short: boolean) =>
    showSchool ? (
      <button
        onClick={() => handleNav('durus')}
        className={`${short ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs'} rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5 shadow-[0_0_14px_rgba(220,38,38,0.55)] whitespace-nowrap ${currentRoute.startsWith('durus') ? 'ring-2 ring-white/70' : ''}`}
      >
        <School className={short ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {short ? (
          language === 'ar' ? 'المناهج الدراسية' : 'School curricula'
        ) : (
          <>
            <span className="2xl:hidden">{language === 'ar' ? 'المناهج الدراسية' : 'School curricula'}</span>
            <span className="hidden 2xl:inline">{language === 'ar' ? 'المناهج الدراسية' : 'School curricula'}</span>
          </>
        )}
      </button>
    ) : null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNav = (route: string) => {
    navigate(route);
    setIsMobileMenuOpen(false);
    setIsMoreDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'programs', label: t.nav.programs },
    { id: 'english-club', label: t.nav.englishClub, highlight: true },
    { id: 'curriculum', label: t.nav.curriculum },
    { id: 'pricing', label: t.nav.pricing },
    { id: 'offers', label: t.nav.offers },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ].filter((l) => !((user as any)?.role === 'teacher' && ['pricing', 'offers', 'programs', 'curriculum'].includes(l.id)));

  const moreLinks = [
    { id: 'english-club', label: t.nav.englishClub, icon: MessageSquare, badge: 'New' },
    { id: 'placement-test', label: t.nav.placementTest, icon: Sparkles, badge: 'Free', externalUrl: pt.href },
    { id: 'faq', label: t.nav.faq, icon: HelpCircle },
    { id: 'testimonials', label: t.nav.testimonials, icon: UserCheck },
    { id: 'blog', label: t.nav.blog, icon: FileText },
    { id: 'library', label: language === 'ar' ? 'المكتبة والمجلة' : 'Library & Magazine', icon: BookOpen },
    ...(user ? [] : [{ id: 'join', label: language === 'ar' ? '{سجّل|سجّلي} مجانًا' : 'Sign up free', icon: Gift, badge: 'Free' }]),
  ].filter((l) => l.id !== 'placement-test' || !!contacts.placementTestUrl);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-[#0A192F]/95 backdrop-blur-md border-b border-[#D4AF37]/30 py-3 shadow-xl' 
        : 'bg-[#0A192F] border-b border-[#D4AF37]/20 py-4'
    }`}>
      {/* Top micro announcement bar */}
      <div className="hidden lg:block border-b border-white/5 pb-2 mb-2 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-gray-300">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#F3E5AB]">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
              {t.brand.slogan}
            </span>
            <span className="text-gray-500">|</span>
            <span className="text-gray-400">{t.brand.onlineOnlyBadge}</span>
          </div>
          <div className="flex items-center gap-4">
            {contacts.placementTestUrl && (
            <a
              href={pt.href}
              target={pt.target}
              rel={pt.rel}
              className="text-[#F3E5AB] hover:text-[#D4AF37] transition-colors flex items-center gap-1 font-medium"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{pt.label(language === 'ar')}</span>
            </a>
            )}
            <span className="text-gray-500">|</span>
            {contacts.whatsapp && (
            <a 
              href={contacts.whatsapp}
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-[#25D366] transition-colors flex items-center gap-1"
            >
              <Phone className="w-3 h-3 text-[#25D366]" />
              <span>{language === 'ar' ? 'انضم عبر واتساب' : 'Join on WhatsApp'}</span>
            </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 min-w-0">
          {/* Brand Logo */}
          <Logo variant="dark" onClick={() => handleNav('home')} />

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1 min-w-0">
            {navLinks.map((link) => {
              const isActive = currentRoute === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`${['about', 'contact'].includes(link.id) ? 'hidden 2xl:block ' : ''}px-2 2xl:px-3 py-2 rounded-lg text-[13px] 2xl:text-sm font-medium whitespace-nowrap transition-all ${
                    link.id === 'curriculum'
                      ? `bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] font-bold shadow-[0_0_12px_rgba(212,175,55,0.55)] hover:brightness-110 ${isActive ? 'ring-2 ring-white/70' : ''}`
                      : isActive
                      ? 'text-[#F3E5AB] bg-white/10 font-semibold'
                      : 'text-gray-200 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>{link.label}</span>
                    {link.id === 'english-club' && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#D4AF37] text-[#0A192F] text-[10px] font-extrabold tracking-wider uppercase leading-none shadow-xs">
                        New
                      </span>
                    )}
                  </span>
                </button>
              );
            })}

            {/* "More" Dropdown Menu */}
            <div className="relative">
              <button
                onClick={() => setIsMoreDropdownOpen(!isMoreDropdownOpen)}
                className="flex items-center gap-1 px-2 2xl:px-3 py-2 rounded-lg text-[13px] 2xl:text-sm font-medium whitespace-nowrap text-gray-200 hover:text-white hover:bg-white/5 transition-all"
              >
                <span>{language === 'ar' ? 'المزيد' : 'More'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMoreDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMoreDropdownOpen && (
                <div 
                  className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-2 w-56 rounded-xl bg-[#0A192F] border border-[#D4AF37]/30 shadow-2xl p-2 z-50`}
                  onMouseLeave={() => setIsMoreDropdownOpen(false)}
                >
                  {navLinks
                    .filter((l) => ['about', 'contact'].includes(l.id))
                    .map((l) => (
                      <button
                        key={'m-' + l.id}
                        onClick={() => handleNav(l.id)}
                        className="2xl:hidden w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-left transition-colors text-gray-200 hover:bg-white/10 hover:text-white"
                      >
                        {l.label}
                      </button>
                    ))}
                  {moreLinks.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = currentRoute === item.id;
                    if (item.externalUrl) {
                      return (
                        <a
                          key={item.id}
                          href={item.externalUrl}
                          target={pt.target}
                          rel={pt.rel}
                          onClick={() => setIsMoreDropdownOpen(false)}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left transition-colors text-gray-200 hover:bg-white/10 hover:text-white"
                        >
                          <div className="flex items-center gap-2.5">
                            <IconComponent className="w-4 h-4 text-[#D4AF37]" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#0A192F]">
                              {item.badge}
                            </span>
                          )}
                        </a>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNav(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                          isActive
                            ? 'bg-[#D4AF37]/20 text-[#F3E5AB] font-semibold'
                            : 'text-gray-200 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <IconComponent className="w-4 h-4 text-[#D4AF37]" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#0A192F]">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Action CTAs & Language Switcher */}
          <div className="hidden xl:flex items-center gap-2 2xl:gap-3 shrink-0">
            {schoolBtn(false)}
            <LanguageSwitcher />

            {user ? (
              <button
                onClick={() => handleNav('portal')}
                className="px-3 2xl:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap bg-[#162B4D] border border-[#D4AF37]/40 text-[#F3E5AB] hover:bg-[#D4AF37] hover:text-[#0A192F] transition-all flex items-center gap-2 shadow"
              >
                <div className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0A192F] flex items-center justify-center font-bold text-[10px]">
                  {user.fullName.charAt(0)}
                </div>
                <span className="hidden 2xl:inline">
                  {user.role === 'super-admin' || user.role === 'super_admin' || user.role === 'admin'
                    ? 'Admin Console'
                    : user.role === 'teacher'
                    ? 'Teacher Portal'
                    : 'Student Portal'}
                </span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleNav('login')}
                  className="px-4 py-2 text-sm font-semibold text-gray-200 hover:text-white transition-colors"
                >
                  {t.nav.login}
                </button>

                <button
                  onClick={() => handleNav('join-us')}
                  className="relative group overflow-hidden px-5 py-2.5 rounded-xl font-bold text-sm tracking-wide bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#0A192F] shadow-lg hover:shadow-[#D4AF37]/20 transition-all active:scale-95"
                >
                  <span className="relative z-10 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" />
                    {t.nav.register}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 xl:hidden">
            {schoolBtn(true)}
            <LanguageSwitcher />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6 text-[#D4AF37]" /> : <Menu className="w-6 h-6 text-gray-200" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-[#D4AF37]/20 bg-[#0A192F] px-4 pt-4 pb-6 space-y-2 max-h-[85vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 mb-4">
            {user ? (
              <button
                onClick={() => handleNav('portal')}
                className="col-span-2 w-full py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] text-center"
              >
                {language === 'ar' ? 'حسابي' : 'My account'}
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleNav('join-us')}
                  className="w-full py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] text-center"
                >
                  {t.nav.register}
                </button>
                <button
                  onClick={() => handleNav('login')}
                  className="w-full py-2.5 rounded-xl font-bold text-sm border border-white/30 text-white text-center hover:bg-white/10"
                >
                  {t.nav.login}
                </button>
              </>
            )}
            {contacts.placementTestUrl && (
            <a
              href={pt.href}
              target={pt.target}
              rel={pt.rel}
              onClick={() => setIsMobileMenuOpen(false)}
              className="col-span-2 w-full py-2.5 rounded-xl font-semibold text-xs border border-[#D4AF37]/50 text-[#F3E5AB] flex items-center justify-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              {t.nav.placementTest}
            </a>
            )}
          </div>

          <div className="border-t border-white/10 pt-2 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium ${
                  link.id === 'curriculum'
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] font-bold'
                    : currentRoute === link.id
                    ? 'bg-[#D4AF37]/20 text-[#F3E5AB] font-bold'
                    : 'text-gray-200 hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            ))}

            <div className="pt-2 pb-1 text-xs uppercase tracking-wider text-[#D4AF37] font-bold px-3">
              {language === 'ar' ? 'صفحات إضافية' : 'Academy Explorations'}
            </div>

            {moreLinks.map((item) =>
              item.externalUrl ? (
                <a
                  key={item.id}
                  href={item.externalUrl}
                  target={pt.target}
                  rel={pt.rel}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-300 hover:bg-white/5"
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#0A192F]">
                      {item.badge}
                    </span>
                  )}
                </a>
              ) : (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium ${
                    currentRoute === item.id
                      ? 'bg-[#D4AF37]/20 text-[#F3E5AB] font-bold'
                      : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#0A192F]">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            )}

          </div>
        </div>
      )}
    </header>
  );
};
