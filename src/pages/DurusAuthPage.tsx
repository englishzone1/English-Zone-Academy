import React, { useEffect, useState } from 'react';
import { Loader2, LogIn, UserPlus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInButton, OrDivider, googleErrorMessage } from '../components/common/GoogleSignInButton';
import { SL_COUNTRIES, SL_COUNTRY_ORDER } from '../services/schoolPricing';

// دخول وتسجيل «دروس زون»: بنفس شكل المنصة، والتسجيل يُحفظ بعلامة «دروس زون»
export const DurusAuthPage: React.FC<{ navigate: (r: string) => void; mode?: 'login' | 'signup' }> = ({ navigate, mode: startMode = 'login' }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { login, registerVisitor, loginWithGoogle, isAuthenticated } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>(startMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('durus-account');
  }, [isAuthenticated]);

  const errText = (code?: string) => {
    switch (code) {
      case 'auth/email-already-in-use':
        return tr('This email already has an account. Please log in.', 'هذا البريد له حساب من قبل، {سجّل|سجّلي} الدخول.');
      case 'auth/weak-password':
        return tr('Password must be at least 6 characters.', 'كلمة المرور 6 أحرف على الأقل.');
      case 'auth/invalid-email':
        return tr('The email address is not valid.', 'البريد الإلكتروني غير صحيح.');
      default:
        return googleErrorMessage(code, isAr) || tr('Something went wrong, please try again.', 'حدث خطأ، {حاول|حاولي} مرة أخرى.');
    }
  };

  const countryName = (c: string) => {
    const x: any = (SL_COUNTRIES as any)[c];
    return x ? (isAr ? x.nameAr || x.ar || c : x.nameEn || x.en || c) : c;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || password.length < 6) {
      setError(tr('Write your email and a password (6+ characters).', '{اكتب|اكتبي} البريد الإلكتروني وكلمة مرور من 6 أحرف على الأقل.'));
      return;
    }
    if (mode === 'signup' && (!name.trim() || !phone.trim())) {
      setError(tr('Please write the name and WhatsApp number.', '{اكتب|اكتبي} الاسم ورقم الواتساب.'));
      return;
    }
    setBusy(true);
    if (mode === 'login') {
      const r = await login(email, password);
      setBusy(false);
      if (r.success) navigate('durus-account');
      else setError(tr('Wrong email or password.', 'البريد أو كلمة المرور غير صحيحة.'));
      return;
    }
    const r = await registerVisitor({ name: name.trim(), phone: phone.trim(), country: country ? countryName(country) : '', email, password, kind: 'registrant', source: 'durus' });
    setBusy(false);
    if (r.success) navigate('durus-account');
    else setError(errText(r.code));
  };

  const viaGoogle = async () => {
    setError('');
    setBusy(true);
    const r = mode === 'signup' ? await registerVisitor({ name: name.trim(), phone: phone.trim(), country: country ? countryName(country) : '', google: true, kind: 'registrant', source: 'durus' }) : await loginWithGoogle();
    setBusy(false);
    if (r.success) navigate('durus-account');
    else if (r.code !== 'redirect') setError(errText(r.code));
  };

  const inp = 'w-full px-4 py-3 rounded-xl border-2 border-[#E9D9A6] text-sm bg-white focus:outline-none focus:border-[#B91C1C]';

  return (
    <div className="min-h-[75vh] bg-gradient-to-b from-[#2A0606] via-[#6B1010] to-[#8E1616] px-4 py-8">
      <div className="max-w-md mx-auto rounded-3xl bg-white border-4 border-[#D4AF37] shadow-[0_16px_50px_rgba(0,0,0,0.45)] p-6 space-y-4">
        <div className="text-center space-y-2">
          <img src="/durus/logo-sm.jpg" alt="" className="w-20 h-20 mx-auto rounded-2xl border-2 border-[#D4AF37] object-cover" />
          <h1 className="font-extrabold text-xl text-[#8E1616]">
            {mode === 'login' ? tr('Log in to Durus Zone', 'الدخول إلى دروس زون') : tr('Create a Durus Zone account', 'إنشاء حساب في دروس زون')}
          </h1>
          <p className="text-xs text-gray-500">
            {mode === 'login'
              ? tr('For parents and students who have an account.', 'لأولياء الأمور والطلاب الذين لهم حساب.')
              : tr('One account for the parent to follow the child’s lessons.', 'حساب واحد لولي الأمر لمتابعة دروس {ابنه|ابنها}.')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FBF3DC]">
          {(['login', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError('');
              }}
              className={`py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 ${mode === m ? 'bg-[#8E1616] text-white shadow' : 'text-[#4A0D0D]'}`}
            >
              {m === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {m === 'login' ? tr('Log in', 'دخول') : tr('New account', 'حساب جديد')}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={tr('Parent or student name', 'اسم ولي الأمر أو الطالب')} className={inp} />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={tr('WhatsApp number', 'رقم الواتساب')} dir="ltr" inputMode="tel" className={inp} />
              <select value={country} onChange={(e) => setCountry(e.target.value)} className={inp}>
                <option value="">{tr('Country (optional)', 'البلد (اختياري)')}</option>
                {SL_COUNTRY_ORDER.map((c: string) => (
                  <option key={c} value={c}>
                    {countryName(c)}
                  </option>
                ))}
              </select>
            </>
          )}
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tr('Email', 'البريد الإلكتروني')} dir="ltr" type="email" className={inp} />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder={tr('Password (6+ characters)', 'كلمة المرور (6 أحرف أو أكثر)')} dir="ltr" type="password" className={inp} />
          {error && <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#4A0D0D] font-extrabold text-base shadow disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'login' ? tr('Log in', 'دخول') : tr('Create account', 'إنشاء الحساب')}
          </button>
        </form>

        <OrDivider isAr={isAr} />
        <GoogleSignInButton onClick={viaGoogle} disabled={busy} isAr={isAr} />
      </div>
    </div>
  );
};
