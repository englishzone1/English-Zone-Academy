import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Lock, Play, X } from 'lucide-react';
import { BookReader } from './BookReader';
import { FoundationLesson } from './FoundationLesson';
import { CurriculumBook, CurriculumDoc, FOUNDATION_ID, LESSON_FLOW, LESSON_PAGES, TWO_WEEKS_ID, plainBook } from '../../services/curriculumService';
import { studentHubService } from '../../services/studentHubService';
import { useAuth } from '../../context/AuthContext';

const ICONS = ['waving_hand', 'guitar', 'studio_microphone', 'alarm_clock', 'beach_with_umbrella', 'calendar', 'fork_and_knife', 'shopping_bags', 'airplane', 'telephone_receiver', 'thinking_face', 'briefcase'];
const ICONS_FZ = ['waving_hand', 'world_map', 'red_heart', 'mobile_phone', 'briefcase', 'hot_beverage', 'alarm_clock', 'trophy'];
const ICONS_2W = ['identification_card', 'calendar', 'airplane', 'trophy'];
const I = (n: string) => `/conversation/i/${n}.webp`;

const CSS = `
@keyframes ezfloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(4deg)}}
@keyframes ezin{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
@keyframes ezshine{0%{transform:translateX(-160%) skewX(-18deg)}60%,100%{transform:translateX(320%) skewX(-18deg)}}
@keyframes ezbar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
.ezh-float{animation:ezfloat 3.6s ease-in-out infinite}.ezh-in{animation:ezin .5s cubic-bezier(.2,.8,.2,1) both}
.ezh-tile{transition:transform .25s,box-shadow .25s}.ezh-tile:hover{transform:translateY(-6px);box-shadow:0 22px 40px -14px rgba(10,25,47,.45)}.ezh-tile:active{transform:scale(.97)}
.ezh-tile .ezh-shine{position:absolute;inset:0;overflow:hidden;pointer-events:none}.ezh-tile .ezh-shine::after{content:"";position:absolute;top:0;bottom:0;width:32%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:ezshine 4.5s ease-in-out infinite}
.ezh-card{transition:transform .25s,box-shadow .25s}.ezh-card img.sc{transition:transform .6s}.ezh-card:hover{transform:translateY(-6px);box-shadow:0 20px 36px -14px rgba(10,25,47,.4)}.ezh-card:hover img.sc{transform:scale(1.07)}.ezh-card:active{transform:scale(.97)}
.ezh-card .pl{transition:transform .25s}.ezh-card:hover .pl{transform:scale(1.15)}.ezh-card:hover .ic{animation:ezfloat 1s ease-in-out infinite}
@keyframes ezno{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}.ezh-no{animation:ezno .4s}.ezh-lk:hover{transform:none!important}
.ezh-bar{transform-origin:bottom;animation:ezbar .8s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.ezh-float,.ezh-in,.ezh-bar,.ezh-tile .ezh-shine::after{animation:none}}`;

type Tab = 'book' | 'lessons' | 'audio';

