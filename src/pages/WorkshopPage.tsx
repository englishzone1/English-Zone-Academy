import { QuotaNotice } from '../components/common/QuotaNotice';
import { canvasToPdfBlob } from '../utils/imagePdf';
import { isQuotaError } from '../utils/quota';
import React, { useEffect, useRef, useState } from 'react';
import { Award, Download, Printer, Star, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useWsLang, WsLangToggle } from '../components/common/WsLangToggle';
import { WsBackdrop, wsVars } from '../components/common/WorkshopTheme';
import { workshopService, renderCertificate, Workshop, CertificateRecord, verifyUrl, certRosterService, RosterEntry, SOURCE_OPTIONS } from '../services/workshopService';

interface Props {
  workshopId: string;
  navigate: (route: string) => void;
}

const savedKey = (id: string) => `ez_ws_cert_${id}`;

// صفحة الورشة العامة: تسجيل + تقييم ← شهادة فورية + دعوة للانضمام للمنصة
export const WorkshopPage: React.FC<Props> = ({ workshopId, navigate }) => {
  // عربي افتراضيًا للجميع، مع زر للإنجليزية
  const { isAr, toggle: toggleLang } = useWsLang();
  const tr = (en: string, ar: string) => (isAr ? ar : en);

  const [ws, setWs] = useState<Workshop | null>(null);
  const [loading, setLoading] = useState(true);
  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: '', rating: 5, benefit: 10, feedback: '', source: '' });
  const [srcOther, setSrcOther] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  // انتهت الحصة المجانية اليومية لقاعدة البيانات: رسالة «ضغط كبير» وعدّاد تنازلي
  const [quota, setQuota] = useState(false);
  const [rendering, setRendering] = useState(false);
  // شهادة الكورس: الطالبة تكتب رقمها، فيظهر اسمها ونسبتها من قائمة الإدارة
  const [found, setFound] = useState<RosterEntry | null>(null);
  const [checking, setChecking] = useState(false);
  const isCourse = !!ws?.course;
  // شهادة مؤجلة: تسجّل الطالبة الآن، وتظهر الشهادة بعد كود التفعيل
  const [pending, setPending] = useState<CertificateRecord | null>(null);
  const [code, setCode] = useState(() => {
    const m = /[?&]code=([A-Za-z0-9]+)/.exec(window.location.hash + window.location.search);
    return m ? m[1].toUpperCase() : '';
  });
  const [claimEmail, setClaimEmail] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [codeError, setCodeError] = useState('');
  // بعد إتاحة الشهادات: البريد أولًا، ومن لم تسجّل يظهر لها النموذج
  const [showForm, setShowForm] = useState(false);
  const [lookEmail, setLookEmail] = useState('');
  const [looking, setLooking] = useState(false);
  const [lookError, setLookError] = useState('');
  // تصحيح الاسم في الشهادة من المتدربة نفسها
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameErr, setRenameErr] = useState('');
  const saveName = async () => {
    if (!cert) return;
    setRenameErr('');
    if (newName.trim().length < 3) return setRenameErr(tr('Write your full name.', '{اكتب|اكتبي} {اسمك|اسمكِ} كاملًا.'));
    setRenameBusy(true);
    try {
      const n = await workshopService.selfRename(cert.serial, newName);
      const u = { ...cert, name: n };
      setCert(u);
      try {
        localStorage.setItem(savedKey(workshopId), JSON.stringify(u));
      } catch {
        /* ignore */
      }
      setRenaming(false);
    } catch {
      setRenameErr(tr('The name can only be changed twice. Please contact the academy.', 'لا يمكن تعديل الاسم أكثر من مرتين، {تواصل|تواصلي} مع الأكاديمية.'));
    } finally {
      setRenameBusy(false);
    }
  };
  // رابط الكود (?code=…): البريد أولًا ← الشهادة، ومن لم تسجّل تسجّل وتأخذ الشهادة فورًا.
  // الرابط العادي: التسجيل فقط ورسالة «سيصلكم الكود»
  const urlCode = code;
  const [codeMode, setCodeMode] = useState<boolean | null>(() => (code ? null : false));
  useEffect(() => {
    if (!urlCode || !workshopId) return;
    workshopService
      .codeOk(workshopId, urlCode)
      .then((ok) => setCodeMode(ok))
      .catch(() => setCodeMode(false));
  }, [workshopId]);
  // شهادة مسجّلة على هذا الجهاز تظهر مباشرة في رابط الكود
  useEffect(() => {
    if (!codeMode || !pending) return;
    const { held, ...clean } = pending as any;
    try {
      localStorage.setItem(savedKey(workshopId), JSON.stringify(clean));
    } catch {
      /* ignore */
    }
    setPending(null);
    setCert(clean);
  }, [codeMode, pending]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    workshopService
      .get(workshopId)
      .then((w) => {
        setWs(w);
        try {
          const saved = localStorage.getItem(savedKey(workshopId));
          if (saved) {
            const c = JSON.parse(saved);
            // ورشة مؤجلة: لا تظهر الشهادة في الرابط العادي أبدًا، فقط في رابط الكود
            if (w?.hold) setPending({ ...c, held: true });
            else {
              setCert(c);
              // تحديث الاسم إن عدّلته الإدارة
              if (c?.serial)
                workshopService
                  .getCertificate(c.serial)
                  .then((fresh) => {
                    if (fresh && fresh.name && (fresh.name !== c.name || fresh.percent !== c.percent)) {
                      const u = { ...c, name: fresh.name, percent: fresh.percent };
                      setCert(u);
                      try {
                        localStorage.setItem(savedKey(workshopId), JSON.stringify(u));
                      } catch {
                        /* ignore */
                      }
                    }
                  })
                  .catch(() => undefined);
            }
          }
        } catch {
          /* ignore */
        }
      })
      .catch((e) => {
        if (isQuotaError(e?.code)) setQuota(true);
        setWs(null);
      })
      .finally(() => setLoading(false));
  }, [workshopId]);

  useEffect(() => {
    if (!cert || !ws?.template || !canvasRef.current) return;
    setRendering(true);
    renderCertificate(canvasRef.current, ws.template, ws.layout, { name: cert.name, issuedAt: cert.issuedAt, serial: cert.serial, percent: cert.percent })
      .catch((e) => console.error(e))
      .finally(() => setRendering(false));
  }, [cert, ws]);

  const checkPhone = async () => {
    if (!ws) return;
    setError('');
    setChecking(true);
    try {
      const r = await certRosterService.find(ws.id, form.phone);
      if (r) setFound(r);
      else setError(tr('This number or email is not on the list for this certificate. Please contact the academy.', 'هذا الرقم أو البريد غير مسجّل في هذه الشهادة، {تواصل|تواصلي} مع الأكاديمية.'));
    } catch {
      setError(tr('Could not check the number, please try again.', 'تعذر التحقق من الرقم، {حاول|حاولي} مرة أخرى.'));
    } finally {
      setChecking(false);
    }
  };

  const submitCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ws || !found) return;
    if (form.feedback.trim().split(/\s+/).filter(Boolean).length < 4) return setError(tr('Please write at least one full sentence (4 words or more) about the course.', '{اكتب|اكتبي} جملة كاملة على الأقل (4 كلمات أو أكثر) عن الكورس.'));
    setSending(true);
    setError('');
    try {
      const c = await workshopService.registerCourse(ws, found, form.phone.includes('@') ? '' : form.phone, form);
      try {
        localStorage.setItem(savedKey(ws.id), JSON.stringify(c));
      } catch {
        /* ignore */
      }
      setCert(c);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error(err);
      if (isQuotaError(err?.code)) setQuota(true);
      setError(tr('Could not issue the certificate, please try again.', 'تعذر إصدار الشهادة، {حاول|حاولي} مرة أخرى.') + (err?.code ? ` (${err.code})` : ''));
    } finally {
      setSending(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ws) return;
    if (form.name.trim().length < 3) return setError(tr('Please write your full name as it should appear on the certificate.', '{اكتب|اكتبي} {اسمك|اسمكِ} الثلاثي كما {تريده|تريدينه} في الشهادة.'));
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError(tr('Please write a valid email.', '{اكتب|اكتبي} بريدًا إلكترونيًا صحيحًا.'));
    if (form.feedback.trim().split(/\s+/).filter(Boolean).length < 4) return setError(tr('Please write at least one full sentence (4 words or more) about what you learned.', '{اكتب|اكتبي} جملة كاملة على الأقل (4 كلمات أو أكثر) عمّا {استفدته|استفدتِه} من الورشة.'));
    if (!form.source) return setError(tr('Please tell us how you heard about our workshop.', '{اختر|اختاري} كيف {عرفت|عرفتِ} عن ورشتنا.'));
    if (form.source === 'other' && srcOther.trim().length < 2) return setError(tr('Please write where you heard about us.', '{اكتب|اكتبي} من أين {عرفت|عرفتِ} عنّا.'));
    setSending(true);
    setError('');
    try {
      const c = await workshopService.register(ws, { ...form, source: form.source === 'other' ? `other:${srcOther.trim()}` : form.source });
      try {
        localStorage.setItem(savedKey(ws.id), JSON.stringify(ws.hold && !codeMode ? { ...c, held: true } : c));
      } catch {
        /* ignore */
      }
      if (ws.hold && !codeMode) {
        setPending(c);
        setClaimEmail(form.email.trim());
      } else setCert(c);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error(err);
      if (isQuotaError(err?.code)) setQuota(true);
      setError(tr('Could not register, please try again.', 'تعذر التسجيل، {حاول|حاولي} مرة أخرى.') + (err?.code ? ` (${err.code})` : ''));
    } finally {
      setSending(false);
    }
  };

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ws) return;
    setCodeError('');
    setUnlocking(true);
    try {
      if (!(await workshopService.codeOk(ws.id, code))) {
        setCodeError(tr('This activation code is not correct.', 'كود التفعيل غير صحيح.'));
        return;
      }
      let c: CertificateRecord | null = pending;
      if (!c) {
        if (!/^\S+@\S+\.\S+$/.test(claimEmail.trim())) {
          setCodeError(tr('Write the email you registered with.', '{اكتب|اكتبي} البريد الذي {سجّلت|سجّلتِ} به.'));
          return;
        }
        c = await workshopService.findHeld(ws.id, claimEmail);
      }
      if (!c) {
        setCodeError(tr('No registration with this email. Please register first.', 'لا يوجد تسجيل بهذا البريد. {سجّل|سجّلي} أولًا من النموذج.'));
        return;
      }
      const { held, ...clean } = c as any;
      try {
        localStorage.setItem(savedKey(ws.id), JSON.stringify(clean));
      } catch {
        /* ignore */
      }
      setPending(null);
      setCert(clean);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setCodeError(tr('Could not check the code, please try again.', 'تعذر التحقق من الكود، {حاول|حاولي} مرة أخرى.'));
    } finally {
      setUnlocking(false);
    }
  };

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ws) return;
    setLookError('');
    if (!/^\S+@\S+\.\S+$/.test(lookEmail.trim())) return setLookError(tr('Write a valid email.', '{اكتب|اكتبي} بريدًا إلكترونيًا صحيحًا.'));
    setLooking(true);
    try {
      const c = await workshopService.findHeld(ws.id, lookEmail);
      if (!c) {
        setForm((f) => ({ ...f, email: lookEmail.trim() }));
        setShowForm(true);
        setLookError('');
        return;
      }
      try {
        localStorage.setItem(savedKey(ws.id), JSON.stringify(c));
      } catch {
        /* ignore */
      }
      setCert(c);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      if (isQuotaError(err?.code)) setQuota(true);
      setLookError(tr('Could not check, please try again.', 'تعذر التحقق، {حاول|حاولي} مرة أخرى.'));
    } finally {
      setLooking(false);
    }
  };

  const lookupBox = (
    <form onSubmit={lookup} className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-[#D4AF37]/60 shadow-md space-y-3">
      <h2 className="font-bold text-lg text-[var(--ink)] flex items-center gap-2">
        <Award className="w-5 h-5 text-[#D4AF37]" />
        {tr('Get your certificate', '{استلم|استلمي} {شهادتك|شهادتكِ}')}
      </h2>
      <div>
        <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('The email you registered with *', 'البريد الذي {سجّلت|سجّلتِ} به *')}</label>
        <input type="email" dir="ltr" value={lookEmail} onChange={(e) => setLookEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
      </div>
      {lookError && <p className="text-xs text-red-600">{lookError}</p>}
      <button type="submit" disabled={looking} className="w-full py-3.5 rounded-xl [background:var(--btn)] text-[var(--btnInk)] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60">
        {looking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4 text-[#D4AF37]" />}
        {tr('Show my certificate', '{أظهر|أظهري} شهادتي')}
      </button>
    </form>
  );

  const unlockBox = (
    <form onSubmit={unlock} className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-[#D4AF37]/60 shadow-md space-y-3">
      <h2 className="font-bold text-lg text-[var(--ink)] flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
        {tr('Do you have the activation code?', 'هل {معك|معكِ} كود التفعيل؟')}
      </h2>
      {!pending && (
        <div>
          <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('The email you registered with *', 'البريد الذي {سجّلت|سجّلتِ} به *')}</label>
          <input type="email" dir="ltr" value={claimEmail} onChange={(e) => setClaimEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
        </div>
      )}
      <div>
        <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Activation code *', 'كود التفعيل *')}</label>
        <input dir="ltr" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white tracking-widest font-bold text-center" />
      </div>
      {codeError && <p className="text-xs text-red-600">{codeError}</p>}
      <button type="submit" disabled={unlocking} className="w-full py-3.5 rounded-xl [background:var(--btn)] text-[var(--btnInk)] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60">
        {unlocking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4 text-[#D4AF37]" />}
        {tr('Show my certificate', '{أظهر|أظهري} {شهادتي|شهادتي}')}
      </button>
    </form>
  );

  const download = () => {
    const c = canvasRef.current;
    if (!c || !cert) return;
    c.toBlob(
      (blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `English-Zone-Certificate-${cert.serial}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      },
      'image/png'
    );
  };

  const printPdf = () => {
    const c = canvasRef.current;
    if (!c || !cert) return;
    const blob = canvasToPdfBlob(c);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `English-Zone-Certificate-${cert.serial}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  if (loading || codeMode === null) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  if (quota) return <QuotaNotice isAr={isAr} />;

  if (!ws || (!ws.active && !cert && !ws.hold)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <Award className="w-12 h-12 mx-auto text-[#D4AF37]" />
        <h1 className="font-serif-luxury font-bold text-2xl text-[#0A192F]">{tr('Registration is closed', 'التسجيل في هذه الورشة مغلق')}</h1>
        <p className="text-sm text-gray-600">{tr('Follow us to join the next free workshop.', '{تابعنا|تابعينا} {لتنضم|لتنضمي} إلى الورشة المجانية القادمة.')}</p>
        <button onClick={() => navigate('join-us')} className="px-6 py-3 rounded-xl bg-[#0A192F] text-[#F3E5AB] font-bold text-sm">
          {tr('Join the platform for free', '{انضم|انضمي} إلى المنصة مجانًا')}
        </button>
      </div>
    );
  }

  return (
    <div className={`relative min-h-screen py-10 ${ws.theme === 'white' ? 'ez-light' : ''}`} dir={isAr ? 'rtl' : 'ltr'} style={wsVars(ws.theme, '#0A192F', '#eef2f9')}>
      <WsLangToggle isAr={isAr} onToggle={toggleLang} />
      <WsBackdrop theme={ws.theme} />
      <div className="relative z-10 max-w-3xl mx-auto px-4 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#B8901F] text-xs font-bold">
            <Award className="w-3.5 h-3.5" />
            {isCourse ? tr('Course certificate', 'شهادة الكورس') : tr('Free workshop', 'ورشة مجانية')}
          </span>
          <h1 className="font-serif-luxury font-bold text-2xl sm:text-3xl text-[var(--ink)]">{ws.title}</h1>
          {ws.description && <p className="text-sm text-[var(--muted)] whitespace-pre-line">{ws.description}</p>}
        </div>

        {cert ? (
          <div className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-[#D4AF37]/40 shadow-md space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold">
              <CheckCircle2 className="w-5 h-5" />
              {tr('Congratulations! Here is your certificate.', 'مبارك! هذه {شهادتك|شهادتكِ}.')}
            </div>
            {ws.template ? (
              <div className="relative">
                {rendering && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                    <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
                  </div>
                )}
                <canvas ref={canvasRef} className="w-full h-auto rounded-xl border border-gray-200 shadow-sm" />
              </div>
            ) : (
              <p className="text-sm text-[var(--muted)]">{tr('The certificate design will be available soon.', 'تصميم الشهادة سيتوفر قريبًا.')}</p>
            )}
            <div className="flex flex-wrap gap-2">
              <button onClick={download} disabled={!ws.template} className="px-5 py-2.5 rounded-xl [background:var(--btn)] text-[var(--btnInk)] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
                <Download className="w-4 h-4 text-[#D4AF37]" />
                {tr('Download image', 'تحميل الشهادة (صورة)')}
              </button>
              <button onClick={printPdf} disabled={!ws.template} className="px-5 py-2.5 rounded-xl border border-[#D4AF37] text-[var(--ink)] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
                <Printer className="w-4 h-4 text-[#AA820A]" />
                {tr('Download PDF', 'تحميل PDF')}
              </button>
            </div>
            {renaming ? (
              <div className="p-3 rounded-2xl bg-[var(--box)] border border-[var(--boxLine)] space-y-2">
                <label className="block text-xs font-bold text-[var(--ink)]">{tr('Your name as it should appear on the certificate', '{اسمك|اسمكِ} كما {تريده|تريدينه} في الشهادة')}</label>
                <input value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={80} dir="auto" className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
                {renameErr && <p className="text-xs text-red-600">{renameErr}</p>}
                <div className="flex gap-2">
                  <button onClick={saveName} disabled={renameBusy} className="px-5 py-2.5 rounded-xl [background:var(--btn)] text-[var(--btnInk)] text-xs font-bold disabled:opacity-50 flex items-center gap-1.5">
                    {renameBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                    {tr('Save name', 'حفظ الاسم')}
                  </button>
                  <button onClick={() => setRenaming(false)} className="px-5 py-2.5 rounded-xl border border-[var(--line)] text-[var(--ink)] text-xs font-bold">
                    {tr('Cancel', 'إلغاء')}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  setNewName(cert.name);
                  setRenameErr('');
                  setRenaming(true);
                }}
                className="text-xs font-bold text-[var(--ink)] underline"
              >
                ✏️ {tr('Is there a mistake in your name? Edit it', 'هل يوجد خطأ في {اسمك|اسمكِ}؟ {عدّله|عدّليه}')}
              </button>
            )}
            <div className="text-xs text-[var(--muted)] flex flex-wrap items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {tr('Serial number:', 'الرقم التسلسلي:')} <b dir="ltr">{cert.serial}</b>
              <a href={verifyUrl(cert.serial)} target="_blank" rel="noopener noreferrer" className="text-[#AA820A] underline">
                {tr('Verification page', 'صفحة التحقق')}
              </a>
            </div>
          </div>
        ) : isCourse ? (
          <form onSubmit={submitCourse} className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-[var(--line)] shadow-md space-y-4">
            <h2 className="font-bold text-lg text-[var(--ink)]">{tr('Get your course certificate', '{استلم|استلمي} شهادة الكورس')}</h2>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Your phone number or email (as registered in the academy) *', 'رقم {هاتفك|هاتفكِ} أو {بريدك|بريدكِ} الإلكتروني المسجّل في الأكاديمية *')}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  inputMode="email"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    setFound(null);
                  }}
                  className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white"
                />
                {!found && (
                  <button type="button" onClick={checkPhone} disabled={checking || (form.phone.includes('@') ? form.phone.trim().length < 6 : form.phone.replace(/[^0-9]/g, '').length < 7)} className="px-4 py-3 rounded-xl [background:var(--btn)] text-[var(--btnInk)] text-xs font-bold disabled:opacity-50 flex items-center gap-1.5">
                    {checking && <Loader2 className="w-4 h-4 animate-spin" />}
                    {tr('Next', 'التالي')}
                  </button>
                )}
              </div>
            </div>
            {found && (
              <>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {tr(`Welcome ${found.name}! Write your review to get your certificate.`, `أهلًا ${found.name}! {اكتب|اكتبي} {تقييمك|تقييمكِ} {لتحصل|لتحصلي} على {شهادتك|شهادتكِ}.`)}
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Your rating of the course', '{تقييمك|تقييمكِ} للكورس')}</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })}>
                        <Star className={`w-7 h-7 ${n <= form.rating ? 'text-[#D4AF37] fill-current' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--ink)] mb-1">
                    {tr('How much did the course benefit you?', 'ما مدى {استفادتك|استفادتكِ} من الكورس؟')} <span className="text-[#AA820A]">{form.benefit} / 10</span>
                  </label>
                  <input type="range" min={1} max={10} value={form.benefit} onChange={(e) => setForm({ ...form, benefit: Number(e.target.value) })} className="w-full accent-[#D4AF37]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Your opinion of the course *', '{رأيك|رأيكِ} في الكورس *')}</label>
                  <p className="text-[11px] text-[var(--ink)] opacity-80 mb-1.5">{tr('What did you learn, and what would you tell someone thinking of joining?', 'ماذا {تعلّمت|تعلّمتِ}؟ وماذا {تقول|تقولين} لمن يفكر في الانضمام؟')}</p>
                  <textarea rows={4} value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} maxLength={2000} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
                </div>
              </>
            )}
            {error && <p className="text-xs text-red-600">{error}</p>}
            {found && (
              <button type="submit" disabled={sending} className="w-full py-3.5 rounded-xl [background:var(--btn)] text-[var(--btnInk)] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4 text-[#D4AF37]" />}
                {tr('Get my certificate', '{احصل|احصلي} على {شهادتك|شهادتكِ}')}
              </button>
            )}
          </form>
        ) : pending ? (
          <div className="space-y-4">
            <div className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-emerald-300 shadow-md space-y-2 text-center">
              <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600" />
              <h2 className="font-bold text-lg text-[var(--ink)]">{tr('Thank you! Registration successful ✅', 'شكرًا لكم، تم التسجيل بنجاح ✅')}</h2>
              <p className="text-sm text-[var(--ink)]">
                {tr('The activation code will be sent to you within two days at most.', 'سيتم إرسال كود التفعيل لكم في مدة أقصاها يومان.')}
              </p>
            </div>
          </div>
        ) : codeMode && !showForm ? (
          lookupBox
        ) : ws.hold && !ws.active ? (
          unlockBox
        ) : (
          <>
          {showForm && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-sm font-bold text-amber-900 text-center">
              {tr('You have not registered before. Register now to get your certificate.', '{أنت|أنتِ} لم {تسجّل|تسجّلي} من قبل، {سجّل|سجّلي} الآن {لتحصل|لتحصلي} على {شهادتك|شهادتكِ}.')}
            </div>
          )}
                    <form onSubmit={submit} className="bg-[var(--card)] backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-[var(--line)] shadow-md space-y-4">
            <h2 className="font-bold text-lg text-[var(--ink)]">{ws.hold && !codeMode ? tr('Register for your certificate', '{سجّل|سجّلي} للحصول على {شهادتك|شهادتكِ}') : tr('Register & get your certificate', '{سجّل|سجّلي} {واحصل|واحصلي} على {شهادتك|شهادتكِ} فورًا')}</h2>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Write your full name as you want it on the certificate *', '{اكتب|اكتبي} {اسمك|اسمكِ} الثلاثي كما {تريده|تريدينه} في الشهادة *')}</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Email *', 'البريد الإلكتروني *')}</label>
                <input type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('WhatsApp (optional)', 'رقم الواتساب (اختياري)')}</label>
                <input type="tel" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Country (optional)', 'الدولة (اختياري)')}</label>
              <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1.5">{tr('How did you hear about our workshop? *', 'كيف {عرفت|عرفتِ} عن ورشتنا؟ *')}</label>
              <div className="flex flex-wrap gap-2">
                {SOURCE_OPTIONS.map((o) => (
                  <button
                    type="button"
                    key={o.k}
                    onClick={() => setForm({ ...form, source: o.k })}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold transition ${form.source === o.k ? 'bg-[#D4AF37] border-[#D4AF37] text-[#0A192F]' : 'bg-white border-gray-300 text-[#1f2433]'}`}
                  >
                    {isAr ? o.ar : o.en}
                  </button>
                ))}
              </div>
              {form.source === 'other' && (
                <input value={srcOther} onChange={(e) => setSrcOther(e.target.value)} maxLength={100} placeholder={tr('Where did you hear about us?', 'من أين {عرفت|عرفتِ} عنّا؟')} className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('Your rating of the workshop', '{تقييمك|تقييمكِ} للورشة')}</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })}>
                    <Star className={`w-7 h-7 ${n <= form.rating ? 'text-[#D4AF37] fill-current' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1">
                {tr('How much did the workshop benefit you?', 'ما مدى {استفادتك|استفادتكِ} من الورشة؟')} <span className="text-[#AA820A]">{form.benefit} / 10</span>
              </label>
              <input type="range" min={1} max={10} value={form.benefit} onChange={(e) => setForm({ ...form, benefit: Number(e.target.value) })} className="w-full accent-[#D4AF37]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] mb-1">{tr('What was the most useful thing you learned in the workshop? *', 'ما أكثر شيء {استفدتَ|استفدتِ} منه في الورشة؟ *')}</label>
              <p className="text-[11px] text-[var(--ink)] opacity-80 mb-1.5">{tr('Write a sentence or two for anyone thinking of joining our next workshops: what you learned and how you felt.', '{اكتب|اكتبي} جملة أو جملتين لمن يفكر في حضور ورشاتنا القادمة: ماذا {تعلّمت|تعلّمتِ} وكيف كان شعورك.')}</p>
              <textarea rows={4} value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} maxLength={2000} className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm text-[#1f2433] bg-white" />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button type="submit" disabled={sending} className="w-full py-3.5 rounded-xl [background:var(--btn)] text-[var(--btnInk)] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4 text-[#D4AF37]" />}
              {ws.hold ? tr('Register', '{سجّل|سجّلي} الآن') : tr('Get my certificate', '{احصل|احصلي} على {شهادتك|شهادتكِ}')}
            </button>
          </form>
          </>
        )}

      </div>
    </div>
  );
};
