import { DurusSignups } from './DurusSignups';
import React, { useEffect, useState } from 'react';
import { SL_COUNTRIES, SL_COUNTRY_ORDER, SLCountry, fmtPrice, slSubjectRow, slIntlRow, SL_BANDS } from '../../services/schoolPricing';
import { Loader2, Save, Plus, Trash2, ChevronDown, MessageCircle, RefreshCw, Wand2 } from 'lucide-react';
import {
  schoolLessonsService,
  buildAgreedSLConfig,
  newSLId,
  money,
  SLConfig,
  SLCurriculum,
  SLGrade,
  SLBooking,
  SLBookingStatus,
  EMPTY_SL_CONFIG
} from '../../services/schoolLessonsService';

const STATUS: { id: SLBookingStatus; ar: string; en: string; cls: string }[] = [
  { id: 'new', ar: 'جديد', en: 'New', cls: 'bg-red-600 text-white' },
  { id: 'contacted', ar: 'تم التواصل', en: 'Contacted', cls: 'bg-amber-100 text-amber-800' },
  { id: 'confirmed', ar: 'مؤكَّد', en: 'Confirmed', cls: 'bg-green-100 text-green-800' },
  { id: 'cancelled', ar: 'ملغى', en: 'Cancelled', cls: 'bg-gray-200 text-gray-600' }
];

