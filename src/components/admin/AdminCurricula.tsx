import React, { useEffect, useState } from 'react';
import { BookOpen, Download, Save } from 'lucide-react';
import { curriculumService, CurriculumDoc, CURRICULA, driveId } from '../../services/curriculumService';

interface Props {
  isAr: boolean;
  onNotice: (m: string) => void;
}

// المناهج: تثبيت ملفات المنهج (الصوتيات والفيديوهات) وروابط كتب المراحل
export const AdminCurricula: React.FC<Props> = ({ isAr, onNotice }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [doc, setDoc] = useState<CurriculumDoc | null>(null);
  const [books, setBooks] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [cid, setCid] = useState(CURRICULA[0].id);
  const curInfo = CURRICULA.find((c) => c.id === cid) || CURRICULA[0];

  const load = async () => {
    try {
      const d = await curriculumService.get(cid);
      setDoc(d);
      setBooks(Object.fromEntries((d?.stages || []).map((s) => [s.key, s.bookId ? `https://drive.google.com/file/d/${s.bookId}/view` : ''])));
    } catch (e: any) {
      onNotice(tr('Could not load: ', 'تعذر التحميل: ') + (e?.code || ''));
    }
  };
  useEffect(() => {
    setDoc(null);
    load();
  }, [cid]);

  // تثبيت/تحديث ملفات المنهج من البيانات المرفقة مع الموقع (مع الإبقاء على روابط الكتب)
  const install = async () => {
    setBusy(true);
    try {
      const raw = cid === 'ef5-a2' ? (await import('../../data/curricula/efA2Seed')).EF_A2_SEED : (await import('../../data/curricula/efA1Seed')).EF_A1_SEED;
      const seed: CurriculumDoc = JSON.parse(JSON.stringify(raw));
      seed.stages = seed.stages.map((s) => ({ ...s, bookId: doc?.stages.find((x) => x.key === s.key)?.bookId || undefined }));
      await curriculumService.save(seed);
      onNotice(tr('Curriculum installed.', 'تم تثبيت المنهج.'));
      await load();
    } catch (e: any) {
      onNotice(tr('Failed: ', 'تعذر: ') + (e?.code || e?.message || ''));
    } finally {
      setBusy(false);
    }
  };

  const saveBooks = async () => {
    if (!doc) return;
    for (const s of doc.stages) {
      const v = (books[s.key] || '').trim();
      if (v && !driveId(v)) {
        onNotice(tr(`The book link of ${s.titleEn} is not a Drive file link.`, `رابط كتاب ${s.titleAr} ليس رابط ملف من Drive.`));
        return;
      }
    }
    setBusy(true);
    try {
      await curriculumService.save({ ...doc, stages: doc.stages.map((s) => ({ ...s, bookId: driveId(books[s.key] || '') || undefined })) });
      onNotice(tr('Books saved.', 'تم حفظ الكتب.'));
      await load();
    } catch (e: any) {
      onNotice(tr('Failed: ', 'تعذر: ') + (e?.code || e?.message || ''));
    } finally {
      setBusy(false);
    }
  };

  const lessons = doc ? Object.values(doc.units).flatMap((u) => u.lessons || []) : [];
  const tracks = lessons.reduce((a, l) => a + l.tracks.length, 0);
  const videos = lessons.reduce((a, l) => a + l.videos.length, 0);

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
      <div>
        <h2 className="font-serif-luxury font-bold text-xl text-[#0A192F] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#D4AF37]" />
          {tr('Curricula', 'المناهج')}
        </h2>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          {tr(
            'The curriculum appears only to students you assign it to (Students > manage > Curriculum).',
            'يظهر المنهج فقط للطالبات اللواتي تختارينه لهن من: الطلاب ← إدارة الطالبة ← المنهج.'
          )}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CURRICULA.filter((c) => c.id.startsWith('ef5-')).map((c) => (
          <button
            key={c.id}
            onClick={() => setCid(c.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border ${cid === c.id ? 'bg-[#0A192F] text-[#F3E5AB] border-[#0A192F]' : 'bg-white text-[#0A192F] border-gray-200'}`}
          >
            {isAr ? c.titleAr : c.titleEn}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#D4AF37]/40 space-y-3">
        <h3 className="font-bold text-sm text-[#0A192F]">{isAr ? curInfo.titleAr : curInfo.titleEn}</h3>
        {cid === 'ef5-a2' ? (
          <p className="text-xs text-gray-600">
            {tr('Ready: the books, recordings and Arabic grammar pages work directly. Choose it for a student from Students > manage > Curriculum.', 'جاهز: الكتب والتسجيلات وشرح القواعد تعمل مباشرة دون تثبيت. اختاريه للطالبة من: الطلاب ← إدارة الطالبة ← المنهج.')}
          </p>
        ) : (<>
        <p className="text-xs text-gray-600">
          {doc
            ? tr(`Installed: ${tracks} recordings, ${videos} videos.`, `مثبّت: ${tracks} تسجيلًا صوتيًا و${videos} فيديو.`)
            : tr('Not installed yet.', 'غير مثبّت بعد.')}
        </p>
        <button onClick={install} disabled={busy} className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
          <Download className="w-4 h-4" />
          {doc ? tr('Update recordings & videos', 'تحديث الصوتيات والفيديوهات') : tr('Install the curriculum', 'تثبيت المنهج')}
        </button>
        </>)}
      </div>

      {doc && cid === 'ef5-a1' && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm text-[#0A192F]">{tr('Stage books (Drive links)', 'كتب المراحل (روابط Drive)')}</h3>
          {doc.stages.map((s) => (
            <div key={s.key}>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                {isAr ? `${s.titleAr} (الوحدات ${s.units[0]}–${s.units[s.units.length - 1]})` : `${s.titleEn} (Units ${s.units[0]}–${s.units[s.units.length - 1]})`}
              </label>
              <input
                dir="ltr"
                value={books[s.key] || ''}
                onChange={(e) => setBooks((b) => ({ ...b, [s.key]: e.target.value }))}
                placeholder="https://drive.google.com/file/d/…/view"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs bg-white"
              />
            </div>
          ))}
          <button onClick={saveBooks} disabled={busy} className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0A192F] text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
            <Save className="w-4 h-4" />
            {tr('Save books', 'حفظ الكتب')}
          </button>
        </div>
      )}
    </div>
  );
};
