import React, { useEffect, useState } from 'react';
import { BookOpenCheck, CalendarDays, Clock, Users, GraduationCap, Layers, Gift } from 'lucide-react';
import { groupService } from '../../services/groupService';
import { CURRICULA } from '../../services/curriculumService';

// بطاقة الدورة الثانية: لمن يشترك في دورتين، تعرض كل ما كتبته الإدارة عنها
export const SecondCourseCard: React.FC<{ c: any; curriculumId?: string; isAr: boolean }> = ({ c, curriculumId, isAr }) => {
  const [groupName, setGroupName] = useState('');
  useEffect(() => {
    if (!c?.groupId) return;
    groupService
      .getGroupById(c.groupId)
      .then((g) => setGroupName(g?.name || ''))
      .catch(() => {});
  }, [c?.groupId]);
  if (!c && !curriculumId) return null;
  const x = c || {};
  const cur = CURRICULA.find((k) => k.id === (curriculumId || x.curriculumId));
  const name = x.enrolledCourseName || (cur ? (isAr ? cur.titleAr : cur.titleEn) : '');
  const days: number[] = Array.isArray(x.lessonDays) ? x.lessonDays : [];
  const dayNames = isAr ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const teacher = String(x.assignedTeacherName || '').includes('@') ? '' : x.assignedTeacherName;
  const min = Number(x.lessonDuration) || 0;
  const fmt =
    x.learningFormat === 'individual' ? (isAr ? 'فردي (خاص)' : 'Private 1-on-1') : x.learningFormat === 'group' ? (isAr ? 'جماعي' : 'Group') : x.learningFormat === 'both' ? (isAr ? 'جماعي وفردي' : 'Group & 1-on-1') : '';
  const items: { icon: any; label: string; value: string }[] = [];
  if (teacher) items.push({ icon: GraduationCap, label: isAr ? 'المعلم' : 'Instructor', value: teacher });
  if (groupName) items.push({ icon: Users, label: isAr ? 'المجموعة' : 'Group', value: groupName });
  if (fmt || min) items.push({ icon: Layers, label: isAr ? 'نظام الحصة' : 'Lesson format', value: [fmt, min ? `${min} ${isAr ? 'دقيقة' : 'min'}` : ''].filter(Boolean).join(' • ') });
  if (x.tuitionGift) items.push({ icon: Gift, label: isAr ? 'الرسوم' : 'Fee', value: isAr ? '🎁 هدية من English Zone للغاليين' : '🎁 A gift from English Zone' });
  if (typeof x.lessonsAttended === 'number' && typeof x.lessonsTotal === 'number')
    items.push({ icon: BookOpenCheck, label: isAr ? 'الحصص المنجزة' : 'Lessons attended', value: `${x.lessonsAttended} / ${x.lessonsTotal}` });
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-[#7B5CFF]/25 shadow-sm bg-gradient-to-br from-white via-white to-[#F3EFFF]">
      <div className="pointer-events-none absolute -top-16 -end-16 w-52 h-52 rounded-full bg-[#7B5CFF]/10 blur-3xl" />
      <div className="relative flex items-start justify-between gap-3 mb-4">
        <div>
          <span className="text-xs uppercase font-bold tracking-wider text-[#5B3FD6]">{isAr ? 'دورتك الثانية' : 'Your second course'}</span>
          <h2 className="font-serif-luxury font-bold text-2xl text-[#0A192F] mt-0.5">{name || (isAr ? 'لم يُحدد بعد' : 'Not set yet')}</h2>
          {(x.mainLevel || x.currentStage) && (
            <p className="text-xs text-gray-500 mt-1">
              {x.mainLevel ? `${isAr ? 'المستوى' : 'Level'} ${x.mainLevel}` : ''}
              {x.mainLevel && x.currentStage ? ' • ' : ''}
              {x.currentStage ? `${isAr ? 'المرحلة' : 'Stage'} ${x.currentStage}` : ''}
            </p>
          )}
        </div>
        <span className="w-11 h-11 shrink-0 rounded-2xl grid place-items-center text-white bg-gradient-to-br from-[#5B3FD6] to-[#8B6CFF] shadow-lg shadow-[#7B5CFF]/30">
          <BookOpenCheck className="w-5 h-5" />
        </span>
      </div>

      {typeof x.stageProgress === 'number' && (
        <div className="relative space-y-2 mb-5">
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
            <span>{isAr ? 'نسبة إنجاز المرحلة:' : 'Stage progress:'}</span>
            <span className="text-[#0A192F] font-bold">{x.stageProgress}%</span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#7B5CFF] to-[#B49CFF] rounded-full" style={{ width: `${Math.max(0, Math.min(100, x.stageProgress))}%` }} />
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          {items.map((it) => (
            <div key={it.label} className="flex items-center gap-3 rounded-2xl bg-white/80 border border-[#7B5CFF]/15 px-3 py-2.5">
              <it.icon className="w-4 h-4 text-[#5B3FD6] shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 block">{it.label}</span>
                <span className="font-bold text-sm text-[#0A192F]">{it.value}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {(days.length > 0 || x.lessonTime) && (
        <div className="relative rounded-2xl bg-gradient-to-br from-[#5B3FD6] to-[#8B6CFF] text-white p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold opacity-90">
            <CalendarDays className="w-4 h-4" />
            {isAr ? 'مواعيد دروس الدورة الثانية' : 'Second course lesson times'}
          </div>
          <p className="text-sm font-bold">
            {days.map((d) => dayNames[d]).join(isAr ? ' و' : ', ')}
            {x.lessonTime && (
              <span className="inline-flex items-center gap-1 ms-2">
                <Clock className="w-3.5 h-3.5" />
                {x.lessonTime}
              </span>
            )}
          </p>
          {x.lessonNote && <p className="text-xs opacity-90">{x.lessonNote}</p>}
        </div>
      )}
    </div>
  );
};
