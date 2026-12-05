import React from 'react';
import { BookOpen, CalendarDays, LogOut, MessageCircle, LayoutDashboard, PlusCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAcademySettings, whatsappWithText } from '../hooks/useAcademySettings';
import { INTERACTIVE_COURSES } from '../services/curriculumService';
import { InteractiveCourse } from '../components/student/InteractiveCourse';

// حساب ولي الأمر/الطالب في «دروس زون»: بسيط وواضح، بلا أي شيء من المنصات الأخرى
export const DurusAccountPage: React.FC<{ navigate: (r: string) => void }> = ({ navigate }) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const { user, firebaseUser, logout, isAdmin, isSuperAdmin, isTeacher } = useAuth();
  const settings: any = useAcademySettings();
  const u: any = user || {};
  const curId = String(u.curriculumId || '');
  const course = INTERACTIVE_COURSES[curId];
  const days: number[] = Array.isArray(u.lessonDays) ? u.lessonDays : [];
  const dayNames = isAr ? ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const wa: string = settings?.whatsapp || '';
  const card = 'rounded-3xl bg-white border-2 border-[#E9D9A6] shadow-sm p-5 space-y-3';

  return (
    <div className="min-h-[75vh] bg-white pb-12">
      <section className="bg-gradient-to-b from-[#2A0606] via-[#6B1010] to-[#8E1616] text-white px-4 py-6 border-b-4 border-[#D4AF37]">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <img src="/durus/logo-sm.jpg" alt="" className="w-14 h-14 rounded-2xl border-2 border-[#D4AF37] object-cover shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-[#F3E5AB]">{tr('Welcome', 'أهلًا وسهلًا')}</p>
            <h1 className="font-extrabold text-xl sm:text-2xl text-[#F3E5AB] truncate min-w-0">{u.fullName || tr('My account', 'حسابي')}</h1>
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 mt-6 space-y-4">
        {(isAdmin || isSuperAdmin || isTeacher) && (
          <button onClick={() => navigate('portal')} className="w-full py-3 rounded-2xl bg-[#4A0D0D] text-[#F3E5AB] font-bold text-sm flex items-center justify-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            {tr('Open the management dashboard', 'فتح لوحة الإدارة')}
          </button>
        )}

        {/* منهج الطفل */}
        <div className={card}>
          <h2 className="font-extrabold text-[#8E1616] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#D4AF37]" />
            {tr('Your child’s curriculum', 'منهج طفلك')}
          </h2>
          {course ? (
            <InteractiveCourse courseId={curId} src={course.src} uid={firebaseUser?.uid} name={u.fullName || ''} isAr={isAr} title={isAr ? course.titleAr : course.titleEn} />
          ) : (
            <p className="text-sm text-gray-600">
              {tr(
                'The curriculum opens here after you book and the academy activates the lessons.',
                'يظهر المنهج هنا بعد الحجز وتفعيل الدروس من إدارة دروس زون.'
              )}
            </p>
          )}
        </div>

        {/* مواعيد الدروس */}
        {(days.length > 0 || u.lessonTime) && (
          <div className={card}>
            <h2 className="font-extrabold text-[#8E1616] flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#D4AF37]" />
              {tr('Lesson times', 'مواعيد الدروس')}
            </h2>
            <p className="text-sm font-bold text-[#4A0D0D]">
              {days.map((d) => dayNames[d]).join(isAr ? ' و' : ', ')}
              {u.lessonTime ? ` • ${u.lessonTime}` : ''}
              {Number(u.lessonDuration) ? ` • ${u.lessonDuration} ${tr('min', 'دقيقة')}` : ''}
            </p>
            {u.lessonNote && <p className="text-xs text-gray-500">{u.lessonNote}</p>}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <button
            onClick={() => navigate('durus')}
            className="py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#4A0D0D] font-extrabold text-sm flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            {tr('Book lessons / subjects', 'حجز دروس ومواد')}
          </button>
          {wa && (
            <a
              href={whatsappWithText(wa, tr('Hello Durus Zone', 'مرحبًا دروس زون'))}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 rounded-2xl bg-[#25D366] text-white font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {tr('Talk to us on WhatsApp', 'تواصل معنا على واتساب')}
            </a>
          )}
        </div>

        <button
          onClick={async () => {
            await logout();
            navigate('durus');
          }}
          className="w-full py-2.5 rounded-2xl border-2 border-gray-200 text-gray-600 text-sm font-bold flex items-center justify-center gap-2 hover:text-red-700 hover:border-red-200"
        >
          <LogOut className="w-4 h-4" />
          {tr('Log out', 'تسجيل الخروج')}
        </button>
      </div>
    </div>
  );
};
