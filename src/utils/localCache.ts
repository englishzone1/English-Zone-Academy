// ذاكرة في جهاز الزائر لمحتوى الموقع العام (نصوص، تقييمات، إعدادات)
// حتى لا تُقرأ من قاعدة البيانات في كل زيارة، فتبقى الحصة المجانية اليومية لـ Firestore كافية
const PREFIX = 'ezc_';

export const withLocalCache = async <T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> => {
  let stale: T | undefined;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) {
      const { t, v } = JSON.parse(raw);
      if (Date.now() - t < ttlMs) return v as T;
      stale = v as T;
    }
  } catch {
    /* ignore */
  }
  try {
    const v = await loader();
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify({ t: Date.now(), v }));
    } catch {
      /* الذاكرة ممتلئة: نتجاهل */
    }
    return v;
  } catch (err) {
    // انقطاع أو انتهاء الحصة: نعرض آخر نسخة محفوظة إن وُجدت
    if (stale !== undefined) return stale;
    throw err;
  }
};

// بعد أن تعدّل الإدارة المحتوى: نمسح الذاكرة في جهازها حتى ترى التعديل فورًا
export const clearLocalCache = () => {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
};

export const HOURS = 3600 * 1000;

// ذاكرة لوحة الإدارة: فتح اللوحة لا يعيد قراءة كل الحسابات والبيانات في كل مرة
// (تتحدّث تلقائيًا بعد المدة، أو فورًا بزر «تحديث البيانات»)
const APREFIX = 'eza_';
export const withAdminCache = async <T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> => {
  try {
    const raw = localStorage.getItem(APREFIX + key);
    if (raw) {
      const { t, v } = JSON.parse(raw);
      if (Date.now() - t < ttlMs) return v as T;
    }
  } catch {
    /* ignore */
  }
  const v = await loader();
  try {
    localStorage.setItem(APREFIX + key, JSON.stringify({ t: Date.now(), v }));
  } catch {
    /* الذاكرة ممتلئة: نتجاهل */
  }
  return v;
};
export const clearAdminCache = (all = false) => {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(APREFIX) || (all && (k.startsWith('ez_autostars_') || k.startsWith('ez_sync_members'))))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
};
// تنفيذ مهمة ثقيلة مرة واحدة كل مدة لكل جهاز
export const onceEvery = (key: string, ttlMs: number): boolean => {
  try {
    const last = Number(localStorage.getItem(key) || 0);
    if (Date.now() - last < ttlMs) return false;
    localStorage.setItem(key, String(Date.now()));
  } catch {
    /* ignore */
  }
  return true;
};

// أي حفظ أو حذف من الإدارة يمسح ذاكرة اللوحة، فتظهر البيانات الجديدة عند الفتح التالي
export const invalidateOnWrite = <T extends Record<string, any>>(svc: T): T => {
  Object.keys(svc).forEach((k) => {
    const f = svc[k];
    if (typeof f !== 'function' || /^(get|has|list|find|load|fetch|count|is)/.test(k)) return;
    (svc as any)[k] = function (this: any, ...args: any[]) {
      const out = f.apply(this, args);
      // يمسح ذاكرة اللوحة وذاكرة محتوى الموقع في هذا الجهاز، فيظهر التعديل فورًا
      if (out && typeof out.then === 'function') return out.then((v: any) => (clearAdminCache(), clearLocalCache(), v));
      clearAdminCache();
      clearLocalCache();
      return out;
    };
  });
  return svc;
};
