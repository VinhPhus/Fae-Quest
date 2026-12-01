import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { ActiveTab } from '../../types';
import { CheckSquare, ShoppingBag, Trophy, BookOpen, Award, User } from 'lucide-react';

export const NavigationTabs: React.FC = () => {
  const { activeTab, setActiveTab, tasks, inventory, systemQuests } = useFaeQuestStore();

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const now = Date.now();
  const validUnusedInventoryCount = inventory.filter(
    (i) => !i.used && (!i.expiresAt || i.expiresAt > now)
  ).length;

  const actionableSystemQuestsCount = (systemQuests || []).filter((q) => {
    if (q.isCompleted && !q.isRewardClaimed) return true;
    return false;
  }).length;

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'quests',
      label: 'Nhiệm Vụ',
      icon: <CheckSquare className="w-4 h-4" />,
      badge: pendingCount,
    },
    {
      id: 'leaderboard',
      label: 'Đấu Trường BXH',
      icon: <Trophy className="w-4 h-4" />,
    },
    {
      id: 'shop',
      label: 'Cửa Hàng & Túi Đồ',
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: validUnusedInventoryCount > 0 ? validUnusedInventoryCount : undefined,
    },
    {
      id: 'chronicles',
      label: 'Nhật Ký',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'system-quests',
      label: 'Thành Tựu',
      icon: <Award className="w-4 h-4" />,
      badge: actionableSystemQuestsCount > 0 ? actionableSystemQuestsCount : undefined,
    },
    {
      id: 'profile',
      label: 'Hồ Sơ',
      icon: <User className="w-4 h-4" />,
    },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-fq-line">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition whitespace-nowrap ${
              isActive
                ? 'bg-fq-surface-3 text-fq-ink shadow-md border border-fq-gold/50 scale-[1.02]'
                : 'bg-fq-surface text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-2 border border-fq-line'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  isActive ? 'bg-fq-gold text-white dark:text-[#06141B]' : 'bg-fq-gold/20 text-fq-gold'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
