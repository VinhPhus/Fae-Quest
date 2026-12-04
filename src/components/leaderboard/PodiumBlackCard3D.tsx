import React, { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { RANK_TIERS, getRankIndexByExp } from '../../constants/ranks';
import { getBlackCardRankTheme } from '../../utils/hunterArchetype';
import { playSound } from '../../utils/soundEngine';

export interface PodiumCombatant {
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

interface PodiumBlackCard3DProps {
  combatant?: PodiumCombatant;
  rankPos: 1 | 2 | 3;
  highlightMyCard?: boolean;
  onSelectHunter: (c: PodiumCombatant, rankPos: number) => void;
}

const isAvatarUrl = (avatar?: string | null): boolean => {
  return (
    typeof avatar === 'string' &&
    (avatar.startsWith('http') || avatar.startsWith('/') || avatar.startsWith('data:'))
  );
};

export const PodiumBlackCard3D: React.FC<PodiumBlackCard3DProps> = ({
  combatant,
  rankPos,
  highlightMyCard = false,
  onSelectHunter,
}) => {
  const isRank1 = rankPos === 1;
  const isRank2 = rankPos === 2;

  const [angle, setAngle] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [settledBackVisible, setSettledBackVisible] = useState<boolean>(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    startAngle: number;
    lastX: number;
    lastTime: number;
    vx: number;
    currentAngle: number;
    moved: boolean;
    cancelledByScroll: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startAngle: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    currentAngle: 0,
    moved: false,
    cancelledByScroll: false,
  });

  useEffect(() => {
    setAngle(0);
    setSettledBackVisible(false);
    dragRef.current.currentAngle = 0;
  }, [combatant?.id, rankPos]);

  const normAngle = ((angle % 360) + 360) % 360;
  const isBackVisible = normAngle > 90 && normAngle < 270;

  // Chốt chặn ẩn tuyệt đối mặt quay ra sau (tránh lỗi xuyên thấu trên WebKit/iOS)
  useEffect(() => {
    if (isDragging) {
      setSettledBackVisible(isBackVisible);
      return;
    }
    if (settledBackVisible === isBackVisible) return;
    const timer = window.setTimeout(() => {
      setSettledBackVisible(isBackVisible);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [isDragging, isBackVisible, settledBackVisible]);

  if (!combatant) {
    const emptyBorder = isRank1
      ? 'border-amber-400/50'
      : isRank2
        ? 'border-slate-300/35'
        : 'border-amber-600/35';
    return (
      <div
        className={`w-full aspect-[1.586/1] rounded-2xl border-2 border-dashed ${emptyBorder} bg-[#0B1922] p-5 flex flex-col items-center justify-center text-center text-[#9BA8AB]`}
      >
        <div
          className={`px-3 py-1 rounded-full text-xs font-black mb-2 border ${
            isRank1
              ? 'bg-amber-400/15 border-amber-400/45 text-[#FDE68A]'
              : isRank2
                ? 'bg-slate-200/10 border-slate-300/35 text-[#E2E8F0]'
                : 'bg-amber-700/15 border-amber-500/40 text-[#F6C6A5]'
          }`}
        >
          {isRank1 ? '👑 #1' : `#${rankPos}`}
        </div>
        <span className="text-xs font-medium">
          {isRank1
            ? 'Đang chờ Thợ Săn chiếm cứ Ngai Vàng'
            : `Đang chờ Thợ Săn Hạng #${rankPos}`}
        </span>
      </div>
    );
  }

  const showBackFace = isDragging ? isBackVisible : settledBackVisible;
  const rankIdx = getRankIndexByExp(combatant.exp);
  const currentTier = RANK_TIERS[rankIdx];
  const nextTier = rankIdx < RANK_TIERS.length - 1 ? RANK_TIERS[rankIdx + 1] : null;

  let progressPercent = 100;
  if (nextTier) {
    const span = nextTier.minExp - currentTier.minExp;
    const gained = combatant.exp - currentTier.minExp;
    progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  }

  const theme = getBlackCardRankTheme(currentTier.id);
  const isPlayer = combatant.isPlayer;
  const hunterCover = combatant.coverUrl || combatant.cover_url || null;

  const cardRankClass = isRank1 ? 'is-rank-1' : isRank2 ? 'is-rank-2' : 'is-rank-3';
  const chipToneClass = isRank1 ? 'is-gold' : isRank2 ? 'is-silver' : 'is-bronze';
  const rankPillClass = isRank1
    ? 'bg-amber-400/20 border-amber-300/65 text-[#FDE68A]'
    : isRank2
      ? 'bg-slate-200/15 border-slate-300/50 text-[#E2E8F0]'
      : 'bg-amber-700/25 border-amber-500/50 text-[#F6C6A5]';
  const avatarRingStyle = isRank1
    ? { border: '2px solid #F5B942', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.55)' }
    : isRank2
      ? { border: '2px solid #CBD5E1', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.55)' }
      : { border: '2px solid #D98A56', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.55)' };
  const expColorClass = isRank1
    ? 'text-[#FDE68A]'
    : isRank2
      ? 'text-[#F1F5F9]'
      : 'text-[#F6C6A5]';
  const titleAccentClass = isRank1
    ? 'text-[#F5B942]'
    : isRank2
      ? 'text-[#CBD5E1]'
      : 'text-[#E09F73]';
  const youBadgeClass = isRank1
    ? 'bg-[#F5B942] text-[#06141B]'
    : isRank2
      ? 'bg-[#E2E8F0] text-[#06141B]'
      : 'bg-[#E09F73] text-[#06141B]';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, [data-no-3d-drag="true"]')) return;

    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startAngle: angle,
      lastX: e.clientX,
      lastTime: now,
      vx: 0,
      currentAngle: angle,
      moved: false,
      cancelledByScroll: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || st.pointerId !== e.pointerId || st.cancelledByScroll) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (!st.moved) {
      // Nhường cuộn dọc tự nhiên cho thiết bị cảm ứng nếu người dùng vuốt dọc rõ ràng
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        st.cancelledByScroll = true;
        st.active = false;
        return;
      }
      if (Math.abs(dx) > 7) {
        st.moved = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Bỏ qua nếu trình duyệt không hỗ trợ capture
        }
      }
    }

    if (st.moved) {
      const now = performance.now();
      const dt = Math.max(8, now - st.lastTime);
      st.vx = ((e.clientX - st.lastX) / dt) * 16;
      st.lastX = e.clientX;
      st.lastTime = now;

      const nextAngle = st.startAngle + dx * 0.95;
      st.currentAngle = nextAngle;
      setAngle(nextAngle);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    const wasMoved = st.moved;
    const wasCancelledByScroll = st.cancelledByScroll;
    st.active = false;
    setIsDragging(false);

    if (wasCancelledByScroll || e.type === 'pointercancel') return;

    if (!wasMoved) {
      onSelectHunter(combatant, rankPos);
      return;
    }

    // Thả tay: tính quán tính vx * 8 để chốt vào bội số 180deg gần nhất
    const projected = st.currentAngle + st.vx * 8;
    const snapped = Math.round(projected / 180) * 180;
    st.currentAngle = snapped;
    setAngle(snapped);
    playSound('ui_click');
  };

  const handleFlipToggle = (e: React.MouseEvent | React.PointerEvent) => {
    e.stopPropagation();
    playSound('ui_click');
    const next = Math.round(angle / 180) * 180 + 180;
    dragRef.current.currentAngle = next;
    setAngle(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectHunter(combatant, rankPos);
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      const next = Math.round(angle / 180) * 180 + 180;
      dragRef.current.currentAngle = next;
      setAngle(next);
    }
  };

  const renderTop1Effects = () =>
    isRank1 ? (
      <>
        <div className="fq-podium-holo" aria-hidden="true" />
        <span
          className="fq-podium-sparkle"
          aria-hidden="true"
          style={{ top: '20%', right: '26%', animationDelay: '0s' }}
        />
        <span
          className="fq-podium-sparkle"
          aria-hidden="true"
          style={{ top: '58%', right: '14%', width: '3px', height: '3px', animationDelay: '1.1s' }}
        />
        <span
          className="fq-podium-sparkle"
          aria-hidden="true"
          style={{ bottom: '28%', left: '42%', width: '3px', height: '3px', animationDelay: '2.1s' }}
        />
        <span
          className="fq-podium-sparkle"
          aria-hidden="true"
          style={{ top: '34%', left: '54%', animationDelay: '2.9s' }}
        />
      </>
    ) : null;

  return (
    <div className="fq-podium-stage">
      <div
        id={isPlayer ? 'my-rank-card' : undefined}
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onKeyDown={handleKeyDown}
        aria-label={`Hắc Thẻ ${combatant.name}, hạng #${rankPos}. Kéo ngang để xoay 3D hoặc bấm để xem hồ sơ.`}
        className={`fq-podium-card3d ${isDragging ? 'is-dragging' : ''} ${
          isPlayer && highlightMyCard
            ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-fq-page rounded-2xl scale-[1.01]'
            : ''
        }`}
        style={{
          transform: `rotateX(var(--tilt)) rotateY(${angle}deg)`,
        }}
      >
        {/* ================= MẶT TRƯỚC HẮC THẺ ================= */}
        <div
          style={{ background: theme.bgGradient }}
          aria-hidden={showBackFace}
          className={`fq-podium-face fq-podium-front ${cardRankClass} p-3.5 sm:p-4 lg:p-3.5 xl:p-4 flex flex-col justify-between group ${
            showBackFace ? 'is-face-hidden' : ''
          }`}
        >
          {/* Lớp ảnh nền cá nhân (hoặc nền kim loại mặc định nếu chưa cài) */}
          {hunterCover ? (
            <>
              <img
                src={hunterCover}
                alt={combatant.name}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-75 pointer-events-none select-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/45 to-black/75 pointer-events-none" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/45 pointer-events-none" />
          )}

          {/* Vòng cung mảnh góc phải dưới chuẩn #052 */}
          <div className="fq-podium-arc" aria-hidden="true" />

          {/* CHỈ RIÊNG TOP #1: Vệt sáng holographic & hạt lấp lánh */}
          {renderTop1Effects()}

          {/* Hàng trên: Logo FaeQuest mini + Nhãn hạng | Pill bậc Rank + Nút Lật 3D */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-md bg-[#06141B] border border-white/20 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/logo.png"
                  alt="FaeQuest"
                  className="w-full h-full object-contain"
                />
              </div>
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-black tracking-wide leading-none shrink-0 ${rankPillClass}`}
              >
                {isRank1 ? '👑 #1' : `#${rankPos}`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                style={{
                  background: theme.badgeBg,
                  border: `1px solid ${theme.accentBorder}`,
                  color: theme.badgeText,
                }}
                className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black tracking-[0.08em] uppercase whitespace-nowrap"
              >
                {theme.tierLabel}
              </span>
              <button
                type="button"
                data-no-3d-drag="true"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={handleFlipToggle}
                title="Lật xem mặt sau Hắc Thẻ"
                aria-label="Lật xem mặt sau Hắc Thẻ"
                className="w-6 h-6 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 text-[#F4F0E8] hover:text-white flex items-center justify-center transition cursor-pointer active:scale-90 shrink-0"
              >
                <RotateCw className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Hàng giữa: Avatar + Chip kim loại | Tổng EXP nổi bật */}
          <div className="relative z-10 flex items-center justify-between gap-2 my-1">
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <div
                style={avatarRingStyle}
                className="w-10 h-10 sm:w-11 sm:h-11 lg:w-9 lg:h-9 xl:w-11 xl:h-11 rounded-full bg-[#06141B] flex items-center justify-center overflow-hidden shrink-0"
              >
                {isAvatarUrl(combatant.avatar) ? (
                  <img
                    src={combatant.avatar}
                    alt={combatant.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <span className="font-rpg text-sm sm:text-base font-black text-[#F4F0E8]">
                    {(combatant.name || 'T').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div
                className={`fq-podium-chip ${chipToneClass} lg:scale-90 xl:scale-100 origin-left`}
                aria-hidden="true"
              />
            </div>

            <div className="text-right min-w-0">
              <div className="text-[8.5px] sm:text-[9px] font-bold tracking-[0.12em] text-[#CBD5E1]/75 uppercase leading-none mb-1">
                TỔNG ĐIỂM EXP
              </div>
              <div
                className={`text-base sm:text-lg lg:text-base xl:text-lg font-black font-mono tabular-nums tracking-tight leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] ${expColorClass}`}
              >
                {combatant.exp.toLocaleString('vi-VN')}{' '}
                <span className="text-[10px] sm:text-[11px] font-extrabold opacity-85">
                  EXP
                </span>
              </div>
            </div>
          </div>

          {/* Hàng dưới: Danh hiệu + Tên + Badge BẠN | Chỉ số gọn */}
          <div className="relative z-10 flex items-end justify-between gap-2 min-w-0">
            <div className="min-w-0 flex-1">
              <div
                className={`text-[8.5px] sm:text-[9px] font-extrabold tracking-[0.09em] uppercase truncate leading-tight mb-0.5 ${titleAccentClass}`}
              >
                {combatant.title || 'Thợ Săn Đấu Trường'}
              </div>
              <div className="flex items-center gap-1.5 min-w-0">
                <h3 className="font-rpg text-xs sm:text-sm lg:text-[13px] xl:text-sm font-black tracking-[0.04em] text-white uppercase truncate leading-tight">
                  {combatant.name}
                </h3>
                {isPlayer && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[8px] font-black leading-none shrink-0 shadow ${youBadgeClass}`}
                  >
                    BẠN
                  </span>
                )}
              </div>
            </div>

            <div className="text-[10px] sm:text-[11px] lg:text-[10px] xl:text-[11px] font-bold text-[#E2E8F0]/90 tabular-nums whitespace-nowrap shrink-0">
              🔥 <span className="lg:hidden xl:inline">Chuỗi </span>
              {combatant.streak || 0}N • ⚔️ {combatant.completedTasks || 0} NV
            </div>
          </div>
        </div>

        {/* ================= MẶT SAU HẮC THẺ (CHIẾN TÍCH ĐẤU TRƯỜNG) ================= */}
        <div
          style={{ background: theme.backGradient }}
          aria-hidden={!showBackFace}
          className={`fq-podium-face fq-podium-back ${cardRankClass} py-3 sm:py-3.5 flex flex-col justify-between ${
            !showBackFace ? 'is-face-hidden' : ''
          }`}
        >
          {/* Chỉ Top #1 có hào quang & vệt holographic ở mặt sau */}
          {renderTop1Effects()}

          {/* Dải từ kim loại chuẩn #052 + nút lật lại mặt trước */}
          <div className="fq-podium-strip relative z-10 px-3 flex items-center justify-between gap-2">
            <span className="truncate">
              KỶ LUẬT THÉP • ĐẤU TRƯỜNG FAEQUEST • #{rankPos}
            </span>
            <button
              type="button"
              data-no-3d-drag="true"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleFlipToggle}
              title="Lật về mặt trước"
              aria-label="Lật về mặt trước"
              className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#F4F0E8] flex items-center justify-center transition cursor-pointer active:scale-90 shrink-0"
            >
              <RotateCw className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Giữa: Tiến Trình Rank + Ô Hạng & Sao CVC */}
          <div className="relative z-10 px-3.5 sm:px-4 flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1 rounded-xl px-2.5 py-2 bg-[#06141B]/75 border border-white/10">
              <div className="flex items-center justify-between gap-1.5 mb-1.5 min-w-0">
                <span className="text-[9.5px] sm:text-[10px] font-extrabold text-[#F4F0E8] truncate">
                  {currentTier.name} {nextTier ? `➔ ${nextTier.name}` : '• Đỉnh Cao'}
                </span>
                <span
                  className="text-[9.5px] sm:text-[10px] font-bold tabular-nums shrink-0"
                  style={{ color: theme.badgeText }}
                >
                  {combatant.exp.toLocaleString('vi-VN')}/
                  {nextTier ? nextTier.minExp.toLocaleString('vi-VN') : 'MAX'}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{
                    width: `${progressPercent}%`,
                    height: '100%',
                    borderRadius: '999px',
                    background: theme.progressGlow,
                  }}
                />
              </div>
            </div>

            <div
              className="flex-none shrink-0 min-w-[48px] px-2 py-1.5 rounded-xl text-[#17120A] flex flex-col items-center justify-center shadow-md"
              style={{
                background: 'linear-gradient(145deg, #F6EEDB 0%, #DFCFA8 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 6px 14px rgba(0, 0, 0, 0.4)',
              }}
            >
              <span className="text-xs font-black tabular-nums leading-tight">
                #{rankPos}
              </span>
              <span className="text-[9.5px] font-extrabold text-[#854D0E] tabular-nums leading-tight">
                ★{combatant.stars || 0}
              </span>
            </div>
          </div>

          {/* Đáy: 3 ô Chiến Tích gọn (giống hệt .u052-perk) */}
          <div className="relative z-10 px-3.5 sm:px-4 grid grid-cols-3 gap-1.5 sm:gap-2">
            <div className="rounded-[10px] px-1.5 py-1.5 bg-[#06141B]/72 border border-white/10 text-center min-w-0">
              <div
                className="text-xs sm:text-[13px] font-black tabular-nums leading-tight truncate"
                style={{ color: theme.badgeText }}
              >
                {combatant.streak || 0}N
              </div>
              <div className="text-[8.5px] sm:text-[9.5px] font-bold text-[#9BA8AB] mt-0.5 truncate">
                Chuỗi Kỷ Luật
              </div>
            </div>

            <div className="rounded-[10px] px-1.5 py-1.5 bg-[#06141B]/72 border border-white/10 text-center min-w-0">
              <div className="text-xs sm:text-[13px] font-black tabular-nums leading-tight text-[#6EE7B7] truncate">
                {(combatant.completedTasks || 0).toLocaleString('vi-VN')}
              </div>
              <div className="text-[8.5px] sm:text-[9.5px] font-bold text-[#9BA8AB] mt-0.5 truncate">
                Lệnh Đã Xong
              </div>
            </div>

            <div className="rounded-[10px] px-1.5 py-1.5 bg-[#06141B]/72 border border-white/10 text-center min-w-0">
              <div className="text-xs sm:text-[13px] font-black tabular-nums leading-tight text-white truncate">
                {combatant.exp.toLocaleString('vi-VN')}
              </div>
              <div className="text-[8.5px] sm:text-[9.5px] font-bold text-[#9BA8AB] mt-0.5 truncate">
                Tổng EXP
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
