import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// تقدّم الطالب في المقررات التفاعلية (مثل بوابة الصف الرابع): النجوم محفوظة في حسابه
export const courseProgressService = {
  async getStars(uid: string, courseId: string): Promise<number> {
    const s = await getDoc(doc(db, 'course_progress', `${uid}_${courseId}`));
    return s.exists() ? Number((s.data() as any).stars) || 0 : 0;
  },
  async setStars(uid: string, courseId: string, stars: number): Promise<void> {
    await setDoc(
      doc(db, 'course_progress', `${uid}_${courseId}`),
      { studentId: uid, courseId, stars: Math.max(0, Math.min(100000, Math.round(stars))), updatedAt: new Date().toISOString() },
      { merge: true }
    );
  }
};
