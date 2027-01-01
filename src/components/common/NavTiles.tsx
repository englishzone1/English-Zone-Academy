import React from 'react';

// أيقونات التنقل الملوّنة المتحركة (لوحة الإدارة وصفحة الطالب)
export type Tone = 'navy' | 'teal' | 'gold' | 'violet' | 'coral' | 'sky' | 'green' | 'pink' | 'slate' | 'indigo' | 'red';

const TONES: Record<Tone, { g: string; ring: string; hov: string; soft: string; text: string }> = {
  navy: { g: 'from-[#0C1A40] to-[#2F63C0]', ring: 'ring-[#2F63C0]/40', hov: 'hover:ring-[#2F63C0]/40', soft: 'bg-[#2F63C0]/10', text: 'text-[#2F63C0]' },
  teal: { g: 'from-[#0F8F7D] to-[#3FD0AE]', ring: 'ring-[#0F8F7D]/40', hov: 'hover:ring-[#0F8F7D]/40', soft: 'bg-[#0F8F7D]/10', text: 'text-[#0F8F7D]' },
  gold: { g: 'from-[#D18A14] to-[#F6C65B]', ring: 'ring-[#D18A14]/40', hov: 'hover:ring-[#D18A14]/40', soft: 'bg-[#D18A14]/10', text: 'text-[#B8760B]' },
  violet: { g: 'from-[#6A3BD0] to-[#B083F7]', ring: 'ring-[#6A3BD0]/40', hov: 'hover:ring-[#6A3BD0]/40', soft: 'bg-[#6A3BD0]/10', text: 'text-[#6A3BD0]' },
  coral: { g: 'from-[#D2453A] to-[#F48A6A]', ring: 'ring-[#D2453A]/40', hov: 'hover:ring-[#D2453A]/40', soft: 'bg-[#D2453A]/10', text: 'text-[#D2453A]' },
  sky: { g: 'from-[#0E7AC4] to-[#5BC0F5]', ring: 'ring-[#0E7AC4]/40', hov: 'hover:ring-[#0E7AC4]/40', soft: 'bg-[#0E7AC4]/10', text: 'text-[#0E7AC4]' },
  green: { g: 'from-[#1F8A4C] to-[#4CC27F]', ring: 'ring-[#1F8A4C]/40', hov: 'hover:ring-[#1F8A4C]/40', soft: 'bg-[#1F8A4C]/10', text: 'text-[#1F8A4C]' },
  pink: { g: 'from-[#C2347A] to-[#F27BB5]', ring: 'ring-[#C2347A]/40', hov: 'hover:ring-[#C2347A]/40', soft: 'bg-[#C2347A]/10', text: 'text-[#C2347A]' },
  slate: { g: 'from-[#334155] to-[#7C8BA3]', ring: 'ring-[#334155]/40', hov: 'hover:ring-[#334155]/40', soft: 'bg-[#334155]/10', text: 'text-[#334155]' },
  indigo: { g: 'from-[#3730A3] to-[#818CF8]', ring: 'ring-[#3730A3]/40', hov: 'hover:ring-[#3730A3]/40', soft: 'bg-[#3730A3]/10', text: 'text-[#3730A3]' },
  red: { g: 'from-[#B71C1C] to-[#EF5350]', ring: 'ring-[#B71C1C]/40', hov: 'hover:ring-[#B71C1C]/40', soft: 'bg-[#B71C1C]/10', text: 'text-[#B71C1C]' }
};

export interface TileItem {
  id: string;
  label: string;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: Tone;
  badge?: number | string;
  active?: boolean;
  shine?: boolean;
  // بطاقة مميّزة بلون كامل (مثل «دروس الدورة» عند الطالب)
  hl?: boolean;
  onClick: () => void;
}

const CSS = `
@keyframes ezTileIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
@keyframes ezShine{0%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(220%) skewX(-20deg)}}
@keyframes ezFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.ez-tile{animation:ezTileIn .45s cubic-bezier(.2,.8,.2,1) both}
.ez-tile .ez-shine{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}
.ez-tile .ez-shine:after{content:"";position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-120%) skewX(-20deg)}
.ez-tile:hover .ez-shine:after,.ez-tile.ez-glint .ez-shine:after{animation:ezShine .9s ease}
.ez-tile.ez-glint .ez-shine:after{animation:ezShine 2.8s ease infinite}
.ez-tile:hover .ez-ico{animation:ezFloat .9s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ez-tile,.ez-tile *{animation:none!important;transition:none!important}}
`;

export const TileStyles: React.FC = () => <style>{CSS}</style>;

// size: lg = بطاقة كبيرة (الأهم)، sm = بطاقة صغيرة
export const NavTiles: React.FC<{ items: TileItem[]; size?: 'lg' | 'sm'; className?: string; delay?: number }> = ({ items, size = 'lg', className = '', delay = 0 }) => (
  <div className={className || (size === 'lg' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5' : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2')}>
    {items.map((t, i) => {
      const c = TONES[t.tone];
      const Icon = t.icon;
      return (
        <button
          key={t.id}
          data-pv-ok
          onClick={t.onClick}
          style={{ animationDelay: `${delay + i * 35}ms` }}
          className={`ez-tile group relative flex items-center gap-2.5 text-start rounded-2xl border transition-all duration-200 ${t.shine ? 'ez-glint' : ''} ${
            size === 'lg' ? 'p-2.5 sm:p-3' : 'px-2.5 py-2'
          } ${
            t.hl
              ? `bg-gradient-to-br ${c.g} border-transparent text-white shadow-lg hover:-translate-y-0.5 ${t.active ? 'ring-4 ring-white/70' : ''}`
              : t.active
              ? `bg-white border-transparent ring-2 ${c.ring} shadow-lg -translate-y-0.5`
              : 'bg-white/90 border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-transparent hover:ring-2 ' + c.hov
          }`}
        >
          <span className="ez-shine" />
          <span
            className={`ez-ico shrink-0 rounded-xl ${t.hl ? 'bg-white/20 ring-1 ring-white/40' : 'bg-gradient-to-br ' + c.g} text-white flex items-center justify-center shadow-md ${
              size === 'lg' ? 'w-10 h-10' : 'w-8 h-8'
            }`}
          >
            <Icon className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
          </span>
          <span className="flex-1 min-w-0 leading-tight">
            <span className={`block font-bold ${t.hl ? 'text-white' : 'text-[#0A192F]'} truncate ${size === 'lg' ? 'text-[13px]' : 'text-xs'}`}>{t.label}</span>
            {t.sub && <span className={`block text-[10px] font-semibold truncate mt-0.5 ${t.hl ? 'text-white/85' : c.text}`}>{t.sub}</span>}
          </span>
          {t.badge !== undefined && t.badge !== 0 && t.badge !== '' && (
            <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse shadow">{t.badge}</span>
          )}
          {t.active && !t.hl && <span className={`absolute bottom-1.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-6 h-1 rounded-full bg-gradient-to-r ${c.g}`} />}
        </button>
      );
    })}
  </div>
);
