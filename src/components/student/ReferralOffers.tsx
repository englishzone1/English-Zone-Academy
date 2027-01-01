import React, { useState } from 'react';
import { resolveGender } from '../../i18n/gender';
import { Gift, Gem, Copy, MessageCircle, CheckCircle2, Lock } from 'lucide-react';
import { useAcademySettings, whatsappWithText } from '../../hooks/useAcademySettings';
import { referralCodeFor, referralLink, REFERRER_GROUP_DISCOUNT, FRIEND_DISCOUNT, AMBASSADOR_FIRST, AMBASSADOR_MONTHLY } from '../../services/referralService';

// عروض الدعوة داخل المنصة (للعضوات والطالبات)، مع كود الدعوة للطالبة المشتركة
export const ReferralOffers: React.FC<{ uid: string; isAr: boolean; active: boolean; onSubscribe?: () => void }> = ({ uid, isAr, active, onSubscribe }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const code = referralCodeFor(uid);
  const link = referralLink(code);
  const [copied, setCopied] = useState('');
  const { whatsapp } = useAcademySettings();
  const ambassadorWa = whatsapp
    ? whatsappWithText(whatsapp, tr(`Hello English Zone, I would like to become an ambassador. My code: ${code}`, resolveGender(`مرحبًا English Zone، أريد أن أصبح سفيرًا للأكاديمية. كودي: ${code}`)))
    : '';

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      window.prompt(resolveGender(tr('Copy:', 'انسخ:')), text);
    }
  };

  const shareText = tr(
    `Join me at English Zone Academy and get ${FRIEND_DISCOUNT}% off your first month! Use my code ${code}: ${link}`,
    resolveGender(`انضم معي إلى أكاديمية English Zone واحصل على خصم ${FRIEND_DISCOUNT}% على شهرك الأول! كود الدعوة: ${code}\n${link}`)
  );

  return (
    <div className="space-y-5">
      <div className="text-center space-y-1">
        <h2 className="font-serif-luxury font-bold text-2xl text-[#0A192F]">{tr('Invite & earn', 'ادعُ أصدقاءك واربح')}</h2>
        <p className="text-xs text-gray-500">{tr('Two offers, no limit on the number of friends.', 'عرضان، وبلا حد لعدد الأصدقاء.')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl p-6 bg-white border-2 border-[#D4AF37]/50 shadow-md space-y-3">
          <div className="flex items-center gap-2">
            <Gift className="w-6 h-6 text-[#D4AF37]" />
            <h3 className="font-bold text-lg text-[#0A192F]">{tr('“My friend in my group”', 'عرض «صديقي في مجموعتي»')}</h3>
          </div>
          <p className="text-xs text-gray-600">{tr('Invite your friend to your own group:', 'ادعُ صديقك إلى مجموعتك نفسها:')}</p>
          <ul className="space-y-2 text-sm text-[#0A192F]">
            <li>
              • <b>{tr('You:', 'أنت:')}</b> {tr(`${REFERRER_GROUP_DISCOUNT}% off one full month for every friend who joins (2 friends = 2 months at ${REFERRER_GROUP_DISCOUNT}%), once your friend pays his first month.`, `خصم ${REFERRER_GROUP_DISCOUNT}% على شهر كامل عن كل صديق ينضم (صديقان = شهران، وهكذا)، بعد أن يدفع صديقك رسوم شهره الأول.`)}
            </li>
            <li>
              • <b>{tr('Your friend:', 'صديقك:')}</b> {tr(`${FRIEND_DISCOUNT}% off his first month.`, `خصم ${FRIEND_DISCOUNT}% على شهره الأول.`)}
            </li>
          </ul>
        </div>

        <div className="rounded-3xl p-6 bg-gradient-to-br from-[#0A192F] to-[#102445] text-[#F3E5AB] border-2 border-[#D4AF37]/60 shadow-md space-y-3">
          <div className="flex items-center gap-2">
            <Gem className="w-6 h-6 text-[#D4AF37]" />
            <h3 className="font-bold text-lg">{tr('“English Zone Ambassador”', 'عرض «سفير English Zone»')}</h3>
          </div>
          <p className="text-xs text-gray-300">
            {active
              ? tr('Invite any friend to any other group:', 'ادعُ أي صديق إلى أي مجموعة أخرى في الأكاديمية:')
              : tr('No course subscription needed — invite any friend to the academy:', 'لا يلزم أن تكون مشتركًا في الكورس. ادعُ أي صديق إلى الأكاديمية:')}
          </p>
          <div className="rounded-2xl p-3 bg-[#D4AF37]/15 border border-[#D4AF37]/60 space-y-1">
            <b className="block text-sm text-[#F3E5AB]">{tr('📌 Your reward covers your friend’s first course', '📌 مكافأتك عن أول دورة لصديقك')}</b>
            <p className="text-xs text-gray-200 leading-relaxed">{tr('For every friend who joins through you, you receive your reward throughout their first course with us.', 'كل صديق ينضم عن طريقك، تستلم مكافأتك طوال دورته الأولى معنا.')}</p>
          </div>
          <div className="text-sm space-y-1.5">
            <b>{tr('Your reward:', 'مكافأتك:')}</b>
            <p>• {tr(`${AMBASSADOR_FIRST}% of their first month’s fee.`, `${AMBASSADOR_FIRST}% من رسوم شهره الأول.`)}</p>
            <p>• {tr(`${AMBASSADOR_MONTHLY}% of the fee of each following month until the course ends.`, `${AMBASSADOR_MONTHLY}% من رسوم كل شهر بعده حتى نهاية الدورة.`)}</p>
          </div>
          <div className="text-sm space-y-1.5">
            <b>{tr('For example:', 'مثلًا:')}</b>
            <p>• {tr('They join the Foundation course: your reward runs throughout the Foundation course.', 'انضم إلى دورة التأسيس: مكافأتك طوال دورة التأسيس.')}</p>
            <p>• {tr('They join the Oxford curriculum (6 months): your reward runs for all six months.', 'انضم إلى منهج أكسفورد (6 أشهر): مكافأتك طوال الأشهر الستة.')}</p>
          </div>
          <p className="text-xs text-gray-200 leading-relaxed">{tr('The agreement ends when this course ends. If your friend continues with us in another course, the new subscription is directly with the academy.', 'ينتهي الاتفاق بانتهاء هذه الدورة. وإذا أكمل صديقك معنا في دورة أخرى، فاشتراكه الجديد يكون مباشرة مع الأكاديمية.')}</p>
          <p className="text-sm"><b>{tr('Invite as many as you like:', 'ادعُ من تشاء:')}</b> {tr('every new friend starts a new reward 🎁', 'مع كل صديق جديد تبدأ مكافأة جديدة 🎁')}</p>
          {ambassadorWa && (
            <a href={ambassadorWa} target="_blank" rel="noopener noreferrer" className="inline-flex px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold items-center gap-1.5">
              <MessageCircle className="w-4 h-4" />
              {tr('Become an ambassador: message us on WhatsApp', 'كن سفيرًا: تواصل معنا على واتساب')}
            </a>
          )}
        </div>
      </div>

      <div className="rounded-3xl p-6 bg-white border border-gray-200 shadow-sm space-y-3">
        <h3 className="font-bold text-[#0A192F]">{tr('Your invitation code', 'كود الدعوة الخاص بك')}</h3>
        {!active && (
          <p className="text-[11px] text-gray-500">
            {tr('Before subscribing, your code works for the Ambassador offer. The “My friend in my group” offer starts once you subscribe.', 'قبل الاشتراك يعمل كودك لعرض «السفير». وعرض «صديقي في مجموعتي» يبدأ بعد اشتراكك في الكورس.')}
          </p>
        )}
        {true ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-4 py-2 rounded-xl bg-[#FAF8F5] border-2 border-dashed border-[#D4AF37] font-mono font-bold text-lg text-[#0A192F] tracking-widest" dir="ltr">
                {code}
              </span>
              <button onClick={() => copy(code, 'code')} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold flex items-center gap-1">
                {copied === 'code' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {tr('Copy code', 'نسخ الكود')}
              </button>
              <button onClick={() => copy(link, 'link')} className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-bold flex items-center gap-1">
                {copied === 'link' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {tr('Copy link', 'نسخ الرابط')}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1"
              >
                <MessageCircle className="w-4 h-4" />
                {tr('Share on WhatsApp', 'مشاركة على واتساب')}
              </a>
            </div>
            <p className="text-[11px] text-gray-500">
              {tr('Your friend registers with your link or writes your code in the course registration form.', 'يسجّل صديقك من رابطك، أو يكتب كودك في استمارة الاشتراك في الكورس.')}
            </p>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#FAF8F5]">
            <span className="text-xs text-gray-600 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#AA820A]" />
              {tr('Your personal code activates once you subscribe to the course.', 'يُفعَّل كودك الخاص بعد اشتراكك في الكورس.')}
            </span>
            {onSubscribe && (
              <button onClick={onSubscribe} className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3E5AB] text-xs font-bold">
                {tr('Subscribe to the course', 'اشترك في الكورس')}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl p-4 bg-[#FAF8F5] border border-gray-200 text-[11px] text-gray-600 space-y-1">
        <b className="text-[#0A192F]">{tr('Terms', 'الشروط')}</b>
        <p className="font-bold text-[#0A192F]">• {tr('The ambassador reward covers your friend’s first course only, and the agreement ends when that course ends.', 'مكافأة السفير عن أول دورة ينضم إليها صديقك، وينتهي الاتفاق بانتهائها.')}</p>
        <p>• {tr('Rewards count after your friend’s subscription is activated and paid.', 'تُحتسب المكافأة بعد تفعيل اشتراك الصديق ودفعه.')}</p>
        <p>• {tr('The ambassador offer does not require a course subscription.', 'عرض السفير متاح حتى لمن لم يشترك في الكورس.')}</p>
        <p>• {tr('“My friend in my group” is for subscribed students.', 'عرض «صديقي في مجموعتي» للطلاب المشتركين.')}</p>
        <p>• {tr('The ambassador reward is paid by the academy directly.', 'تُسلَّم مكافأة السفير من الأكاديمية مباشرة.')}</p>
        <p>• {tr('Your friend must register with your invitation code.', 'يجب أن يسجّل صديقك بكود الدعوة الخاص بك.')}</p>
      </div>
    </div>
  );
};

// شريط الإغراء العام قبل التسجيل
export const ReferralTeaser: React.FC<{ isAr: boolean; onClick: () => void; className?: string }> = ({ isAr, onClick, className = '' }) => (
  <button
    onClick={onClick}
    className={`ez-float-glow w-full rounded-2xl px-5 py-4 bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] text-[#0A192F] font-bold text-sm sm:text-base flex items-center justify-center gap-2 ${className}`}
  >
    <Gift className="w-5 h-5" />
    {isAr ? '🎁 اربح بسهولة! سجّل مجانًا واكتشف عروض الدعوة' : '🎁 Earn easily! Sign up free and discover our invite offers'}
  </button>
);
