import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';

export const FloatingReward: React.FC = () => {
  const floatingRewards = useFaeQuestStore((state) => state.floatingRewards);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {floatingRewards.map((reward) => (
        <div
          key={reward.id}
          className="absolute font-rpg font-extrabold text-sm sm:text-base text-amber-600 dark:text-[#F5B942] drop-shadow-[0_2px_8px_rgba(184,122,20,0.45)] dark:drop-shadow-[0_2px_10px_rgba(245,185,66,0.75)] animate-floatUp"
          style={{
            left: `${reward.x}px`,
            top: `${reward.y - 20}px`,
          }}
        >
          {reward.text}
        </div>
      ))}
    </div>
  );
};
