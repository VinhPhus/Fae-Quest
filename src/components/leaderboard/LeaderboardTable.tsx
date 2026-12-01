import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { useLeaderboardUIStore } from '../../store/useLeaderboardUIStore';
import { RANK_TIERS, getRankIndexByExp } from '../../constants/ranks';
import { SYSTEM_TITLES, resolveTitleObject } from '../../constants/systemQuests';
import { playSound } from '../../utils/soundEngine';
import './Leaderboard439.css';
import {
  RefreshCw,
  Swords,
  ShieldCheck,
  Crown,
  Sparkles,
  ChevronUp,
  Bell,
} from 'lucide-react';

interface Combatant {
  id: string;
  name: string;
  title: string;
  exp: number;
  avatar: string;
  coverUrl: string | null;
  cover_url: string | null;
  streak: number;
  completedTasks: number;
  equippedTitle?: string;
  stars: number;
  isPlayer: boolean;
}

const isAvatarUrl = (avatar?: string | null): boolean => {
  return (
    typeof avatar === 'string' &&
    (avatar.startsWith('http') || avatar.startsWith('/') || avatar.startsWith('data:'))
  );
};

const renderTitlePill = (titleName?: string, inverted = false) => {
  if (!titleName) return null;
  const matchingTitle = Object.values(SYSTEM_TITLES).find((t) => t.name === titleName);
  if (matchingTitle) {
    return (
      <div
        className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold ${matchingTitle.color} truncate max-w-full`}
      >
        {matchingTitle.iconUrl ? (
          <img
            src={matchingTitle.iconUrl}
            alt={matchingTitle.name}
            className="w-3.5 h-3.5 object-contain [image-rendering:pixelated] shrink-0 drop-shadow"
            loading="lazy"
          />
        ) : (
          <span>{matchingTitle.icon}</span>
        )}
        <span className="truncate">{titleName}</span>
      </div>
    );
  }
  return (
    <span className={`text-[10px] sm:text-[11px] ${inverted ? 'text-[#9BA8AB]' : 'text-fq-ink-2'} truncate`}>
      {titleName}
    </span>
  );
};

const Top1Skeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#11212D] p-4 sm:p-6 shadow-[0_12px_40px_rgba(245,158,11,0.08)]"
  >
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
        <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full fq-sk-podium shrink-0" />
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="h-2.5 w-36 sm:w-44 rounded-full fq-sk-podium" />
          <div className="flex items-center gap-2">
            <div className="h-5 sm:h-6 w-28 sm:w-40 rounded-lg fq-sk-podium" />
            <div className="h-4 w-14 rounded-full fq-sk-podium" />
          </div>
          <div className="h-3 w-40 sm:w-52 rounded-full fq-sk-podium" />
        </div>
      </div>
      <div className="w-full sm:w-32 h-11 sm:h-16 rounded-xl fq-sk-podium shrink-0" />
    </div>
  </div>
);

const GuardSkeleton: React.FC<{ rankPos: 2 | 3 }> = ({ rankPos }) => (
  <div
    aria-hidden="true"
    className={`relative overflow-hidden rounded-2xl bg-[#11212D] border border-[#253745] ${
      rankPos === 2 ? 'border-l-4 border-l-slate-300/60' : 'border-l-4 border-l-amber-600/60'
    } p-3.5 sm:p-4 flex items-center justify-between gap-3`}
  >
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
      <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full fq-sk-podium shrink-0" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-4 w-24 sm:w-32 rounded-md fq-sk-podium" />
        <div className="h-2.5 w-20 sm:w-28 rounded-full fq-sk-podium" />
        <div className="h-2.5 w-16 sm:w-24 rounded-full fq-sk-podium" />
      </div>
    </div>
    <div className="w-20 sm:w-24 h-11 rounded-xl fq-sk-podium shrink-0" />
  </div>
);

const RowSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="bg-fq-surface border border-fq-line rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 shadow-sm"
  >
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
      <div className="w-7 sm:w-10 h-4 rounded-md fq-sk-surface shrink-0" />
      <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full fq-sk-surface shrink-0" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="h-3.5 w-24 sm:w-36 rounded-md fq-sk-surface" />
        <div className="h-2.5 w-20 sm:w-28 rounded-full fq-sk-surface" />
      </div>
    </div>
    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
      <div className="hidden sm:block w-20 h-7 rounded-xl fq-sk-surface" />
      <div className="w-20 sm:w-24 h-7 sm:h-8 rounded-xl fq-sk-surface" />
    </div>
  </div>
);

const StickyBarSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="bg-fq-surface/95 backdrop-blur-md border-2 border-fq-line-2 rounded-2xl px-3 sm:px-5 py-2 sm:py-2.5 shadow-[0_-10px_28px_var(--fq-shadow)] flex items-center justify-between gap-2.5 sm:gap-3 w-full"
  >
    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-[50px] md:w-[58px] h-10 md:h-12 rounded-xl fq-sk-surface" />
        <div className="w-9 h-9 md:w-11 md:h-11 rounded-full fq-sk-surface shrink-0" />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="h-3.5 w-24 sm:w-36 rounded-md fq-sk-surface" />
        <div className="h-2.5 w-32 sm:w-48 rounded-full fq-sk-surface" />
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      <div className="w-20 sm:w-24 h-8 rounded-xl fq-sk-surface" />
      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full fq-sk-surface shrink-0" />
    </div>
  </div>
);

export const LeaderboardHeader: React.FC = () => {
  const {
    userRole,
    communityProfiles,
    hunterId,
    unreadAnnouncementsCount,
    setSeasonAnnouncementsModalOpen,
    setSeasonResetModalOpen,
    soundEnabled,
  } = useFaeQuestStore();
  const { isLoading, totalHuntersCount, statusMessage, refreshLeaderboard } =
    useLeaderboardUIStore();

  const handleRefresh = () => {
    if (isLoading) return;
    playSound('ui_click', soundEnabled);
    void refreshLeaderboard({ manual: true });
  };

  // Tính số lượng người chơi thật đang thi đấu (ưu tiên tổng trực tiếp từ Supabase)
  const isIncluded = (communityProfiles || []).some((p) => p.id === hunterId);
  const fallbackTotalHunters =
    userRole === 'admin'
      ? (communityProfiles || []).length
      : isIncluded
        ? (communityProfiles || []).length
        : (communityProfiles || []).length + 1;
  const totalRealHunters =
    typeof totalHuntersCount === 'number' ? totalHuntersCount : fallbackTotalHunters;

  return (
    <div className="space-y-3">
      {/* Leaderboard Header Banner */}
      <div className="rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 bg-fq-surface border border-fq-line flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-fq-page border border-fq-line-2 text-[11px] sm:text-xs font-bold text-fq-ink">
              <Swords className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
              <span>Đấu Trường Danh Vọng • Cập Nhật Thời Gian Thực</span>
            </div>
            {userRole === 'admin' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] sm:text-[11px] font-extrabold text-fq-gold">
                <ShieldCheck className="w-3.5 h-3.5 text-fq-gold" />
                <span>CHẾ ĐỘ QUẢN TRỊ VIÊN (ẨN KHỎI BXH)</span>
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-fq-ink font-rpg tracking-wide">
            Bảng Xếp Hạng Thợ Săn
          </h2>
          <p className="text-xs text-fq-ink-2 max-w-2xl leading-relaxed hidden sm:block">
            {userRole === 'admin'
              ? 'Tài khoản Quản Trị Viên được tự động ẩn khỏi BXH để bảo toàn tính minh bạch và công bằng cho Đấu Trường.'
              : 'Vinh danh 50 Thợ Săn kỷ luật nhất Đấu Trường. Hoàn thành nhiệm vụ mỗi ngày để khắc tên lên Bục Vinh Quang.'}
          </p>
        </div>

        <div className="flex items-center justify-between w-full md:w-auto gap-2 flex-wrap">
          {/* Thẻ đếm số lượng người chơi thật */}
          <div className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-fq-page border border-fq-line text-[11px] sm:text-xs font-bold text-fq-ink flex items-center gap-2 shadow-inner shrink-0">
            <Swords className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
            <span>
              <strong className="text-fq-ink font-extrabold">{totalRealHunters}</strong> Thợ Săn Đang Thi Đấu
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Lối tắt Reset Rank Mùa Giải cho Admin */}
            {userRole === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  playSound('ui_click', soundEnabled);
                  setSeasonResetModalOpen(true);
                }}
                className="px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white dark:text-[#06141B] text-xs font-black flex items-center gap-1.5 shadow transition cursor-pointer active:scale-95"
                title="Khởi tạo lại bậc Rank mùa giải"
              >
                <Swords className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset Rank Mùa Giải</span>
                <span className="sm:hidden">Reset Rank</span>
              </button>
            )}

            {/* Nút Thông Báo Mùa Giải */}
            <button
              type="button"
              onClick={() => {
                playSound('ui_click', soundEnabled);
                setSeasonAnnouncementsModalOpen(true);
              }}
              className="relative px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-fq-page hover:bg-fq-surface-2 text-fq-ink border border-fq-line hover:border-fq-line-2 text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer active:scale-95 shrink-0"
              title="Xem Bảng Tin & Thông Báo Mùa Giải"
            >
              <Bell className="w-3.5 h-3.5 text-fq-gold" />
              <span>Thông Báo</span>
              {unreadAnnouncementsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse shadow-md">
                  {unreadAnnouncementsCount > 9 ? '9+' : unreadAnnouncementsCount}
                </span>
              )}
            </button>

            {/* Nút Làm Mới chuẩn vật lý #439 */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              aria-busy={isLoading}
              className={`u439-rl ${
                isLoading ? 'is-spin' : ''
              } px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] text-xs font-extrabold flex items-center gap-1.5 shadow transition cursor-pointer disabled:opacity-75 disabled:cursor-wait shrink-0`}
              title="Tải lại bảng xếp hạng người chơi"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>{isLoading ? 'Đang tải...' : 'Làm Mới'}</span>
            </button>
            <p role="status" aria-live="polite" className="sr-only">
              {statusMessage}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LeaderboardTable: React.FC = () => {
  const {
    playerName,
    avatarUrl,
    coverUrl,
    exp,
    streakDays,
    completedTotal,
    stars,
    equippedTitleId,
    hunterId,
    communityProfiles,
    userRole,
    openRivalModal,
  } = useFaeQuestStore();
  const { isLoading, lastRefreshed, refreshLeaderboard } = useLeaderboardUIStore();

  const [highlightMyCard, setHighlightMyCard] = useState(false);

  const playerTitle = resolveTitleObject(equippedTitleId).name;

  useEffect(() => {
    void refreshLeaderboard({ manual: false });
    const handleReload = () => {
      void refreshLeaderboard({ manual: false });
    };
    window.addEventListener('faequest:reload_leaderboard', handleReload);
    return () => window.removeEventListener('faequest:reload_leaderboard', handleReload);
  }, [refreshLeaderboard]);

  // 1. Dữ liệu của người dùng hiện tại (useMemo)
  const myCombatant: Combatant = useMemo(
    () => ({
      id: hunterId || 'player_me',
      name: playerName,
      title: playerTitle,
      exp: typeof exp === 'number' ? exp : 0,
      avatar: avatarUrl || '🛡️',
      coverUrl: coverUrl || null,
      cover_url: coverUrl || null,
      streak: streakDays,
      completedTasks: completedTotal,
      equippedTitle: equippedTitleId,
      stars: stars || 0,
      isPlayer: true,
    }),
    [
      hunterId,
      playerName,
      playerTitle,
      exp,
      avatarUrl,
      coverUrl,
      streakDays,
      completedTotal,
      equippedTitleId,
      stars,
    ]
  );

  // 2. Dữ liệu 100% thợ săn thật từ Supabase (loại bỏ chính mình & tài khoản admin) (useMemo)
  const otherCommunityCombatants: Combatant[] = useMemo(() => {
    return (communityProfiles || [])
      .filter((p) => p.id !== hunterId && p.role !== 'admin')
      .map((p) => {
        const matchingTitle = resolveTitleObject(p.equipped_title);
        return {
          id: p.id,
          name: p.username || 'Thợ Săn Ẩn Danh',
          title: matchingTitle.name,
          exp: typeof p.exp === 'number' ? p.exp : 0,
          avatar: p.avatar_url || '⚔️',
          coverUrl: p.cover_url || null,
          cover_url: p.cover_url || null,
          streak: p.streak || 0,
          completedTasks: p.completed_tasks_count || 0,
          equippedTitle: p.equipped_title,
          stars: p.stars || 0,
          isPlayer: false,
        };
      });
  }, [communityProfiles, hunterId]);

  // 3. Toàn bộ danh sách Thợ Săn xếp theo EXP giảm dần
  const allCombatants: Combatant[] = useMemo(() => {
    const list =
      userRole === 'admin'
        ? otherCommunityCombatants
        : [myCombatant, ...otherCommunityCombatants];
    return list.sort((a, b) => b.exp - a.exp);
  }, [userRole, myCombatant, otherCommunityCombatants]);

  // 4. Tách Top 1-3 và Danh sách Hạng 4-50 (useMemo)
  const podiumPlayers: Combatant[] = useMemo(() => {
    return allCombatants.slice(0, 3);
  }, [allCombatants]);

  const listPlayers: Combatant[] = useMemo(() => {
    return allCombatants.slice(3);
  }, [allCombatants]);

  // 5. Thống kê hạng của chính mình & đối thủ liền kề (useMemo)
  const myRankStats = useMemo(() => {
    if (userRole === 'admin') {
      return { currentRank: null, targetRival: null, diffExp: 0, isTop1: false };
    }
    const idx = allCombatants.findIndex((c) => c.isPlayer);
    if (idx === -1) {
      return { currentRank: null, targetRival: null, diffExp: 0, isTop1: false };
    }
    const currentRank = idx + 1;
    const isTop1 = currentRank === 1;
    const targetRival = isTop1 ? null : allCombatants[idx - 1];
    const diffExp = targetRival
      ? Math.max(1, targetRival.exp - (myCombatant.exp || 0) + 1)
      : 0;

    return { currentRank, targetRival, diffExp, isTop1 };
  }, [allCombatants, userRole, myCombatant.exp]);

  // Bậc Rank hiện tại của người dùng
  const myRankIdx = getRankIndexByExp(typeof exp === 'number' ? exp : 0);
  const myTier = RANK_TIERS[myRankIdx];

  const handleSelectHunter = (c: Combatant, rankPos: number) => {
    playSound('ui_click');
    openRivalModal({
      id: c.id,
      name: c.name,
      avatarUrl: isAvatarUrl(c.avatar) ? c.avatar : null,
      coverUrl: c.coverUrl,
      cover_url: c.cover_url || c.coverUrl,
      exp: c.exp,
      streak: c.streak,
      completedTasks: c.completedTasks,
      equippedTitle: c.equippedTitle || c.title,
      stars: c.stars,
      rankPos,
      isPlayer: c.isPlayer,
    });
  };

  const handleScrollToMyRank = () => {
    playSound('ui_click');
    const el = document.getElementById('my-rank-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightMyCard(true);
      setTimeout(() => setHighlightMyCard(false), 1500);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 1. Thẻ Độc Tôn Cho Hạng #1 (Sovereign Hero Card)
  const renderTop1HeroCard = (c: Combatant | undefined) => {
    if (!c) {
      return (
        <div className="w-full rounded-2xl border-2 border-dashed border-fq-line bg-fq-surface/60 p-6 flex flex-col items-center justify-center text-center text-fq-ink-2">
          <div className="w-10 h-10 rounded-full border border-fq-line-2 flex items-center justify-center text-sm font-bold mb-1.5 text-fq-gold">
            #1
          </div>
          <span className="text-xs">Đang chờ Thợ Săn chiếm cứ Ngai Vàng</span>
        </div>
      );
    }

    const rankIdx = getRankIndexByExp(c.exp);
    const tier = RANK_TIERS[rankIdx];
    const isPlayer = c.isPlayer;
    const coverImage = '/assets/leaderboard/top1_podium_bg.jpg';

    return (
      <div
        id={isPlayer ? 'my-rank-card' : undefined}
        onClick={() => handleSelectHunter(c, 1)}
        className={`relative overflow-hidden rounded-2xl border border-amber-400/50 bg-[#11212D] p-4 sm:p-6 cursor-pointer group shadow-[0_12px_40px_rgba(245,158,11,0.12)] hover:border-amber-400/80 transition-all ${isPlayer && highlightMyCard ? 'ring-2 ring-amber-300 scale-[1.01]' : ''
          }`}
      >
        {/* 4 Đinh Tán Kim Loại 4 Góc Trong Thẻ */}
        <div className="absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-amber-300/40 pointer-events-none" />
        <div className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-amber-300/40 pointer-events-none" />
        <div className="absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-amber-300/40 pointer-events-none" />
        <div className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-amber-300/40 pointer-events-none" />

        {/* Ảnh Bìa Rồng Đỏ Phủ Toàn Thẻ */}
        <img
          src={coverImage}
          alt={c.name}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40 group-hover:scale-[1.02] transition-transform duration-500 pointer-events-none select-none"
          loading="lazy"
        />

        {/* Lớp Gradient Chuyển Sắc Từ Tối Sâu Sang Ánh Vàng Trầm */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#06141B] via-[#06141B]/85 to-amber-500/15 pointer-events-none" />

        {/* Dải Ánh Sáng Vàng Mảnh Lướt Chậm Chu Kỳ 5s */}
        <motion.div
          animate={{ x: ['-100%', '250%'] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/10 to-transparent -skew-x-12 pointer-events-none"
        />

        {/* Bố Cục Nội Dung Thẻ Top 1 (Mobile Responsive) */}
        <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          {/* Cụm Trái + Cụm Giữa */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            {/* Avatar & Huy Hiệu #1 */}
            <div
              className="fq-lb-stagger relative shrink-0"
              style={{ '--d': '0s' } as React.CSSProperties}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 min-w-[64px] min-h-[64px] rounded-full ring-2 ring-amber-400/80 shadow-[0_0_25px_rgba(245,158,11,0.3)] bg-[#06141B] flex items-center justify-center shrink-0 aspect-square overflow-hidden">
                {isAvatarUrl(c.avatar) ? (
                  <img
                    src={c.avatar}
                    alt={c.name}
                    className="w-full h-full object-cover rounded-full aspect-square"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-xl sm:text-2xl md:text-3xl font-black text-amber-300">
                    {(c.name || 'T').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Huy hiệu Bậc Rank góc trên bên trái */}
              <div className="absolute -top-1 -left-1 w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rounded-full bg-[#06141B] border border-amber-400/80 p-0.5 flex items-center justify-center shadow-md z-20 shrink-0">
                <img
                  src={tier.iconUrl}
                  alt={tier.name}
                  className="w-full h-full object-contain [image-rendering:pixelated]"
                />
              </div>

              {/* Huy hiệu Kim Cương Vàng #1 ở đáy avatar */}
              <div className="absolute -bottom-1.5 sm:-bottom-2.5 left-1/2 -translate-x-1/2 w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 rotate-45 bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 border border-amber-200 flex items-center justify-center shadow-lg z-20 shrink-0">
                <span className="-rotate-45 font-black text-[10px] sm:text-xs text-[#06141B]">
                  #1
                </span>
              </div>
            </div>

            {/* Cụm Giữa: Danh Tính & Chỉ Số Thực Lực */}
            <div className="min-w-0 flex-1">
              <div
                className="fq-lb-stagger"
                style={{ '--d': '0s' } as React.CSSProperties}
              >
                <div className="text-[9px] sm:text-[10px] font-bold tracking-widest text-amber-400/90 uppercase mb-0.5 sm:mb-1 flex items-center gap-1 truncate">
                  <span>👑 ĐƯƠNG KIM VÔ ĐỊCH ĐẤU TRƯỜNG</span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <h3 className="text-base sm:text-xl md:text-2xl font-black text-[#CCD0CF] truncate group-hover:text-white transition max-w-[130px] sm:max-w-none">
                    {c.name}
                  </h3>
                  {isPlayer && (
                    <span className="px-1.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black bg-amber-400 text-[#06141B] shadow shrink-0">
                      BẠN
                    </span>
                  )}
                  {c.title && (
                    <span className="text-[10px] sm:text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0">
                      {renderTitlePill(c.title, true)}
                    </span>
                  )}
                </div>
              </div>

              {/* Dải Chỉ Số Thực Lực */}
              <div
                className="fq-lb-stagger flex flex-wrap items-center gap-2 sm:gap-4 mt-1 sm:mt-1.5 text-[11px] sm:text-xs md:text-sm text-[#9BA8AB]"
                style={{ '--d': '0.08s' } as React.CSSProperties}
              >
                <span className="inline-flex items-center gap-1">
                  🔥 Chuỗi: <strong className="text-[#CCD0CF] font-bold">{c.streak || 0}N</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  ⚔️ Đã xong: <strong className="text-[#CCD0CF] font-bold">{c.completedTasks || 0} NV</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Cụm Phải: Khung Điểm EXP */}
          <div
            className="fq-lb-stagger w-full sm:w-auto px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#06141B]/90 border border-amber-400/40 flex sm:flex-col items-center sm:items-end justify-between shrink-0 shadow-inner backdrop-blur-sm"
            style={{ '--d': '0.14s' } as React.CSSProperties}
          >
            <span className="text-[9px] sm:text-[10px] text-[#9BA8AB] font-bold tracking-wider uppercase">
              TỔNG ĐIỂM EXP
            </span>
            <span className="text-sm sm:text-lg md:text-xl font-black text-amber-300 font-mono tracking-tight sm:mt-0.5">
              ✨ {c.exp.toLocaleString('vi-VN')} <span className="text-[10px] sm:text-xs font-normal opacity-80">EXP</span>
            </span>
          </div>
        </div>
      </div>
    );
  };

  // 2. Thẻ Cận Vệ Cho Hạng #2 & Hạng #3 (Side-by-Side Metallic Trim Cards)
  const renderGuardCard = (c: Combatant | undefined, rankPos: 2 | 3) => {
    const isRank2 = rankPos === 2;
    const borderTrimClass = isRank2 ? 'border-l-4 border-l-slate-300' : 'border-l-4 border-l-amber-600';
    const bgGradientClass = isRank2
      ? 'bg-gradient-to-r from-slate-300/10 via-[#11212D] to-[#11212D]'
      : 'bg-gradient-to-r from-amber-700/12 via-[#11212D] to-[#11212D]';
    const ringClass = isRank2
      ? 'ring-2 ring-slate-300/70 shadow-[0_0_15px_rgba(204,208,207,0.25)]'
      : 'ring-2 ring-amber-600/70 shadow-[0_0_15px_rgba(217,119,6,0.25)]';
    const diamondBadgeClass = isRank2
      ? 'bg-gradient-to-br from-slate-100 to-slate-400 border border-white text-[#06141B]'
      : 'bg-gradient-to-br from-amber-600 to-amber-900 border border-amber-400 text-white';
    const expTextClass = isRank2 ? 'text-slate-200' : 'text-amber-400';
    const defaultCover = isRank2 ? '/assets/leaderboard/top2_podium_bg.jpg' : '/assets/leaderboard/top3_podium_bg.jpg';

    if (!c) {
      return (
        <div className={`relative overflow-hidden rounded-2xl bg-fq-surface/70 border border-fq-line ${borderTrimClass} p-4 flex items-center justify-center text-center text-fq-ink-2 min-h-[96px]`}>
          <span className="text-xs">Đang chờ Hạng #{rankPos}</span>
        </div>
      );
    }

    const rankIdx = getRankIndexByExp(c.exp);
    const tier = RANK_TIERS[rankIdx];
    const isPlayer = c.isPlayer;
    const coverImage = defaultCover;

    return (
      <div
        id={isPlayer ? 'my-rank-card' : undefined}
        onClick={() => handleSelectHunter(c, rankPos)}
        className={`relative overflow-hidden rounded-2xl bg-[#11212D] border border-[#253745] hover:border-[#4A5C6A] ${borderTrimClass} ${bgGradientClass} p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer transition-all group ${isPlayer && highlightMyCard ? 'ring-2 ring-[#CCD0CF] scale-[1.01]' : ''
          }`}
      >
        {/* 4 Đinh Tán Kim Loại 4 Góc Trong Thẻ */}
        <div className={`absolute top-2 left-2 w-1.5 h-1.5 rounded-full ${isRank2 ? 'bg-slate-300/40' : 'bg-amber-600/40'} pointer-events-none`} />
        <div className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${isRank2 ? 'bg-slate-300/40' : 'bg-amber-600/40'} pointer-events-none`} />
        <div className={`absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full ${isRank2 ? 'bg-slate-300/40' : 'bg-amber-600/40'} pointer-events-none`} />
        <div className={`absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full ${isRank2 ? 'bg-slate-300/40' : 'bg-amber-600/40'} pointer-events-none`} />

        {/* Ảnh Nền Phủ Toàn Thẻ (Full Bleed) Giống Top 1 */}
        <img
          src={coverImage}
          alt={c.name}
          className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-[1.02] transition-transform duration-500 pointer-events-none select-none"
          loading="lazy"
        />

        {/* Lớp Gradient Chuyển Sắc Từ Tối Sâu Sang Tông Ám Của Hạng */}
        <div
          className={`absolute inset-0 ${isRank2
              ? 'bg-gradient-to-r from-[#06141B] via-[#06141B]/85 to-slate-300/10'
              : 'bg-gradient-to-r from-[#06141B] via-[#06141B]/85 to-amber-700/15'
            } pointer-events-none`}
        />

        {/* Dải Ánh Sáng Mảnh Lướt Chậm Chu Kỳ 5s */}
        <motion.div
          animate={{ x: ['-100%', '250%'] }}
          transition={{ duration: isRank2 ? 5.5 : 5.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: isRank2 ? 1.5 : 2 }}
          className={`absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent ${isRank2 ? 'via-slate-100/10' : 'via-amber-500/10'
            } to-transparent -skew-x-12 pointer-events-none`}
        />

        {/* Trái: Avatar & Huy hiệu + Thông tin người chơi (Mobile Responsive) */}
        <div className="relative z-10 flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {/* Avatar with Badges */}
          <div className="relative shrink-0">
            <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full overflow-hidden ${ringClass} bg-[#06141B] flex items-center justify-center shrink-0 aspect-square`}>
              {isAvatarUrl(c.avatar) ? (
                <img
                  src={c.avatar}
                  alt={c.name}
                  className="w-full h-full object-cover rounded-full aspect-square"
                  loading="lazy"
                />
              ) : (
                <span className="text-lg sm:text-xl md:text-2xl font-black text-slate-300">
                  {(c.name || 'T').charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            {/* Rank tier icon badge */}
            <div className="absolute -top-1 -left-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#06141B] border border-[#4A5C6A] p-0.5 flex items-center justify-center shadow z-10 shrink-0">
              <img
                src={tier.iconUrl}
                alt={tier.name}
                className="w-full h-full object-contain [image-rendering:pixelated]"
              />
            </div>

            {/* Diamond badge #2 / #3 */}
            <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 sm:w-5 sm:h-5 rotate-45 ${diamondBadgeClass} flex items-center justify-center shadow z-10 shrink-0`}>
              <span className="-rotate-45 font-black text-[9px] sm:text-[10px]">
                #{rankPos}
              </span>
            </div>
          </div>

          {/* Tên Thợ Săn, Danh Hiệu & Chỉ Số Rút Gọn */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="text-xs sm:text-sm md:text-base font-extrabold text-[#CCD0CF] truncate group-hover:text-white transition max-w-[110px] sm:max-w-none">
                {c.name}
              </h4>
              {isPlayer && (
                <span className="px-1.5 py-0.5 rounded-full text-[8px] font-black bg-slate-300 text-[#06141B] shrink-0">
                  BẠN
                </span>
              )}
            </div>

            <div className="text-[10px] sm:text-xs text-[#9BA8AB] truncate mt-0.5">
              {renderTitlePill(c.title, true)}
            </div>

            <div className="text-[10px] sm:text-[11px] md:text-xs text-[#9BA8AB] mt-0.5 truncate">
              ⚔️ {c.completedTasks || 0} NV • 🔥 {c.streak || 0}N
            </div>
          </div>
        </div>

        {/* Phải: Khung Điểm EXP Gọn Gàng */}
        <div className="relative z-10 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#06141B]/90 border border-[#253745] shrink-0 text-right shadow-inner backdrop-blur-sm">
          <span className="text-[9px] text-[#9BA8AB] font-bold block uppercase tracking-wider">
            EXP
          </span>
          <span className={`text-xs sm:text-sm font-extrabold font-mono ${expTextClass}`}>
            ✨ {c.exp.toLocaleString('vi-VN')}
          </span>
        </div>
      </div>
    );
  };



  const showInitialListSkeleton = isLoading && listPlayers.length === 0;
  const displayRows: Array<Combatant | null> = showInitialListSkeleton
    ? [null, null, null, null, null]
    : listPlayers;

  return (
    <div className={`fq-lb-wrap space-y-4 ${isLoading ? 'is-loading' : ''}`}>
      {/* Helper Banner */}
      <div className="flex items-center justify-between text-xs text-fq-ink-2 px-1 gap-2">
        <span className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400 shrink-0" />
          <span className="text-[11px] sm:text-xs truncate">Bấm vào Thợ Săn để xem hồ sơ & so sánh</span>
        </span>
        {lastRefreshed && (
          <span className="text-[10px] sm:text-[11px] font-mono text-fq-ink-3 shrink-0 hidden xs:inline">
            Cập nhật: {lastRefreshed}
          </span>
        )}
      </div>

      {/* Ngai Vàng Độc Tôn (Sovereign Throne Layout: Top 1 Hero Banner & Top 2-3 Guards) */}
      <div className="space-y-3.5 mb-6">
        {/* Tầng 1: Đỉnh Ngai Vàng (Top 1) — Chồng lớp zero layout shift */}
        <div
          className="fq-lb-slot"
          style={{ '--d': '0s' } as React.CSSProperties}
        >
          <div className="fq-lb-real">{renderTop1HeroCard(podiumPlayers[0])}</div>
          <div className="fq-lb-sk">
            <Top1Skeleton />
          </div>
        </div>

        {/* Tầng 2: Hai Cận Vệ (Top 2 & Top 3) — Staggered reveal 0.1s & 0.16s */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div
            className="fq-lb-slot"
            style={{ '--d': '0.1s' } as React.CSSProperties}
          >
            <div className="fq-lb-real">{renderGuardCard(podiumPlayers[1], 2)}</div>
            <div className="fq-lb-sk">
              <GuardSkeleton rankPos={2} />
            </div>
          </div>

          <div
            className="fq-lb-slot"
            style={{ '--d': '0.16s' } as React.CSSProperties}
          >
            <div className="fq-lb-real">{renderGuardCard(podiumPlayers[2], 3)}</div>
            <div className="fq-lb-sk">
              <GuardSkeleton rankPos={3} />
            </div>
          </div>
        </div>
      </div>

      {/* Danh Sách Thợ Săn Hạng #4 Trở Đi (RPG Rank Cards) */}
      <div className="space-y-2.5 pb-36 sm:pb-40 md:pb-6">
        <div className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-fq-ink-2 flex items-center justify-between">
          <span>Hạng 4 – 50 • Đấu Thủ Trực Tiếp</span>
          <span>Điểm EXP</span>
        </div>

        {displayRows.length === 0 ? (
          <div className="rounded-2xl p-6 bg-fq-surface border border-fq-line text-center text-xs text-fq-ink-2">
            Chưa có thêm Thợ Săn nào khác ngoài Bục Top 3. Hãy mời bạn bè tham gia Đấu Trường!
          </div>
        ) : (
          displayRows.map((c, idx) => {
            const rankPos = idx + 4;
            const slotDelay = `calc(0.2s + ${Math.min(idx, 8)} * 0.04s)`;

            if (!c) {
              return (
                <div
                  key={`rank-slot-${idx}`}
                  className="fq-lb-slot"
                  style={{ '--d': slotDelay } as React.CSSProperties}
                >
                  <div className="fq-lb-real">
                    <div className="min-h-[58px] sm:min-h-[70px]" aria-hidden="true" />
                  </div>
                  <div className="fq-lb-sk">
                    <RowSkeleton />
                  </div>
                </div>
              );
            }

            const rankIdx = getRankIndexByExp(c.exp);
            const tier = RANK_TIERS[rankIdx];
            const isUser = c.isPlayer;

            return (
              <div
                key={`rank-slot-${idx}`}
                className="fq-lb-slot"
                style={{ '--d': slotDelay } as React.CSSProperties}
              >
                <div className="fq-lb-real">
                  <div
                    id={isUser ? 'my-rank-card' : undefined}
                    onClick={() => handleSelectHunter(c, rankPos)}
                    className={`bg-fq-surface hover:bg-fq-surface-2 border rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 transition-all cursor-pointer group shadow-sm ${
                      isUser
                        ? `border-fq-gold/60 bg-fq-surface-2 ring-1 ring-fq-gold/35 ${
                            highlightMyCard ? 'ring-2 ring-fq-gold scale-[1.01]' : ''
                          }`
                        : 'border-fq-line hover:border-fq-line-2'
                    }`}
                  >
                    {/* Left: Rank pos + Avatar + Name + Title */}
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                      <div className="w-7 sm:w-10 text-center text-sm sm:text-lg font-extrabold text-fq-ink-2 shrink-0 font-mono">
                        #{rankPos}
                      </div>

                      <div className="relative shrink-0">
                        <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-fq-line-2 bg-fq-page flex items-center justify-center">
                          {isAvatarUrl(c.avatar) ? (
                            <img
                              src={c.avatar}
                              alt={c.name}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <span className="text-base sm:text-xl font-black text-fq-ink">
                              {(c.name || 'T').charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        {/* Rank tier icon badge on top-left of avatar */}
                        <div className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-fq-surface border border-fq-line-2 p-0.5 flex items-center justify-center shadow z-10">
                          <img
                            src={tier.iconUrl}
                            alt={tier.name}
                            className="w-full h-full object-contain [image-rendering:pixelated]"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-fq-ink truncate max-w-[130px] sm:max-w-none transition">
                            {c.name}
                          </span>
                          {isUser && (
                            <span className="px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-full text-[8px] sm:text-[9px] font-black bg-sky-600 dark:bg-cyan-400 text-white dark:text-[#06141B]">
                              BẠN
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5">{renderTitlePill(c.title)}</div>
                      </div>
                    </div>

                    {/* Right: Tier Badge (Desktop only) + EXP frame */}
                    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                      <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-fq-line bg-fq-page text-xs font-semibold text-fq-ink">
                        <img
                          src={tier.iconUrl}
                          alt={tier.name}
                          className="w-4 h-4 object-contain [image-rendering:pixelated]"
                        />
                        <span>{tier.name}</span>
                      </div>

                      <div className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-fq-page border border-fq-line text-right">
                        <span className="text-xs sm:text-sm font-extrabold text-fq-ink font-mono">
                          ✨ {c.exp.toLocaleString('vi-VN')}
                        </span>
                        <span className="text-[10px] text-fq-ink-2 ml-1 hidden xs:inline">
                          EXP
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="fq-lb-sk">
                  <RowSkeleton />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Thanh "HẠNG CỦA BẠN" Ghim Cố Định Ở Đáy (Sticky My Rank Bar) — Chồng lớp chuẩn #439 */}
      <div
        className="fq-lb-slot fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px)+8px)] inset-x-2.5 sm:inset-x-4 md:sticky md:bottom-3 md:inset-x-auto md:w-full z-30 max-w-7xl mx-auto"
        style={{ '--d': '0.12s' } as React.CSSProperties}
      >
        <div className="fq-lb-real">
          <div
            onClick={handleScrollToMyRank}
            title="Bấm để cuộn đến vị trí của bạn trên BXH"
            className="bg-fq-surface/95 backdrop-blur-md border-2 border-fq-line-2 hover:border-fq-gold rounded-2xl px-3 sm:px-5 py-2 sm:py-2.5 shadow-[0_-10px_28px_var(--fq-shadow)] flex items-center justify-between gap-2.5 sm:gap-3 transition-all cursor-pointer group select-none w-full"
          >
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          {/* Cụm 1: Ô Hạng vuông bo góc + Avatar thật */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="min-w-[50px] md:min-w-[58px] h-10 md:h-12 rounded-xl bg-fq-page border border-fq-line flex flex-col items-center justify-center shrink-0 shadow-inner px-1">
              <span className="text-[8px] md:text-[9px] font-extrabold text-fq-ink-2 uppercase tracking-wider leading-tight">
                HẠNG
              </span>
              <span className="text-xs md:text-base font-black text-fq-ink font-mono leading-tight">
                {myRankStats.currentRank ? `#${myRankStats.currentRank}` : '#--'}
              </span>
            </div>

            <div className="relative shrink-0">
              <div className="w-9 h-9 md:w-11 md:h-11 rounded-full ring-2 ring-fq-line-2 group-hover:ring-fq-gold transition overflow-hidden shrink-0 bg-fq-surface-2 flex items-center justify-center aspect-square">
                {isAvatarUrl(avatarUrl) ? (
                  <img
                    src={avatarUrl!}
                    alt={playerName}
                    className="w-full h-full object-cover rounded-full aspect-square"
                  />
                ) : (
                  <span className="text-xs sm:text-base font-black text-fq-ink">
                    {(playerName || 'T').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              {/* Badge icon bậc Rank nhỏ ở góc trên bên trái avatar */}
              <div className="absolute -top-1 -left-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-fq-surface border border-fq-line-2 p-0.5 flex items-center justify-center z-10 shadow">
                <img
                  src={myTier.iconUrl}
                  alt={myTier.name}
                  className="w-full h-full object-contain [image-rendering:pixelated]"
                />
              </div>
            </div>
          </div>

          {/* Cụm 2: Tên & Thanh Tiến Độ Vượt Cấp */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="truncate max-w-[110px] sm:max-w-[220px] font-bold text-fq-ink text-xs sm:text-sm">
                {playerName}
              </span>
              <span className="px-1.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black bg-fq-surface-2 text-fq-ink border border-fq-line shrink-0">
                Bạn
              </span>
            </div>

            <div className="text-[10px] sm:text-[11px] truncate mt-0.5">
              {userRole === 'admin' ? (
                <span className="text-fq-gold font-semibold">
                  🛡️ Quản Trị Viên (Ẩn khỏi BXH)
                </span>
              ) : myRankStats.isTop1 ? (
                <span className="text-fq-gold font-extrabold flex items-center gap-1">
                  👑 Đang giữ ngôi vương Đấu Trường (#1)
                </span>
              ) : myRankStats.targetRival ? (
                <div className="min-w-0">
                  <div className="text-fq-ink-2 truncate">
                    ⚔️ Thiếu <strong className="text-sky-700 dark:text-cyan-400 font-extrabold">+{myRankStats.diffExp.toLocaleString('vi-VN')} EXP</strong> vượt{' '}
                    <strong className="text-fq-ink font-bold">{myRankStats.targetRival.name}</strong>{' '}
                    (#{myRankStats.currentRank! - 1})
                  </div>
                  {/* Thanh tiến độ siêu mảnh */}
                  <div className="h-1 w-24 sm:w-44 bg-fq-page rounded-full overflow-hidden mt-1 border border-fq-line">
                    <div
                      className="h-full bg-gradient-to-r from-sky-600 to-cyan-400 transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            5,
                            Math.round(
                              ((typeof exp === 'number' ? exp : 0) /
                                (myRankStats.targetRival.exp || 1)) *
                              100
                            )
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <span className="text-fq-ink-2">
                  Đấu trường đang chờ đón thử thách mới
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Cụm 3: Tổng EXP & Nút Cuộn Nhanh */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <div className="text-[8px] sm:text-[9px] font-extrabold text-fq-ink-2 uppercase tracking-wider">
              TỔNG EXP
            </div>
            <div className="text-xs sm:text-sm font-black font-mono text-sky-700 dark:text-cyan-300">
              ✨ {(typeof exp === 'number' ? exp : 0).toLocaleString('vi-VN')}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleScrollToMyRank();
            }}
            title="Cuộn tới vị trí của bạn"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fq-surface-2 group-hover:bg-[#0F1F29] group-hover:text-[#FCFBF8] dark:group-hover:bg-[#CCD0CF] dark:group-hover:text-[#06141B] text-fq-ink flex items-center justify-center transition shadow-sm cursor-pointer shrink-0"
          >
            <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
            </div>
          </div>
        </div>
        <div className="fq-lb-sk">
          <StickyBarSkeleton />
        </div>
      </div>
    </div>
  );
};
