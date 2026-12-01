import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { resolveTitleObject } from '../../constants/systemQuests';
import { CoinIcon } from '../ui/CoinIcon';
import { Flame, Shield, Award, ChevronRight, Star } from 'lucide-react';

export const HunterStatisticsWidget: React.FC = () => {
  const { coins, streakDays, completedTotal, equippedTitleId, setActiveTab, stars } = useFaeQuestStore();

  const titleObj = resolveTitleObject(equippedTitleId);

  const getRarityBadge = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return { label: 'LEGENDARY', border: 'border-amber-500/50', text: 'text-fq-gold' };
      case 'epic':
        return { label: 'EPIC', border: 'border-purple-500/50', text: 'text-purple-700 dark:text-purple-300' };
      case 'rare':
        return { label: 'RARE', border: 'border-sky-500/50', text: 'text-sky-700 dark:text-sky-300' };
      default:
        return { label: 'COMMON', border: 'border-fq-line-2', text: 'text-fq-ink-2' };
    }
  };

  const rarityInfo = getRarityBadge(titleObj.rarity);

  return (
    <div className="rounded-[28px] p-6 bg-fq-surface border border-fq-line shadow-[0_16px_40px_var(--fq-shadow)] space-y-5 relative overflow-hidden text-center flex flex-col justify-between">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(184,122,20,0.06)_0%,transparent_65%)] dark:bg-[radial-gradient(circle_at_50%_35%,rgba(204,208,207,0.06)_0%,transparent_65%)] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-fq-line relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-fq-surface-2 border border-fq-line-2 flex items-center justify-center text-fq-ink">
            <Award className="w-4 h-4" />
          </div>
          <h4 className="font-rpg font-extrabold text-sm text-fq-ink tracking-wide">
            Thống Kê Thợ Săn
          </h4>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('system-quests')}
          className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-fq-surface-2 border border-fq-line-2 text-fq-ink hover:bg-fq-surface-3 transition cursor-pointer flex items-center gap-1"
        >
          <span>Kho Danh Hiệu</span>
          <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Center: Equipped Title Showcase */}
      <div
        onClick={() => setActiveTab('system-quests')}
        className="my-1 py-4 px-3 rounded-2xl bg-fq-page/80 border border-fq-line hover:border-fq-line-2 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer group shadow-inner relative overflow-hidden"
        title="Nhấn để mở Kho Danh Hiệu & Đổi Danh Hiệu"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(184,122,20,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_40%,rgba(204,208,207,0.12)_0%,transparent_70%)] pointer-events-none group-hover:scale-125 transition-transform duration-500" />

        {/* Large Medal Frame */}
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-fq-surface border-2 border-fq-line-2 group-hover:border-fq-gold flex items-center justify-center shadow-md transition-all duration-300 p-2.5">
          <img
            src={titleObj.iconUrl}
            alt={titleObj.name}
            className="w-full h-full object-contain [image-rendering:pixelated] drop-shadow-[0_0_16px_rgba(204,208,207,0.25)] group-hover:scale-110 transition-transform duration-300"
          />
        </div>

        {/* Title Name & Details */}
        <div className="mt-3 flex flex-col items-center gap-1 relative z-10 w-full px-2">
          <h5 className="font-rpg font-bold text-base text-fq-ink transition tracking-wide text-center truncate max-w-full">
            {titleObj.name}
          </h5>

          <div className="flex items-center gap-2 mt-0.5">
            <span
              className={`text-[9px] font-black tracking-widest px-2 py-0.5 rounded-full bg-fq-surface border ${rarityInfo.border} ${rarityInfo.text}`}
            >
              {rarityInfo.label}
            </span>
            <span className="text-[10px] text-fq-ink-2 group-hover:text-fq-ink transition flex items-center gap-0.5 underline underline-offset-2">
              <span>Đổi danh hiệu</span>
            </span>
          </div>

          {stars > 0 && (
            <div className="mt-1.5 px-3 py-1 rounded-full bg-yellow-500/15 border border-yellow-500/40 text-amber-800 dark:text-yellow-300 inline-flex items-center gap-1.5 text-xs font-bold shadow-sm">
              <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
              <span>⭐ {stars} Sao Vinh Dự</span>
            </div>
          )}
        </div>
      </div>

      {/* 3 Circular Glowing Stat Badges */}
      <div className="grid grid-cols-3 gap-2 pt-1 relative z-10">
        {/* Badge 1: Xu Vàng */}
        <div className="p-2.5 rounded-2xl bg-fq-page border border-fq-line hover:border-amber-500/50 transition-all flex flex-col items-center justify-center gap-1 shadow-sm group">
          <div className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shadow-inner group-hover:scale-110 transition">
            <CoinIcon size="sm" />
          </div>
          <span className="text-xs font-black text-fq-gold leading-tight">
            {coins} Xu
          </span>
          <span className="text-[9px] text-fq-ink-2 uppercase tracking-wider font-semibold">
            Ngân Khố
          </span>
        </div>

        {/* Badge 2: Chuỗi Kỷ Luật */}
        <div className="p-2.5 rounded-2xl bg-fq-page border border-fq-line hover:border-orange-500/50 transition-all flex flex-col items-center justify-center gap-1 shadow-sm group">
          <div className="w-8 h-8 rounded-full bg-orange-500/15 border border-orange-500/40 flex items-center justify-center text-orange-600 dark:text-orange-400 shadow-inner group-hover:scale-110 transition">
            <Flame className="w-4 h-4 fill-orange-500 dark:fill-orange-400" />
          </div>
          <span className="text-xs font-black text-orange-600 dark:text-orange-300 leading-tight">
            {streakDays}N
          </span>
          <span className="text-[9px] text-fq-ink-2 uppercase tracking-wider font-semibold">
            Chuỗi Kỷ Luật
          </span>
        </div>

        {/* Badge 3: Đã Xong */}
        <div className="p-2.5 rounded-2xl bg-fq-page border border-fq-line hover:border-fq-line-2 transition-all flex flex-col items-center justify-center gap-1 shadow-sm group">
          <div className="w-8 h-8 rounded-full bg-fq-surface-2 border border-fq-line-2 flex items-center justify-center text-fq-ink shadow-inner group-hover:scale-110 transition">
            <Shield className="w-4 h-4" />
          </div>
          <span className="text-xs font-black text-fq-ink leading-tight">
            {completedTotal} Task
          </span>
          <span className="text-[9px] text-fq-ink-2 uppercase tracking-wider font-semibold">
            Đã Xong
          </span>
        </div>
      </div>
    </div>
  );
};
