import React, { useEffect, useState } from 'react';
import { CalendarDays, Clock, Hourglass, Award } from 'lucide-react';
import { useWsLang, WsLangToggle } from '../components/common/WsLangToggle';
import { useAuth } from '../context/AuthContext';
import { validRealName, latinDigits } from '../components/student/CompleteProfile';
import { WsBackdrop, wsVars } from '../components/common/WorkshopTheme';
import { WorkshopReviewsStrip } from '../components/reviews/WorkshopReviewsStrip';
import { workshopPageService, WorkshopPage, DEFAULT_GROUP_LINK, signupService } from '../services/workshopService';

// صفحة الورشة المجانية «تحدّث بالإنجليزية وابنِ ثقتك» برابط مستقل (/workshop):
// تسجيل بلا حساب في المنصة (الاسم، العمر، البريد، واتساب) في مشروع الفعاليات ← رابط المجموعة
export const SPEAK_WORKSHOP = {
  poster: '/workshops/speak-confidence-2026-12-03.jpg',
  titleAr: 'تحدّث بالإنجليزية وابنِ ثقتك',
  subtitleAr: 'خطوتك الأولى نحو التحدث بطلاقة وتجاوز الخوف',
  dateAr: 'الخميس 3 ديسمبر 2026',
  timeAr: '8:00 مساءً',
  durationAr: 'ساعتان',
  learnAr: ['كيف تبدأ التحدث باللغة الإنجليزية', 'بناء الجمل والتعبير عن أفكارك', 'التغلب على الخوف والتردد أثناء الحديث', 'ممارسة المحادثة في مواقف واقعية']
};

// الورشة الأولى (قبل لوحة الإدارة): تُستعمل إن لم تُنشر ورشة من اللوحة بعد
export const FALLBACK_PAGE: WorkshopPage = {
  workshopId: '',
  published: true,
  title: SPEAK_WORKSHOP.titleAr,
  subtitle: SPEAK_WORKSHOP.subtitleAr,
  date: SPEAK_WORKSHOP.dateAr,
  time: SPEAK_WORKSHOP.timeAr,
  duration: SPEAK_WORKSHOP.durationAr,
  learn: SPEAK_WORKSHOP.learnAr,
  color: '#6b2f3a',
  theme: 'blue',
  poster: SPEAK_WORKSHOP.poster,
  groupLink: DEFAULT_GROUP_LINK
};

