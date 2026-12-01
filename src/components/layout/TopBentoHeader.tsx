import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { resolveTitleObject } from '../../constants/systemQuests';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { useImeLimit } from '../../hooks/useImeLimit';
import { Search, X, Plus, ShieldAlert, Scroll } from 'lucide-react';
import { InboxBellButton } from './InboxBellButton';
import { ThemeDayNightSwitch } from '../ui/ThemeDayNightSwitch';

export const TopBentoHeader: React.FC = () => {
  const {
    playerName,
    equippedTitleId,
    setActiveTab,
    setCreateQuestOpen,
    searchQuery,
    setSearchQuery,
    userRole,
    setOathOpen,
  } = useFaeQuestStore();

  const searchIme = useImeLimit({
    maxLength: INPUT_LIMITS.QUEST_SEARCH,
    onChangeValue: (val) => setSearchQuery(val),
  });

  const titleObj = resolveTitleObject(equippedTitleId);

  // Determine time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Chào buổi sáng';
    if (hour >= 12 && hour < 18) return 'Chào buổi chiều';
    if (hour >= 18 && hour < 23) return 'Chào buổi tối';
    return 'Chào đêm khuya';
  };

  return (
    <header className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 md:gap-3.5 pb-1 md:pb-2">
      {/* Left: Personalized Greeting + Equipped Title Badge */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <div>
          <h1 className="font-rpg font-extrabold text-lg sm:text-2xl text-fq-ink tracking-tight flex items-center gap-2">
            <span>{getGreeting()},</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0F1F29] via-[#2C4252] to-[#B87A14] dark:from-white dark:via-[#CCD0CF] dark:to-[#9BA8AB]">
              {playerName}
            </span>
            <span className="hidden sm:inline-block animate-pulse">✨</span>
          </h1>
        </div>

        {/* Clickable Title Badge - Obsidian & Steel / Ivory & Bronze */}
        <button
          type="button"
          onClick={() => setActiveTab('system-quests')}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fq-surface border border-fq-line hover:border-fq-line-2 text-[11px] font-bold text-fq-ink shadow-sm transition hover:scale-105 cursor-pointer"
          title="Bấm để mở Kho Danh Hiệu & Đổi Danh Hiệu"
        >
          <img
            src={titleObj.iconUrl}
            alt={titleObj.name}
            className="w-3.5 h-3.5 object-contain drop-shadow"
          />
          <span className="text-fq-ink font-bold">{titleObj.name}</span>
          <span className="text-[9px] text-fq-ink-2 font-normal">| Đổi</span>
        </button>

        {/* Prestigious Admin Badge for Admin Accounts */}
        {userRole === 'admin' && (
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 dark:bg-gradient-to-r dark:from-amber-500/20 dark:to-amber-600/10 border border-amber-600/40 dark:border-amber-500/40 hover:border-amber-500 dark:hover:border-amber-400 text-[11px] font-extrabold text-amber-800 dark:text-amber-300 shadow-sm transition hover:scale-105 cursor-pointer"
            title="Đặc quyền Quản Trị Viên (Admin). Bấm để truy cập Bảng Quản Trị Hệ Thống"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>BAN QUẢN TRỊ</span>
          </button>
        )}
      </div>

      {/* Right: Search Input + Utility Cluster + New Task CTA */}
      <div className="flex items-center gap-2 sm:gap-2.5 w-full md:w-auto">
        {/* Search Input - Expands with flex-1 min-w-0 to show complete placeholder */}
        <div className="relative flex-1 min-w-0 sm:w-60 md:w-64 max-w-full">
          <Search className="w-3.5 h-3.5 text-fq-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            {...searchIme.bind}
            placeholder="Tìm kiếm nhiệm vụ..."
            className="w-full pl-9 pr-8 py-2 rounded-full bg-fq-surface border border-fq-line text-xs text-fq-ink placeholder:text-fq-ink-3 focus:outline-none focus:border-fq-line-2 focus:ring-1 focus:ring-fq-gold/30 transition shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fq-ink-3 hover:text-fq-ink p-0.5 cursor-pointer"
              title="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Desktop Utility: Day / Night Theme Switch (#447) */}
        <div className="hidden md:inline-flex items-center shrink-0">
          <ThemeDayNightSwitch size="sm" title="Chuyển chế độ Sáng / Tối" />
        </div>

        {/* Desktop Utility: Cuộn Giấy (Khế Ước Thợ Săn) */}
        <button
          type="button"
          onClick={() => setOathOpen(true)}
          className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full bg-fq-surface border border-fq-line hover:bg-fq-surface-2 hover:border-fq-line-2 text-fq-ink-2 hover:text-fq-ink transition-colors relative cursor-pointer shrink-0 shadow-sm"
          title="Khế Ước Thợ Săn"
        >
          <Scroll className="w-4 h-4" />
        </button>

        {/* Desktop Utility: Hộp Thư Thợ Săn (#074 Bell) */}
        <InboxBellButton variant="desktop" />

        {/* Primary CTA: + Khắc Lệnh Mới Button */}
        <button
          id="tour-add-task"
          type="button"
          onClick={() => setCreateQuestOpen(true)}
          className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-full bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] font-extrabold text-xs flex items-center gap-1.5 shadow-[0_4px_20px_var(--fq-shadow)] active:scale-95 transition cursor-pointer shrink-0"
          title="Tạo Nhiệm Vụ Mới"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span className="sm:hidden">Khắc Lệnh</span>
          <span className="hidden sm:inline">Khắc Lệnh Mới</span>
        </button>
      </div>
    </header>
  );
};
