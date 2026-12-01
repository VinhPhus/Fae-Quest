import React, { useRef, useState } from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { RANK_TIERS, getRankIndexByExp } from '../../constants/ranks';
import { resolveTitleObject } from '../../constants/systemQuests';
import {
  CLOUDINARY_UPLOAD_PRESET,
  CLOUDINARY_UPLOAD_URL,
} from '../../constants/cloudinary';
import { compressImageToDataUrl } from '../../utils/imageCompressor';
import { CoinIcon } from '../ui/CoinIcon';
import {
  Sparkles,
  CheckCircle,
  Flame,
  Star,
  Trophy,
  ChevronRight,
  Scroll,
  Camera,
  Loader2,
  Shield,
} from 'lucide-react';

export const PlayerStatusCard: React.FC = () => {
  const {
    playerName,
    avatarUrl,
    setAvatarUrl,
    exp,
    coins,
    completedTotal,
    streakDays,
    hunterId,
    communityProfiles,
    equippedTitleId,
    setActiveTab,
    setRoadmapOpen,
    setOathOpen,
    addToast,
  } = useFaeQuestStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const currentIdx = getRankIndexByExp(exp);
  const currentTier = RANK_TIERS[currentIdx];
  const nextTier = currentIdx < RANK_TIERS.length - 1 ? RANK_TIERS[currentIdx + 1] : null;

  // Calculate progress
  let progressPercent = 100;
  let expNeeded = 0;
  if (nextTier) {
    const span = nextTier.minExp - currentTier.minExp;
    const gainedInTier = exp - currentTier.minExp;
    progressPercent = Math.min(100, Math.max(3, Math.round((gainedInTier / span) * 100)));
    expNeeded = nextTier.minExp - exp;
  }

  // Calculate player position in real leaderboard
  const allCombatants = [
    { id: hunterId, name: playerName, exp: typeof exp === 'number' ? exp : 0, isPlayer: true },
    ...(communityProfiles || [])
      .filter((p) => p.id !== hunterId && p.role !== 'admin')
      .map((p) => ({ id: p.id, name: p.username, exp: typeof p.exp === 'number' ? p.exp : 0, isPlayer: false })),
  ].sort((a, b) => b.exp - a.exp);
  const playerRankPos = allCombatants.findIndex((c) => c.isPlayer) + 1;

  // First letter of player name for Dark Fantasy default avatar
  const initialLetter = playerName.trim().charAt(0).toUpperCase() || 'F';

  // Handle Cloudinary upload with automatic smart local fallback
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so re-selecting same file triggers onChange
    e.target.value = '';

    // Client-side validation: Max 5MB
    if (file.size > 5 * 1024 * 1024) {
      addToast('Dung lượng ảnh tối đa 5MB. Vui lòng chọn ảnh nhỏ hơn!', 'error');
      return;
    }

    // Client-side validation: Image types only
    if (!file.type.startsWith('image/')) {
      addToast('Định dạng không hợp lệ. Vui lòng chọn file hình ảnh!', 'error');
      return;
    }

    try {
      setIsUploading(true);
      addToast('Đang tối ưu và tải ảnh đại diện...', 'info');

      // 1. Tối ưu nén ảnh cục bộ trước (đảm bảo avatar luôn hoạt động 100%)
      const localDataUrl = await compressImageToDataUrl(file).catch(() => null);

      // 2. Thử tải lên Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        const errMsg = errJson?.error?.message || `Lỗi HTTP ${response.status}`;
        console.warn('Cloudinary upload warning:', errMsg);

        // Fallback: Nếu Cloudinary chưa tạo preset faequest_avatars, tự động lưu ảnh cục bộ
        if (localDataUrl) {
          setAvatarUrl(localDataUrl);
          addToast(
            'Đã lưu ảnh đại diện trực tiếp trên trình duyệt!',
            'info'
          );
        } else {
          addToast('Không thể tải ảnh lên kho lưu trữ. Vui lòng thử lại!', 'error');
        }
        return;
      }

      const data = await response.json();
      if (data.secure_url) {
        setAvatarUrl(data.secure_url);
        addToast('Cập nhật ảnh đại diện thành công!', 'success');
      } else if (localDataUrl) {
        setAvatarUrl(localDataUrl);
        addToast('Đã lưu ảnh đại diện vào hệ thống!', 'success');
      }
    } catch (err) {
      console.warn('Cloudinary network fallback:', err);
      // Fallback khi không kết nối được Cloudinary
      try {
        const localDataUrl = await compressImageToDataUrl(file);
        setAvatarUrl(localDataUrl);
        addToast('Đã lưu ảnh đại diện trực tiếp trên thiết bị của bạn!', 'info');
      } catch {
        addToast('Không thể xử lý hình ảnh. Vui lòng thử lại!', 'error');
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="rpg-card rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-xl border border-fq-gold/30">
      {/* Decorative ambient background glows */}
      <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-fq-gold/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-fq-surface-2/40 blur-3xl pointer-events-none" />

      {/* Hidden file input for Avatar Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarUpload}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-6 items-center relative z-10">
        {/* Hàng 1 (Mobile) / Cột 1 (Desktop): Avatar & Hồ Sơ Thợ Săn (5 cols) */}
        <div className="lg:col-span-5 flex flex-row items-center sm:items-start lg:items-center gap-3.5 sm:gap-4 text-left">
          {/* Avatar Upload Frame with CHI TIẾT RANK Action */}
          <div
            className="relative group cursor-pointer shrink-0"
            onClick={() => fileInputRef.current?.click()}
            title="Nhấn để tải lên / thay đổi ảnh đại diện cá nhân"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl bg-fq-surface-2 flex items-center justify-center border-2 border-fq-gold/60 shadow-xl relative overflow-hidden group-hover:border-fq-gold transition-all duration-300 group-hover:scale-105">
              {/* Avatar Image or Default Avatar */}
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={playerName}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <div className="w-full h-full rounded-2xl bg-fq-surface-3 flex flex-col items-center justify-center relative overflow-hidden select-none border border-fq-line-2">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(184,122,20,0.14)_0%,transparent_70%)]" />
                  <Shield className="w-10 h-10 sm:w-14 sm:h-14 text-fq-gold/25 absolute -bottom-1" />
                  <span className="font-rpg font-black text-2xl sm:text-3xl md:text-4xl text-fq-ink relative z-10">
                    {initialLetter}
                  </span>
                  <Sparkles className="w-3 h-3 text-fq-gold/80 absolute top-1.5 right-1.5 animate-pulse" />
                </div>
              )}

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/65 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-0.5 sm:gap-1 z-10 rounded-2xl pointer-events-none">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white animate-bounce" />
                <span className="text-[9px] sm:text-[10px] font-extrabold text-white tracking-wider uppercase drop-shadow">
                  Đổi Ảnh
                </span>
              </div>

              {/* Uploading Spinner Overlay */}
              {isUploading && (
                <div className="absolute inset-0 bg-fq-page/85 backdrop-blur-sm flex flex-col items-center justify-center gap-1 z-20 rounded-2xl pointer-events-none">
                  <Loader2 className="w-5 h-5 text-fq-gold animate-spin" />
                  <span className="text-[9px] font-bold text-fq-gold">Đang tải...</span>
                </div>
              )}
            </div>

            {/* CHI TIẾT RANK Action Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRoadmapOpen(true);
              }}
              className="absolute -bottom-2 sm:-bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 sm:px-2.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider bg-fq-gold text-white shadow-md hover:scale-105 transition flex items-center gap-0.5 border border-white/25 z-20"
              title="Nhấn để xem Lộ Trình Chinh Phục Đỉnh Thách Đấu"
            >
              <span>CHI TIẾT RANK</span>
              <ChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </button>
          </div>

          {/* Identity & Current Rank Badge */}
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('system-quests')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-bold shadow transition hover:scale-105 ${resolveTitleObject(equippedTitleId).badgeBg
                  } ${resolveTitleObject(equippedTitleId).borderColor}`}
                title="Bấm để mở Kho Danh Hiệu & Đổi Danh Hiệu"
              >
                <img
                  src={resolveTitleObject(equippedTitleId).iconUrl}
                  alt={resolveTitleObject(equippedTitleId).name}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 object-contain [image-rendering:pixelated] drop-shadow"
                />
                <span className={resolveTitleObject(equippedTitleId).color}>
                  {resolveTitleObject(equippedTitleId).name}
                </span>
                <span className="text-[9px] opacity-70 font-normal">| Đổi</span>
              </button>

              <button
                type="button"
                onClick={() => setOathOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line hover:border-fq-line-2 text-[10px] sm:text-[11px] text-fq-ink font-bold transition shadow-sm hover:scale-105"
                title="Xem lại Bản Khế Ước Thợ Săn FaeQuest"
              >
                <Scroll className="w-3.5 h-3.5 text-fq-ink" />
                <span>Khế Ước</span>
              </button>
            </div>

            {/* Player Name */}
            <div className="flex items-center">
              <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-fq-ink tracking-tight truncate">
                {playerName}
              </h2>
            </div>

            {/* Rank Tier Badge with Rank Image */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-fq-ink-2">Bậc:</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-rpg font-bold text-[11px] sm:text-xs bg-fq-gold/15 text-fq-ink shadow border border-fq-gold/35">
                <img
                  src={currentTier.iconUrl}
                  alt={currentTier.name}
                  className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] object-contain [image-rendering:pixelated] drop-shadow"
                  loading="lazy"
                />
                <span>{currentTier.name.toUpperCase()}</span>
              </span>
              <span className="px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold bg-fq-surface-2 border border-fq-line-2 text-fq-ink flex items-center gap-1">
                <Trophy className="w-3 h-3 text-fq-gold" />
                <span>#{playerRankPos} BXH</span>
              </span>

              {streakDays >= 3 && (
                <span className="px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold bg-amber-500/20 text-fq-gold border border-amber-500/35 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>+20% EXP</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Hàng 2 (Mobile) / Cột 2 (Desktop): Tiến Độ EXP (4 cols) */}
        <div className="lg:col-span-4 bg-fq-page rounded-xl p-3 sm:p-4 border border-fq-line space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-fq-ink flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-fq-gold fill-fq-gold" />
              Tiến Độ EXP
            </span>
            <span className="font-bold text-fq-gold">
              {nextTier ? `${exp} / ${nextTier.minExp} EXP` : `${exp} EXP (TỐI ĐA)`}
            </span>
          </div>

          {/* Progress bar container */}
          <div className="w-full bg-fq-surface-2 h-3 rounded-full overflow-hidden p-0.5 border border-fq-line">
            <div
              className="exp-bar-fill h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-fq-ink-2">
            <div className="truncate">
              {nextTier ? (
                <span>
                  Cần thêm <strong className="text-fq-gold font-bold">{expNeeded} EXP</strong> lên{' '}
                  <strong className="text-fq-ink font-bold">{nextTier.name.toUpperCase()}</strong>
                </span>
              ) : (
                <span className="text-fq-gold font-bold">Đỉnh Cao Thách Đấu!</span>
              )}
            </div>
            <span className="text-fq-gold font-bold shrink-0 ml-2 inline-flex items-center gap-1">
              {nextTier ? (
                <>
                  <span>Thưởng: +{nextTier.bonusCoins || nextTier.coinBonus}</span>
                  <CoinIcon size="xs" />
                </>
              ) : (
                'Huyền Thoại'
              )}
            </span>
          </div>
        </div>

        {/* Hàng 3 (Mobile) / Cột 3 (Desktop): Quick Stats (3 cols) */}
        <div className="lg:col-span-3 grid grid-cols-2 gap-2.5 w-full">
          <div className="bg-fq-page rounded-xl p-2.5 sm:p-3 border border-fq-gold/40 flex flex-col items-center justify-center text-center shadow group">
            <CoinIcon size="lg" className="mb-0.5" />
            <span className="text-lg sm:text-xl font-extrabold text-fq-gold leading-tight">{coins}</span>
            <span className="text-[10px] text-fq-ink-2 font-medium">Xu Vàng</span>
          </div>

          <div className="bg-fq-page rounded-xl p-2.5 sm:p-3 border border-fq-line flex flex-col items-center justify-center text-center shadow">
            <CheckCircle className="w-5 h-5 text-fq-mint mb-0.5" />
            <span className="text-lg sm:text-xl font-extrabold text-fq-ink leading-tight">{completedTotal}</span>
            <span className="text-[10px] text-fq-ink-2 font-medium">Đã Xong</span>
          </div>
        </div>
      </div>
    </section>
  );
};
