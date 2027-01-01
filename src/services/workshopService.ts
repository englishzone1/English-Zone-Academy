import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { db as mainDb } from './firebase';
import { eventsDb as db } from './firebaseEvents';
import { drawQR } from './qr';

/* ------------------------------------------------------------------ */
/*  الورش المجانية: صفحة تسجيل عامة + شهادة فورية برقم تسلسلي و QR      */
/*  workshops/{id}            إعدادات الورشة وقالب الشهادة (قراءة عامة)  */
/*  workshop_regs/{serial}    التسجيل والتقييم (الإدارة فقط تقرأ)        */
/*  certificates/{serial}     بيانات التحقق العامة (الاسم والورشة والتاريخ) */
/* ------------------------------------------------------------------ */

export interface TextSpot {
  x: number; // مركز النص أفقيًا ٪ من العرض
  y: number; // ٪ من الارتفاع
  size: number; // حجم الخط ٪ من العرض
  color: string;
  font: 'Tajawal' | 'Cinzel' | 'Plus Jakarta Sans';
  show: boolean;
  maxW?: number; // أقصى عرض للنص ٪ من العرض (الاسم الطويل يصغر ليبقى داخله)
}

export interface CertLayout {
  name: TextSpot;
  date: TextSpot;
  serial: TextSpot;
  // شهادة الكورس: نسبة الطالبة (تُكتب تلقائيًا من نتائجها)
  percent?: TextSpot;
  qr: { x: number; y: number; size: number; show: boolean }; // x,y = الزاوية العليا ٪، size = ٪ من العرض
}

export interface Workshop {
  id: string;
  title: string;
  description?: string;
  workshopDate?: string;
  active: boolean;
  template?: string; // صورة قالب الشهادة (data URL)
  theme?: 'blue' | 'white'; // مظهر صفحة الشهادة
  type?: 'workshop' | 'certificate'; // ورشة (صفحة تسجيل) أو شهادة؛ القديمة بلا نوع تحمل الاثنين
  layout: CertLayout;
  createdAt: string;
  // شهادة كورس: الاختبارات التي تُحسب منها النسبة، والحد الأدنى للنجاح
  course?: { tests: string[]; min: number };
  // الشهادة لا تظهر بعد التسجيل حتى تُدخل الطالبة كود التفعيل الذي تعلنه الإدارة
  hold?: boolean;
  // بعد إنشاء كود التفعيل: الرابط يطلب البريد فقط ويُظهر الشهادة مباشرة
  released?: boolean;
}

export interface WorkshopReg {
  serial: string;
  workshopId: string;
  workshopTitle: string;
  name: string;
  email: string;
  phone?: string;
  country?: string;
  rating: number;
  benefit: number;
  feedback: string;
  source?: string; // كيف عرف عن الورشة
  createdAt: string;
}

// خيارات «كيف عرفت عن ورشتنا؟» (المفتاح يُحفظ، والنص للعرض)
export const SOURCE_OPTIONS: { k: string; en: string; ar: string }[] = [
  { k: 'tiktok', en: 'TikTok', ar: 'تيك توك' },
  { k: 'instagram', en: 'Instagram', ar: 'إنستغرام' },
  { k: 'youtube', en: 'YouTube', ar: 'يوتيوب' },
  { k: 'snapchat', en: 'Snapchat', ar: 'سناب شات' },
  { k: 'x', en: 'X (Twitter)', ar: 'إكس (تويتر)' },
  { k: 'facebook', en: 'Facebook', ar: 'فيسبوك' },
  { k: 'telegram', en: 'Telegram', ar: 'تيليجرام' },
  { k: 'whatsapp', en: 'WhatsApp (group or message)', ar: 'واتساب (قروب أو رسالة)' },
  { k: 'friend', en: 'A friend or relative recommended it', ar: 'صديق أو قريب رشّحها لي' },
  { k: 'ad', en: 'Sponsored ad', ar: 'إعلان ممول' },
  { k: 'google', en: 'Google search', ar: 'بحث في جوجل' },
  { k: 'other', en: 'Other', ar: 'غير ذلك' }
];
export const sourceLabel = (v: string | undefined, isAr: boolean) => {
  if (!v) return '';
  const [k, ...rest] = v.split(':');
  const o = SOURCE_OPTIONS.find((x) => x.k === k);
  if (!o) return v;
  const extra = rest.join(':').trim();
  return (isAr ? o.ar : o.en) + (extra ? ` — ${extra}` : '');
};

