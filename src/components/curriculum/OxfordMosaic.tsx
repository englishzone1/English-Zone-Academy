import React, { useState } from 'react';
import { BookOpen, Headphones, Lock, PlayCircle, Sparkles } from 'lucide-react';
import { OXFORD_LEVELS } from '../../services/curriculumService';
import { OXFORD_OUTLINE } from '../../data/curricula/oxfordOutline';

interface Props {
  isAr: boolean;
  onRegister: () => void;
}

const STAGE_AR = ['المرحلة الأولى', 'المرحلة الثانية', 'المرحلة الثالثة'];

// عرض عام لمنهج أكسفورد: التقسيم كاملًا (المستويات والمراحل والوحدات والدروس)
// وصفحات الكتاب على شكل فسيفساء تُظهر التنسيق والألوان دون أن يُقرأ المحتوى
export const OxfordMosaic: React.FC<Props> = ({ isAr, onRegister }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [lv, setLv] = useState(0);
  const [st, setSt] = useState(0);
  const level = OXFORD_LEVELS[lv];
  const stages = OXFORD_OUTLINE[level.id] || [];
  const stage = stages[Math.min(st, stages.length - 1)];
  if (!stage) return null;
  const lessons = stage.units.reduce((a, u) => a + u.lessons.length, 0);
  const tracks = stage.units.reduce((a, u) => a + u.lessons.reduce((b, l) => b + l.tracks, 0), 0);

  return (
    <section className="bg-[#0A192F] rounded-3xl p-5 sm:p-8 border border-[#D4AF37]/40 shadow-xl mb-10 text-white overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37]">Oxford · English File</span>
          <h2 className="font-serif-luxury font-bold text-2xl sm:text-3xl text-[#F3E5AB] mt-1">{tr('The Oxford curriculum', 'منهج أكسفورد')}</h2>
          <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl leading-relaxed">
            {tr(
              'Every level is divided into three stages. Each lesson comes with recordings and an Arabic grammar explanation prepared by the academy.',
              'كل مستوى مقسّم إلى ثلاث مراحل، ومع كل درس تسجيلاته الصوتية وشرح القواعد بالعربي من إعداد الأكاديمية.'
            )}
          </p>
        </div>
        <div className="flex gap-2">
          {OXFORD_LEVELS.map((l, i) => (
            <button
              key={l.id}
              onClick={() => { setLv(i); setSt(0); }}
              className={`px-4 py-2.5 rounded-2xl text-sm font-bold border transition-all ${i === lv ? 'bg-[#D4AF37] text-[#0A192F] border-[#D4AF37]' : 'bg-white/5 text-[#F3E5AB] border-white/20 hover:border-[#D4AF37]'}`}
            >
              {l.level}
              <span className="block text-[10px] font-semibold opacity-80">{l.bookEn}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-6">
        {stages.map((s, i) => (
          <button
            key={i}
            onClick={() => setSt(i)}
            className={`px-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${i === st ? 'bg-white text-[#0A192F] border-white' : 'bg-white/5 text-gray-200 border-white/15'}`}
          >
            {isAr ? STAGE_AR[i] : `Stage ${i + 1}`}
            <span className="block text-[10px] opacity-75 font-semibold">
              {tr('Units', 'الوحدات')} {s.units[0].n}–{s.units[s.units.length - 1].n}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-6">
        {/* الفسيفساء: صفحات كتاب المرحلة مصغّرة جدًا */}
        <div className="lg:col-span-2">
          <div className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/40 bg-white/5 p-2">
            <img
              src={`/curriculum/preview/${level.id}-s${st + 1}.png`}
              alt=""
              draggable={false}
              className="w-full select-none pointer-events-none"
              style={{ imageRendering: 'pixelated', aspectRatio: `${stage.cols * 12} / ${stage.rows * 15}` }}
            />
            <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#0A192F]/85 backdrop-blur px-3 py-2 text-center">
              <p className="text-[11px] font-bold text-[#F3E5AB] flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                {tr(`Stage book: ${stage.pages} pages`, `كتاب المرحلة: ${stage.pages} صفحة`)}
              </p>
              <p className="text-[10px] text-gray-300">{tr('The full book opens for enrolled students.', 'يُفتح الكتاب كاملًا {للطلاب المسجّلين|للطالبات المسجّلات}.')}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div className="rounded-xl bg-white/5 border border-white/10 py-2">
              <p className="text-lg font-bold text-[#D4AF37]">{stage.units.length}</p>
              <p className="text-[10px] text-gray-300">{tr('units', 'وحدات')}</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 py-2">
              <p className="text-lg font-bold text-[#D4AF37]">{lessons}</p>
              <p className="text-[10px] text-gray-300">{tr('lessons', 'درسًا')}</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 py-2">
              <p className="text-lg font-bold text-[#D4AF37]">{tracks}</p>
              <p className="text-[10px] text-gray-300">{tr('recordings', 'تسجيلًا')}</p>
            </div>
          </div>
        </div>

        {/* التقسيم: الوحدات والدروس */}
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {stage.units.map((u) => (
            <div key={u.n} className="rounded-2xl bg-white/5 border border-white/10 p-3">
              <p className="text-xs font-bold text-[#D4AF37] mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {tr('Unit', 'الوحدة')} {u.n}
              </p>
              <div className="space-y-1.5">
                {u.lessons.map((l) => (
                  <div key={l.code + l.title} className="rounded-lg bg-[#0A192F]/60 border border-white/10 px-2.5 py-1.5">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-[#D4AF37]/90 text-[#0A192F] font-bold whitespace-nowrap">
                        {l.code.startsWith('PE') ? 'PE' : l.code === 'Revise and Check' ? 'R&C' : l.code}
                      </span>
                      <span className="truncate text-gray-100" dir="ltr">{l.title}</span>
                      <span className="ms-auto flex items-center gap-1.5 text-gray-400 whitespace-nowrap">
                        {l.tracks > 0 && (<><Headphones className="w-3 h-3" />{l.tracks}</>)}
                        {l.videos > 0 && (<><PlayCircle className="w-3 h-3" />{l.videos}</>)}
                      </span>
                    </div>
                    {l.g && isAr && (
                      <p className="text-[10px] text-[#F3E5AB]/80 mt-0.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 flex-none" />
                        {l.g}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 text-center">
        <button onClick={onRegister} className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] hover:brightness-110 shadow">
          {tr('Join and study the curriculum', '{سجّل وادرس|سجّلي وادرسي} المنهج')}
        </button>
      </div>
    </section>
  );
};