// الإدارة: المناهج والصفوف والأسعار والشروط، وطلبات الحجز
export const AdminSchoolLessons: React.FC<{ isAr: boolean; onNotice: (m: string) => void }> = ({ isAr, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [cfg, setCfg] = useState<SLConfig>(EMPTY_SL_CONFIG);
  const [bookings, setBookings] = useState<SLBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState<string>('');
  const [armed, setArmed] = useState<string>(''); // حذف بضغطتين

  const load = async () => {
    setLoading(true);
    try {
      const [c, b] = await Promise.all([schoolLessonsService.getConfig(true), schoolLessonsService.listBookings().catch(() => [])]);
      setCfg(c);
      setBookings(b);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await schoolLessonsService.saveConfig(cfg);
      onNotice(tr('Saved', 'تم الحفظ'));
    } catch (e: any) {
      onNotice(`${tr('Could not save:', 'تعذر الحفظ:')} ${e?.code || ''}`);
    } finally {
      setSaving(false);
    }
  };

  const setC = (id: string, patch: Partial<SLCurriculum>) =>
    setCfg((p) => ({ ...p, curricula: p.curricula.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const setG = (cid: string, gid: string, patch: Partial<SLGrade>) =>
    setCfg((p) => ({
      ...p,
      curricula: p.curricula.map((c) => (c.id === cid ? { ...c, grades: c.grades.map((g) => (g.id === gid ? { ...g, ...patch } : g)) } : c))
    }));

  const setStatus = async (b: SLBooking, s: SLBookingStatus) => {
    try {
      await schoolLessonsService.setBookingStatus(b.id, s);
      setBookings((l) => l.map((x) => (x.id === b.id ? { ...x, status: s } : x)));
    } catch (e: any) {
      onNotice(`${tr('Could not update:', 'تعذر التحديث:')} ${e?.code || ''}`);
    }
  };
  const remove = async (b: SLBooking) => {
    if (armed !== b.id) return setArmed(b.id);
    try {
      await schoolLessonsService.deleteBooking(b.id);
      setBookings((l) => l.filter((x) => x.id !== b.id));
    } catch (e: any) {
      onNotice(`${tr('Could not delete:', 'تعذر الحذف:')} ${e?.code || ''}`);
    }
    setArmed('');
  };

  const inp = 'w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm';
  const numInp = 'w-20 rounded-lg border border-gray-300 px-2 py-1 text-sm text-center';

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  const newCount = bookings.filter((b) => b.status === 'new').length;

  return (
    <div className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
      <DurusSignups isAr={isAr} />
      {/* الحجوزات */}
      <section className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-[#0A192F] flex items-center gap-2">
            {tr('Bookings', 'طلبات الحجز')}
            {newCount > 0 && <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-xs">{tr(`${newCount} new`, `${newCount} جديد`)}</span>}
          </h3>
          <button onClick={load} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" aria-label={tr('Refresh', 'تحديث')}>
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        {bookings.length === 0 && <p className="text-sm text-gray-500">{tr('No bookings yet.', 'لا توجد طلبات حجز بعد.')}</p>}
        <div className="space-y-2">
          {bookings.map((b) => {
            const st = STATUS.find((s) => s.id === b.status) || STATUS[0];
            const wa = `https://wa.me/${b.whatsapp.replace(/\D/g, '')}`;
            return (
              <div key={b.id} className="rounded-xl border border-gray-200 p-3 text-sm space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-[#0A192F]">{b.parentName}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${st.cls}`}>{isAr ? st.ar : st.en}</span>
                </div>
                <p className="text-gray-700">
                  {b.curriculumName} · {b.gradeName} · {b.country}
                </p>
                <p className="text-gray-700">
                  <b>{tr('Subjects:', 'المواد:')}</b> {b.subjects}
                </p>
                {b.preferredTimes && (
                  <p className="text-gray-700">
                    <b>{tr('Times:', 'المواعيد:')}</b> {b.preferredTimes}
                  </p>
                )}
                <p className="text-gray-700">
                  <b>{tr('Lessons per month:', 'الحصص شهريًا:')}</b> {b.sessionsPerMonth}
                </p>
                {b.notes && <p className="text-gray-600 text-xs whitespace-pre-line">{b.notes}</p>}
                <p className="text-[11px] text-gray-400" dir="ltr">
                  {new Date(b.createdAt).toLocaleString(isAr ? 'ar' : 'en')}
                </p>
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold flex items-center gap-1" dir="ltr">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {b.whatsapp}
                  </a>
                  {STATUS.filter((s) => s.id !== b.status).map((s) => (
                    <button key={s.id} onClick={() => setStatus(b, s.id)} className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-bold hover:bg-gray-50">
                      {isAr ? s.ar : s.en}
                    </button>
                  ))}
                  <button onClick={() => remove(b)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${armed === b.id ? 'bg-red-600 text-white' : 'border border-red-200 text-red-700'}`}>
                    <Trash2 className="w-3.5 h-3.5" />
                    {armed === b.id ? tr('Tap again to delete', 'اضغطي مرة أخرى للحذف') : tr('Delete', 'حذف')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* الإعدادات العامة */}
      <section className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-bold text-[#0A192F]">{tr('Curricula, prices & terms', 'المناهج والأسعار والشروط')}</h3>
          <div className="flex gap-2">
            {cfg.curricula.length === 0 && (
              <button onClick={() => setCfg(buildAgreedSLConfig())} className="px-3 py-2 rounded-xl bg-[#D4AF37] text-[#0A192F] text-xs font-bold flex items-center gap-1.5">
                <Wand2 className="w-4 h-4" />
                {tr('Fill in the agreed curricula, prices and terms', 'تعبئة المناهج والأسعار والشروط المتفق عليها')}
              </button>
            )}
            <button onClick={save} disabled={saving} className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {tr('Save', 'حفظ')}
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs font-bold text-gray-600">{tr('Slogan (Arabic, shown in bold)', 'العبارة البارزة (عربي، بخط عريض)')}</span>
            <textarea className={inp} rows={2} value={cfg.sloganAr} onChange={(e) => setCfg({ ...cfg, sloganAr: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-gray-600">{tr('Slogan (English)', 'العبارة البارزة (إنجليزي)')}</span>
            <textarea className={inp} rows={2} dir="ltr" value={cfg.sloganEn} onChange={(e) => setCfg({ ...cfg, sloganEn: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-gray-600">{tr('Intro (Arabic)', 'النبذة (عربي)')}</span>
            <textarea className={inp} rows={3} value={cfg.introAr} onChange={(e) => setCfg({ ...cfg, introAr: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-gray-600">{tr('Intro (English)', 'النبذة (إنجليزي)')}</span>
            <textarea className={inp} rows={3} dir="ltr" value={cfg.introEn} onChange={(e) => setCfg({ ...cfg, introEn: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-gray-600">{tr('Terms (Arabic)', 'الشروط (عربي)')}</span>
            <textarea className={inp} rows={8} value={cfg.termsAr} onChange={(e) => setCfg({ ...cfg, termsAr: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-bold text-gray-600">{tr('Terms (English)', 'الشروط (إنجليزي)')}</span>
            <textarea className={inp} rows={8} dir="ltr" value={cfg.termsEn} onChange={(e) => setCfg({ ...cfg, termsEn: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-bold text-gray-600">{tr('Lessons in the monthly package', 'عدد حصص الباقة الشهرية')}</span>
            <input type="number" className={numInp} value={cfg.packageSessions} onChange={(e) => setCfg({ ...cfg, packageSessions: Number(e.target.value) || 8 })} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-bold text-gray-600">{tr('Lesson length (minutes)', 'مدة الحصة (دقيقة)')}</span>
            <input type="number" className={numInp} value={cfg.sessionMinutes} onChange={(e) => setCfg({ ...cfg, sessionMinutes: Number(e.target.value) || 60 })} />
          </label>
        </div>
        <SLPriceTable isAr={isAr} />
      </section>

      {/* المناهج والصفوف */}
      <section className="space-y-2">
        {cfg.curricula.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-gray-200">
            <button onClick={() => setOpen(open === c.id ? '' : c.id)} className="w-full flex items-center justify-between gap-2 p-3">
              <span className="flex items-center gap-2 font-bold text-[#0A192F]">
                {isAr ? c.nameAr || tr('New curriculum', 'منهج جديد') : c.nameEn || 'New curriculum'}
                {!c.active && <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">{tr('Hidden', 'مخفي')}</span>}
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${open === c.id ? 'rotate-180' : ''}`} />
            </button>
            {open === c.id && (
              <div className="p-3 pt-0 space-y-3">
                <div className="grid sm:grid-cols-2 gap-2">
                  <input className={inp} value={c.nameAr} onChange={(e) => setC(c.id, { nameAr: e.target.value })} placeholder={tr('Name (Arabic)', 'الاسم (عربي)')} />
                  <input className={inp} dir="ltr" value={c.nameEn} onChange={(e) => setC(c.id, { nameEn: e.target.value })} placeholder="Name (English)" />
                  <select className={inp} value={c.kind} onChange={(e) => setC(c.id, { kind: e.target.value as SLCurriculum['kind'] })}>
                    <option value="national">{tr('National', 'وطني')}</option>
                    <option value="international">{tr('International', 'دولي')}</option>
                  </select>
                  <label className="flex items-center gap-2 text-sm font-bold">
                    <input type="checkbox" checked={c.active} onChange={(e) => setC(c.id, { active: e.target.checked })} />
                    {tr('Shown on the site', 'ظاهر في الموقع')}
                  </label>
                </div>

                <div className="space-y-2">
                  {c.grades.map((g) => (
                    <div key={g.id} className="rounded-xl border border-gray-200 p-2.5 space-y-2 bg-[#FAF8F5]">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input className={inp} value={g.nameAr} onChange={(e) => setG(c.id, g.id, { nameAr: e.target.value })} placeholder={tr('Grade (Arabic)', 'الصف (عربي)')} />
                        <input className={inp} dir="ltr" value={g.nameEn} onChange={(e) => setG(c.id, g.id, { nameEn: e.target.value })} placeholder="Grade (English)" />
                        <input className={inp} value={g.subjectsAr} onChange={(e) => setG(c.id, g.id, { subjectsAr: e.target.value })} placeholder={tr('Subjects (Arabic)', 'المواد (عربي)')} />
                        <input className={inp} dir="ltr" value={g.subjectsEn} onChange={(e) => setG(c.id, g.id, { subjectsEn: e.target.value })} placeholder="Subjects (English)" />
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-gray-600">
                        <button
                          onClick={() => setC(c.id, { grades: c.grades.filter((x) => x.id !== g.id) })}
                          className="ms-auto p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label={tr('Remove grade', 'حذف الصف')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setC(c.id, { grades: [...c.grades, { id: newSLId('GR'), nameAr: '', nameEn: '', subjectsAr: '', subjectsEn: '', price: 0, packagePrice: 0 }] })}
                    className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {tr('Add grade', 'إضافة صف')}
                  </button>
                  <button
                    onClick={() => setCfg((p) => ({ ...p, curricula: p.curricula.filter((x) => x.id !== c.id) }))}
                    className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {tr('Remove curriculum', 'حذف المنهج')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        <button
          onClick={() => {
            const id = newSLId('CUR');
            setCfg((p) => ({ ...p, curricula: [...p.curricula, { id, nameAr: '', nameEn: '', kind: 'national', active: true, grades: [] }] }));
            setOpen(id);
          }}
          className="px-3 py-2 rounded-xl border-2 border-dashed border-gray-300 text-sm font-bold text-gray-600 w-full flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {tr('Add curriculum', 'إضافة منهج')}
        </button>
        <p className="text-xs text-gray-500">{tr('Changes appear on the site after you press Save.', 'التغييرات تظهر في الموقع بعد الضغط على «حفظ».')}</p>
      </section>
    </div>
  );
};

// جدول الأسعار حسب الدولة (يراه ولي الأمر بعد كتابة بياناته برقم من دولته)
const SLPriceTable: React.FC<{ isAr: boolean }> = ({ isAr }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [k, setK] = useState<SLCountry>('sa');
  return (
    <div className="rounded-xl border border-gray-200 p-3 space-y-2 bg-[#FAF8F5]">
      <p className="text-xs font-bold text-[#0A192F]">
        {tr('Prices by country (per lesson, one subject). Parents see only their country’s price after entering a phone number from it.', 'الأسعار حسب الدولة (للحصة، للمادة الواحدة). يرى ولي الأمر سعر دولته فقط بعد كتابة رقم منها.')}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {SL_COUNTRY_ORDER.map((c) => (
          <button key={c} onClick={() => setK(c)} className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${k === c ? 'bg-[#0A192F] text-white border-[#0A192F]' : 'bg-white border-gray-200'}`}>
            {isAr ? SL_COUNTRIES[c].ar : SL_COUNTRIES[c].en}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-center">
          <thead>
            <tr className="text-gray-500">
              <th className="p-1 text-start">{tr('Subject', 'المادة')}</th>
              {SL_BANDS.map((b) => (
                <th key={b} className="p-1">{tr('Grades', 'الصفوف')} {b}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(() => {
              const t = slSubjectRow(k);
              const rows: [string, (number | null)[]][] = [
                [tr('Quran and Islamic studies', 'القرآن والتربية الإسلامية'), [t.religion, t.religion, t.religion, t.religion]],
                [tr('Arabic and social studies', 'العربية والاجتماعيات'), t.arabic],
                [tr('Maths and science', 'الرياضيات والعلوم'), t.math],
                [tr('English', 'الإنجليزية'), t.english],
                [tr('Physics, chemistry, biology', 'فيزياء، كيمياء، أحياء'), [null, null, null, t.sci]],
                [tr('International: English, maths, science', 'الدولي: الإنجليزية والرياضيات والعلوم'), slIntlRow(k)]
              ];
              return rows.map(([label, vals]) => (
                <tr key={label} className="border-t border-gray-200">
                  <td className="p-1 font-bold text-start">{label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="p-1">{v == null ? '—' : fmtPrice(v, k, isAr)}</td>
                  ))}
                </tr>
              ));
            })()}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-gray-500">{tr('Monthly package = 8 lessons. New bookings: 10% off for the first 2 months. 4+ subjects: 15% off the full price for the first 3 months (not combined).', 'الباقة الشهرية = 8 حصص. الحجز الجديد: خصم 10% لأول شهرين. 4 مواد فأكثر: خصم 15% من السعر الأصلي لأول 3 أشهر (لا يُجمعان).')}</p>
    </div>
  );
};