// صفحة التأسيس والمحادثة: ثلاث أيقونات كبيرة (الدروس التفاعلية معًا، والكتاب كاملًا، والاستماع)
// sequential: للطالب، كل درس يُفتح بعد إنهاء الذي قبله. الإدارة والمعلمة ترى الكل مفتوحًا
export const CourseHub: React.FC<{ cur: CurriculumDoc; book?: CurriculumBook; isAr: boolean; sequential: boolean }> = ({ cur, book: fullBook, isAr, sequential }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { firebaseUser, user } = useAuth();
  const noSocial = !!(user as any)?.noSocialLinks;
  const book = fullBook && noSocial ? plainBook(fullBook) : fullBook;
  const two = cur.id === TWO_WEEKS_ID;
  const fz = cur.id === FOUNDATION_ID;
  const flow = LESSON_FLOW[cur.id];
  const [tab, setTab] = useState<Tab>('lessons');
  const [lesson, setLesson] = useState<number | null>(null);
  const [track, setTrack] = useState<number | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const first = useRef(true);
  const nums = cur.stages[0].units;
  const info = (n: number) => cur.units[String(n)].lessons[0];
  const scene = (n: number) => (fz ? `/foundation/p/l${n}.jpg` : two ? `/conversation/p/un${n}.jpg` : `/conversation/p/l${n}.jpg`);
  const icon = (n: number) => I((fz ? ICONS_FZ : two ? ICONS_2W : ICONS)[n - 1]);
  const word = (n: number) => (two ? tr(`Lecture ${n}`, `المحاضرة ${n}`) : tr(`Lesson ${n}`, `الدرس ${n}`));

  // ===== الفتح بالتسلسل =====
  const [done, setDone] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(!sequential);
  const [warn, setWarn] = useState<number | null>(null);
  const uid = firebaseUser?.uid || '';
  const slug = String((user as any)?.fullName || '').slice(0, 60).trim().replace(/\s+/g, '_');
  const fromRaw = (raw?: string | null): number[] => {
    try {
      const l = JSON.parse(raw || '{}').l || {};
      return flow.steps.map((c, i) => (Number(l[i + 1]) >= c ? i + 1 : 0)).filter(Boolean);
    } catch {
      return [];
    }
  };
  const readLocal = (): string | null => {
    try {
      return localStorage.getItem(flow.key + slug);
    } catch {
      return null;
    }
  };
  const add = (a: number[]) => {
    if (a.length) setDone((d) => new Set([...d, ...a]));
  };
  useEffect(() => {
    if (!sequential || !uid) return;
    let on = true;
    add(fromRaw(readLocal()));
    Promise.allSettled([studentHubService.getHomeworkProgress(uid), studentHubService.getMyHomeworkResults(uid)]).then(([p, r]) => {
      if (!on) return;
      if (p.status === 'fulfilled') add(fromRaw(p.value[flow.key + slug]));
      if (r.status === 'fulfilled') add(r.value.filter((x) => !x.partial && x.itemId.startsWith(flow.hw)).map((x) => Number(x.itemId.slice(flow.hw.length))));
      setReady(true);
    });
    return () => {
      on = false;
    };
  }, [uid, cur.id, sequential]);
  const isOpen = (n: number) => !sequential || n === 1 || done.has(n - 1) || done.has(n);
  const deny = (n: number) => {
    setWarn(n);
    window.setTimeout(() => setWarn((w) => (w === n ? null : w)), 2600);
  };
  // عند إغلاق الدرس: يُقرأ التقدّم من الجهاز ويُحفظ في الحساب حالًا، فيُفتح الدرس التالي مباشرة
  const closeLesson = () => {
    setLesson(null);
    if (!sequential || !uid) return;
    add(fromRaw(readLocal()));
    const d: Record<string, string> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('ez_') && k.endsWith(slug)) d[k] = localStorage.getItem(k) || '';
      }
    } catch {
      return;
    }
    studentHubService
      .getHomeworkProgress(uid)
      .then((old) => studentHubService.saveHomeworkProgress(uid, { ...old, ...d }))
      .catch((err) => console.error('Error saving lesson progress:', err));
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    body.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [tab]);

  const tiles: { id: Tab; icon: string; t: string; s: string; bg: string }[] = [
    { id: 'lessons', icon: 'video_game', t: two ? tr('Interactive lectures', 'المحاضرات التفاعلية') : tr('Interactive lessons', 'الدروس التفاعلية'), s: fz ? tr('Sounds, words and games', 'أصوات وكلمات وألعاب') : tr('Conversations, games and speaking', 'حوارات وألعاب وكلام'), bg: 'from-[#1b3f86] to-[#0A192F]' },
    { id: 'book', icon: 'books', t: two ? tr('The full handout', 'الملزمة كاملة') : tr('The full book', 'الكتاب كاملًا'), s: tr(`${book?.count || ''} pages to read or download`, `${book?.count || ''} صفحة، للقراءة أو التحميل`), bg: 'from-[#D9A531] to-[#9C6B12]' },
    { id: 'audio', icon: 'headphone', t: tr('Listening', 'الاستماع'), s: tr('All recordings together', 'كل التسجيلات معًا'), bg: 'from-[#1c8a86] to-[#0b4d55]' }
  ];

  return (
    <div className="space-y-6">
      <style>{CSS}</style>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {tiles.map((x, i) => (
          <button
            key={x.id}
            data-hub={x.id}
            aria-pressed={tab === x.id}
            onClick={() => setTab(x.id)}
            style={{ animationDelay: `${i * 90}ms` }}
            className={`ezh-in ezh-tile relative overflow-hidden rounded-[28px] p-4 sm:p-6 text-white bg-gradient-to-br ${x.bg} shadow-lg flex sm:flex-col items-center gap-4 sm:gap-3 text-start sm:text-center ${tab === x.id ? 'ring-4 ring-[#F3D77A] ring-offset-2' : ''}`}
          >
            <span className="ezh-shine" />
            <span className="absolute -top-10 -end-10 w-36 h-36 rounded-full bg-white/10" />
            <img src={I(x.icon)} alt="" className="ezh-float relative w-20 h-20 sm:w-28 sm:h-28 object-contain drop-shadow-2xl shrink-0" style={{ animationDelay: `${i * 400}ms` }} />
            <span className="relative">
              <span className="block font-bold text-lg sm:text-xl">{x.t}</span>
              <span className="block text-xs text-white/80 mt-1">{x.s}</span>
            </span>
          </button>
        ))}
      </div>

      <div ref={body} className="scroll-mt-24">
        {tab === 'lessons' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {nums.map((n, i) => (
              <button
                key={n}
                data-lesson={n}
                data-open={isOpen(n) ? '1' : '0'}
                onClick={() => (isOpen(n) ? setLesson(n) : ready && deny(n))}
                style={{ animationDelay: `${i * 45}ms` }}
                className={`${warn === n ? 'ezh-no' : 'ezh-in'} ezh-card ${isOpen(n) ? '' : 'ezh-lk'} relative overflow-hidden rounded-3xl bg-white border shadow-md text-start ${done.has(n) ? 'border-emerald-300' : 'border-gray-100'}`}
              >
                <span className="relative block aspect-[3/2] overflow-hidden bg-[#EEF2F8]">
                  <img src={scene(n)} alt="" loading="lazy" className={`sc w-full h-full object-cover ${isOpen(n) ? '' : 'grayscale opacity-60'}`} />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0A192F]/60 via-transparent to-transparent" />
                  <span className="pl absolute bottom-2 end-2 w-9 h-9 rounded-full bg-[#F3D77A] text-[#0A192F] flex items-center justify-center shadow-lg">
                    {isOpen(n) ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-4 h-4" />}
                  </span>
                  {done.has(n) && <CheckCircle2 className="absolute bottom-2.5 start-2.5 w-8 h-8 text-white fill-emerald-500 drop-shadow" />}
                  {warn === n && (
                    <span className="absolute inset-0 z-10 bg-[#0A192F]/85 text-[#F3D77A] text-xs font-bold flex items-center justify-center text-center p-3">{two ? tr(`Opens after lecture ${n - 1}`, `تُفتح بعد إنهاء المحاضرة ${n - 1}`) : tr(`Opens after lesson ${n - 1}`, `يُفتح بعد إنهاء الدرس ${n - 1}`)}</span>
                  )}
                  <span className="absolute top-2 start-2 px-2.5 py-1 rounded-full bg-white/90 text-[#0A192F] text-[11px] font-black shadow">{word(n)}</span>
                </span>
                <span className="flex items-center gap-2.5 p-3">
                  <img src={icon(n)} alt="" loading="lazy" className={`ic w-10 h-10 object-contain shrink-0 ${isOpen(n) ? '' : 'grayscale opacity-50'}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-[#0A192F] leading-snug">{isAr ? info(n).codeAr : info(n).title}</span>
                    {isAr && <span className="block text-[11px] text-gray-500 font-semibold leading-snug" dir="ltr" style={{ textAlign: 'right' }}>{info(n).title}</span>}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'book' && book && (
          <BookReader folder={book.folder} count={book.count} pdf={book.pdf} plain={noSocial ? book.plain?.pages : undefined} title={tiles[1].t} isAr={isAr} onClose={() => setTab('lessons')} />
        )}

        {tab === 'audio' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {nums.map((n, i) => {
              const on = track === n;
              const op = isOpen(n);
              return (
                <div key={n} style={{ animationDelay: `${i * 35}ms` }} className={`ezh-in rounded-3xl border shadow-sm overflow-hidden ${on ? 'bg-[#0A192F] border-[#0A192F] text-white' : 'bg-white border-gray-100 text-[#0A192F]'}`}>
                  <button data-track={n} onClick={() => op && setTrack(on ? null : n)} disabled={!op} className="w-full disabled:opacity-50 flex items-center gap-3 p-3 text-start">
                    <img src={icon(n)} alt="" className="w-11 h-11 object-contain shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className={`block text-[11px] font-bold ${on ? 'text-[#F3D77A]' : 'text-gray-400'}`}>{word(n)}</span>
                      <span className="block text-sm font-bold">{isAr ? info(n).codeAr : info(n).title}</span>
                    </span>
                    {on && (
                      <span className="flex items-end gap-0.5 h-6" aria-hidden="true">
                        {[0, 1, 2, 3].map((b) => <span key={b} className="ezh-bar w-1 h-full rounded bg-[#F3D77A]" style={{ animationDelay: `${b * 130}ms` }} />)}
                      </span>
                    )}
                    <span className="w-10 h-10 rounded-full bg-[#F3D77A] text-[#0A192F] flex items-center justify-center shrink-0">{!op ? <Lock className="w-4 h-4" /> : on ? <X className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}</span>
                  </button>
                  {on && <audio controls autoPlay src={`/curriculum/${cur.id}/${info(n).tracks[0][0]}.mp3`} className="w-full px-3 pb-3" />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {lesson !== null && <FoundationLesson lesson={lesson} page={LESSON_PAGES[cur.id]} isAr={isAr} onClose={closeLesson} />}
    </div>
  );
};