export interface CertificateRecord {
  serial: string;
  workshopId: string;
  workshopTitle: string;
  name: string;
  issuedAt: string; // YYYY-MM-DD
  percent?: number;
}

export const DEFAULT_PERCENT_SPOT: TextSpot = { x: 61, y: 76, size: 2, color: '#0A3A7A', font: 'Plus Jakarta Sans', show: true };

// مفتاح رقم الهاتف: آخر 9 أرقام (يتجاهل رمز الدولة والصفر والمسافات)
export const phoneKey = (p: string) => String(p || '').replace(/[^0-9]/g, '').slice(-9);

export interface RosterEntry {
  workshopId: string;
  phoneKey: string;
  name: string;
  email: string;
  percent: number;
  uid?: string;
}

// قائمة طالبات شهادة الكورس: cert_roster/{workshopId}_{phoneKey} (الإدارة تكتب، والطالبة تقرأ سطرها برقمها فقط)
// مفتاح البريد: يبدأ بـ e_ (أحرف وأرقام فقط)
export const emailKey = (e: string) => {
  const v = String(e || '').trim().toLowerCase();
  return /^\S+@\S+\.\S+$/.test(v) ? 'e_' + v.replace(/[^a-z0-9]/g, '_').slice(0, 120) : '';
};
// مفتاح ما تكتبه الطالبة: بريد إن كان فيه @، وإلا رقم هاتف
export const lookupKey = (input: string) => (String(input || '').includes('@') ? emailKey(input) : phoneKey(input));

// قائمة طالبات شهادة الكورس: cert_roster/{workshopId}_{key} لكل طالبة سطران (رقم الهاتف والبريد)،
// الإدارة تكتب، والطالبة تقرأ سطرها فقط بما تكتبه (رقم أو بريد)
export const certRosterService = {
  async list(workshopId: string): Promise<RosterEntry[]> {
    const snap = await getDocs(query(collection(db, 'cert_roster'), where('workshopId', '==', workshopId)));
    return snap.docs.map((d) => d.data() as RosterEntry);
  },
  async save(e: RosterEntry & { phone?: string }): Promise<number> {
    const base: any = {
      workshopId: e.workshopId,
      name: e.name.trim().slice(0, 80),
      email: (e.email || '').trim().slice(0, 150),
      percent: Math.max(0, Math.min(100, Math.round(Number(e.percent) || 0))),
      ...(e.uid ? { uid: e.uid } : {})
    };
    const keys = [phoneKey(e.phone || e.phoneKey), emailKey(e.email)].filter((k) => k.length >= 7);
    for (const k of keys) await setDoc(doc(db, 'cert_roster', `${e.workshopId}_${k}`), { ...base, phoneKey: k });
    return keys.length;
  },
  // حذف الطالبة من القائمة (سطر الرقم وسطر البريد معًا)
  async removeStudent(workshopId: string, entry: RosterEntry, all: RosterEntry[]): Promise<void> {
    const same = all.filter((x) => (entry.uid ? x.uid === entry.uid : x.name === entry.name));
    for (const x of same) await deleteDoc(doc(db, 'cert_roster', `${workshopId}_${x.phoneKey}`));
  },
  // تحديث نسبة الشهادات المستلمة بعد تصحيح الاختبارات (بالبريد أو رقم الهاتف)
  async syncIssued(workshopId: string, list: { email?: string; phone?: string; percent: number }[]): Promise<number> {
    const snap = await getDocs(query(collection(db, 'workshop_regs'), where('workshopId', '==', workshopId)));
    const want = new Map<string, number>();
    list.forEach((x) => {
      const pc = Math.max(0, Math.min(100, Math.round(Number(x.percent) || 0)));
      const e = (x.email || '').trim().toLowerCase();
      if (e) want.set('e:' + e, pc);
      const k = phoneKey(x.phone || '');
      if (k.length >= 7) want.set('p:' + k, pc);
    });
    let n = 0;
    for (const d of snap.docs) {
      const r = d.data() as any;
      const pc = want.get('e:' + String(r.email || '').toLowerCase()) ?? want.get('p:' + String(r.phoneKey || ''));
      if (pc === undefined || pc === r.percent) continue;
      await updateDoc(doc(db, 'workshop_regs', d.id), { percent: pc });
      await updateDoc(doc(db, 'certificates', d.id), { percent: pc }).catch(() => undefined);
      n++;
    }
    return n;
  },
  async find(workshopId: string, input: string): Promise<RosterEntry | null> {
    const key = lookupKey(input);
    if (key.length < 7) return null;
    const snap = await getWithFallback('cert_roster', `${workshopId}_${key}`);
    return snap.exists() ? (snap.data() as RosterEntry) : null;
  }
};

