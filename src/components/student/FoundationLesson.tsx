import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { HomeworkPlatform } from './HomeworkPlatform';

// درس تفاعلي من كتاب التأسيس أو دورة المحادثة: يفتح بملء الشاشة فوق صفحة المنهج، ويُحفظ تقدّم الطالب في حسابه
export const FoundationLesson: React.FC<{ lesson: number; page?: string; isAr: boolean; onClose: () => void }> = ({ lesson, page = 'foundation', isAr, onClose }) => {
  const { firebaseUser, user, isAdmin, isSuperAdmin, isTeacher } = useAuth();
  if (!firebaseUser) return null;
  const staff = isSuperAdmin || isAdmin || isTeacher;
  return (
    <div className="fixed inset-0 z-[90]">
      <HomeworkPlatform
        full
        lesson={lesson}
        lessonPage={page}
        preview={staff}
        isAr={isAr}
        uid={firebaseUser.uid}
        name={(user as any)?.fullName || ''}
        onBack={onClose}
      />
    </div>
  );
};
