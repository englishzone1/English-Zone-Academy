import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { db } from './firebase';
import type { WorkshopReg } from './workshopService';

// نشر آراء حضور الورش في الموقع: الإدارة تختار الرأي وتراجعه، فتُحفظ نسخة عامة في testimonials
// فيها الاسم الأول والدولة والنجوم والرأي فقط (بلا بريد ولا هاتف ولا الاسم الكامل)
export interface PublicWorkshopReview {
  id: string;
  serial: string;
  studentNameAr: string;
  studentNameEn: string;
  country: string;
  quoteAr: string;
  quoteEn: string;
  rating: number;
  workshopTitle: string;
  isApproved: boolean;
}

export const reviewDocId = (serial: string) => `WS-${serial}`.replace(/[^A-Za-z0-9_-]/g, '');
export const firstName = (full: string) => (full || '').trim().split(/\s+/)[0] || '';

export const workshopReviewsService = {
  async listPublished(): Promise<Record<string, PublicWorkshopReview>> {
    const snap = await getDocs(query(collection(db, 'testimonials'), where('source', '==', 'workshop')));
    const out: Record<string, PublicWorkshopReview> = {};
    snap.docs.forEach((d) => {
      const x = d.data() as any;
      if (x.serial) out[x.serial] = { ...x, id: d.id };
    });
    return out;
  },

  async publish(r: WorkshopReg, p: { name: string; country: string; text: string }): Promise<PublicWorkshopReview> {
    const id = reviewDocId(r.serial);
    const name = p.name.trim().slice(0, 60);
    const country = p.country.trim().slice(0, 60);
    const text = p.text.trim().slice(0, 1000);
    const data = {
      id,
      serial: r.serial,
      source: 'workshop',
      studentNameAr: name,
      studentNameEn: name,
      country,
      roleAr: `حضر ورشة: ${r.workshopTitle}`.slice(0, 160),
      roleEn: `Attended: ${r.workshopTitle}`.slice(0, 160),
      workshopTitle: (r.workshopTitle || '').slice(0, 140),
      level: '',
      quoteAr: text,
      quoteEn: text,
      rating: Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5))),
      isApproved: true,
      submittedAt: r.createdAt || new Date().toISOString()
    };
    await setDoc(doc(db, 'testimonials', id), data);
    return data as PublicWorkshopReview;
  },

  async unpublish(serial: string): Promise<void> {
    await deleteDoc(doc(db, 'testimonials', reviewDocId(serial)));
  }
};
