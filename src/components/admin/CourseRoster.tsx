import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Loader2, RefreshCw, Save, Trash2 } from 'lucide-react';
import { studentHubService } from '../../services/studentHubService';
import { certRosterService, phoneKey, emailKey, RosterEntry } from '../../services/workshopService';

// اختبارات منصة الواجبات (منهج أكسفورد A1)
export const COURSE_TESTS: { id: string; ar: string }[] = [
  ...Array.from({ length: 12 }, (_, i) => ({ id: `FT${i + 1}`, ar: `اختبار الوحدة ${i + 1}` })),
  { id: 'PT1', ar: 'الاختبار المرحلي 1–6' },
  { id: 'PT2', ar: 'الاختبار المرحلي 7–12' },
  { id: 'END', ar: 'الاختبار النهائي' }
];

interface Row {
  uid: string;
  name: string;
  email: string;
  phone: string;
  percent: number;
  done: number;
  waiting: number; // اختبارات فيها تسجيلات لم تُوضع درجة محادثتها
  include: boolean;
  saved?: boolean;
}

// قائمة طالبات شهادة الكورس: النسبة تُحسب تلقائيًا (معدل الاختبارات المختارة)، وتعدّلها الإدارة إن أرادت
export const CourseRoster: React.FC<{ isAr: boolean; workshopId: string; tests: string[]; min: number; onNotice: (m: string) => void }> = ({ isAr, workshopId, tests, min, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [rows, setRows] = useState<Row[]>([]);
  const [saved, setSaved] = useState<RosterEntry[]>([]);
  const [busy, setBusy] = useState(false);

  const loadSaved = () => certRosterService.list(workshopId).then(setSaved).catch(() => setSaved([]));
  useEffect(() => {
    loadSaved();
  }, [workshopId]);

  const build = async () => {
    if (!tests.length) return onNotice(tr('Choose the tests first.', 'اختاري الاختبارات أولًا.'));
    setBusy(true);
    try {
      const [results, users] = await Promise.all([
        studentHubService.getAllHomeworkResults(),
        getDocs(query(collection(db, 'users'), where('role', '==', 'student')))
      ]);
      const umap: Record<string, any> = {};
      users.docs.forEach((d) => (umap[d.id] = d.data()));
      const by: Record<string, { sum: number; n: number; waiting: number }> = {};
      results
        .filter((r) => !r.partial && tests.includes(String(r.itemId)))
        .forEach((r) => {
          const g = (by[r.studentId] = by[r.studentId] || { sum: 0, n: 0, waiting: 0 });
          g.sum += Number(r.percent) || 0;
          g.n += 1;
          if ((r.audioCount || 0) > 0 && r.speakingScore === undefined) g.waiting += 1;
        });
      const out: Row[] = Object.entries(by).map(([uid, g]) => {
        const u = umap[uid] || {};
        const percent = Math.round(g.sum / g.n);
        return {
          uid,
          name: String(u.fullName || ''),
          email: String(u.email || ''),
          phone: String(u.phone || ''),
          percent,
          done: g.n,
          waiting: g.waiting,
          include: percent >= min && g.waiting === 0 && (phoneKey(u.phone || '').length >= 7 || !!emailKey(u.email || ''))
        };
      });
      out.sort((a, b) => b.percent - a.percent);
      setRows(out);
      if (!out.length) onNotice(tr('No results for these tests yet.', 'لا توجد نتائج لهذه الاختبارات بعد.'));
    } catch (e: any) {
      onNotice(`${tr('Could not load:', 'تعذر التحميل:')} ${e?.code || e?.message || ''}`);
    } finally {
      setBusy(false);
    }
  };

  const saveAll = async () => {
    const list = rows.filter((r) => r.include);
    if (!list.length) return onNotice(tr('Tick at least one student.', 'اختاري طالبة واحدة على الأقل.'));
    setBusy(true);
    let n = 0;
    try {
      for (const r of list) {
        if (!r.name.trim()) continue;
        if ((await certRosterService.save({ workshopId, phoneKey: '', phone: r.phone, name: r.name, email: r.email, percent: r.percent, uid: r.uid })) > 0) n++;
      }
      // الشهادات المستلمة من قبل تتحدّث نسبتها أيضًا
      const up = await certRosterService.syncIssued(workshopId, list.map((r) => ({ email: r.email, phone: r.phone, percent: r.percent }))).catch(() => 0);
      onNotice(
        tr(
          `${n} students can now get the certificate.${up ? ` ${up} issued certificates updated.` : ''}`,
          `${n} طالبة يمكنها الآن استلام الشهادة.${up ? ` وتحدّثت نسبة ${up} شهادة مستلمة.` : ''}`
        )
      );
      await loadSaved();
    } catch (e: any) {
      onNotice(`${tr('Could not save:', 'تعذر الحفظ:')} ${e?.code || e?.message || ''}`);
    } finally {
      setBusy(false);
    }
  };

  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const inp = 'px-2 py-1 rounded-lg border border-gray-300 text-xs';

  return (
    <div className="p-4 rounded-2xl border-2 border-[#D4AF37] bg-[#FFFBF0] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#0A192F]">{tr('Students who can get this certificate', 'الطالبات المستحقات لهذه الشهادة')}</div>
        <button type="button" onClick={build} disabled={busy} className="px-3 py-1.5 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          {tr('Calculate from results', 'حساب النِّسب من نتائج الاختبارات')}
        </button>
      </div>
      <p className="text-[11px] text-gray-600">
        {tr(
          'The percentage is the average of the chosen tests (with writing and speaking). You can edit any percentage, name or phone before saving.',
          'النسبة = معدل الاختبارات المختارة (مع الكتابة والمحادثة). تستطيعين تعديل أي نسبة أو اسم أو رقم قبل الحفظ. الطالبة تكتب رقمها أو بريدها في صفحة الشهادة فيظهر اسمها ونسبتها.'
        )}
      </p>

      {rows.length > 0 && (
        <>
          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {rows.map((r, i) => (
              <div key={r.uid} className={`flex flex-wrap items-center gap-2 p-2 rounded-xl border text-xs ${r.include ? 'bg-white border-[#D4AF37]/60' : 'bg-gray-50 border-gray-200'}`}>
                <input type="checkbox" checked={r.include} onChange={(e) => set(i, { include: e.target.checked })} />
                <input value={r.name} onChange={(e) => set(i, { name: e.target.value })} className={`${inp} flex-1 min-w-[120px]`} placeholder={tr('Name', 'الاسم')} />
                <input value={r.phone} onChange={(e) => set(i, { phone: e.target.value })} dir="ltr" className={`${inp} w-32`} placeholder={tr('Phone', 'الهاتف')} />
                <input value={r.email} onChange={(e) => set(i, { email: e.target.value })} dir="ltr" className={`${inp} w-44`} placeholder={tr('Email', 'البريد')} />
                <input value={r.percent} onChange={(e) => set(i, { percent: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })} inputMode="numeric" className={`${inp} w-14 text-center`} />
                <span className="font-bold">%</span>
                <span className="text-gray-500">{tr(`${r.done} tests`, `${r.done} اختبار`)}</span>
                {r.waiting > 0 && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">{tr('speaking not graded', 'بانتظار درجة المحادثة')}</span>}
                {phoneKey(r.phone).length < 7 && !emailKey(r.email) && <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-bold">{tr('no phone or email', 'لا يوجد رقم ولا بريد')}</span>}
                {r.percent < min && <span className="px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 font-bold">{tr('below pass mark', 'أقل من حد النجاح')}</span>}
              </div>
            ))}
          </div>
          <button type="button" onClick={saveAll} disabled={busy} className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0A192F] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
            <Save className="w-4 h-4" />
            {tr('Save the ticked students', 'حفظ الطالبات المختارات')}
          </button>
        </>
      )}

      <div className="pt-2 border-t border-[#D4AF37]/30 space-y-1.5">
        <div className="text-[11px] font-bold text-[#0A192F]">{tr(`Saved list (${saved.length})`, `القائمة المحفوظة (${saved.length})`)}</div>
        {saved.length === 0 ? (
          <p className="text-[11px] text-gray-500">{tr('Nobody yet.', 'لا أحد بعد.')}</p>
        ) : (
          saved
            .filter((e, i, a) => a.findIndex((x) => (e.uid ? x.uid === e.uid : x.name === e.name)) === i)
            .sort((a, b) => b.percent - a.percent)
            .map((e) => (
              <div key={e.phoneKey} className="flex items-center justify-between gap-2 text-xs p-1.5 rounded-lg bg-white border border-gray-200">
                <span className="truncate min-w-0">
                  <b>{e.name}</b> · {e.percent}%
                </span>
                <button
                  type="button"
                  onClick={() => certRosterService.removeStudent(workshopId, e, saved).then(loadSaved)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                  aria-label={tr('Remove', 'حذف')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
        )}
      </div>
    </div>
  );
};