// قراءة من مشروع الفعاليات، وإن لم توجد (بيانات قديمة قبل النقل) من المنصة
const getWithFallback = async (col: string, id: string) => {
  const s = await getDoc(doc(db, col, id));
  if (s.exists()) return s;
  try {
    return await getDoc(doc(mainDb, col, id));
  } catch {
    return s;
  }
};

// نقل بيانات الورش القديمة من المنصة إلى مشروع الفعاليات (مرة واحدة من لوحة الإدارة)
export const MIGRATE_COLLECTIONS = ['workshops', 'workshop_regs', 'certificates', 'cert_unlock', 'cert_claims', 'cert_roster'];
export const migrateEventsData = async (onStep?: (msg: string) => void): Promise<number> => {
  let total = 0;
  for (const col of MIGRATE_COLLECTIONS) {
    onStep?.(col);
    const snap = await getDocs(collection(mainDb, col));
    let batch = writeBatch(db);
    let n = 0;
    for (const d of snap.docs) {
      batch.set(doc(db, col, d.id), d.data());
      n++;
      total++;
      if (n >= 400) {
        await batch.commit();
        batch = writeBatch(db);
        n = 0;
      }
    }
    if (n) await batch.commit();
  }
  // آراء الورش المنشورة → public_reviews
  onStep?.('public_reviews');
  try {
    const t = await getDocs(query(collection(mainDb, 'testimonials'), where('source', '==', 'workshop')));
    for (const d of t.docs) {
      await setDoc(doc(db, 'public_reviews', d.id), d.data());
      total++;
    }
  } catch {
    /* ignore */
  }
  return total;
};

/* ---------- التسجيل في الورشة قبل موعدها (بلا حساب في المنصة) ---------- */
// workshop_signups/{workshopId}_{emailKey}
export interface WorkshopSignup {
  workshopId: string;
  workshopTitle: string;
  name: string;
  age: number;
  email: string;
  phone: string;
  createdAt: string;
}
export const signupService = {
  async add(p: Omit<WorkshopSignup, 'createdAt'>): Promise<void> {
    const k = emailKey(p.email);
    if (!k) throw new Error('email');
    const id = `${p.workshopId || 'general'}_${k}`;
    await setDoc(doc(db, 'workshop_signups', id), {
      workshopId: p.workshopId || 'general',
      workshopTitle: (p.workshopTitle || '').slice(0, 150),
      name: p.name.trim().slice(0, 80),
      age: Math.max(1, Math.min(99, Math.round(Number(p.age) || 0))),
      email: p.email.trim().toLowerCase().slice(0, 150),
      phone: p.phone.trim().slice(0, 30),
      createdAt: new Date().toISOString()
    });
  },
  async list(): Promise<WorkshopSignup[]> {
    const snap = await getDocs(collection(db, 'workshop_signups'));
    return snap.docs.map((d) => d.data() as WorkshopSignup).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  },
  async remove(s: WorkshopSignup) {
    await deleteDoc(doc(db, 'workshop_signups', `${s.workshopId}_${emailKey(s.email)}`));
  }
};

export const DEFAULT_LAYOUT: CertLayout = {
  name: { x: 50, y: 48, size: 4.2, color: '#0A192F', font: 'Tajawal', show: true },
  date: { x: 25, y: 82, size: 1.6, color: '#0A192F', font: 'Tajawal', show: true },
  serial: { x: 75, y: 82, size: 1.4, color: '#0A192F', font: 'Plus Jakarta Sans', show: true },
  qr: { x: 86, y: 70, size: 11, show: true }
};

const rid = (n: number) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = new Uint32Array(n);
  crypto.getRandomValues(a);
  return Array.from(a, (v) => chars[v % chars.length]).join('');
};

export const newSerial = () => `EZ-${new Date().getFullYear()}-${rid(6)}`;
const newWorkshopId = () => `WS-${rid(8)}`;