// لون فاتح من لون الورشة لخلفية الصفحة
export const tint = (hex: string, k = 0.88) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = (v: number) => Math.round(v + (255 - v) * k);
  return `rgb(${ch((n >> 16) & 255)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
};

// صفحة ورشة: من workshopId، أو الورشة المنشورة الحالية، أو الورشة الأولى
export const loadWorkshopPage = async (workshopId?: string): Promise<WorkshopPage | null> => {
  try {
    if (workshopId) return await workshopPageService.get(workshopId);
    return (await workshopPageService.current()) || FALLBACK_PAGE;
  } catch {
    return workshopId ? null : FALLBACK_PAGE;
  }
};

export const SpeakWorkshopPage: React.FC<{ navigate: (route: string) => void; workshopId?: string }> = ({ workshopId }) => {
  const { isAr, toggle: toggleLang } = useWsLang();
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { isAdmin, isSuperAdmin } = useAuth();
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [page, setPage] = useState<WorkshopPage | null | undefined>(undefined);
  useEffect(() => {
    loadWorkshopPage(workshopId).then(setPage);
  }, [workshopId]);
  const P = page || FALLBACK_PAGE;
  const W = { poster: P.poster, titleAr: P.title, subtitleAr: P.subtitle, dateAr: P.date, timeAr: P.time, durationAr: P.duration, learnAr: P.learn || [] };
  const doneKey = `ez_ws_signed_${P.workshopId || 'general'}`;
  const groupLink = P.groupLink || DEFAULT_GROUP_LINK;
  const isWhatsapp = /whatsapp/i.test(groupLink);

  useEffect(() => {
    document.title = `${W.titleAr} | English Zone Academy`;
  }, [W.titleAr]);

  useEffect(() => {
    try {
      if (localStorage.getItem(doneKey)) setDone(true);
    } catch {
      /* ignore */
    }
  }, [doneKey]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validRealName(fullName)) return setError(tr('Write your full name (first and last name).', '{اكتب|اكتبي} {اسمك|اسمكِ} الكامل (الاسم والعائلة).'));
    if (!(Number(age) > 0)) return setError(tr('Write your age.', '{اكتب|اكتبي} {عمرك|عمركِ}.'));
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(tr('Write a valid email.', '{اكتب|اكتبي} بريدًا إلكترونيًا صحيحًا.'));
    if (latinDigits(phone).replace(/[^\d]/g, '').length < 8) return setError(tr('Write a valid WhatsApp number with the country code.', '{اكتب|اكتبي} رقم واتساب صحيحًا مع رمز الدولة.'));
    setBusy(true);
    try {
      await signupService.add({ workshopId: P.workshopId || 'general', workshopTitle: P.title, name: fullName, age: Number(age), email, phone: latinDigits(phone) });
      try {
        localStorage.setItem(doneKey, String(Date.now()));
      } catch {
        /* ignore */
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(tr('Registration failed. Check your internet and try again.', 'تعذّر التسجيل، {تأكد|تأكدي} من الإنترنت ثم {حاول|حاولي} مرة أخرى.') + (err?.code ? ` (${err.code})` : ''));
    } finally {
      setBusy(false);
    }
  };

  const inp = 'w-full px-4 py-3 rounded-xl border border-[var(--line)] text-sm text-[#1f2433] bg-white focus:outline-none focus:border-[var(--wc)]';

  if (page === undefined) return <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">...</div>;
  if (page === null || (!page.published && !isAdmin && !isSuperAdmin))
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center" dir="rtl">
        <p className="text-lg font-bold text-[#2b1d1d]">{tr('Registration for this workshop is not open now.', 'التسجيل في هذه الورشة غير متاح الآن.')}</p>
        <a href={DEFAULT_GROUP_LINK} className="px-5 py-2.5 rounded-xl bg-[#229ED9] text-white text-sm font-bold">
          {tr('Follow us on Telegram for upcoming workshops', 'تابعنا على تيليغرام لمعرفة الورش القادمة')}
        </a>
      </div>
    );

  return (
    <div className={`relative min-h-screen py-6 px-4 ${P.theme === 'white' ? 'ez-light' : ''}`} dir={isAr ? 'rtl' : 'ltr'} style={wsVars(P.theme, P.color, tint(P.color))}>
      <WsBackdrop theme={P.theme} />
      <WsLangToggle isAr={isAr} onToggle={toggleLang} />
      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          {W.poster && <img src={W.poster} alt={W.titleAr} className="w-full rounded-3xl shadow-xl border border-[var(--line)]" />}
        </div>

        <div className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl border border-[var(--line)] space-y-5">
          <div className="space-y-2 text-center">
            <span className="inline-block px-5 py-1.5 rounded-full bg-[var(--chipBg)] text-[var(--chipInk)] border-[1.5px] border-[var(--chipLine)] text-xs font-bold">{tr('Free interactive workshop', 'ورشة مجانية تفاعلية')}</span>
            <h1 className="text-4xl font-extrabold text-[var(--ink)]" style={{ textShadow: 'var(--glow)' }}>{W.titleAr}</h1>
            <p className="text-sm text-[var(--muted)]">{W.subtitleAr}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { icon: CalendarDays, t: W.dateAr },
              { icon: Clock, t: W.timeAr },
              { icon: Hourglass, t: `${tr('Duration:', 'المدة:')} ${W.durationAr}` }
            ].map((x) => (
              <div key={x.t} className="p-3 rounded-2xl bg-[var(--box)] border border-[var(--boxLine)]">
                <x.icon className="w-5 h-5 mx-auto mb-1 text-[var(--wc)]" />
                <p className="text-[11px] font-bold text-[var(--ink)] leading-snug">{x.t}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="font-bold text-[var(--accent2)] mb-2">{tr('What will you learn?', 'ماذا {ستتعلم|ستتعلمين} في الورشة؟')}</p>
            <ul className="space-y-1.5">
              {W.learnAr.map((l) => (
                <li key={l} className="flex items-center gap-2 text-sm text-[var(--ink)]">
                  <span className="text-[var(--wc)] shrink-0">◆</span>
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#b58a3c]" /> {tr('Completely free + a free verified attendance certificate', 'الورشة مجانية بالكامل + شهادة حضور مجانية وموثّقة')}
            </p>
          </div>

          {done ? (
            <div className="border-t border-[var(--line)] pt-5 space-y-3 text-center">
              <p className="text-lg font-extrabold text-[var(--ink)]">✅ {tr('You are registered!', 'تم تسجيلك بنجاح')}</p>
              <p className="text-sm text-[var(--muted)]">
                {isAr
                  ? `{انضم|انضمي} الآن إلى ${isWhatsapp ? 'مجموعة واتساب' : 'القناة'}، ففيها نرسل رابط الورشة وموعدها.`
                  : `Join the ${isWhatsapp ? 'WhatsApp group' : 'channel'} now: we send the workshop link and time there.`}
              </p>
              <a href={groupLink} target="_blank" rel="noopener noreferrer" className={`block w-full py-3.5 rounded-xl text-white text-sm font-bold ${isWhatsapp ? 'bg-[#25D366]' : 'bg-[#229ED9]'}`}>
                {isWhatsapp ? tr('Join the WhatsApp group', 'الانضمام لمجموعة واتساب') : tr('Join the Telegram channel', 'الانضمام لقناة تيليغرام')}
              </a>
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem(doneKey);
                  } catch {
                    /* ignore */
                  }
                  setDone(false);
                }}
                className="text-[11px] font-bold text-[var(--muted)] underline"
              >
                {tr('Register another person on this device', 'تسجيل شخص آخر من هذا الجهاز')}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="border-t border-[var(--line)] pt-5 space-y-3">
              <p className="font-bold text-[var(--ink)] text-center">{tr('Register now for free', '{سجّل|سجّلي} الآن مجانًا')}</p>
              <p className="text-[11px] text-[var(--muted)] text-center">{tr('No account needed. Write your details, then you will see the group link where we send the workshop link.', 'لا {تحتاج|تحتاجين} إنشاء حساب. {اكتب|اكتبي} بياناتك، ثم يظهر لك رابط المجموعة التي نرسل فيها رابط الورشة.')}</p>
              <div className="grid grid-cols-3 gap-2">
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={tr('Full name', 'الاسم الكامل')} className={`${inp} col-span-2`} />
                <input value={age} onChange={(e) => setAge(latinDigits(e.target.value).replace(/[^\d]/g, '').slice(0, 2))} inputMode="numeric" placeholder={tr('Age', 'العمر')} className={inp} />
              </div>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} placeholder={tr('Email', 'البريد الإلكتروني')} autoCapitalize="off" autoCorrect="off" className={inp} dir="ltr" />
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={tr('WhatsApp number with country code (e.g. 9665xxxxxxxx)', 'رقم واتساب مع رمز الدولة (مثال: 9665xxxxxxxx)')} className={inp} dir="ltr" />
              {error && <p className="text-sm font-bold text-red-700 bg-red-50 border border-red-300 rounded-xl p-3 text-center">{error}</p>}
              <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl [background:var(--btn)] hover:opacity-90 text-white text-sm font-bold disabled:opacity-50 shadow-[0_0_24px_rgba(60,140,255,.35)]">
                {busy ? '...' : tr('Register for the workshop', 'التسجيل في الورشة')}
              </button>
            </form>
          )}
        </div>
      </div>
      <WorkshopReviewsStrip />
      <p className="relative z-10 text-center text-[11px] text-[var(--muted)] mt-6">English Zone Academy | Learn • Speak • Grow</p>
    </div>
  );
};
