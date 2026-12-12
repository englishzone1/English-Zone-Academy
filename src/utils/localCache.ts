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