export const verifyUrl = (serial: string) => `${window.location.origin}/#/verify/${serial}`;
export const workshopUrl = (id: string) => `${window.location.origin}/#/workshop/${id}`;

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const formatCertDate = (iso: string, lang: 'ar' | 'en' = 'en') => {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return lang === 'ar'
    ? date.toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' })
    : date.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
};

/* ---------- صفحة التسجيل في الورشة (قبل الورشة) ---------- */
// تُحفظ في workshops/{id}_page (نفس صلاحيات الورش: قراءة عامة، كتابة للإدارة)
// و workshops/current_page يشير إلى الورشة المنشورة الحالية (يفتحها الرابط القصير /workshop)
export interface WorkshopPage {
  workshopId: string;
  published: boolean;
  title: string;
  subtitle: string;
  date: string;
  time: string;
  duration: string;
  learn: string[];
  color: string;
  poster?: string;
  theme?: 'blue' | 'white';
  groupLink: string;
  updatedAt?: string;
}

export const DEFAULT_GROUP_LINK = 'https://t.me/EnglishZ0ne1';
export const joinUrl = (id: string) => `${window.location.origin}/workshop/${id}`;
export const currentJoinUrl = () => `${window.location.origin}/workshop`;
const PAGE_SUFFIX = '_page';
export const isPageDocId = (id: string) => id.endsWith(PAGE_SUFFIX) || id === 'current_page';

export const workshopPageService = {
  async get(workshopId: string): Promise<WorkshopPage | null> {
    const snap = await getWithFallback('workshops', workshopId + PAGE_SUFFIX);
    return snap.exists() ? ({ ...(snap.data() as any), workshopId } as WorkshopPage) : null;
  },
  async current(): Promise<WorkshopPage | null> {
    const ptr = await getWithFallback('workshops', 'current_page');
    const id = ptr.exists() ? String((ptr.data() as any).workshopId || '') : '';
    if (!id) return null;
    const p = await this.get(id);
    return p && p.published ? p : null;
  },
  async save(p: WorkshopPage): Promise<void> {
    const data: any = {
      kind: 'page',
      workshopId: p.workshopId,
      published: !!p.published,
      title: p.title.trim().slice(0, 150),
      subtitle: (p.subtitle || '').trim().slice(0, 300),
      date: (p.date || '').trim().slice(0, 80),
      time: (p.time || '').trim().slice(0, 40),
      duration: (p.duration || '').trim().slice(0, 40),
      learn: (p.learn || []).map((x) => String(x).trim()).filter(Boolean).slice(0, 10),
      color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#6b2f3a',
      groupLink: (p.groupLink || DEFAULT_GROUP_LINK).trim().slice(0, 300),
      theme: p.theme === 'white' ? 'white' : 'blue',
      updatedAt: new Date().toISOString()
    };
    if (p.poster !== undefined) data.poster = p.poster;
    await setDoc(doc(db, 'workshops', p.workshopId + PAGE_SUFFIX), data, { merge: true });
    // آخر ورشة تُنشر تصبح هي التي يفتحها الرابط القصير /workshop
    if (data.published) await setDoc(doc(db, 'workshops', 'current_page'), { kind: 'pointer', workshopId: p.workshopId, updatedAt: data.updatedAt });
  },
  // من نموذج «ورشة جديدة»: الصورة والمظهر (تُنشأ الصفحة غير منشورة إن لم تكن موجودة)
  async patch(workshopId: string, title: string, data: { poster?: string; theme?: 'blue' | 'white' }): Promise<void> {
    const ref = doc(db, 'workshops', workshopId + PAGE_SUFFIX);
    const exists = (await getDoc(ref)).exists();
    const d: any = { kind: 'page', workshopId, updatedAt: new Date().toISOString() };
    if (!exists) Object.assign(d, { published: false, title: title.trim().slice(0, 150), subtitle: '', date: '', time: '', duration: '', learn: [], color: '#1d4ed8', groupLink: DEFAULT_GROUP_LINK });
    if (data.poster !== undefined) d.poster = data.poster;
    if (data.theme) d.theme = data.theme;
    await setDoc(ref, d, { merge: true });
  },
  async remove(workshopId: string): Promise<void> {
    await deleteDoc(doc(db, 'workshops', workshopId + PAGE_SUFFIX)).catch(() => undefined);
  }
};

