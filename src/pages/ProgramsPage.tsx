import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { PROGRAM_CATEGORIES, CEFR_LEVELS_INFO } from '../data/academyData';
import { ProgramShowcase } from '../components/programs/ProgramShowcase';
import { OxfordBadge } from '../components/programs/OxfordBadge';
import { ProgramPrice } from '../components/programs/ProgramPrice';
import { 
  BookOpen, 
  Clock, 
  Users, 
  CheckCircle, 
  GraduationCap, 
  Sparkles, 
  ArrowRight,
  Filter
} from 'lucide-react';

interface ProgramsPageProps {
  navigate: (route: string) => void;
}

export const ProgramsPage: React.FC<ProgramsPageProps> = ({ navigate }) => {
  const { t, language } = useLanguage();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'levels' | 'formats'>('all');

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
            {t.brand.name} Academic Catalog
          </span>
          <h1 className="font-serif-luxury font-bold text-3xl sm:text-5xl text-[#0A192F] mt-2">
            {t.programs.sectionTitle}
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mt-4 leading-relaxed">
            {t.programs.sectionSubtitle}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              selectedFilter === 'all'
                ? 'bg-[#0A192F] text-white shadow'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {language === 'ar' ? `جميع المسارات (${PROGRAM_CATEGORIES.length} برامج)` : `All Programs (${PROGRAM_CATEGORIES.length} Tracks)`}
          </button>
          <button
            onClick={() => setSelectedFilter('levels')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              selectedFilter === 'levels'
                ? 'bg-[#0A192F] text-white shadow'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {language === 'ar' ? 'مستويات CEFR الأوروبية' : 'CEFR Levels (A1–C2)'}
          </button>
        </div>
      </div>

      {/* الدروس الخصوصية: نظام واضح ومنضبط */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="rounded-3xl bg-[#0A192F] text-white p-6 sm:p-10 border-2 border-[#D4AF37] shadow-xl space-y-5">
          <div className="text-center space-y-2">
            <h2 className="font-serif-luxury font-bold text-2xl sm:text-3xl text-[#F3E5AB]">
              {language === 'ar' ? 'دروس خصوصية في اللغة الإنجليزية — نظام واضح ومتابعة حقيقية' : 'Private English lessons — a clear system and real follow-up'}
            </h2>
            <p className="text-sm sm:text-base text-gray-300 max-w-3xl mx-auto leading-relaxed">
              {language === 'ar'
                ? 'مصممة لمن يريد تطورًا حقيقيًا في الفهم والنطق والتحدث، بخطة واضحة ومتابعة مستمرة من أول حصة.'
                : 'Designed for learners who want real progress in understanding, pronunciation and speaking, with a clear plan and steady follow-up from the first lesson.'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(language === 'ar'
              ? [
                  { t: 'ما يميّز العمل معنا', d: 'التزام بالمواعيد، ومتابعة للواجبات والتطبيق، وتصحيح مستمر للأخطاء.' },
                  { t: 'نعالج ما يعيق التقدّم', d: 'نحوّل الكلمات المحفوظة إلى كلام مستعمل، ونكسر رهبة التحدث، ونتابعك بين الحصص.' },
                  { t: 'لمن هذه الدروس؟', d: 'لكل من يريد نتيجة واضحة ويلتزم معنا بالخطة، ونحن نلتزم معه بالمتابعة.' }
                ]
              : [
                  { t: 'What makes us different', d: 'Punctual lessons, homework and practice follow-up, and steady error correction.' },
                  { t: 'We fix what blocks progress', d: 'Memorised words become real speech, speaking fear goes away, and we follow you between lessons.' },
                  { t: 'Who is it for?', d: 'Anyone who wants clear results and commits to the plan, while we commit to the follow-up.' }
                ]
            ).map((x) => (
              <div key={x.t} className="rounded-2xl bg-white/5 border border-[#D4AF37]/40 p-4 space-y-1">
                <h3 className="font-bold text-[#D4AF37]">{x.t}</h3>
                <p className="text-sm text-gray-200 leading-relaxed">{x.d}</p>
              </div>
            ))}
          </div>
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-[#F3E5AB]">
              {language === 'ar' ? 'خطوة البداية: {سجّل|سجّلي} بياناتك وحدّد مستواك، ونقترح لك المسار والباقة المناسبة.' : 'First step: register and take the level check, and we will suggest the right track and package.'}
            </p>
            <button
              onClick={() => navigate('level-test')}
              className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#0A192F] shadow"
            >
              {language === 'ar' ? '{ابدأ|ابدئي} بتحديد مستواك' : 'Start with your level check'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* CEFR LEVELS BANNER */}
        {selectedFilter !== 'formats' && (
          <div className="mb-16 bg-white rounded-3xl p-8 border border-[#D4AF37]/30 shadow-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                  Academic Progression Matrix
                </span>
                <h2 className="font-serif-luxury font-bold text-2xl text-[#0A192F] mt-1">
                  {language === 'ar' ? 'هيكلية المستويات الستة والـ 18 مرحلة' : '6 Core CEFR Levels & 18 Internal Stages'}
                </h2>
                <OxfordBadge language={language} className="mt-3 mb-2" />
                <p className="text-sm text-gray-500 mt-1">
                  {language === 'ar' 
                    ? 'يستغرق كل مستوى 6 أشهر مقسمة إلى 3 مراحل داخلية (شهران لكل مرحلة) لتدرج مستمر ونتائج ملموسة.'
                    : 'Each main level is a 6-month program with 3 progressive stages of 2 months each.'
                  }
                </p>
              </div>
              <button
                onClick={() => navigate('curriculum')}
                className="mt-4 md:mt-0 px-5 py-2.5 rounded-xl font-bold text-xs bg-[#0A192F] text-white hover:bg-[#162B4D] transition-colors self-start md:self-auto"
              >
                {t.curriculum.exploreSyllabus}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {CEFR_LEVELS_INFO.map((lvl) => (
                <div key={lvl.code} className="p-4 rounded-2xl bg-[#FAF8F5] border border-gray-200 text-center hover:border-[#D4AF37] transition-all">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-[#0A192F] text-[#F3E5AB] font-serif-luxury font-bold text-xl flex items-center justify-center mb-2">
                    {lvl.code}
                  </div>
                  <h3 className="font-bold text-sm text-[#0A192F]">
                    {language === 'ar' ? lvl.nameAr : lvl.nameEn}
                  </h3>
                  <div className="text-[11px] text-gray-500 font-mono mt-1">
                    {lvl.stages.join(' • ')}
                  </div>
                  <span className="inline-block mt-2 text-[10px] font-semibold text-[#AA820A] bg-[#D4AF37]/15 px-2 py-0.5 rounded-full">
                    6 {language === 'ar' ? 'أشهر' : 'Months'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROGRAM CATEGORY CARDS */}
        {selectedFilter !== 'levels' && (
          <div className="space-y-10">
            {PROGRAM_CATEGORIES.map((prog, index) => (
              <div 
                key={prog.id}
                className="bg-white rounded-3xl p-8 sm:p-10 border border-[#D4AF37]/30 shadow-md hover:border-[#D4AF37] transition-all"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: Info */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#0A192F] text-[#F3E5AB]">
                        Program 0{index + 1}
                      </span>
                      {prog.badgeEn && (
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#0A192F] border border-[#D4AF37]/40">
                          {language === 'ar' ? prog.badgeAr : prog.badgeEn}
                        </span>
                      )}
                    </div>

                    <h2 className="font-serif-luxury font-bold text-2xl sm:text-3xl text-[#0A192F]">
                      {language === 'ar' ? prog.titleAr : prog.titleEn}
                    </h2>

                    {!prog.notOxford && <OxfordBadge language={language} />}

                    <p className="text-base text-gray-700 leading-relaxed">
                      {language === 'ar' ? prog.fullDescAr : prog.fullDescEn}
                    </p>

                    {/* Learning Objectives */}
                    <div className="pt-2">
                      <h4 className="text-xs uppercase font-bold tracking-wider text-[#0A192F] mb-3">
                        {language === 'ar' ? 'الأهداف التعليمية الرئيسية:' : 'Core Learning Objectives:'}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(language === 'ar' ? prog.objectivesAr : prog.objectivesEn).map((obj, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                            <span>{obj}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Details pill row */}
                    <div className="pt-4 flex flex-wrap gap-4 text-xs text-gray-600 border-t border-gray-100">
                      <div>
                        <span className="font-bold text-[#0A192F] block">{t.programs.format}:</span>
                        <span>{language === 'ar' ? prog.formatAr : prog.formatEn}</span>
                      </div>
                      <div>
                        <span className="font-bold text-[#0A192F] block">{t.programs.duration}:</span>
                        <span>{language === 'ar' ? prog.durationAr : prog.durationEn}</span>
                      </div>
                      <div>
                        <span className="font-bold text-[#0A192F] block">{t.programs.suitableFor}:</span>
                        <span>{language === 'ar' ? prog.suitableForAr : prog.suitableForEn}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Program Summary & Enrollment Action */}
                  <div className="lg:col-span-4 bg-[#FAF8F5] rounded-2xl p-6 border border-gray-200/80 flex flex-col justify-between h-full">
                    <div className="space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 text-[#AA820A] text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? prog.durationAr : prog.durationEn}</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {language === 'ar' ? prog.formatAr : prog.formatEn}
                      </p>
                      <ProgramPrice prog={prog} language={language} className="mt-2" />
                    </div>

                    <div className="pt-6 space-y-3">
                      <button
                        onClick={() => navigate(`course/${prog.id}`)}
                        className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-[#D4AF37] to-[#AA820A] text-[#0A192F] hover:brightness-110 shadow transition-all flex items-center justify-center gap-2"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>{language === 'ar' ? 'عرض تفاصيل الدورة' : 'View Course Details'}</span>
                      </button>

                      <button
                        onClick={() => navigate('register')}
                        className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#0A192F] text-[#F3E5AB] hover:bg-[#162B4D] transition-colors flex items-center justify-center gap-2"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>{t.programs.enrollNow}</span>
                      </button>

                      <button
                        onClick={() => navigate('curriculum')}
                        className="w-full py-2.5 rounded-xl font-semibold text-xs border border-gray-300 text-[#0A192F] hover:bg-white transition-colors"
                      >
                        {t.curriculum.exploreSyllabus}
                      </button>
                    </div>
                  </div>

                </div>
                {(prog.galleryImages?.length || prog.videoIds?.length) ? (
                  <div className="mt-8 pt-8 border-t border-gray-100">
                    <ProgramShowcase prog={prog} language={language} />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
