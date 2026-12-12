// الحصة المجانية اليومية لـ Firestore تتجدد في منتصف الليل بتوقيت المحيط الهادئ (أمريكا)
export const isQuotaError = (code: any): boolean => /resource-exhausted|quota/i.test(String(code || ''));

// الوقت (بالملّي ثانية) حتى منتصف الليل القادم بتوقيت لوس أنجلوس
export const msUntilQuotaReset = (now = new Date()): number => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).formatToParts(now);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
  const passed = ((g('hour') % 24) * 3600 + g('minute') * 60 + g('second')) * 1000 + now.getMilliseconds();
  return 24 * 3600 * 1000 - passed;
};

// وقت عودة المنصة بتوقيت مكة، مثل «11:00 صباحًا»
export const resetTimeMecca = (isAr: boolean, now = new Date()): string => {
  const at = new Date(now.getTime() + msUntilQuotaReset(now));
  return new Intl.DateTimeFormat(isAr ? 'ar-SA-u-nu-latn' : 'en-US', {
    timeZone: 'Asia/Riyadh',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(at);
};