// صورة إعلان الورشة: أصغر من 700 ك.ب لتُحفظ مع إعدادات الصفحة
export const compressPoster = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = Math.min(1400, img.naturalWidth);
      for (let attempt = 0; attempt < 8; attempt++) {
        const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        for (const q of [0.88, 0.8, 0.72]) {
          const d = c.toDataURL('image/jpeg', q);
          if (d.length <= 700000) return resolve(d);
        }
        w = Math.round(w * 0.85);
      }
      reject(new Error('too-large'));
    };
    img.onerror = () => reject(new Error('bad-image'));
    img.src = url;
  });

export const workshopService = {
  async list(): Promise<Workshop[]> {
    const snap = await getDocs(collection(db, 'workshops'));
    return snap.docs
      .filter((d) => !isPageDocId(d.id))
      .map((d) => ({ ...(d.data() as any), id: d.id } as Workshop))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  async get(id: string): Promise<Workshop | null> {
    const snap = await getWithFallback('workshops', id);
    return snap.exists() ? ({ ...(snap.data() as any), id: snap.id } as Workshop) : null;
  },

  async save(w: Partial<Workshop> & { title: string }): Promise<string> {
    const id = w.id || newWorkshopId();
    const data: any = {
      id,
      title: w.title.trim().slice(0, 150),
      description: (w.description || '').trim().slice(0, 1500),
      workshopDate: w.workshopDate || '',
      active: w.active !== false,
      layout: w.layout || DEFAULT_LAYOUT,
      createdAt: w.createdAt || new Date().toISOString()
    };
    if (w.template !== undefined) data.template = w.template;
    if (w.type) data.type = w.type;
    if (w.theme) data.theme = w.theme;
    data.hold = !!w.hold;
    if (w.course) data.course = { tests: (w.course.tests || []).map(String).slice(0, 20), min: Math.max(0, Math.min(100, Number(w.course.min) || 0)) };
    else if (w.type === 'certificate' && w.id) data.course = deleteField();
    await setDoc(doc(db, 'workshops', id), data, { merge: true });
    return id;
  },

  async setActive(id: string, active: boolean) {
    await updateDoc(doc(db, 'workshops', id), { active });
  },

  async remove(id: string) {
    await deleteDoc(doc(db, 'workshops', id));
  },

  async registrations(): Promise<WorkshopReg[]> {
    const snap = await getDocs(collection(db, 'workshop_regs'));
    return snap.docs
      .map((d) => d.data() as WorkshopReg)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  // تعديل اسم صاحبة الشهادة (الإدارة): التسجيل + بيانات التحقق + الشهادة المؤجلة
  async renameRegistration(r: { serial: string; workshopId: string; email: string }, name: string) {
    const n = name.trim().slice(0, 80);
    if (n.length < 2) throw new Error('name');
    await updateDoc(doc(db, 'workshop_regs', r.serial), { name: n });
    await updateDoc(doc(db, 'certificates', r.serial), { name: n });
    const k = emailKey(r.email);
    if (k) await updateDoc(doc(db, 'cert_claims', `${r.workshopId}_${k}`), { name: n }).catch(() => undefined);
    return n;
  },

  // المتدربة تصحّح اسمها في شهادتها بنفسها (مرتان كحد أقصى)
  async selfRename(serial: string, name: string): Promise<string> {
    const n = name.trim().replace(/\s+/g, ' ').slice(0, 80);
    if (n.length < 3) throw new Error('name');
    let edits = 0;
    try {
      edits = Number(localStorage.getItem(`ez_rn_${serial}`) || 0);
    } catch {
      /* ignore */
    }
    try {
      await updateDoc(doc(db, 'workshop_regs', serial), { name: n, nameEdits: Math.min(2, edits + 1) });
    } catch (e: any) {
      if (edits + 1 >= 2) throw e;
      edits = 1;
      await updateDoc(doc(db, 'workshop_regs', serial), { name: n, nameEdits: 2 });
    }
    await updateDoc(doc(db, 'certificates', serial), { name: n });
    try {
      localStorage.setItem(`ez_rn_${serial}`, String(edits + 1));
    } catch {
      /* ignore */
    }
    return n;
  },

  async deleteRegistration(serial: string) {
    await deleteDoc(doc(db, 'workshop_regs', serial)).catch(() => undefined);
    await deleteDoc(doc(db, 'certificates', serial)).catch(() => undefined);
  },

  // تسجيل عام (بلا حساب): يحفظ التقييم ويصدر الشهادة
  async register(w: Workshop, p: { name: string; email: string; phone?: string; country?: string; rating: number; benefit: number; feedback: string; source?: string }): Promise<CertificateRecord> {
    const serial = newSerial();
    const issuedAt = todayIso();
    const reg: WorkshopReg = {
      serial,
      workshopId: w.id,
      workshopTitle: w.title,
      name: p.name.trim().slice(0, 80),
      email: p.email.trim().slice(0, 150),
      phone: (p.phone || '').trim().slice(0, 30),
      country: (p.country || '').trim().slice(0, 60),
      rating: Math.min(5, Math.max(1, Math.round(p.rating))),
      benefit: Math.min(10, Math.max(1, Math.round(p.benefit))),
      feedback: p.feedback.trim().slice(0, 2000),
      createdAt: new Date().toISOString()
    };
    const src = (p.source || '').trim().slice(0, 120);
    try {
      await setDoc(doc(db, 'workshop_regs', serial), src ? { ...reg, source: src } : reg);
    } catch (err: any) {
      // إن لم تُحدَّث قواعد Firebase بعد لحقل source: نحفظ التسجيل بدونه حتى لا يتعطل
      if (!src || err?.code !== 'permission-denied') throw err;
      await setDoc(doc(db, 'workshop_regs', serial), reg);
    }
    const cert: CertificateRecord = { serial, workshopId: w.id, workshopTitle: w.title, name: reg.name, issuedAt };
    await setDoc(doc(db, 'certificates', serial), cert);
    // شهادة مؤجلة: نحفظ رقمها بالبريد حتى تستلمها من أي جهاز بعد كود التفعيل
    // رقم الشهادة محفوظ بالبريد دائمًا حتى تستلمها من رابط الكود من أي جهاز
    {
      const k = emailKey(reg.email);
      if (k) await setDoc(doc(db, 'cert_claims', `${w.id}_${k}`), { serial, workshopId: w.id, name: reg.name, issuedAt }).catch(() => undefined);
    }
    return cert;
  },

  // كود التفعيل: cert_unlock/{workshopId}_{CODE} (الإدارة تنشئه، ولا أحد يستطيع سرد الأكواد)
  async codeOk(workshopId: string, code: string): Promise<boolean> {
    const c = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length < 4) return false;
    const snap = await getDoc(doc(db, 'cert_unlock', `${workshopId}_${c}`));
    return snap.exists();
  },
  async findHeld(workshopId: string, email: string): Promise<CertificateRecord | null> {
    const k = emailKey(email);
    if (!k) return null;
    const snap = await getDoc(doc(db, 'cert_claims', `${workshopId}_${k}`));
    if (!snap.exists()) return null;
    const d = snap.data() as any;
    const c = await this.getCertificate(d.serial);
    return c;
  },
  async getCode(workshopId: string): Promise<string> {
    const snap = await getDocs(query(collection(db, 'cert_unlock'), where('workshopId', '==', workshopId)));
    const rows = snap.docs.map((d) => d.data() as any).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    // ورشة لها كود من قبل: تُعلَّم «متاحة» حتى يطلب رابطها البريد فقط
    if (rows.length) {
      const w = await getDoc(doc(db, 'workshops', workshopId));
      if (w.exists() && !(w.data() as any).released) await updateDoc(doc(db, 'workshops', workshopId), { released: true }).catch(() => undefined);
    }
    return rows[0]?.code || '';
  },
  async newCode(workshopId: string): Promise<string> {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'EZ';
    for (let i = 0; i < 5; i++) code += A[Math.floor(Math.random() * A.length)];
    await setDoc(doc(db, 'cert_unlock', `${workshopId}_${code}`), { workshopId, code, createdAt: new Date().toISOString() });
    await updateDoc(doc(db, 'workshops', workshopId), { released: true }).catch(() => undefined);
    return code;
  },

  // شهادة الكورس: الاسم والنسبة من قائمة الإدارة، والطالبة تكتب رقمها وتقييمها فقط
  async registerCourse(w: Workshop, e: RosterEntry, phone: string, p: { rating: number; benefit: number; feedback: string }): Promise<CertificateRecord> {
    const serial = newSerial();
    const issuedAt = todayIso();
    const reg: any = {
      serial,
      workshopId: w.id,
      workshopTitle: w.title,
      name: e.name,
      email: e.email && e.email.length >= 5 ? e.email : `phone-${e.phoneKey}`,
      phone: phone.trim().slice(0, 30),
      rating: Math.min(5, Math.max(1, Math.round(p.rating))),
      benefit: Math.min(10, Math.max(1, Math.round(p.benefit))),
      feedback: p.feedback.trim().slice(0, 2000),
      percent: e.percent,
      phoneKey: e.phoneKey,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'workshop_regs', serial), reg);
    const cert: CertificateRecord = { serial, workshopId: w.id, workshopTitle: w.title, name: e.name, issuedAt, percent: e.percent };
    await setDoc(doc(db, 'certificates', serial), cert);
    return cert;
  },

  async getCertificate(serial: string): Promise<CertificateRecord | null> {
    const snap = await getWithFallback('certificates', serial);
    return snap.exists() ? (snap.data() as CertificateRecord) : null;
  }
};

