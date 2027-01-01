import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavTiles, TileStyles } from '../common/NavTiles';
import { GraduationCap, Award } from 'lucide-react';
import { copyText } from '../../utils/copyText';
import { makeZip } from '../../utils/zipStore';
import { RegPageStrip } from './WorkshopRegPage';
import { CourseRoster, COURSE_TESTS } from './CourseRoster';
import { workshopReviewsService, firstName, PublicWorkshopReview } from '../../services/workshopReviewsService';
import { WsThemePicker, WsTheme } from '../common/WorkshopTheme';
import { eventsAdmin, EVENTS_ADMIN_EMAIL } from '../../services/firebaseEvents';
import { migrateEventsData, signupService, WorkshopSignup } from '../../services/workshopService';
import { Plus, Copy, Trash2, Edit3, Upload, Save, Download, Link as LinkIcon, Eye, EyeOff, Loader2, X, Star, Files } from 'lucide-react';
import {
  workshopService,
  workshopPageService,
  renderCertificate,
  compressTemplate,
  compressPoster,
  DEFAULT_LAYOUT,
  DEFAULT_PERCENT_SPOT,
  SOURCE_OPTIONS,
  sourceLabel,
  NAME_MAX_W,
  Workshop,
  WorkshopReg,
  CertLayout,
  TextSpot,
  workshopUrl,
  verifyUrl
} from '../../services/workshopService';

const FONTS: TextSpot['font'][] = ['Tajawal', 'Cinzel', 'Plus Jakarta Sans'];

