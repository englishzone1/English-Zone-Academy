import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Headphones, Lock, PlayCircle, X } from 'lucide-react';
import { BookReader } from './BookReader';
import { FoundationLesson } from './FoundationLesson';
import { CourseHub } from './CourseHub';
import { FOUNDATION_ID, CONVERSATION_ID, TWO_WEEKS_ID, LESSON_PAGES, curriculumService, CurriculumDoc, drivePreview, CURRICULA, CURRICULUM_BOOKS, CURRICULUM_EXTRAS, CurriculumExtra, TeacherAccess } from '../../services/curriculumService';

interface Props {
  curriculumId: string;
  // مرحلة الطالبة الحالية (1..3): ما بعدها يظهر مقفلًا
  stage?: number;
  isAr: boolean;
  // للمعلمة: ما سمحت به الإدارة فقط (المراحل والملحقات)
  access?: TeacherAccess | null;
}

// منهج الطالبة: مراحل ← وحدات ← كتاب وصوتيات وفيديوهات، تُفتح داخل الموقع
export const CurriculumViewer: React.FC<Props> = ({ curriculumId, stage: myStage = 1, isAr, access }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [cur, setCur] = useState<CurriculumDoc | null>(null);
  const [err, setErr] = useState('');
  const stageOk = (i: number) => !access || access.stages?.[i] !== false;
  const extraOk = (k: string) => !access || access.extras?.[k] !== false;
  const firstOk = access ? Math.max(0, (access.stages || []).findIndex((x) => x !== false)) : Math.max(0, Math.min(2, myStage - 1));
  const [stageSel, setStage] = useState(firstOk);
  const [unit, setUnit] = useState<number | null>(null);
  const [player, setPlayerRaw] = useState<{ kind: 'audio' | 'video' | 'book'; id: string; label: string; num?: string } | null>(null);
  // الصوت يُشغَّل مباشرة في الموقع؛ إن تعذّر نعود لمشغّل Drive
  const [audioFail, setAudioFail] = useState(false);
  const [reading, setReading] = useState<'stage' | 'appendix' | null>(null);
  const [lesson, setLesson] = useState<number | null>(null);
  const isFz = !!LESSON_PAGES[curriculumId];
  // التأسيس والمحادثة: صفحة بأيقونات كبيرة
  const isHub = isFz;
  const [extra, setExtra] = useState<CurriculumExtra | null>(null);
  const setPlayer = (p: typeof player) => {
    setAudioFail(false);
    setPlayerRaw(p);
  };

  useEffect(() => {
    // منهج A2: بياناته مرفقة مع الموقع (الصوتيات داخل الموقع)، لا يحتاج تثبيتًا
    if (curriculumId === 'ef5-a2') {
      import('../../data/curricula/efA2Seed')
        .then((m) => setCur(JSON.parse(JSON.stringify(m.EF_A2_SEED)) as CurriculumDoc))
        .catch(() => setErr('error'));
      return;
    }
    if (curriculumId === FOUNDATION_ID) {
      import('../../data/curricula/foundationSeed')
        .then((m) => setCur(m.FOUNDATION_SEED as unknown as CurriculumDoc))
        .catch(() => setErr('error'));
      return;
    }
    if (curriculumId === CONVERSATION_ID || curriculumId === TWO_WEEKS_ID) {
      import('../../data/curricula/conversationSeed')
        .then((m) => setCur((curriculumId === TWO_WEEKS_ID ? m.TWO_WEEKS_SEED : m.CONVERSATION_SEED) as unknown as CurriculumDoc))
        .catch(() => setErr('error'));
      return;
    }
    curriculumService
      .get(curriculumId)
      .then((d) => (d ? setCur(d) : setErr('not-installed')))
      .catch((e) => setErr(e?.code || 'error'));
  }, [curriculumId]);

  if (err) return <p className="text-sm text-gray-500 text-center py-6">{tr('The curriculum is not available yet.', 'المنهج غير متاح بعد.')}</p>;
  if (!cur) return <p className="text-sm text-gray-400 text-center py-6">{tr('Loading…', 'جارٍ التحميل…')}</p>;

  const anyStage = cur.stages.some((_, i) => stageOk(i));
  const extrasShown = (CURRICULUM_EXTRAS[cur.id] || []).filter((x) => extraOk(x.key));
  if (!anyStage && !extrasShown.length) return <p className="text-sm text-gray-500 text-center py-6">{tr('The administration has not shared the curriculum with you yet.', 'لم تُتِح الإدارة المنهج لكِ بعد.')}</p>;
  // منهج بمرحلة واحدة (التأسيس والمحادثة): الإدارة كانت تقف على المرحلة الثالثة فلا يظهر الكتاب
  const stage = Math.min(stageSel, cur.stages.length - 1);
  const st = cur.stages[stage];
  const locked = stage + 1 > myStage;
  const books = CURRICULUM_BOOKS[cur.id];
  const book = books?.stages[stage];
  const u = unit !== null ? cur.units[String(unit)] : null;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 text-white shadow-lg bg-gradient-to-br from-[#0A192F] via-[#12305a] to-[#1d4b85]">
        <div className="pointer-events-none absolute -top-16 -end-16 w-56 h-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -start-10 w-56 h-56 rounded-full bg-sky-400/15 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="shrink-0 w-14 h-14 rounded-2xl bg-white/10 border border-white/20 backdrop-blur flex items-center justify-center">
            <BookOpen className="w-7 h-7 text-[#F3D77A]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-[#F3D77A]/90">{tr('YOUR CURRICULUM', 'المنهج')}</p>
            <h3 className="font-bold text-lg sm:text-2xl leading-snug break-words">{(() => { const c = CURRICULA.find((x) => x.id === cur.id); return c ? (isAr ? c.titleAr : c.titleEn) : isAr ? cur.titleAr : cur.titleEn; })()}</h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold">
                {cur.stages.length === 1 ? tr('1 stage', 'مرحلة واحدة') : tr(`${cur.stages.length} stages`, `${cur.stages.length} مراحل`)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold">
                {cur.stages.reduce((a, x) => a + x.units.length, 0)} {curriculumId === TWO_WEEKS_ID ? tr('lectures', 'محاضرات') : isFz ? tr('lessons', 'درسًا') : tr('units', 'وحدة')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {extrasShown.length > 0 && (
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-3">
          <p className="font-bold text-sm text-[#0A192F] flex items-center gap-2"><span className="w-8 h-8 rounded-xl bg-[#F4F8F9] flex items-center justify-center">📚</span>{tr('Supplements and extra practice', 'ملحقات وتمارين إضافية')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {extrasShown.map((x) => (
              <button
                key={x.key}
                onClick={() => { setPlayer(null); setReading(null); setExtra(extra?.key === x.key ? null : x); }}
                className={`text-start px-4 py-3 rounded-2xl border transition-all duration-200 ${extra?.key === x.key ? 'bg-[#0A192F] text-[#F3E5AB] border-[#0A192F] shadow-md' : 'bg-[#FAFBFD] text-[#0A192F] border-gray-100 hover:border-[#D4AF37] hover:-translate-y-0.5 hover:shadow-md'}`}
              >
                <span className="block text-xs font-bold">{isAr ? x.titleAr : x.titleEn}</span>
                <span className="block text-[10px] opacity-75">{isAr ? x.descAr : x.descEn}</span>
              </button>
            ))}
          </div>
          {extra && (
            <BookReader
              key={extra.key}
              folder={extra.folder}
              count={extra.count}
              pdf={extra.pdf}
              title={isAr ? extra.titleAr : extra.titleEn}
              isAr={isAr}
              onClose={() => setExtra(null)}
            />
          )}
        </div>
      )}

      {anyStage && isHub && <CourseHub cur={cur} book={books?.stages[0]} isAr={isAr} sequential={!access && myStage < 99} />}

      {anyStage && !isHub && (<>
      {cur.stages.filter((_, i) => stageOk(i)).length > 1 && (
      <div className="p-1.5 rounded-2xl bg-[#EEF2F8] grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cur.stages.filter((_, i) => stageOk(i)).length}, minmax(0, 1fr))` }}>
        {cur.stages.map((s, i) => !stageOk(i) ? null : (
          <button
            key={s.key}
            onClick={() => { setStage(i); setUnit(null); setPlayer(null); setReading(null); }}
            className={`px-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${i === stage ? 'bg-white text-[#0A192F] shadow-md ring-1 ring-[#D4AF37]/60' : 'text-[#0A192F]/60 hover:text-[#0A192F] hover:bg-white/60'}`}
          >
            {i + 1 > myStage && <Lock className="w-3.5 h-3.5 inline-block mb-0.5 me-1 opacity-80" />}
            {isAr ? s.titleAr : s.titleEn}
            <span className="block text-[10px] opacity-70 font-semibold mt-0.5">{isFz ? tr('Lessons', 'الدروس') : tr('Units', 'الوحدات')} {s.units[0]}–{s.units[s.units.length - 1]}</span>
          </button>
        ))}
      </div>
      )}

      {player && (
        <div id="cur-player" className="rounded-3xl bg-gradient-to-br from-[#0A192F] to-[#15365f] ring-1 ring-[#D4AF37]/60 shadow-xl p-3 sm:p-4 space-y-2">
          <div className="flex items-center justify-between text-[#F3E5AB] text-xs font-bold">
            <span>{player.label}</span>
            <button onClick={() => setPlayer(null)} title={tr('Close', 'إغلاق')}><X className="w-4 h-4" /></button>
          </div>
          {player.kind === 'audio' && player.id.startsWith('drive-') ? (
            audioFail ? (
              <iframe key={player.id} src={drivePreview(player.id.slice(6))} className="w-full rounded-xl bg-black h-40" allow="autoplay" title={player.label} />
            ) : (
              <audio key={player.id} controls autoPlay preload="auto" src={`https://drive.usercontent.google.com/download?id=${player.id.slice(6)}&export=download&confirm=t`} onError={() => setAudioFail(true)} className="w-full" />
            )
          ) : player.kind === 'audio' && player.id.startsWith('local-') ? (
            audioFail ? (
              <p className="text-xs text-[#F3E5AB] text-center py-3">{tr('Could not play the recording. Please try again.', 'تعذّر تشغيل التسجيل، حاولي مرة أخرى.')}</p>
            ) : (
              <audio key={player.id} controls autoPlay preload="auto" src={`/curriculum/${cur.id}/${player.num}.mp3`} onError={() => setAudioFail(true)} className="w-full" />
            )
          ) : player.kind === 'audio' && !audioFail ? (
            <audio
              key={player.id}
              controls
              autoPlay
              preload="auto"
              src={`/curriculum/${cur.id}/${player.num}.mp3`}
              onError={() => setAudioFail(true)}
              className="w-full"
            />
          ) : player.kind === 'video' && !audioFail ? (
            <video
              key={player.id}
              controls
              autoPlay
              playsInline
              preload="metadata"
              src={`https://drive.usercontent.google.com/download?id=${player.id}&export=download&confirm=t`}
              onError={() => setAudioFail(true)}
              className="w-full rounded-xl bg-black aspect-video"
            />
          ) : (
          <iframe
            id="cur-frame"
            key={player.id}
            src={drivePreview(player.id)}
            className={`w-full rounded-xl bg-black ${player.kind === 'audio' ? 'h-40' : player.kind === 'video' ? 'aspect-[4/5] sm:aspect-[4/3] max-h-[80vh]' : 'h-[75vh]'}`}
            allow="autoplay; fullscreen"
            allowFullScreen
            title={player.label}
          />
          )}
          {/* روابط Drive: للفتح أو التحميل */}
          {player.id.startsWith('local-') || player.id.startsWith('drive-') ? (
            <div className="flex flex-wrap gap-2 pt-1">
              <a href={player.id.startsWith('drive-') ? `https://drive.usercontent.google.com/download?id=${player.id.slice(6)}&export=download&confirm=t` : `/curriculum/${cur.id}/${player.num}.mp3`} download className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0A192F] text-[11px] font-bold">
                ⬇ {tr('Download', 'تحميل الملف')}
              </a>
            </div>
          ) : (
          <div className="flex flex-wrap gap-2 pt-1">
            {player.kind !== 'audio' && (
              <button
                onClick={() => {
                  const el: any = document.getElementById('cur-frame') || document.querySelector('#cur-player video');
                  if (el?.requestFullscreen) el.requestFullscreen().catch(() => undefined);
                  else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
                }}
                className="px-3 py-1.5 rounded-lg bg-white text-[#0A192F] text-[11px] font-bold"
              >
                ⛶ {tr('Full screen', 'ملء الشاشة')}
              </button>
            )}
            <a
              href={`https://drive.google.com/file/d/${player.id}/view`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 border border-[#D4AF37]/60 text-[#F3E5AB] text-[11px] font-bold"
            >
              {tr('Open in Google Drive', 'فتح في Google Drive')} ↗
            </a>
            <a
              href={`https://drive.usercontent.google.com/download?id=${player.id}&export=download&confirm=t`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0A192F] text-[11px] font-bold"
            >
              ⬇ {tr('Download', 'تحميل الملف')}
            </a>
          </div>
          )}
        </div>
      )}

      {locked ? (
        <div className="p-8 rounded-3xl bg-white border border-gray-100 shadow-sm text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF2F8] flex items-center justify-center"><Lock className="w-7 h-7 text-[#0A192F]/50" /></div>
          <p className="font-bold text-[#0A192F]">{tr('This stage is locked', 'هذه المرحلة مقفلة')}</p>
          <p className="text-xs text-gray-500">{tr('It opens when you move up to it with your teacher.', 'تُفتح {لك|لكِ} عندما {تنتقل|تنتقلين} إليها مع {معلمك|معلمتك}.')}</p>
        </div>
      ) : (
      <>
      {book ? (
        reading ? (
          <BookReader
            key={reading + stage}
            folder={reading === 'stage' ? book.folder : books!.appendix!.folder}
            count={reading === 'stage' ? book.count : books!.appendix!.count}
            pdf={reading === 'stage' ? book.pdf : books!.appendix!.pdf}
            title={reading === 'stage' ? `${tr('Student book', 'كتاب الطالب')} – ${isAr ? st.titleAr : st.titleEn}` : tr('Book appendix', 'ملحق الكتاب')}
            isAr={isAr}
            onClose={() => setReading(null)}
          />
        ) : (
        <div className="relative overflow-hidden p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#FFF9E8] to-[#FDF1CF] border border-[#E9D28C] shadow-sm flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="pointer-events-none absolute -top-10 -end-10 w-40 h-40 rounded-full bg-[#D4AF37]/15 blur-2xl" />
          <div className="relative flex items-center gap-3 flex-1 min-w-0">
            <div className="shrink-0 w-14 h-16 rounded-xl bg-gradient-to-br from-[#0A192F] to-[#1d4b85] shadow-md flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-[#F3D77A]" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm sm:text-base text-[#0A192F]">{tr('Student book', 'كتاب الطالب')}</p>
              <p className="text-xs text-[#0A192F]/60 font-semibold truncate">{isAr ? st.titleAr : st.titleEn}</p>
            </div>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <button onClick={() => { setPlayer(null); setExtra(null); setReading('stage'); }} className="px-5 py-2.5 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all">
              📖 {tr('Open the stage book', 'فتح كتاب المرحلة')}
            </button>
            {books?.appendix && (
              <button onClick={() => { setPlayer(null); setReading('appendix'); }} className="px-5 py-2.5 rounded-xl bg-white/80 border border-[#D4AF37] text-[#0A192F] text-xs font-bold hover:bg-white transition-all">
                📎 {tr('Book appendix', 'ملحق الكتاب')}
              </button>
            )}
          </div>
        </div>
        )
      ) : (
      <button
        disabled={!st.bookId}
        onClick={() => st.bookId && setPlayer({ kind: 'book', id: st.bookId, label: `📖 ${tr('Student book', 'كتاب الطالب')} – ${isAr ? st.titleAr : st.titleEn}` })}
        className="w-full px-4 py-4 rounded-3xl bg-gradient-to-br from-[#FFF9E8] to-[#FDF1CF] border border-[#E9D28C] shadow-sm text-[#0A192F] font-bold text-sm flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-50"
      >
        <BookOpen className="w-5 h-5 text-[#AA820A]" />
        {st.bookId ? tr('Open the stage book', 'فتح كتاب المرحلة') : tr('The stage book will be added soon', 'كتاب المرحلة يُضاف قريبًا')}
      </button>
      )}

      <div>
        <p className="text-xs font-bold text-[#0A192F]/50 mb-2 px-1">{isFz ? tr('Lessons', 'الدروس') : tr('Units', 'الوحدات')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {st.units.map((n, k) => {
            const on = unit === n;
            const ls = cur.units[String(n)]?.lessons || [];
            const t = ls[0]?.title;
            const codes = ls.map((x) => x.code).filter((c) => /^\d+[A-Z]$/.test(c || ''));
            const g = ['from-[#0C1A40] to-[#2F63C0]', 'from-[#0F8F7D] to-[#3FD0AE]', 'from-[#D18A14] to-[#F6C65B]', 'from-[#6A3BD0] to-[#B083F7]'][k % 4];
            const Chev = isAr ? ChevronLeft : ChevronRight;
            const sub = isFz && t ? t : codes.length ? (codes.length > 1 ? `${codes[0]} – ${codes[codes.length - 1]}` : codes[0]) : '';
            return (
              <button
                key={n}
                onClick={() => setUnit(on ? null : n)}
                className={`group flex items-center gap-3 text-start px-3 py-2.5 rounded-2xl border transition-all duration-200 ${on ? 'bg-[#0A192F] border-[#0A192F] shadow-lg' : 'bg-white border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#D4AF37]/60'}`}
              >
                <span className={`shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br ${g} text-white text-sm font-black flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105`}>{n}</span>
                <span className="flex-1 min-w-0 leading-tight">
                  <span className={`block text-[13px] font-bold ${on ? 'text-white' : 'text-[#0A192F]'}`}>{isFz ? tr('Lesson', 'الدرس') : tr('Unit', 'الوحدة')} {n}</span>
                  {sub && <span className={`block text-[11px] font-semibold truncate mt-0.5 ${on ? 'text-[#F3D77A]' : 'text-[#0A192F]/50'}`} dir="ltr" style={{ textAlign: isAr ? 'right' : 'left' }}>{sub}</span>}
                </span>
                <Chev className={`shrink-0 w-4 h-4 transition-all duration-200 ${on ? 'text-[#F3D77A] rotate-90' : 'text-[#0A192F]/25 group-hover:text-[#D4AF37]'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {lesson !== null && <FoundationLesson lesson={lesson} page={LESSON_PAGES[curriculumId]} isAr={isAr} onClose={() => setLesson(null)} />}

      {u && (
        <div className="space-y-4">
          {(u.lessons || []).length === 0 && (
            <p className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm text-sm text-gray-500 text-center">{tr('This lesson will be added soon.', 'هذا الدرس يُضاف قريبًا.')}</p>
          )}
          {(u.lessons || []).map((l) => (
            <div key={l.key} className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-3 border-s-4 border-s-[#D4AF37]">
              <h4 className="font-bold text-[#0A192F] flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-gradient-to-br from-[#0A192F] to-[#1d4b85] text-[#F3E5AB] text-xs shadow-sm">{isAr ? l.codeAr : l.code}</span>
                <span className="text-sm" dir="ltr">{l.title}</span>
              </h4>
              {!!l.interactive && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => { setPlayer(null); setLesson(l.interactive!); }}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#0A192F] to-[#1d4b85] text-[#F3E5AB] text-xs font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  >
                    ▶ {tr('Open the interactive lesson and games', 'فتح الدرس التفاعلي والألعاب')}
                  </button>
                  {l.pdf && (
                    <a href={l.pdf} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37] text-[#0A192F] text-xs font-bold">
                      ⬇ {tr('Lesson pages (PDF)', 'صفحات الدرس PDF')}
                    </a>
                  )}
                </div>
              )}
              {l.tracks.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-gray-500 mb-1.5 flex items-center gap-1">
                    <Headphones className="w-3.5 h-3.5 text-[#AA820A]" />
                    {tr('Recordings', 'التسجيلات الصوتية')}
                  </p>
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {l.tracks.map(([num, id]) => (
                      <button
                        key={id}
                        onClick={() => setPlayer({ kind: 'audio', id, num, label: `🎧 ${num}` })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${player?.id === id ? 'bg-[#0A192F] text-[#F3E5AB] border-[#0A192F] shadow' : 'bg-[#FAFBFD] border-gray-200 text-[#0A192F] hover:border-[#D4AF37] hover:bg-[#FFF9E8]'}`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {l.videos.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-gray-500 mb-1.5 flex items-center gap-1">
                    <PlayCircle className="w-3.5 h-3.5 text-[#AA820A]" />
                    {tr('Videos', 'الفيديوهات')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {l.videos.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setPlayer({ kind: 'video', id: v.id, label: `🎬 ${isAr ? l.codeAr : l.code} – ${isAr ? v.ar : v.en}` })}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${player?.id === v.id ? 'bg-[#0A192F] text-[#F3E5AB] border-[#0A192F] shadow' : 'bg-[#FAFBFD] border-gray-200 text-[#0A192F] hover:border-[#D4AF37] hover:bg-[#FFF9E8]'}`}
                      >
                        ▶ {isAr ? v.ar : v.en}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {l.tracks.length === 0 && l.videos.length === 0 && (
                <p className="text-xs text-gray-400">{tr('No recordings or videos for this lesson.', 'لا توجد تسجيلات أو فيديوهات لهذا الدرس.')}</p>
              )}
            </div>
          ))}
        </div>
      )}
      </>
      )}
      </>)}
    </div>
  );
};