/* ------------------------------ Certificate rendering ------------------------------ */

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('template-load-failed'));
    img.src = src;
  });

const fontStack = (f: string) => (f === 'Cinzel' ? `'Cinzel', serif` : f === 'Plus Jakarta Sans' ? `'Plus Jakarta Sans', Arial, sans-serif` : `'Tajawal', Tahoma, Arial, sans-serif`);

// يرسم الشهادة: القالب + الاسم + التاريخ + الرقم التسلسلي + QR يقود لصفحة التحقق
// أقصى عرض افتراضي للاسم حتى لا يدخل على زخارف القالب أو شعاره
export const NAME_MAX_W = 52;

export const renderCertificate = async (
  canvas: HTMLCanvasElement,
  template: string,
  layout: CertLayout,
  data: { name: string; issuedAt: string; serial: string; dateLang?: 'ar' | 'en'; percent?: number }
) => {
  const img = await loadImage(template);
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.drawImage(img, 0, 0, W, H);

  const fonts = new Set([layout.name.font, layout.date.font, layout.serial.font, ...(layout.percent ? [layout.percent.font] : [])]);
  try {
    await Promise.all(Array.from(fonts).map((f) => (document as any).fonts?.load(`700 40px '${f}'`)));
  } catch {
    /* الخط الاحتياطي */
  }

  const text = (spot: TextSpot, value: string, weight = 700, defMax = 80) => {
    if (!spot.show || !value) return;
    let px = Math.max(8, (spot.size / 100) * W);
    ctx.font = `${weight} ${px}px ${fontStack(spot.font)}`;
    // تصغير الاسم الطويل حتى لا يخرج عن الشهادة
    const maxW = (W * Math.max(10, Math.min(100, spot.maxW ?? defMax))) / 100;
    while (ctx.measureText(value).width > maxW && px > 10) {
      px -= 2;
      ctx.font = `${weight} ${px}px ${fontStack(spot.font)}`;
    }
    ctx.fillStyle = spot.color || '#0A192F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = /[؀-ۿ]/.test(value) ? 'rtl' : 'ltr';
    ctx.fillText(value, (spot.x / 100) * W, (spot.y / 100) * H);
  };

  text(layout.name, data.name, 700, NAME_MAX_W);
  text(layout.date, formatCertDate(data.issuedAt, data.dateLang || 'en'), 600);
  text(layout.serial, data.serial, 600);
  if (layout.percent && data.percent !== undefined && data.percent !== null) text(layout.percent, `${data.percent}%`, 600);
  if (layout.qr.show) {
    const s = (layout.qr.size / 100) * W;
    drawQR(ctx, verifyUrl(data.serial), (layout.qr.x / 100) * W, (layout.qr.y / 100) * H, s);
  }
};

// ضغط صورة القالب لتناسب مستند Firestore (أقل من ~900 ألف حرف)
export const compressTemplate = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = Math.min(2400, img.naturalWidth);
      for (let attempt = 0; attempt < 8; attempt++) {
        const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        for (const q of [0.9, 0.82, 0.74, 0.66]) {
          const d = c.toDataURL('image/jpeg', q);
          if (d.length <= 900000) return resolve(d);
        }
        w = Math.round(w * 0.85);
      }
      reject(new Error('template-too-large'));
    };
    img.onerror = () => reject(new Error('image-read-failed'));
    img.src = url;
  });