// الإدارة فقط: الورش المجانية وقالب الشهادة والمسجّلات وتقييماتهن
const AdminWorkshopsInner: React.FC<{ isAr: boolean; onNotice: (m: string) => void }> = ({ isAr, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [list, setList] = useState<Workshop[]>([]);
  const [published, setPublished] = useState<Record<string, PublicWorkshopReview>>({});
  const [regs, setRegs] = useState<WorkshopReg[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Workshop> | null>(null);
  const [filter, setFilter] = useState('');
  const [tab, setTab] = useState<'' | 'w' | 'c' | 'r'>('');

  const load = async () => {
    setLoading(true);
    try {
      const [w, r] = await Promise.all([workshopService.list(), workshopService.registrations().catch(() => [])]);
      workshopReviewsService.listPublished().then(setPublished).catch(() => {});
      setList(w);
      setRegs(r);
    } catch (e: any) {
      onNotice(`${tr('Could not load workshops:', 'تعذر تحميل الورش:')} ${e?.code || ''}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const copyLink = async (id: string) => {
    if (await copyText(workshopUrl(id))) onNotice(tr('Link copied.', 'تم نسخ الرابط.'));
  };

  const shown = useMemo(() => regs.filter((r) => !filter || r.workshopId === filter), [regs, filter]);

  const exportCsv = () => {
    const head = ['Serial', 'Workshop', 'Name', 'Email', 'WhatsApp', 'Country', 'Rating', 'Benefit/10', 'Feedback', 'Date', 'Percent', 'Heard from'];
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = shown.map((r) => [r.serial, r.workshopTitle, r.name, r.email, r.phone, r.country, r.rating, r.benefit, r.feedback, r.createdAt?.slice(0, 10), (r as any).percent ?? '', sourceLabel(r.source, true)].map(esc).join(','));
    const blob = new Blob(['﻿' + [head.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'workshop-registrations.csv';
    a.click();
  };

  // الشهادة كما تراها المتدربة: نرسمها هنا من قالب الورشة والاسم والرقم
  const [certBusy, setCertBusy] = useState('');
  const localDay = (iso: string) => {
    const d = iso ? new Date(iso) : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const certBlob = async (r: WorkshopReg): Promise<Blob | null> => {
    const w = list.find((x) => x.id === r.workshopId);
    if (!w || !w.template) return null;
    const c = document.createElement('canvas');
    await renderCertificate(c, w.template, (w.layout as CertLayout) || DEFAULT_LAYOUT, {
      name: r.name,
      issuedAt: localDay(r.createdAt),
      serial: r.serial,
      percent: (r as any).percent
    });
    return await new Promise((res) => c.toBlob((b) => res(b), 'image/jpeg', 0.92));
  };
  const certFileName = (r: WorkshopReg) => `${String(r.name || 'certificate').replace(/[\\/:*?"<>|]+/g, ' ').trim()} - ${r.serial}.jpg`;
  const saveBlob = (b: Blob, name: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const viewCert = async (r: WorkshopReg, download: boolean) => {
    setCertBusy(r.serial);
    try {
      const b = await certBlob(r);
      if (!b) return onNotice(tr('This workshop has no certificate design.', 'هذه الورشة ليس لها تصميم شهادة.'));
      if (download) saveBlob(b, certFileName(r));
      else window.open(URL.createObjectURL(b), '_blank');
    } catch (e: any) {
      onNotice(`${tr('Could not make the certificate:', 'تعذّر تجهيز الشهادة:')} ${e?.message || ''}`);
    } finally {
      setCertBusy('');
    }
  };
  const downloadAllCerts = async () => {
    if (!shown.length) return;
    setCertBusy('all');
    try {
      const files: { name: string; data: Uint8Array }[] = [];
      const used = new Set<string>();
      for (let i = 0; i < shown.length; i++) {
        setCertBusy(`all:${i + 1}/${shown.length}`);
        const b = await certBlob(shown[i]);
        if (!b) continue;
        let n = certFileName(shown[i]);
        while (used.has(n)) n = n.replace(/\.jpg$/, '-2.jpg');
        used.add(n);
        files.push({ name: n, data: new Uint8Array(await b.arrayBuffer()) });
      }
      if (!files.length) return onNotice(tr('No certificate designs found.', 'لا توجد تصاميم شهادات لهذه الورش.'));
      const w = list.find((x) => x.id === filter);
      saveBlob(makeZip(files), `${w ? w.title.replace(/[\\/:*?"<>|]+/g, ' ').trim() : 'certificates'} - ${files.length}.zip`);
      onNotice(tr(`${files.length} certificates downloaded.`, `تم تحميل ${files.length} شهادة في ملف واحد.`));
    } catch (e: any) {
      onNotice(`${tr('Could not make the file:', 'تعذّر تجهيز الملف:')} ${e?.message || ''}`);
    } finally {
      setCertBusy('');
    }
  };

  const stats = (id: string) => {
    const r = regs.filter((x) => x.workshopId === id);
    const avg = (k: 'rating' | 'benefit') => (r.length ? (r.reduce((s, x) => s + (Number(x[k]) || 0), 0) / r.length).toFixed(1) : '—');
    return { count: r.length, rating: avg('rating'), benefit: avg('benefit') };
  };

  if (editing) {
    return (
      <WorkshopEditor
        isAr={isAr}
        initial={editing}
        onCancel={() => setEditing(null)}
        onSaved={async () => {
          setEditing(null);
          await load();
          onNotice(editing?.type === 'certificate' ? tr('Certificate saved.', 'تم حفظ الشهادة.') : tr('Workshop saved.', 'تم حفظ الورشة.'));
        }}
        onNotice={onNotice}
      />
    );
  }

  const tiles = [
    { k: 'w' as const, icon: '🎓', ico: GraduationCap, tone: 'navy' as const, t: tr('Workshops', 'الورش'), d: tr('Workshops, registration links and pre-registrations', 'الورش وروابط التسجيل والمسجّلات قبل الورشة') },
    { k: 'c' as const, icon: '📜', ico: Award, tone: 'gold' as const, t: tr('Certificates', 'الشهادات'), d: tr('Certificate designs, issued certificates and downloads', 'تصاميم الشهادات والشهادات الصادرة وتحميلها') },
    { k: 'r' as const, icon: '⭐', ico: Star, tone: 'violet' as const, t: tr('Reviews', 'التقييمات'), d: tr('Ratings, feedback and publishing reviews', 'تقييمات المتدربات وآراؤهن ونشرها') }
  ];
  if (!tab)
    return (
      <>
        <TileStyles />
        <NavTiles
          size="lg"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          items={tiles.map((x) => ({ id: x.k, label: x.t, sub: x.d, icon: x.ico, tone: x.tone, onClick: () => setTab(x.k) }))}
        />
      </>
    );
  const cur = tiles.find((x) => x.k === tab)!;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setTab('')} className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold">
          {isAr ? '→ رجوع' : '← Back'}
        </button>
        <h2 className="font-bold text-lg text-[#0A192F]">
          {cur.icon} {cur.t}
        </h2>
      </div>
      {tab === 'w' && <EventsTools isAr={isAr} onNotice={onNotice} />}
      {tab !== 'r' && (
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-luxury font-bold text-xl text-[#0A192F]">{tab === 'w' ? tr('Workshops', 'الورش') : tr('Certificate designs', 'تصاميم الشهادات')}</h2>
            <p className="text-xs text-gray-500">
              {tr('Share the workshop link; attendees register, rate it and get a certificate with a serial number and QR code instantly.', 'شاركي رابط الورشة: تسجّل المتدربة وتقيّم الورشة وتحصل فورًا على شهادة برقم تسلسلي ورمز QR للتحقق.')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {tab === 'w' && (
            <button onClick={() => setEditing({ title: '', active: true, layout: DEFAULT_LAYOUT, type: 'workshop' })} className="px-4 py-2.5 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#D4AF37]" />
              {tr('New workshop', 'ورشة جديدة')}
            </button>
            )}
            {tab === 'c' && (
            <button onClick={() => setEditing({ title: '', active: true, layout: DEFAULT_LAYOUT, type: 'certificate' })} className="px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#0A192F] text-xs font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              {tr('New certificate', 'شهادة جديدة')}
            </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-center text-xs text-gray-500">{tr('Loading...', 'جارٍ التحميل...')}</div>
        ) : list.length === 0 ? (
          <div className="p-6 text-center text-xs text-gray-500 bg-[#FAF8F5] rounded-2xl">{tr('No workshops yet.', 'لا توجد ورش بعد.')}</div>
        ) : (
          <div className="space-y-5">
            {[
              { key: 'w', label: tr('Workshops & registration links', 'الورش وروابط التسجيل'), items: list.filter((w) => w.type === 'workshop') },
              { key: 'c', label: tr('Certificates', 'الشهادات'), items: list.filter((w) => w.type !== 'workshop') }
            ].filter((sec) => sec.key === tab).map((sec) => (
            <div key={sec.key} className="space-y-3">
              <h3 className="text-sm font-bold text-[#0A192F] border-b border-gray-100 pb-1">{sec.label} ({sec.items.length})</h3>
              {sec.items.length === 0 && <div className="p-4 text-center text-[11px] text-gray-400 bg-[#FAF8F5] rounded-2xl">{tr('Nothing here yet.', 'لا يوجد شيء بعد.')}</div>}
            {sec.items.map((w) => {
              const s = stats(w.id);
              const isWs = w.type === 'workshop';
              const isCert = w.type !== 'workshop';
              const hasPage = w.type !== 'certificate';
              return (
                <div key={w.id} className="p-4 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center gap-3">
                  {isCert && (w.template ? <img src={w.template} alt="" className="w-24 h-16 object-cover rounded-lg border" /> : <div className="w-24 h-16 rounded-lg bg-gray-100 text-[10px] text-gray-400 flex items-center justify-center">{tr('No template', 'بلا قالب')}</div>)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <b className="text-sm text-[#0A192F]">{w.title}</b>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${w.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        {w.active ? tr('Open', 'مفتوحة') : tr('Closed', 'مغلقة')}
                      </span>
                    </div>
                    {isCert && <div className="text-[11px] text-gray-500 mt-0.5">
                      {tr('Registrations', 'المسجّلات')}: {s.count} • ⭐ {s.rating} • {tr('Benefit', 'الاستفادة')}: {s.benefit}/10
                    </div>}
                    {isCert && <div className="text-[10px] text-gray-400 break-all" dir="ltr">
                      {tr('Certificate link', 'رابط الشهادة')}: {workshopUrl(w.id)}
                    </div>}
                    {hasPage && <RegPageStrip w={w} onNotice={onNotice} />}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {isCert && <>
                    <button onClick={() => copyLink(w.id)} className="px-2.5 py-1.5 rounded-lg bg-[#D4AF37] text-[#0A192F] text-[11px] font-bold flex items-center gap-1">
                      <LinkIcon className="w-3.5 h-3.5" />
                      {tr('Copy certificate link', 'نسخ رابط الشهادة')}
                    </button>
                    <a href={workshopUrl(w.id)} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-[11px] font-bold">
                      {tr('Open', 'فتح')}
                    </a>
                    </>}
                    <button onClick={() => setEditing(w)} className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-[11px] font-bold flex items-center gap-1">
                      <Edit3 className="w-3.5 h-3.5" />
                      {tr('Edit', 'تعديل')}
                    </button>
                    <button
                      onClick={() => setEditing({ ...w, id: undefined, title: `${w.title} (${tr('copy', 'نسخة')})`, createdAt: undefined })}
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-[11px] font-bold flex items-center gap-1"
                      title={isWs ? tr('Duplicate', 'تكرار') : tr('New certificate with the same design', 'شهادة جديدة بنفس التصميم')}
                    >
                      <Files className="w-3.5 h-3.5" />
                      {tr('Duplicate', 'تكرار')}
                    </button>
                    <button
                      onClick={async () => {
                        await workshopService.setActive(w.id, !w.active);
                        load();
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-[11px] font-bold flex items-center gap-1"
                    >
                      {w.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {w.active ? tr('Close', 'إغلاق التسجيل') : tr('Open', 'فتح التسجيل')}
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm(isWs ? tr('Delete this workshop and its registration page?', 'حذف الورشة وصفحة تسجيلها؟') : tr('Delete this certificate? Issued certificates stay valid.', 'حذف الشهادة؟ الشهادات الصادرة تبقى صالحة للتحقق.'))) return;
                        await workshopService.remove(w.id);
                        if (isWs) await workshopPageService.remove(w.id).catch(() => undefined);
                        load();
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
            ))}
          </div>
        )}
      </div>
      )}

      {tab !== 'w' && (
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold text-[#0A192F]">{tab === 'c' ? tr('Issued certificates', 'الشهادات الصادرة') : tr('Ratings & feedback', 'التقييمات والآراء')} ({shown.length})</h3>
          <div className="flex gap-2">
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-300 text-xs">
              <option value="">{tr('All workshops', 'كل الورش')}</option>
              {list.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title}
                </option>
              ))}
            </select>
            <button onClick={exportCsv} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold flex items-center gap-1">
              <Download className="w-3.5 h-3.5" />
              Excel
            </button>
            {tab === 'c' && (
            <button onClick={downloadAllCerts} disabled={!!certBusy || !shown.length} className="px-3 py-2 rounded-xl bg-[#D4AF37] text-[#0A192F] text-xs font-bold flex items-center gap-1 disabled:opacity-60">
              {certBusy.startsWith('all') ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Files className="w-3.5 h-3.5" />}
              {certBusy.startsWith('all:') ? certBusy.slice(4) : tr('Download all certificates', 'تحميل كل الشهادات')}
            </button>
            )}
          </div>
        </div>
        {tab === 'r' && shown.some((r) => r.source) && (() => {
          const cnt: Record<string, number> = {};
          shown.forEach((r) => {
            if (!r.source) return;
            const k = r.source.split(':')[0];
            cnt[k] = (cnt[k] || 0) + 1;
          });
          const total = Object.values(cnt).reduce((a, b) => a + b, 0);
          const rows = SOURCE_OPTIONS.filter((o) => cnt[o.k]).sort((a, b) => cnt[b.k] - cnt[a.k]);
          return (
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#eadfbf] space-y-2">
              <div className="font-bold text-xs text-[#0A192F]">
                {tr('How did they hear about us?', 'كيف عرفوا عن ورشتنا؟')} <span className="text-gray-500 font-normal">({total})</span>
              </div>
              {rows.map((o) => (
                <div key={o.k} className="flex items-center gap-2 text-xs">
                  <span className="w-36 shrink-0">{isAr ? o.ar : o.en}</span>
                  <div className="flex-1 h-3 rounded-full bg-gray-200 overflow-hidden">
                    <div className="h-full bg-[#D4AF37]" style={{ width: `${(cnt[o.k] / total) * 100}%` }} />
                  </div>
                  <span className="w-16 text-left font-bold" dir="ltr">
                    {cnt[o.k]} · {Math.round((cnt[o.k] / total) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          );
        })()}
        {shown.length === 0 ? (
          <div className="p-6 text-center text-xs text-gray-500 bg-[#FAF8F5] rounded-2xl">{tr('No registrations yet.', 'لا توجد تسجيلات بعد.')}</div>
        ) : (
          <div className="space-y-2">
            {shown.map((r) => (
              <div key={r.serial} className="p-3 rounded-xl border border-gray-200 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <NameEditor
                    r={r}
                    isAr={isAr}
                    onSaved={(name) => setRegs((p) => p.map((x) => (x.serial === r.serial ? { ...x, name } : x)))}
                  />
                  {(r as any).percent !== undefined && <span className="ms-1 px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#7a5a0c] text-[11px] font-bold">{(r as any).percent}%</span>}
                  <span className="text-[10px] text-gray-400">{r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</span>
                </div>
                <div className="text-gray-500" dir="auto">
                  {r.workshopTitle} • <span dir="ltr">{r.email}</span>
                  {r.phone ? ` • ${r.phone}` : ''}
                  {r.country ? ` • ${r.country}` : ''}
                </div>
                {tab === 'r' && (<>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? 'text-[#D4AF37] fill-current' : 'text-gray-300'}`} />
                    ))}
                  </span>
                  <span>
                    {tr('Benefit', 'الاستفادة')}: <b>{r.benefit}/10</b>
                  </span>
                </div>
                {r.source && (
                  <div className="text-gray-600">
                    {tr('Heard about us from', 'عرف عنّا من')}: <b className="text-[#0A192F]">{sourceLabel(r.source, isAr)}</b>
                  </div>
                )}
                {r.feedback && <p className="text-gray-700 whitespace-pre-line bg-[#FAF8F5] rounded-lg p-2">{r.feedback}</p>}
                <ReviewPublisher
                  r={r}
                  isAr={isAr}
                  pub={published[r.serial]}
                  onChange={(v) =>
                    setPublished((m) => {
                      const n = { ...m };
                      if (v) n[r.serial] = v;
                      else delete n[r.serial];
                      return n;
                    })
                  }
                />
                </>)}
                {tab === 'c' && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={verifyUrl(r.serial)} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] text-[#AA820A] underline" dir="ltr">
                      {r.serial}
                    </a>
                    <button onClick={() => viewCert(r, false)} disabled={!!certBusy} className="px-2 py-1 rounded-lg border border-[#D4AF37] text-[11px] font-bold flex items-center gap-1 disabled:opacity-60">
                      {certBusy === r.serial ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />}
                      {tr('Certificate', 'الشهادة')}
                    </button>
                    <button onClick={() => viewCert(r, true)} disabled={!!certBusy} className="px-2 py-1 rounded-lg border border-gray-300 text-[11px] font-bold flex items-center gap-1 disabled:opacity-60" title={tr('Download', 'تحميل')}>
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                  <button
                    onClick={async () => {
                      if (!window.confirm(tr('Delete this registration and cancel its certificate?', 'حذف هذا التسجيل وإلغاء شهادته (لن تظهر صالحة عند التحقق)؟'))) return;
                      await workshopService.deleteRegistration(r.serial);
                      setRegs((p) => p.filter((x) => x.serial !== r.serial));
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      )}
    </div>
  );
};


// بيانات الورش في مشروع Firebase منفصل: الإدارة تدخل إليه بحساب Google مرة واحدة
export const AdminWorkshops: React.FC<{ isAr: boolean; onNotice: (m: string) => void }> = ({ isAr, onNotice }) => {
  const [user, setUser] = useState<any>(undefined);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => eventsAdmin.onChange(setUser), []);
  if (user === undefined)
    return (
      <div className="p-10 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
      </div>
    );
  if (!eventsAdmin.isIn(user))
    return (
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-3 text-center max-w-lg mx-auto" dir="rtl">
        <h2 className="font-bold text-lg text-[#0A192F]">بيانات الورش والشهادات</h2>
        <p className="text-sm text-gray-600">
          الورش والشهادات الآن في مشروع منفصل حتى لا يؤثر ضغط الزوار على المنصة. سجّلي الدخول مرة واحدة بحساب Google:
          <br />
          <b dir="ltr">{EVENTS_ADMIN_EMAIL}</b>
        </p>
        <p className="text-[11px] text-gray-400" dir="ltr">Workshops data lives in a separate project. Sign in once with the admin Google account.</p>
        {user && <p className="text-xs text-red-600">هذا الحساب ({user.email}) ليس حساب الإدارة. سجّلي الدخول بالبريد الصحيح.</p>}
        {err && <p className="text-xs text-red-600">{err}</p>}
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setErr('');
            try {
              if (user) await eventsAdmin.signOut();
              await eventsAdmin.signIn();
            } catch (e: any) {
              setErr(`تعذر الدخول (${e?.code || ''})`);
            } finally {
              setBusy(false);
            }
          }}
          className="w-full py-3 rounded-xl bg-[#0A192F] text-white text-sm font-bold disabled:opacity-50"
        >
          {busy ? '…' : 'الدخول بحساب Google'}
        </button>
      </div>
    );
  return (
    <div className="space-y-6">
      <AdminWorkshopsInner isAr={isAr} onNotice={onNotice} />
    </div>
  );
};

// المسجّلات قبل الورشة (بلا حساب) + نقل البيانات القديمة
const EventsTools: React.FC<{ isAr: boolean; onNotice: (m: string) => void }> = ({ onNotice }) => {
  const [rows, setRows] = useState<WorkshopSignup[] | null>(null);
  const [filter, setFilter] = useState('');
  const [migrating, setMigrating] = useState('');
  const [migrated, setMigrated] = useState(() => {
    try {
      return !!localStorage.getItem('ez_events_migrated');
    } catch {
      return false;
    }
  });
  useEffect(() => {
    signupService.list().then(setRows).catch(() => setRows([]));
  }, []);
  const groups = useMemo(() => {
    const m: Record<string, string> = {};
    (rows || []).forEach((r) => (m[r.workshopId] = r.workshopTitle || r.workshopId));
    return m;
  }, [rows]);
  const shown = (rows || []).filter((r) => !filter || r.workshopId === filter);
  const copyEmails = async () => {
    const t = Array.from(new Set(shown.map((r) => r.email))).join(', ');
    if (await copyText(t)) onNotice(`تم نسخ ${new Set(shown.map((r) => r.email)).size} بريد.`);
  };
  const copyPhones = async () => {
    const t = Array.from(new Set(shown.map((r) => r.phone).filter(Boolean))).join('\n');
    if (await copyText(t)) onNotice('تم نسخ أرقام الواتساب.');
  };
  const csv = () => {
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [['Workshop', 'Name', 'Age', 'Email', 'WhatsApp', 'Date'].join(','), ...shown.map((r) => [r.workshopTitle, r.name, r.age, r.email, r.phone, r.createdAt?.slice(0, 10)].map(esc).join(','))];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'workshop-signups.csv';
    a.click();
  };
  return (
    <div className="space-y-4" dir="rtl">
      {!migrated && (
        <div className="bg-amber-50 rounded-3xl p-5 border border-amber-300 space-y-2">
          <p className="text-sm font-bold text-amber-900">نقل بيانات الورش القديمة إلى المشروع الجديد (مرة واحدة)</p>
          <p className="text-xs text-amber-800">ينقل الورش والشهادات والمسجّلات والأكواد والآراء المنشورة. الشهادات القديمة تبقى صالحة للتحقق.</p>
          <button
            disabled={!!migrating}
            onClick={async () => {
              try {
                const n = await migrateEventsData((c) => setMigrating(c));
                try {
                  localStorage.setItem('ez_events_migrated', '1');
                } catch {
                  /* ignore */
                }
                setMigrated(true);
                onNotice(`تم النقل: ${n} عنصر. حدّثي الصفحة.`);
              } catch (e: any) {
                onNotice(`تعذر النقل (${e?.code || ''}). تأكدي من نشر قواعد مشروع الفعاليات.`);
              } finally {
                setMigrating('');
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold disabled:opacity-60"
          >
            {migrating ? `جارٍ النقل… ${migrating}` : 'نقل البيانات الآن'}
          </button>
        </div>
      )}
      <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-[#0A192F]">المسجّلات قبل الورشة ({rows ? shown.length : '…'})</h3>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-gray-300 text-xs">
            <option value="">كل الورش</option>
            {Object.entries(groups).map(([id, t]) => (
              <option key={id} value={id}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={copyEmails} disabled={!shown.length} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold disabled:opacity-50">📋 نسخ الإيميلات</button>
          <button onClick={copyPhones} disabled={!shown.length} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold disabled:opacity-50">📱 نسخ أرقام الواتساب</button>
          <button onClick={csv} disabled={!shown.length} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold disabled:opacity-50">Excel</button>
        </div>
        {rows && shown.length > 0 && (
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 text-xs">
            {shown.map((r) => (
              <div key={r.workshopId + r.email} className="py-2 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <b dir="auto">{r.name}</b> ({r.age}) • <span dir="ltr">{r.email}</span> • <span dir="ltr">{r.phone}</span>
                </span>
                <button
                  onClick={async () => {
                    await signupService.remove(r).catch(() => undefined);
                    setRows((p) => (p || []).filter((x) => x !== r));
                  }}
                  className="p-1 text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------ Rename certificate holder ------------------------------ */

const NameEditor: React.FC<{ r: WorkshopReg; isAr: boolean; onSaved: (name: string) => void }> = ({ r, isAr, onSaved }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState(r.name);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!open)
    return (
      <span className="flex items-center gap-1.5">
        <b className="text-[#0A192F]" dir="auto">{r.name}</b>
        <button
          onClick={() => {
            setVal(r.name);
            setErr('');
            setOpen(true);
          }}
          className="px-2 py-0.5 rounded-lg border border-gray-300 text-[11px] font-bold text-[#0A192F] hover:border-[#D4AF37]"
        >
          ✏️ {tr('Edit name', 'تعديل الاسم')}
        </button>
      </span>
    );
  return (
    <div className="w-full flex flex-wrap items-center gap-2">
      <input value={val} onChange={(e) => setVal(e.target.value)} dir="auto" maxLength={80} className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-gray-300 text-sm" />
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setErr('');
          try {
            const n = await workshopService.renameRegistration(r, val);
            onSaved(n);
            setOpen(false);
          } catch {
            setErr(tr('Could not save. Make sure the latest Firestore rules are published.', 'تعذر الحفظ. تأكدي من نشر آخر قواعد Firestore.'));
          } finally {
            setBusy(false);
          }
        }}
        className="px-3 py-2 rounded-xl bg-[#0A192F] text-white text-xs font-bold disabled:opacity-50"
      >
        {busy ? '…' : tr('Save', 'حفظ')}
      </button>
      <button onClick={() => setOpen(false)} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold">
        {tr('Cancel', 'إلغاء')}
      </button>
      {err && <p className="w-full text-[11px] text-red-600">{err}</p>}
    </div>
  );
};

/* ------------------------------ Editor ------------------------------ */

const WorkshopEditor: React.FC<{
  isAr: boolean;
  initial: Partial<Workshop>;
  onCancel: () => void;
  onSaved: () => void;
  onNotice: (m: string) => void;
}> = ({ isAr, initial, onCancel, onSaved, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [w, setW] = useState<Partial<Workshop>>({ ...initial, layout: JSON.parse(JSON.stringify(initial.layout || DEFAULT_LAYOUT)) });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sample, setSample] = useState(isAr ? 'أمل الحسن' : 'Amal Alhasan');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const layout = w.layout as CertLayout;
  const isWsType = w.type === 'workshop';
  // الورشة: صورة الإعلان والمظهر يُحفظان مع صفحة التسجيل
  const [poster, setPoster] = useState<string | undefined>(undefined);
  const [posterBusy, setPosterBusy] = useState(false);
  const [theme, setTheme] = useState<WsTheme>((initial.theme as WsTheme) || 'blue');
  useEffect(() => {
    if (!isWsType || !initial.id) return;
    workshopPageService
      .get(initial.id)
      .then((pg) => {
        if (!pg) return;
        if (pg.poster) setPoster(pg.poster);
        setTheme((pg.theme as WsTheme) || 'blue');
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!w.template || !canvasRef.current) return;
    const t = setTimeout(() => {
      renderCertificate(canvasRef.current!, w.template!, layout, {
        name: sample,
        issuedAt: new Date().toISOString().slice(0, 10),
        serial: 'EZ-2026-SAMPLE',
        percent: w.course ? 93 : undefined
      }).catch((e) => console.error(e));
    }, 150);
    return () => clearTimeout(t);
  }, [w.template, JSON.stringify(layout), sample, !!w.course]);

  const setSpot = (k: 'name' | 'date' | 'serial' | 'percent', patch: Partial<TextSpot>) =>
    setW((p) => ({ ...p, layout: { ...(p.layout as CertLayout), [k]: { ...((p.layout as any)[k] || DEFAULT_PERCENT_SPOT), ...patch } } }));
  const setQr = (patch: Partial<CertLayout['qr']>) => setW((p) => ({ ...p, layout: { ...(p.layout as CertLayout), qr: { ...(p.layout as CertLayout).qr, ...patch } } }));

  const save = async () => {
    if (!String(w.title || '').trim()) return onNotice(tr('Write the workshop title.', 'اكتبي عنوان الورشة.'));
    setSaving(true);
    try {
      if (isWsType) {
        const id = await workshopService.save(w as any);
        await workshopPageService.patch(id, String(w.title || ''), { poster, theme });
      } else {
        await workshopService.save({ ...(w as any), theme });
      }
      onSaved();
    } catch (e: any) {
      onNotice(`${tr('Could not save:', 'تعذر الحفظ:')} ${e?.code || e?.message || ''}`);
    } finally {
      setSaving(false);
    }
  };

  const Slider = ({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) => (
    <label className="block text-[11px] text-gray-600">
      <span className="flex justify-between">
        <span>{label}</span>
        <span className="font-mono">{value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#D4AF37]" />
    </label>
  );

  const SpotControls = ({ k, label }: { k: 'name' | 'date' | 'serial' | 'percent'; label: string }) => {
    const s = layout[k] || DEFAULT_PERCENT_SPOT;
    return (
      <div className="p-3 rounded-2xl border border-gray-200 space-y-2">
        <label className="flex items-center gap-2 text-xs font-bold text-[#0A192F]">
          <input type="checkbox" checked={s.show} onChange={(e) => setSpot(k, { show: e.target.checked })} />
          {label}
        </label>
        {s.show && (
          <>
            {Slider({ label: tr('Horizontal ←→', 'أفقيًا ←→'), value: s.x, min: 0, max: 100, step: 0.5, onChange: (v) => setSpot(k, { x: v }) })}
            {Slider({ label: tr('Vertical ↑↓', 'عموديًا ↑↓'), value: s.y, min: 0, max: 100, step: 0.5, onChange: (v) => setSpot(k, { y: v }) })}
            {Slider({ label: tr('Size', 'الحجم'), value: s.size, min: 0.6, max: 10, step: 0.1, onChange: (v) => setSpot(k, { size: v }) })}
            {k === 'name' && Slider({ label: tr('Max name width % (long names shrink)', 'أقصى عرض للاسم ٪ (الاسم الطويل يصغر)'), value: s.maxW ?? NAME_MAX_W, min: 20, max: 95, step: 1, onChange: (v) => setSpot(k, { maxW: v }) })}
            <div className="flex gap-2 items-center">
              <input type="color" value={s.color} onChange={(e) => setSpot(k, { color: e.target.value })} className="w-10 h-8 rounded border" />
              <select value={s.font} onChange={(e) => setSpot(k, { font: e.target.value as any })} className="flex-1 px-2 py-1.5 rounded-lg border border-gray-300 text-xs">
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif-luxury font-bold text-xl text-[#0A192F]">{w.type === 'certificate' ? (w.id ? tr('Edit certificate', 'تعديل الشهادة') : tr('New certificate', 'شهادة جديدة')) : w.id ? tr('Edit workshop', 'تعديل الورشة') : tr('New workshop', 'ورشة جديدة')}</h2>
        <button onClick={onCancel} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#0A192F] mb-1">{w.type === 'certificate' ? tr('Workshop name on the certificate page *', 'اسم الورشة في صفحة الشهادة *') : tr('Workshop title *', 'عنوان الورشة *')}</label>
          <input value={w.title || ''} onChange={(e) => setW({ ...w, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#0A192F] mb-1">{tr('Short description (shown on the page)', 'وصف قصير يظهر في الصفحة')}</label>
          <textarea rows={2} value={w.description || ''} onChange={(e) => setW({ ...w, description: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-[#0A192F]">
          <input type="checkbox" checked={w.active !== false} onChange={(e) => setW({ ...w, active: e.target.checked })} />
          {tr('Registration open', 'التسجيل مفتوح')}
        </label>
        {!w.course && (
          <div className="sm:col-span-2 p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
            <label className="flex items-center gap-2 text-xs font-bold text-[#0A192F]">
              <input type="checkbox" checked={!!w.hold} onChange={(e) => setW({ ...w, hold: e.target.checked })} />
              {tr('Hide the certificate until the activation code', 'إخفاء الشهادة حتى كود التفعيل')}
            </label>
            <p className="text-[11px] text-gray-600">
              {tr(
                'After registering, people see: "You will receive the activation code soon". When they enter the code, their certificate appears with its barcode and serial number.',
                'بعد التسجيل يظهر لهم: «ستحصلون على كود التفعيل قريبًا». وعندما يُدخلون الكود تظهر الشهادة بالباركود والرقم التسلسلي.'
              )}
            </p>
            {w.hold && w.id && <UnlockCode isAr={isAr} workshopId={w.id} onNotice={onNotice} />}
            {w.hold && !w.id && <p className="text-[11px] text-amber-800 font-bold">{tr('Save first, then create the code.', 'احفظي أولًا، ثم أنشئي الكود.')}</p>}
          </div>
        )}
      </div>

      {isWsType && (
        <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200 space-y-2">
          <div className="text-xs font-bold text-[#0A192F]">{tr('Workshop image (poster)', 'صورة الورشة (الإعلان)')}</div>
          <div className="flex items-center gap-3">
            {poster ? <img src={poster} alt="" className="w-24 h-24 object-cover rounded-xl border" /> : <div className="w-24 h-24 rounded-xl bg-gray-100" />}
            <label className="inline-flex px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold items-center gap-1.5 cursor-pointer">
              {posterBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 text-[#D4AF37]" />}
              {poster ? tr('Change image', 'تغيير الصورة') : tr('Upload image', 'رفع صورة')}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (!f) return;
                  setPosterBusy(true);
                  try {
                    setPoster(await compressPoster(f));
                  } catch {
                    onNotice(tr('Could not read this image.', 'تعذرت قراءة الصورة، جرّبي صورة أصغر.'));
                  } finally {
                    setPosterBusy(false);
                  }
                }}
              />
            </label>
            {poster && (
              <button type="button" onClick={() => setPoster('')} className="text-[11px] text-red-600 font-bold">
                {tr('Remove', 'حذف الصورة')}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200 space-y-2">
        <div className="text-xs font-bold text-[#0A192F]">{isWsType ? tr('Registration page look', 'لون صفحة التسجيل') : tr('Certificate page look', 'لون صفحة الشهادة')}</div>
        <WsThemePicker value={theme} onChange={setTheme} />
      </div>

      {w.type !== 'workshop' && <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200 space-y-2">
        <div className="text-xs font-bold text-[#0A192F]">{tr('Certificate template (image)', 'قالب الشهادة (صورة)')}</div>
        <p className="text-[11px] text-gray-500">
          {tr('Upload your designed certificate as PNG or JPG without the name, date or serial. They are added automatically.', 'ارفعي تصميم الشهادة صورةً (PNG أو JPG) بدون الاسم والتاريخ والرقم، فهذه تُضاف تلقائيًا.')}
        </p>
        <label className="inline-flex px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold items-center gap-1.5 cursor-pointer">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 text-[#D4AF37]" />}
          {w.template ? tr('Replace template', 'تغيير القالب') : tr('Upload template', 'رفع القالب')}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              setUploading(true);
              try {
                setW((p) => ({ ...p, template: '' }));
                const d = await compressTemplate(f);
                setW((p) => ({ ...p, template: d }));
              } catch {
                onNotice(tr('Could not read this image.', 'تعذرت قراءة الصورة.'));
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
      </div>}

      {w.type !== 'workshop' && w.template && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-gray-500">{tr('Sample name:', 'اسم للتجربة:')}</span>
              <input value={sample} onChange={(e) => setSample(e.target.value)} className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-xs" />
            </div>
            <canvas ref={canvasRef} className="w-full h-auto rounded-xl border border-gray-200 shadow-sm lg:sticky lg:top-4" />
            <p className="text-[11px] text-gray-500">{tr('Preview: move the sliders until everything sits in place.', 'معاينة: حرّكي المؤشرات حتى يستقر كل عنصر في مكانه.')}</p>
          </div>
          <div className="space-y-3">
            {SpotControls({ k: 'name', label: tr('Student name', 'اسم المتدربة') })}
            {SpotControls({ k: 'date', label: tr('Date', 'التاريخ') })}
            {SpotControls({ k: 'serial', label: tr('Serial number', 'الرقم التسلسلي') })}
            {w.course && SpotControls({ k: 'percent', label: tr('Percentage (e.g. 93%)', 'النسبة (مثل 93%)') })}
            <div className="p-3 rounded-2xl border border-gray-200 space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-[#0A192F]">
                <input type="checkbox" checked={layout.qr.show} onChange={(e) => setQr({ show: e.target.checked })} />
                {tr('QR code (verification)', 'رمز QR (للتحقق)')}
              </label>
              {layout.qr.show && (
                <>
                  {Slider({ label: tr('Horizontal ←→', 'أفقيًا ←→'), value: layout.qr.x, min: 0, max: 95, step: 0.5, onChange: (v) => setQr({ x: v }) })}
                  {Slider({ label: tr('Vertical ↑↓', 'عموديًا ↑↓'), value: layout.qr.y, min: 0, max: 95, step: 0.5, onChange: (v) => setQr({ y: v }) })}
                  {Slider({ label: tr('Size', 'الحجم'), value: layout.qr.size, min: 5, max: 25, step: 0.5, onChange: (v) => setQr({ size: v }) })}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {w.type === 'certificate' && (
        <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200 space-y-3">
          <label className="flex items-center gap-2 text-xs font-bold text-[#0A192F]">
            <input
              type="checkbox"
              checked={!!w.course}
              onChange={(e) =>
                setW((p) => ({
                  ...p,
                  course: e.target.checked ? { tests: [], min: 50 } : undefined,
                  layout: e.target.checked && !(p.layout as CertLayout).percent ? { ...(p.layout as CertLayout), percent: { ...DEFAULT_PERCENT_SPOT } } : (p.layout as CertLayout)
                }))
              }
            />
            {tr('Course certificate (percentage from the tests)', 'شهادة كورس (بنسبة من الاختبارات)')}
          </label>
          {w.course && (
            <>
              <p className="text-[11px] text-gray-500">
                {tr(
                  'The student writes only her phone number and her review; her name and percentage come from the list below.',
                  'الطالبة تكتب رقم هاتفها وتقييمها فقط، واسمها ونسبتها يأتيان من القائمة في الأسفل.'
                )}
              </p>
              <div className="text-[11px] font-bold text-[#0A192F]">{tr('Tests that count', 'الاختبارات التي تُحسب منها النسبة')}</div>
              <div className="flex flex-wrap gap-1.5">
                {COURSE_TESTS.map((t) => {
                  const on = w.course!.tests.includes(t.id);
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() =>
                        setW((p) => ({ ...p, course: { ...p.course!, tests: on ? p.course!.tests.filter((x) => x !== t.id) : [...p.course!.tests, t.id] } }))
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${on ? 'bg-[#0A192F] text-[#F3E5AB] border-[#0A192F]' : 'bg-white text-gray-700 border-gray-300'}`}
                    >
                      {t.ar}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center gap-2 text-[11px] font-bold text-[#0A192F]">
                {tr('Pass mark', 'حد النجاح')}
                <input
                  value={w.course.min}
                  onChange={(e) => setW((p) => ({ ...p, course: { ...p.course!, min: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 } }))}
                  inputMode="numeric"
                  className="w-14 px-2 py-1 rounded-lg border border-gray-300 text-xs text-center"
                />
                %
              </label>
              {w.id ? (
                <CourseRoster isAr={isAr} workshopId={w.id} tests={w.course.tests} min={w.course.min} onNotice={onNotice} />
              ) : (
                <p className="text-[11px] font-bold text-amber-700">{tr('Save the certificate first, then open it again to prepare the students list.', 'احفظي الشهادة أولًا، ثم افتحيها مرة أخرى لتجهيز قائمة الطالبات.')}</p>
              )}
            </>
          )}
        </div>
      )}

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <button onClick={save} disabled={saving || uploading || posterBusy} className="px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#D4AF37]" />}
          {w.type === 'certificate' ? tr('Save certificate', 'حفظ الشهادة') : tr('Save workshop', 'حفظ الورشة')}
        </button>
        <button onClick={onCancel} className="px-5 py-2.5 rounded-xl border border-gray-300 text-xs font-bold">
          {tr('Cancel', 'إلغاء')}
        </button>
      </div>
    </div>
  );
};


// نشر رأي في الموقع: الإدارة تختار الرأي وتراجع نصه، ويظهر بالاسم الأول والدولة فقط
const ReviewPublisher: React.FC<{ r: WorkshopReg; isAr: boolean; pub?: PublicWorkshopReview; onChange: (v: PublicWorkshopReview | null) => void }> = ({ r, isAr, pub, onChange }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(pub?.studentNameAr || firstName(r.name));
  const [country, setCountry] = useState(pub?.country || r.country || '');
  const [text, setText] = useState(pub?.quoteAr || r.feedback || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const publish = async () => {
    if (!name.trim() || text.trim().length < 3) return setErr(tr('Write the name and the opinion.', 'اكتبي الاسم والرأي.'));
    setBusy(true);
    setErr('');
    try {
      onChange(await workshopReviewsService.publish(r, { name, country, text }));
      setOpen(false);
    } catch (e: any) {
      setErr(`${tr('Could not publish:', 'تعذر النشر:')} ${e?.code || ''}`);
    } finally {
      setBusy(false);
    }
  };
  const hide = async () => {
    setBusy(true);
    try {
      await workshopReviewsService.unpublish(r.serial);
      onChange(null);
      setOpen(false);
    } catch (e: any) {
      setErr(`${tr('Could not hide:', 'تعذر الإخفاء:')} ${e?.code || ''}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        {pub && (
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
            {tr('Shown on the site', 'منشور في الموقع')}
          </span>
        )}
        <button onClick={() => setOpen((v) => !v)} className="px-2.5 py-1 rounded-lg bg-[#0A192F] text-[#F3E5AB] text-[11px] font-bold">
          {pub ? tr('Edit on the site', 'تعديل في الموقع') : tr('Publish on the site', 'نشر في الموقع')}
        </button>
        {pub && (
          <button onClick={hide} disabled={busy} className="px-2.5 py-1 rounded-lg border border-gray-300 text-[11px] font-bold text-gray-700 flex items-center gap-1">
            <EyeOff className="w-3.5 h-3.5" />
            {tr('Hide', 'إخفاء')}
          </button>
        )}
      </div>
      {open && (
        <div className="rounded-xl border-2 border-[#D4AF37]/50 bg-[#FFFBF0] p-2.5 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-0.5">
              <span className="text-[11px] font-bold text-gray-600">{tr('Name shown', 'الاسم الظاهر')}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="w-full px-2 py-1.5 rounded-lg border border-gray-300 text-xs" />
            </label>
            <label className="space-y-0.5">
              <span className="text-[11px] font-bold text-gray-600">{tr('Country', 'الدولة')}</span>
              <input value={country} onChange={(e) => setCountry(e.target.value)} maxLength={60} className="w-full px-2 py-1.5 rounded-lg border border-gray-300 text-xs" />
            </label>
          </div>
          <label className="block space-y-0.5">
            <span className="text-[11px] font-bold text-gray-600">{tr('Opinion (you can fix mistakes before publishing)', 'الرأي (يمكنكِ تصحيح الأخطاء قبل النشر)')}</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={1000} className="w-full px-2 py-1.5 rounded-lg border border-gray-300 text-xs" dir="auto" />
          </label>
          {err && <p className="text-[11px] font-bold text-red-700">{err}</p>}
          <button onClick={publish} disabled={busy} className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0A192F] text-xs font-bold flex items-center gap-1 disabled:opacity-60">
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
            {pub ? tr('Save on the site', 'حفظ في الموقع') : tr('Publish', 'نشر')}
          </button>
        </div>
      )}
    </div>
  );
};

// كود تفعيل الشهادة: تنشئه الإدارة وتعلنه للمشاركين مع الرابط
const UnlockCode: React.FC<{ isAr: boolean; workshopId: string; onNotice: (m: string) => void }> = ({ isAr, workshopId, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    workshopService.getCode(workshopId).then(setCode).catch(() => undefined);
  }, [workshopId]);
  const make = async () => {
    setBusy(true);
    try {
      setCode(await workshopService.newCode(workshopId));
    } catch (e: any) {
      onNotice(`${tr('Could not create the code. Publish the latest rules.', 'تعذر إنشاء الكود. انشري آخر ملف قواعد.')} ${e?.code || ''}`);
    } finally {
      setBusy(false);
    }
  };
  const link = `${workshopUrl(workshopId)}?code=${code}`;
  return (
    <div className="space-y-2">
      {code ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#0A192F]">{tr('Activation code:', 'كود التفعيل:')}</span>
          <span dir="ltr" className="px-3 py-1.5 rounded-lg bg-white border border-[#D4AF37] font-bold tracking-widest text-[#0A192F]">{code}</span>
          <button type="button" onClick={async () => { if (await copyText(code)) onNotice(tr('Code copied.', 'تم نسخ الكود.')); }} className="px-3 py-1.5 rounded-lg border border-gray-300 text-[11px] font-bold bg-white">
            {tr('Copy code', 'نسخ الكود')}
          </button>
          <button type="button" onClick={async () => { if (await copyText(link)) onNotice(tr('Link with code copied.', 'تم نسخ الرابط مع الكود.')); }} className="px-3 py-1.5 rounded-lg bg-[#0A192F] text-[#F3E5AB] text-[11px] font-bold">
            {tr('Copy link with code', 'نسخ الرابط مع الكود')}
          </button>
        </div>
      ) : (
        <button type="button" disabled={busy} onClick={make} className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold disabled:opacity-60">
          {tr('Create the activation code', 'إنشاء كود التفعيل')}
        </button>
      )}
      {code && (
        <p className="text-[11px] text-gray-600">
          {tr('Send this code (or the link with the code) to participants when you want them to get their certificates.', 'أرسلي هذا الكود (أو الرابط مع الكود) للمشاركين عندما تريدين أن يستلموا شهاداتهم.')}
        </p>
      )}
    </div>
  );
};
