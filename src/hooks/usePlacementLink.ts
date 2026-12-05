import { useAuth } from '../context/AuthContext';

// أزرار الاختبار العامة لا تفتح الاختبار مباشرة: الزائرة ← التسجيل المجاني، والعضوة ← صفحتها (فيها الاختبار وحفظ النتيجة)
export const usePlacementLink = (): { href: string; target?: string; rel?: string; loggedIn: boolean; label: (isAr: boolean) => string } => {
  const { isAuthenticated } = useAuth();
  return {
    href: isAuthenticated ? '#/level-test' : '#/join-us',
    loggedIn: isAuthenticated,
    label: (isAr: boolean) =>
      isAuthenticated
        ? isAr ? '{اختبر|اختبري} {مستواك|مستواكِ} مجانًا من {حسابك|حسابكِ}' : 'Test your level free from your account'
        : isAr ? '{سجّل|سجّلي} مجانًا {واختبر|واختبري} {مستواك|مستواكِ}' : 'Sign up free & test your level'
  };
};
