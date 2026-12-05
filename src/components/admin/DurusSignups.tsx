import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { RefreshCw, MessageCircle } from 'lucide-react';

// تسجيلات «دروس زون»: الحسابات التي أُنشئت من صفحة دخول دروس زون
export const DurusSignups: React.FC<{ isAr: boolean }> = ({ isAr }) => {
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    getDocs(query(collection(db, 'users'), where('signupSource', '==', 'durus')))
      .then((s) => setRows(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) })).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  const waLink = (p: string) => `https://wa.me/${String(p || '').replace(/[^0-9]/g, '')}`;
  return (
    <section className="bg-white rounded-2xl border-2 border-[#D4AF37] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-[#8E1616] flex items-center gap-2">
          <img src="/durus/logo-sm.jpg" alt="" className="w-7 h-7 rounded-lg object-cover" />
          {tr('Durus Zone sign-ups', 'تسجيلات دروس زون')}
          <span className="px-2 py-0.5 rounded-full bg-[#8E1616] text-white text-xs">{rows.length}</span>
        </h3>
        <button onClick={load} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" aria-label={tr('Refresh', 'تحديث')}>
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      {loading ? (
        <p className="text-xs text-gray-400">{tr('Loading…', 'جارٍ التحميل…')}</p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-gray-400">{tr('No sign-ups yet.', 'لا توجد تسجيلات بعد.')}</p>
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FFF9EC] border border-[#E9D9A6] text-xs">
              <div className="min-w-0">
                <p className="font-bold text-[#4A0D0D] truncate min-w-0">{r.fullName || r.email}</p>
                <p className="text-gray-500" dir="ltr">
                  {r.email}
                  {r.phone ? ` • ${r.phone}` : ''}
                  {r.country ? ` • ${r.country}` : ''}
                </p>
                {r.createdAt && <p className="text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</p>}
              </div>
              {r.phone && (
                <a href={waLink(r.phone)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg bg-[#25D366] text-white font-bold flex items-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5" />
                  {tr('WhatsApp', 'واتساب')}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-gray-500">{tr('To give a child a curriculum, open the account in “Students” and choose it.', 'لإعطاء الطفل منهجه: {افتح|افتحي} حسابه في تبويب الطلاب واختر المنهج.')}</p>
    </section>
  );
};
