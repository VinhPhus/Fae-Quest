import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { RANK_TIERS, getRankIndexByExp } from '../../constants/ranks';
import { RankEmblemSvg } from './RankEmblemSvg';

export const RankProgressionStrip: React.FC = () => {
  const exp = useFaeQuestStore((state) => state.exp);
  const setRoadmapOpen = useFaeQuestStore((state) => state.setRoadmapOpen);
  const currentIdx = getRankIndexByExp(exp);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-4 border-t border-fq-line">
      {RANK_TIERS.map((tier, idx) => {
        const isCurrent = idx === currentIdx;
        const isUnlocked = idx <= currentIdx;

        return (
          <div
            key={tier.id}
            onClick={() => setRoadmapOpen(true)}
            className={`cursor-pointer rounded-2xl p-2.5 border transition-all flex items-center gap-2.5 ${
              isCurrent
                ? 'bg-fq-gold/15 border-fq-gold shadow-lg ring-1 ring-fq-gold/40 scale-[1.02]'
                : isUnlocked
                ? 'bg-fq-surface-2 border-fq-line-2 opacity-95 hover:border-fq-gold/50'
                : 'bg-fq-surface border-fq-line opacity-50 hover:opacity-80'
            }`}
          >
            <div className="w-10 h-10 shrink-0 flex items-center justify-center">
              <RankEmblemSvg
                iconUrl={tier.iconUrl}
                svgString={tier.svg}
                alt={tier.name}
                className="w-full h-full"
                showShine={false}
                showPulse={isCurrent}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-xs font-bold text-fq-ink truncate">{tier.name}</p>
                {isCurrent && <span className="w-2 h-2 rounded-full bg-fq-gold animate-ping" />}
              </div>
              <p className="text-[10px] text-fq-ink-2">{tier.minExp}+ EXP</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
