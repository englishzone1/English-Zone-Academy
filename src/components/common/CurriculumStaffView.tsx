import React, { useEffect, useState } from 'react';
import { Eye, Save, Loader2, BookOpen } from 'lucide-react';
import { CurriculumViewer } from '../student/CurriculumViewer';
import { curriculumService, CURRICULUM_BOOKS, CURRICULUM_EXTRAS, CURRICULUM_STAGES, TeacherAccess, CURRICULA, INTERACTIVE_COURSES } from '../../services/curriculumService';
import { InteractiveCourse } from '../student/InteractiveCourse';

// المنهج في لوحة الإدارة (كامل + التحكم فيما تراه المعلمة) وفي لوحة المعلمة (ما أتاحته الإدارة)
export const CurriculumStaffView: React.FC<{ isAr: boolean; role: 'admin' | 'teacher'; onNotice?: (m: string) => void }> = ({ isAr, role, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const ids = [...Object.keys(CURRICULUM_BOOKS), ...Object.keys(INTERACTIVE_COURSES)];
  const nameOf = (i: string) => { const c = CURRICULA.find((x) => x.id === i); return c ? (isAr ? c.titleAr : c.titleEn) : i; };
  const [cid, setCid] = useState(ids[0] || '');
  const stages = CURRICULUM_STAGES[cid] || [];
  const extras = CURRICULUM_EXTRAS[cid] || [];
  const blank = (): TeacherAccess => ({ stages: stages.map(() => true), extras: Object.fromEntries(extras.map((x) => [x.key, true])) });
  const [acc, setAcc] = useState<TeacherAccess | null>(null);
  const [saving, setSaving] = useState(false);
  // للإدارة: عرض المنهج كما تراه طالبة في مرحلة معينة (0 = كامل)
  const [asStage, setAsStage] = useState(0);
  const [asTeacher, setAsTeacher] = useState(false);

  useEffect(() => {
    if (!cid) return;
    setAcc(null);
    if (INTERACTIVE_COURSES[cid]) return;
    curriculumService
      .getTeacherAccess(cid)
      .then((a) => setAcc(a ? { stages: stages.map((_, i) => a.stages?.[i] !== false), extras: { ...blank().extras, ...(a.extras || {}) } } : blank()))
      .catch(() => setAcc(blank()));
  }, [cid]);

  if (!ids.length) return <p className="text-sm text-gray-500 text-center py-6">{tr('No curriculum installed.', 'لا يوجد منهج مثبّت.')}</p>;

  const save = async () => {
    if (!acc) return;
    setSaving(true);
    try {
      await curriculumService.saveTeacherAccess(cid, acc);
      onNotice?.(tr('Saved: the teacher now sees what you selected.', 'تم الحفظ: المعلمة ترى الآن ما اخترتِه.'));
    } catch {
      onNotice?.(tr('Could not save.', 'تعذّر الحفظ.'));
    } finally {
      setSaving(false);
    }
  };

  const box = (on: boolean, label: string, toggle: () => void, key: string) => (
    <label key={key} className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-bold cursor-pointer transition-all ${on ? 'bg-[#0A192F] text-[#F3E5AB] border-[#0A192F] shadow-sm' : 'bg-[#FAFBFD] text-gray-500 border-gray-200 hover:border-[#D4AF37]'}`}>
      <input type="checkbox" checked={on} onChange={toggle} className="accent-[#D4AF37]" />
      {label}
    </label>
  );

  return (
    <div className="space-y-5 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0A192F] to-[#1d4b85] flex items-center justify-center shadow-md"><BookOpen className="w-5 h-5 text-[#F3D77A]" /></span>
        <h2 className="font-serif-luxury font-bold text-2xl text-[#0A192F]">{tr('Curriculum', 'المنهج')}</h2>
        {ids.length > 1 && (
          <select value={cid} onChange={(e) => setCid(e.target.value)} className="w-full sm:w-auto sm:ms-auto min-w-0 max-w-full truncate px-4 py-2.5 rounded-2xl border border-gray-200 shadow-sm text-sm font-bold text-[#0A192F] bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50">
            {ids.map((i) => (
              <option key={i} value={i}>{nameOf(i)}</option>
            ))}
          </select>
        )}
      </div>

      {INTERACTIVE_COURSES[cid] && (
        <InteractiveCourse courseId={cid} src={INTERACTIVE_COURSES[cid].src} name={role === 'admin' ? 'Admin' : 'Teacher'} isAr={isAr} title={nameOf(cid)} />
      )}

      {!INTERACTIVE_COURSES[cid] && role === 'admin' && acc && (
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-3">
          <p className="font-bold text-sm text-[#0A192F] flex items-center gap-2"><span className="w-8 h-8 rounded-xl bg-[#FDF1CF] flex items-center justify-center">👩‍🏫</span>{tr('What the teacher can see', 'ما يظهر للمعلمة من المنهج')}</p>
          <div className="flex flex-wrap gap-2">
            {stages.map((s, i) =>
              box(acc.stages[i] !== false, isAr ? s.ar : s.en, () => setAcc({ ...acc, stages: acc.stages.map((v, k) => (k === i ? !v : v)) }), 's' + i)
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {extras.map((x) =>
              box(acc.extras[x.key] !== false, isAr ? x.titleAr : x.titleEn, () => setAcc({ ...acc, extras: { ...acc.extras, [x.key]: !(acc.extras[x.key] !== false) } }), x.key)
            )}
          </div>
          <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0A192F] to-[#1d4b85] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#D4AF37]" />}
            {tr('Save for the teacher', 'حفظ ما يظهر للمعلمة')}
          </button>
        </div>
      )}

      {!INTERACTIVE_COURSES[cid] && role === 'admin' && (
        <div className="flex flex-wrap items-center gap-2 text-xs p-3 rounded-2xl bg-[#EEF2F8]">
          <Eye className="w-4 h-4 text-[#AA820A]" />
          <span className="font-bold text-[#0A192F]">{tr('View as:', 'عرض كما تراه:')}</span>
          <select
            value={asTeacher ? 'teacher' : String(asStage)}
            onChange={(e) => {
              const v = e.target.value;
              setAsTeacher(v === 'teacher');
              setAsStage(v === 'teacher' ? 0 : Number(v));
            }}
            className="min-w-0 max-w-full truncate px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-[#0A192F] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50"
          >
            <option value="0">{tr('Administration (everything)', 'الإدارة (كل شيء)')}</option>
            <option value="teacher">{tr('The teacher', 'المعلمة')}</option>
            {stages.map((s, i) => (
              <option key={i} value={String(i + 1)}>
                {tr(`A student in ${s.en}`, `طالبة في ${s.ar}`)}
              </option>
            ))}
          </select>
        </div>
      )}

      {!INTERACTIVE_COURSES[cid] && (role === 'admin' || acc) && (
        <CurriculumViewer
          key={`${cid}-${role}-${asStage}-${asTeacher}-${JSON.stringify(role === 'teacher' || asTeacher ? acc : null)}`}
          curriculumId={cid}
          isAr={isAr}
          stage={role === 'admin' && asStage ? asStage : 99}
          access={role === 'teacher' || asTeacher ? acc : null}
        />
      )}
    </div>
  );
};
