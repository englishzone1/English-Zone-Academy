// مخزن نتائج الواجبات وإجاباتها: Cloudflare D1 بعد النقل، وFirestore قبله
// (الحصة المجانية لـ D1 خمسة ملايين قراءة يوميًا، فلا تتوقف المنصة بسبب كثرة القراءة)
import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { db, auth } from './firebase';

export type HwCol = 'homework_results' | 'homework_answers';

const call = async (body: any): Promise<any> => {
  const u = auth.currentUser;
  const token = u ? await u.getIdToken() : '';
  const r = await fetch('/api/hw', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e: any = new Error([j.error || `hw_${r.status}`, j.detail].filter(Boolean).join(': '));
    e.code = j.error === 'denied' ? 'permission-denied' : j.error || `hw-${r.status}`;
    throw e;
  }
  return j;
};

// هل نُقلت البيانات إلى D1؟ (يُحفظ في الجهاز 10 دقائق)
let migrated: boolean | null = null;
let migratedAt = 0;
export const hwMigrated = async (): Promise<boolean> => {
  if (migrated !== null && Date.now() - migratedAt < 10 * 60 * 1000) return migrated;
  try {
    const raw = localStorage.getItem('ez_hw_d1');
    if (raw) {
      const { t, v } = JSON.parse(raw);
      if (v === true || Date.now() - t < 10 * 60 * 1000) {
        migrated = !!v;
        migratedAt = Date.now();
        if (v === true) return true;
        return migrated;
      }
    }
  } catch {
    /* ignore */
  }
  try {
    const j = await call({ op: 'status' });
    migrated = !!j.migrated;
  } catch {
    migrated = false;
  }
  migratedAt = Date.now();
  try {
    localStorage.setItem('ez_hw_d1', JSON.stringify({ t: Date.now(), v: migrated }));
  } catch {
    /* ignore */
  }
  return migrated;
};

export const hwStore = {
  async get(col: HwCol, id: string): Promise<any | null> {
    if (await hwMigrated()) return (await call({ op: 'get', col, id })).doc || null;
    const s = await getDoc(doc(db, col, id));
    return s.exists() ? { ...(s.data() as any), id: s.id } : null;
  },
  async set(col: HwCol, id: string, data: any): Promise<void> {
    const clean = JSON.parse(JSON.stringify(data));
    if (await hwMigrated()) {
      await call({ op: 'set', col, id, data: clean });
      return;
    }
    await setDoc(doc(db, col, id), clean);
  },
  async patch(col: HwCol, id: string, fields: Record<string, any>): Promise<void> {
    if (await hwMigrated()) {
      const f: any = {};
      Object.entries(fields).forEach(([k, v]) => (f[k] = v === undefined ? null : v));
      await call({ op: 'patch', col, id, fields: f });
      return;
    }
    const f: any = {};
    Object.entries(fields).forEach(([k, v]) => (f[k] = v === null || v === undefined ? deleteField() : v));
    await updateDoc(doc(db, col, id), f);
  },
  async del(col: HwCol, id: string): Promise<void> {
    if (await hwMigrated()) {
      await call({ op: 'del', col, id });
      return;
    }
    await deleteDoc(doc(db, col, id));
  },
  async query(col: HwCol, f: { studentId?: string; teacherId?: string }): Promise<any[]> {
    if (await hwMigrated()) return (await call({ op: 'query', col, ...f })).docs || [];
    const cs: any[] = [];
    if (f.studentId) cs.push(where('studentId', '==', f.studentId));
    if (f.teacherId) cs.push(where('teacherId', '==', f.teacherId));
    const snap = await getDocs(cs.length ? query(collection(db, col), ...cs) : collection(db, col));
    return snap.docs.map((d) => ({ ...(d.data() as any), id: d.id }));
  }
};

// ---------- الإدارة: نقل البيانات من Firestore إلى D1 (مرة واحدة) ----------
export const hwAdmin = {
  status: () => call({ op: 'status' }),
  count: () => call({ op: 'count' }),
  syncStaff: (list: { uid: string; role: 'admin' | 'teacher' }[]) => call({ op: 'staff', list }),
  async migrate(onStep?: (m: string) => void): Promise<{ results: number; answers: number; skipped: number }> {
    // الطاقم (الإدارة والمعلمون) حتى يعرف الخادم الصلاحيات
    const [admins, teachers] = await Promise.all([getDocs(collection(db, 'admins')), getDocs(collection(db, 'teachers'))]);
    const staff = [
      ...teachers.docs.map((d) => ({ uid: d.id, role: 'teacher' as const })),
      ...admins.docs.map((d) => ({ uid: d.id, role: 'admin' as const }))
    ];
    await call({ op: 'staff', list: staff });
    const out = { results: 0, answers: 0, skipped: 0 };
    const skipped: string[] = [];
    // الإجابات لا تُقرأ كقائمة (قواعد Firestore)، فنقرؤها مستندًا مستندًا حسب النتائج
    const resSnap = await getDocs(collection(db, 'homework_results'));
    const ansDocs: { id: string; data: () => any }[] = [];
    for (const d of resSnap.docs) {
      if (!(d.data() as any).hasAnswers) continue;
      const a = await getDoc(doc(db, 'homework_answers', d.id)).catch(() => null);
      if (a && a.exists()) ansDocs.push({ id: a.id, data: () => a.data() });
    }
    for (const col of ['homework_results', 'homework_answers'] as HwCol[]) {
      onStep?.(col);
      const snap = { docs: col === 'homework_results' ? resSnap.docs.map((d) => ({ id: d.id, data: () => d.data() })) : ansDocs };
      let batch: { id: string; data: any }[] = [];
      let size = 0;
      const flush = async () => {
        if (!batch.length) return;
        try {
          await call({ op: 'import', col, docs: batch });
        } catch {
          // دفعة فشلت: نرسل مستندًا مستندًا
          for (const one of batch) {
            try {
              await call({ op: 'import', col, docs: [one] });
            } catch (e) {
              skipped.push(`${col}/${one.id}`);
              console.error('import failed', one.id, e);
            }
          }
        }
        batch = [];
        size = 0;
      };
      for (const d of snap.docs) {
        const data = { ...(d.data() as any), id: d.id };
        const len = JSON.stringify(data).length;
        if (size + len > 700_000 || batch.length >= 20) await flush();
        batch.push({ id: d.id, data });
        size += len;
        if (col === 'homework_results') out.results++;
        else out.answers++;
      }
      await flush();
    }
    out.skipped = skipped.length;
    if (skipped.length > 5) throw new Error(`skipped ${skipped.length}`);
    await call({ op: 'meta', k: 'migrated', v: '1' });
    migrated = true;
    migratedAt = Date.now();
    try {
      localStorage.setItem('ez_hw_d1', JSON.stringify({ t: Date.now(), v: true }));
    } catch {
      /* ignore */
    }
    return out;
  }
};
