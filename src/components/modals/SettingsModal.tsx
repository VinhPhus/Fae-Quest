import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { playSoundEffect } from '../../utils/soundEffects';
import { playSound, AmbientType } from '../../utils/soundEngine';
import { CoinIcon } from '../ui/CoinIcon';
import { InstallAppButton } from '../ui/InstallAppButton';
import { ThemeDayNightSwitch } from '../ui/ThemeDayNightSwitch';
import { SystemNewsTimeline } from '../settings/SystemNewsTimeline';
import { CURRENT_APP_VERSION } from '../../data/changelogs';
import { SEEN_CHANGELOG_STORAGE_KEY, useChangelogStore } from '../../store/useChangelogStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { useImeLimit } from '../../hooks/useImeLimit';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { CharCounter } from '../ui/CharCounter';
import {
  MAX_HUNTER_NAME_LENGTH,
  MIN_HUNTER_NAME_LENGTH,
  collapseHunterNameSpaces,
  normalizeStoredHunterName,
  validateHunterName,
} from '../../utils/hunterName';
import {
  Settings,
  X,
  Volume2,
  VolumeX,
  User,
  RotateCcw,
  Download,
  Upload,
  ShieldAlert,
  Sparkles,
  Check,
  Coffee,
  Copy,
  Maximize2,
  Building2,
  QrCode,
  Cloud,
  CloudUpload,
  CloudDownload,
  RefreshCw,
  LogOut,
  ShieldCheck,
  Headphones,
  Sliders,
  Swords,
  Flame,
  CloudRain,
  Radio,
  Compass,
  HardDrive,
  Trash2,
  AlertTriangle,
  Loader2,
  Sun,
  Moon,
} from 'lucide-react';
import { startOnboardingTour } from '../../utils/onboardingTour';

const SettingsThemeSection: React.FC = () => {
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === 'light';

  return (
    <div className="rounded-2xl p-4 sm:p-5 border border-fq-line bg-fq-surface-2/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-fq-ink-2">
          {isLight ? (
            <Sun className="w-4 h-4 text-fq-gold shrink-0" />
          ) : (
            <Moon className="w-4 h-4 text-fq-gold shrink-0" />
          )}
          <span>Giao diện &amp; Hiển thị</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm sm:text-base font-extrabold text-fq-ink">
            {isLight ? 'Ngà Cổ Điển (Ivory Sanctuary)' : 'Obsidian Hắc Ám (Dark Fantasy)'}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-fq-gold/15 text-fq-gold border border-fq-gold/30">
            {isLight ? 'Chế độ Sáng' : 'Chế độ Tối'}
          </span>
        </div>
        <p className="text-xs text-fq-ink-2">
          Lưu trực tiếp theo thiết bị hiện tại, giữ nguyên đồng bộ khi chuyển tài khoản.
        </p>
      </div>

      <div className="shrink-0 self-start sm:self-center">
        <ThemeDayNightSwitch size="md" title="Chuyển chế độ Sáng / Tối" />
      </div>
    </div>
  );
};

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setSettingsOpen,
    soundEnabled,
    toggleSound,
    soundVolume = 75,
    setSoundVolume,
    focusAmbient = 'rain',
    setFocusAmbient,
    playerName,
    setPlayerName,
    setResetOpen,
    addToast,
    hunterId,
    currentUser,
    signOut,
    cloudSyncStatus,
    lastSyncedAt,
    syncToCloud,
    restoreFromCloud,
    clearAllJournalsAndImages,
  } = useFaeQuestStore();

  const [activeTab, setActiveTab] = useState<'general' | 'data' | 'about'>('general');
  const [editingName, setEditingName] = useState(playerName);
  const [isQrZoomed, setIsQrZoomed] = useState(false);
  const [copiedStk, setCopiedStk] = useState(false);
  const [inputHunterId, setInputHunterId] = useState('');
  const [copiedHunterId, setCopiedHunterId] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [deleteJournalsStep, setDeleteJournalsStep] = useState<0 | 1 | 2>(0);
  const [isDeletingJournals, setIsDeletingJournals] = useState(false);
  const [isNewsOpen, setIsNewsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nameIme = useImeLimit({
    maxLength: INPUT_LIMITS.PROFILE_DISPLAY_NAME,
    onChangeValue: (val) => setEditingName(val),
  });

  const seenVersion = useChangelogStore((s) => s.seenVersion);
  const markChangelogSeen = useChangelogStore((s) => s.markChangelogSeen);
  const hasUnseenChangelog = seenVersion !== CURRENT_APP_VERSION;

  const mainBackdropProps = useBackdropClose(() => setSettingsOpen(false));
  const qrBackdropProps = useBackdropClose(() => setIsQrZoomed(false));
  const newsBackdropProps = useBackdropClose(() => setIsNewsOpen(false));
  const deleteJournalBackdropProps = useBackdropClose(
    () => setDeleteJournalsStep(0),
    isDeletingJournals
  );

  useBodyScrollLock(isSettingsOpen);

  useEffect(() => {
    setEditingName(playerName);
    if (!isSettingsOpen) {
      setIsNewsOpen(false);
    }
  }, [playerName, isSettingsOpen]);

  useEffect(() => {
    if (!isNewsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsNewsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isNewsOpen]);

  const handleOpenNewsPopup = () => {
    markChangelogSeen();
    setIsNewsOpen(true);
  };

  if (!isSettingsOpen || typeof document === 'undefined') return null;

  const handleClearCache = async () => {
    setIsClearingCache(true);
    try {
      // 1. Xóa Service Worker Cache & Dynamic Cache
      if (typeof window !== 'undefined' && 'caches' in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((k) => caches.delete(k)));
      }

      // 2. Dọn localStorage an toàn, BẢO TOÀN phiên đăng nhập Supabase và dữ liệu cô lập theo userId
      if (typeof window !== 'undefined') {
        const preserved: Record<string, string> = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (
            key &&
            (key.startsWith('sb-') ||
              key.includes('supabase.auth.token') ||
              key.startsWith('faequest_hunter_id') ||
              key.startsWith('faequest_tour_') ||
              key.startsWith('faequest:') ||
              key === 'faequest_ui_preferences' ||
              key === 'faequest_device_theme' ||
              key === SEEN_CHANGELOG_STORAGE_KEY)
          ) {
            preserved[key] = localStorage.getItem(key) || '';
          }
        }
        localStorage.clear();
        Object.entries(preserved).forEach(([k, v]) => localStorage.setItem(k, v));
      }

      addToast('✨ Đã dọn sạch bộ nhớ đệm và tối ưu dung lượng thành công!', 'success');
    } catch (err) {
      console.error('Lỗi dọn dẹp cache:', err);
      addToast('Không thể dọn dẹp bộ nhớ đệm, vui lòng thử lại!', 'error');
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleConfirmDeleteJournals = async () => {
    setIsDeletingJournals(true);
    try {
      const ok = await clearAllJournalsAndImages();
      if (ok) {
        setDeleteJournalsStep(0);
      }
    } finally {
      setIsDeletingJournals(false);
    }
  };

  const handleLogout = async () => {
    setSettingsOpen(false);
    await signOut();
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateHunterName(editingName);
    if (!res.valid) {
      addToast(res.error || `Tên Thợ Săn cần từ ${MIN_HUNTER_NAME_LENGTH} đến ${MAX_HUNTER_NAME_LENGTH} ký tự`, 'error');
      return;
    }
    setPlayerName(res.cleanName);
  };

  const handleCopySTK = () => {
    const stk = '6511259236164';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(stk);
    } else {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = stk;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopiedStk(true);
    addToast('Đã sao chép STK: 6511259236164', 'success');
    setTimeout(() => setCopiedStk(false), 3000);
  };

  const handleCopyHunterId = () => {
    if (!hunterId) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(hunterId);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = hunterId;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopiedHunterId(true);
    addToast('Đã sao chép Mã Định Danh Thợ Săn!', 'success');
    setTimeout(() => setCopiedHunterId(false), 3000);
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    await syncToCloud(false);
    setIsSyncing(false);
  };

  const handleRestoreFromCloud = async () => {
    if (!inputHunterId.trim()) {
      addToast('Vui lòng nhập Mã Định Danh Thợ Săn để khôi phục!', 'error');
      return;
    }
    setIsRestoring(true);
    const success = await restoreFromCloud(inputHunterId.trim());
    setIsRestoring(false);
    if (success) {
      setInputHunterId('');
    }
  };

  // Export current localStorage data as JSON file
  const handleExportData = () => {
    try {
      const state = useFaeQuestStore.getState();
      const exportObject = {
        playerName: state.playerName,
        exp: state.exp,
        coins: state.coins,
        completedTotal: state.completedTotal,
        streakDays: state.streakDays,
        lastActiveDate: state.lastActiveDate,
        soundEnabled: state.soundEnabled,
        tasks: state.tasks,
        shopItems: state.shopItems,
        inventory: state.inventory,
        rivals: state.rivals,
        systemQuests: state.systemQuests,
        unlockedTitleIds: state.unlockedTitleIds,
        equippedTitleId: state.equippedTitleId,
        focusSessionsCompleted: state.focusSessionsCompleted,
        exportedAt: new Date().toISOString(),
        version: '2.0',
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `FaeQuest_Backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      addToast('Đã xuất file sao lưu dữ liệu thành công!', 'success');
    } catch (err) {
      addToast('Không thể xuất dữ liệu sao lưu.', 'error');
    }
  };

  // Import JSON backup file
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        if (!parsed.tasks || !Array.isArray(parsed.tasks)) {
          throw new Error('Dữ liệu sao lưu không đúng cấu trúc.');
        }

        useFaeQuestStore.setState({
          playerName: normalizeStoredHunterName(parsed.playerName).name,
          exp: typeof parsed.exp === 'number' ? parsed.exp : 110,
          coins: typeof parsed.coins === 'number' ? parsed.coins : 25,
          completedTotal: typeof parsed.completedTotal === 'number' ? parsed.completedTotal : 2,
          streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 1,
          lastActiveDate: parsed.lastActiveDate || new Date().toISOString().split('T')[0],
          soundEnabled: parsed.soundEnabled ?? true,
          tasks: parsed.tasks,
          shopItems: parsed.shopItems || [],
          inventory: parsed.inventory || [],
          rivals: parsed.rivals || [],
          systemQuests: parsed.systemQuests || undefined,
          unlockedTitleIds: parsed.unlockedTitleIds || ['title_tan_binh_gai_do'],
          equippedTitleId: parsed.equippedTitleId || 'title_tan_binh_gai_do',
          focusSessionsCompleted: typeof parsed.focusSessionsCompleted === 'number' ? parsed.focusSessionsCompleted : 0,
        });

        addToast('Đã phục hồi dữ liệu từ file sao lưu thành công!', 'success');
        setSettingsOpen(false);
      } catch (err) {
        addToast('Lỗi khi đọc file sao lưu. Vui lòng kiểm tra lại file!', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const vietQrFallbackUrl =
    'https://img.vietqr.io/image/VBA-6511259236164-compact2.png?accountName=DOAN%20PHAN%20VINH%20PHU&addInfo=Ung%20ho%20FaeQuest';

  return createPortal(
    <div
      {...mainBackdropProps}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      className="fixed inset-0 w-screen h-[100dvh] z-[100] bg-black/55 dark:bg-[#06141B]/80 backdrop-blur-md touch-none overscroll-none flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rpg-card rounded-2xl sm:rounded-3xl max-w-xl w-[94vw] sm:w-full max-h-[90dvh] flex flex-col overflow-hidden overscroll-contain touch-pan-y border border-fq-line-2 shadow-2xl relative"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-fq-line flex items-center justify-between bg-fq-surface-2/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F1F29] text-[#FCFBF8] dark:bg-gradient-to-br dark:from-fae dark:to-bargain dark:text-[#06141B] flex items-center justify-center shadow-md border border-fq-line-2">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-rpg font-bold text-lg sm:text-xl text-fq-ink">
                Cài Đặt Hệ Thống
              </h3>
              <p className="text-xs text-fq-ink-2">
                Tùy chỉnh trải nghiệm, âm thanh và quản lý dữ liệu hành trình
              </p>
            </div>
          </div>

          <button
            onClick={() => setSettingsOpen(false)}
            className="text-fq-ink-3 hover:text-fq-ink p-1 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-fq-line bg-fq-surface-2/40 shrink-0">
          <button
            onClick={() => setActiveTab('general')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition cursor-pointer ${activeTab === 'general'
              ? 'border-fq-gold text-fq-ink'
              : 'border-transparent text-fq-ink-2 hover:text-fq-ink'
              }`}
          >
            Chung & Âm Thanh
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition cursor-pointer ${activeTab === 'data'
              ? 'border-fq-gold text-fq-ink'
              : 'border-transparent text-fq-ink-2 hover:text-fq-ink'
              }`}
          >
            Sao Lưu & Đặt Lại
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition cursor-pointer inline-flex items-center gap-1.5 ${activeTab === 'about'
              ? 'border-fq-gold text-fq-ink'
              : 'border-transparent text-fq-ink-2 hover:text-fq-ink'
              }`}
          >
            <span>Thông Tin & Ủng Hộ</span>
            {hasUnseenChangelog && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/35">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 animate-pulse" />
                <span>Mới</span>
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* TAB 1: GENERAL & AUDIO */}
          {activeTab === 'general' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Account & Supabase Auth Info Section */}
              {currentUser && (
                <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-[#0F1F29] text-[#FCFBF8] dark:bg-gradient-to-br dark:from-fae dark:to-bargain border border-fq-line-2 flex items-center justify-center shadow">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-rpg font-bold text-sm text-fq-ink">
                            {currentUser.name || playerName}
                          </h4>
                          <span className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-600/35 dark:border-emerald-400/30">
                            Thợ Săn Đã Ký Khế Ước
                          </span>
                        </div>
                        <p className="text-xs text-fq-ink-2 font-mono mt-0.5">
                          {currentUser.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-fq-line text-xs">
                    <div className="flex items-center gap-1.5 text-fq-ink-2">
                      <Cloud className="w-3.5 h-3.5 text-fq-gold" />
                      <span>Trạng thái:</span>
                      {cloudSyncStatus === 'synced' ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>Đã lưu đám mây {lastSyncedAt ? `(${lastSyncedAt})` : ''}</span>
                        </span>
                      ) : cloudSyncStatus === 'syncing' ? (
                        <span className="text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          <span>Đang đồng bộ...</span>
                        </span>
                      ) : (
                        <span className="text-fq-ink-2 font-semibold">
                          Sẵn sàng đồng bộ
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          setIsSyncing(true);
                          await syncToCloud(false);
                          setIsSyncing(false);
                        }}
                        disabled={isSyncing}
                        className="px-3 py-1.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line-2 text-fq-ink text-xs font-bold transition flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                        title="Lưu dữ liệu mới nhất lên máy chủ"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-fq-gold ${isSyncing ? 'animate-spin' : ''}`} />
                        <span>{isSyncing ? 'Đang lưu...' : 'Lưu Ngay'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="px-3 py-1.5 rounded-xl bg-fq-surface hover:bg-rose-500/15 border border-fq-line-2 hover:border-rose-500/50 text-fq-ink hover:text-rose-700 dark:hover:text-rose-200 text-xs font-bold transition flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
                        title="Đăng xuất khỏi tài khoản"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Đăng Xuất</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Mục: Giao Diện & Hiển Thị (#447) */}
              <SettingsThemeSection />

              {/* Mục: Ứng Dụng & Thiết Bị (Cài Đặt App) */}
              <InstallAppButton variant="settings" />

              {/* Profile Rename Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-fq-ink-2 flex items-center gap-2">
                    <User className="w-4 h-4 text-fq-gold" />
                    <span>Biệt Danh Nhân Vật</span>
                  </label>
                  <CharCounter
                    current={collapseHunterNameSpaces(editingName).length}
                    max={MAX_HUNTER_NAME_LENGTH}
                  />
                </div>
                <form onSubmit={handleSaveName} className="flex gap-2">
                  <input
                    type="text"
                    value={editingName}
                    {...nameIme.bind}
                    minLength={MIN_HUNTER_NAME_LENGTH}
                    placeholder={`Nhập tên nhân vật (${MIN_HUNTER_NAME_LENGTH}–${MAX_HUNTER_NAME_LENGTH} ký tự)...`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line-2 text-sm text-fq-ink focus:border-fq-gold focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl rpg-btn-primary font-bold text-xs shadow flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Lưu</span>
                  </button>
                </form>
              </div>

              {/* Sound & Audio Effects */}
              <div className="space-y-4 pt-3 border-t border-fq-line">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-fq-ink-2 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <span>Hiệu Ứng Âm Thanh RPG</span>
                  </label>
                  <button
                    onClick={toggleSound}
                    className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${soundEnabled
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'bg-fq-surface-2 text-fq-ink-2 border border-fq-line'
                      }`}
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                        <span>Đang Bật</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-fq-ink-2" />
                        <span>Đang Tắt</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Master Volume Slider */}
                <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-fq-ink flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                      <span>Âm Lượng Tổng Thể:</span>
                    </span>
                    <span className="font-mono font-bold text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-md bg-fq-surface border border-fq-line">
                      {soundVolume}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <VolumeX className="w-4 h-4 text-fq-ink-3 shrink-0" />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={soundVolume}
                      onChange={(e) => setSoundVolume(Number(e.target.value))}
                      className="flex-1 h-2 bg-fq-surface rounded-lg appearance-none cursor-pointer accent-cyan-600 dark:accent-cyan-400 border border-fq-line"
                    />
                    <Volume2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  </div>
                </div>

                {/* Ambient Focus Sound Default */}
                <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-fq-ink flex items-center gap-1.5">
                      <Headphones className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Âm Nền Mặc Định Cho Fae Focus:</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {[
                      { id: 'rain', label: 'Mưa Cổ Thành', icon: '🌧️' },
                      { id: 'hearth', label: 'Lửa Trại', icon: '🔥' },
                      { id: 'abyss', label: 'Gió Hư Không', icon: '🌌' },
                      { id: 'off', label: 'Tắt Âm Nền', icon: '🔇' },
                    ].map((amb) => {
                      const isSelected = focusAmbient === amb.id;
                      return (
                        <button
                          key={amb.id}
                          type="button"
                          onClick={() => setFocusAmbient(amb.id as AmbientType)}
                          className={`px-2 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border cursor-pointer ${isSelected
                            ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/50 shadow-md'
                            : 'bg-fq-surface text-fq-ink-2 hover:text-fq-ink border-fq-line'
                            }`}
                        >
                          <span className="text-sm shrink-0">{amb.icon}</span>
                          <span className="whitespace-nowrap">{amb.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hunter Soundboard */}
                <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line space-y-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Radio className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      <h4 className="font-rpg font-bold text-xs uppercase tracking-wide text-fq-ink">
                        🔊 Bảng Thử Hiệu Ứng Âm Thanh
                      </h4>
                    </div>
                    <p className="text-[11px] text-fq-ink-2">
                      Bấm vào từng nút để thử trước các hiệu ứng âm thanh sống động trong chuyến phiêu lưu:
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => playSound('quest_medium', true)}
                      className="p-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line hover:border-cyan-500/50 text-left transition active:scale-95 cursor-pointer shadow-sm group"
                      title="Kiếm Thép (Nhiệm Vụ Vừa)"
                    >
                      <div className="text-base group-hover:scale-110 transition">⚔️</div>
                      <div className="font-bold text-xs text-fq-ink mt-1">Kiếm Thép</div>
                      <div className="text-[10px] text-fq-ink-2">Chém gươm & hợp âm thép</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSound('quest_boss', true)}
                      className="p-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line hover:border-rose-500/50 text-left transition active:scale-95 cursor-pointer shadow-sm group"
                      title="Hạ Trùm Cuối (Chiêng trận trầm hùng)"
                    >
                      <div className="text-base group-hover:scale-110 transition">👹</div>
                      <div className="font-bold text-xs text-rose-700 dark:text-rose-300 mt-1">Hạ Trùm Cuối</div>
                      <div className="text-[10px] text-fq-ink-2">Chiêng trận & kèn khải hoàn</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSound('rank_up', true)}
                      className="p-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line hover:border-amber-500/50 text-left transition active:scale-95 cursor-pointer shadow-sm group"
                      title="Thăng Rank (Kèn hoàng gia)"
                    >
                      <div className="text-base group-hover:scale-110 transition">👑</div>
                      <div className="font-bold text-xs text-amber-700 dark:text-amber-300 mt-1">Thăng Rank</div>
                      <div className="text-[10px] text-fq-ink-2">Kèn lệnh & chuông ngân</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSound('coin_purchase', true)}
                      className="p-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line hover:border-yellow-500/50 text-left transition active:scale-95 cursor-pointer shadow-sm group"
                      title="Túi Xu Vàng (Mua sắm & nhận thư)"
                    >
                      <div className="text-base group-hover:scale-110 transition">💰</div>
                      <div className="font-bold text-xs text-amber-700 dark:text-yellow-300 mt-1">Túi Xu Vàng</div>
                      <div className="text-[10px] text-fq-ink-2">Xóc túi xu leng keng</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSound('item_use', true)}
                      className="p-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line hover:border-emerald-500/50 text-left transition active:scale-95 cursor-pointer shadow-sm group"
                      title="Thuốc Phép (Kích hoạt túi đồ)"
                    >
                      <div className="text-base group-hover:scale-110 transition">🧪</div>
                      <div className="font-bold text-xs text-emerald-700 dark:text-emerald-300 mt-1">Thuốc Phép</div>
                      <div className="text-[10px] text-fq-ink-2">Sủi bọt & chuông ma pháp</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => playSound('streak_flame', true)}
                      className="p-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line hover:border-orange-500/50 text-left transition active:scale-95 cursor-pointer shadow-sm group"
                      title="Ngọn Đuốc (Điểm danh chuỗi kỷ luật)"
                    >
                      <div className="text-base group-hover:scale-110 transition">🔥</div>
                      <div className="font-bold text-xs text-orange-700 dark:text-orange-300 mt-1">Ngọn Đuốc</div>
                      <div className="text-[10px] text-fq-ink-2">Đuốc bùng cháy & âm trầm</div>
                    </button>
                  </div>
                </div>

                {/* 📖 Hướng Dẫn & Trợ Giúp Tân Thủ */}
                <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line space-y-3">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <h4 className="font-rpg font-bold text-xs uppercase tracking-wide text-fq-ink">
                      Hướng Dẫn & Trợ Giúp
                    </h4>
                  </div>
                  <p className="text-xs text-fq-ink-2 leading-relaxed">
                    Xem lại toàn bộ chuỗi hướng dẫn tương tác để nắm rõ các cơ chế nhận EXP, tích lũy Xu Vàng, Fae Focus và tự thưởng trong FaeQuest.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setTimeout(() => {
                        startOnboardingTour(true);
                      }, 250);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl border border-fq-line hover:border-fq-line-2 bg-fq-surface hover:bg-fq-surface-3 text-fq-ink font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm active:scale-98"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                    <span>🔄 Xem Lại Hướng Dẫn Tân Thủ</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DATA & BACKUP & RESET */}
          {activeTab === 'data' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Cloud Sync */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-fq-ink-2 flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-fq-gold" />
                  <span>Đồng Bộ Đám Mây (Lưu Trữ An Toàn)</span>
                </label>

                <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-rpg font-bold text-sm text-fq-ink">
                        Mã Định Danh Thợ Săn (Sync Code)
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border w-fit ${cloudSyncStatus === 'syncing'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 animate-pulse'
                        : cloudSyncStatus === 'synced'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                          : cloudSyncStatus === 'error'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40'
                            : 'bg-fq-surface text-fq-ink-2 border-fq-line'
                        }`}
                    >
                      {cloudSyncStatus === 'syncing'
                        ? '🔄 Đang đồng bộ...'
                        : cloudSyncStatus === 'synced'
                          ? `✓ Đã đồng bộ: ${lastSyncedAt || 'Vừa xong'}`
                          : cloudSyncStatus === 'error'
                            ? '⚠️ Lỗi đồng bộ'
                            : 'Sẵn sàng'}
                    </span>
                  </div>

                  <p className="text-xs text-fq-ink-2 leading-relaxed">
                    Mã này đại diện cho nhân vật của bạn trên hệ thống máy chủ. Sử dụng mã này để đồng bộ và tiếp tục hành trình trên máy tính hoặc điện thoại khác.
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="flex-1 px-3 py-2 rounded-xl bg-fq-surface font-mono text-xs font-bold text-fq-ink border border-fq-line-2 select-all truncate">
                      {hunterId}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyHunterId}
                      className="px-3.5 py-2 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line-2 text-xs font-bold text-fq-ink flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-fq-gold" />
                      <span>{copiedHunterId ? 'Đã Chép' : 'Sao Chép'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleManualSync}
                      disabled={isSyncing}
                      className="px-4 py-2 rounded-xl rpg-btn-primary text-xs font-bold flex items-center justify-center gap-1.5 shadow hover:scale-105 transition disabled:opacity-50 cursor-pointer"
                    >
                      <CloudUpload className={`w-3.5 h-3.5 ${isSyncing ? 'animate-bounce' : ''}`} />
                      <span>{isSyncing ? 'Đang Đẩy...' : 'Đồng Bộ Ngay'}</span>
                    </button>
                  </div>

                  {/* Khôi Phục Dữ Liệu Bằng Mã Định Danh */}
                  <div className="pt-3 border-t border-fq-line space-y-2">
                    <label className="text-[11px] font-bold uppercase text-fq-ink-2 block">
                      Khôi Phục Dữ Liệu Bằng Mã Định Danh
                    </label>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        maxLength={64}
                        value={inputHunterId}
                        onChange={(e) => setInputHunterId(e.target.value.slice(0, 64))}
                        placeholder="Dán mã hunter_xxx..."
                        className="flex-1 px-3 py-2 rounded-xl bg-fq-surface border border-fq-line-2 text-xs text-fq-ink font-mono placeholder:text-fq-ink-3 focus:outline-none focus:border-fq-gold"
                      />
                      <button
                        type="button"
                        onClick={handleRestoreFromCloud}
                        disabled={isRestoring}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition flex items-center justify-center gap-1.5 shadow disabled:opacity-50 cursor-pointer"
                      >
                        <CloudDownload className={`w-3.5 h-3.5 ${isRestoring ? 'animate-bounce' : ''}`} />
                        <span>{isRestoring ? 'Đang Khôi Phục...' : 'Tải Dữ Liệu Về Máy'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Backup & Restore */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-fq-ink-2 flex items-center gap-2">
                  <Download className="w-4 h-4 text-fq-ink-2" />
                  <span>Sao Lưu & Phục Hồi Dữ Liệu</span>
                </label>
                <p className="text-xs text-fq-ink-2 leading-relaxed">
                  Dữ liệu hiện được lưu trên trình duyệt của máy bạn. Bạn có thể xuất file sao lưu để chuyển sang máy khác hoặc dự phòng:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={handleExportData}
                    className="p-3.5 rounded-2xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line-2 text-left transition flex items-center gap-3 shadow-sm cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-fq-surface border border-fq-line-2 flex items-center justify-center text-fq-ink shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-fq-ink">Xuất File Sao Lưu (.json)</p>
                      <p className="text-[11px] text-fq-ink-2">Tải dữ liệu về máy</p>
                    </div>
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3.5 rounded-2xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line-2 text-left transition flex items-center gap-3 shadow-sm cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-fq-gold/15 border border-fq-gold/35 flex items-center justify-center text-fq-gold shrink-0">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-fq-ink">Nhập File Khôi Phục</p>
                      <p className="text-[11px] text-fq-ink-2">Phục hồi từ file .json</p>
                    </div>
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImportData}
                    accept=".json"
                    className="hidden"
                  />
                </div>
              </div>

              {/* Quản lý Bộ nhớ & Dữ liệu Tài khoản */}
              <div className="space-y-3 pt-4 border-t border-fq-line">
                <label className="block text-xs font-bold uppercase tracking-wider text-fq-ink flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Bộ Nhớ & Dữ Liệu Tài Khoản</span>
                </label>
                <p className="text-xs text-fq-ink-2 leading-relaxed">
                  Tối ưu dung lượng lưu trữ trên thiết bị, dọn dẹp các tệp bộ nhớ tạm hoặc giải phóng hình ảnh trên đám mây:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Action 1: Dọn dẹp cache */}
                  <div className="p-3.5 rounded-2xl bg-fq-surface-2 border border-fq-line flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-fq-ink">
                        <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                        <span>Dọn dẹp bộ nhớ đệm</span>
                      </div>
                      <p className="text-[11px] text-fq-ink-2 leading-relaxed">
                        Làm sạch dữ liệu đệm tạm thời để ứng dụng luôn nhẹ mượt (không làm mất phiên đăng nhập).
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleClearCache}
                      disabled={isClearingCache}
                      className="w-full py-2 px-3 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line-2 text-xs font-bold text-fq-ink transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isClearingCache ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-600 dark:text-cyan-400" />
                          <span>Đang dọn dẹp...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
                          <span>Dọn Dẹp Ngay</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Action 2: Xóa toàn bộ Nhật ký & Ảnh */}
                  <div className="p-3.5 rounded-2xl bg-fq-surface-2 border border-amber-500/25 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                        <Trash2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Xóa toàn bộ Nhật Ký & Ảnh</span>
                      </div>
                      <p className="text-[11px] text-fq-ink-2 leading-relaxed">
                        Xóa sạch toàn bộ bài viết Nhật Ký và giải phóng 100% dung lượng ảnh đã tải lên kho lưu trữ.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteJournalsStep(1)}
                      className="w-full py-2 px-3 rounded-xl bg-amber-500/12 hover:bg-amber-500/20 border border-amber-500/40 text-xs font-bold text-amber-700 dark:text-amber-300 transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa Hết Nhật Ký & Ảnh</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Danger Zone: Reset Data */}
              <div className="space-y-3 pt-4 border-t border-rose-500/25">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Vùng Nguy Hiểm (Đặt Lại Tiến Trình)</span>
                </label>

                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-3">
                  <p className="text-xs text-fq-ink-2 leading-relaxed">
                    Xóa toàn bộ ảnh cá nhân trên kho lưu trữ, đặt lại điểm EXP, Rank Đồng, xóa toàn bộ nhiệm vụ, lịch sử mua đồ và đưa dữ liệu về ban đầu (yêu cầu nhập chữ <strong className="text-rose-600 dark:text-rose-400">XAC NHAN</strong>).
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setResetOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-500/50 font-bold text-xs text-white flex items-center gap-2 transition shadow-lg cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Đặt Lại Tiến Trình / Xóa Dữ Liệu</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ABOUT & DONATE */}
          {activeTab === 'about' && (
            <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-4 animate-in fade-in duration-200">
              {/* Card 1: App Info + Nút mở Popup Có Gì Mới (#271) */}
              <div className="p-4 rounded-2xl bg-fq-surface-2 border border-fq-line space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2.5 text-sm font-bold text-fq-ink">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-md bg-[#06141B] overflow-hidden border border-fq-line-2 flex items-center justify-center shrink-0 p-0.5">
                      <img src="/assets/logo.png" alt="FaeQuest" className="w-full h-full object-contain [image-rendering:pixelated]" />
                    </div>
                    <span className="truncate">FaeQuest RPG • {CURRENT_APP_VERSION}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenNewsPopup}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-fq-surface hover:bg-fq-surface-3 border border-fq-line-2 hover:border-fq-gold/50 text-xs font-extrabold text-fq-ink transition shadow-sm cursor-pointer group shrink-0"
                    title="Mở lịch sử cập nhật & tính năng mới"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                    <span>Có gì mới?</span>
                    {hasUnseenChangelog && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/35">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 animate-pulse" />
                        <span>Mới</span>
                      </span>
                    )}
                    <span className="text-fq-ink-3 group-hover:text-fq-ink group-hover:translate-x-0.5 transition-all">→</span>
                  </button>
                </div>
                <p className="text-xs text-fq-ink-2 leading-relaxed">
                  Ứng dụng biến mục tiêu rèn luyện kỷ luật cá nhân mỗi ngày thành hành trình chinh phục đỉnh cao Thách Đấu. Hoàn thành nhiệm vụ, tích lũy EXP, mở khóa Danh Hiệu và tự thưởng xứng đáng.
                </p>
              </div>

              {/* Card 2: Donate / Support Developer */}
              <div className="rounded-2xl border border-fq-line bg-fq-surface-2 p-4 sm:p-5 shadow-md space-y-4 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5">
                  {/* Left Column: Information, Message, Copy Action */}
                  <div className="space-y-3 flex-1 min-w-0 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-fq-gold/15 border border-fq-gold/35 flex items-center justify-center text-fq-gold shrink-0 shadow-sm">
                        <CoinIcon size="sm" />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-fq-ink font-rpg tracking-wide">
                          Tiếp Sức Nhà Phát Hành
                        </h4>
                        <span className="text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-fq-gold/15 border border-fq-gold/40 text-fq-gold uppercase shadow-sm">
                          DONATE
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-fq-ink-2 leading-relaxed">
                      Nếu <strong className="text-fq-ink">FaeQuest</strong> giúp bạn kỷ luật và thăng hạng mỗi ngày, bạn có thể mời tác giả một ly cà phê để duy trì và phát triển thêm tính năng mới!
                    </p>

                    <div className="bg-fq-surface p-3 sm:p-3.5 rounded-xl border border-fq-line space-y-1.5 text-xs text-fq-ink-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-fq-ink-3">Ngân hàng:</span>
                        <span className="font-bold text-fq-ink flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-fq-gold" />
                          Agribank (CN H. Lấp Vò - Đồng Tháp)
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-fq-ink-3">Chủ tài khoản:</span>
                        <strong className="text-fq-ink font-bold">DOAN PHAN VINH PHU</strong>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-fq-line">
                        <span className="text-fq-ink-3">Số tài khoản:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-sm text-fq-gold tracking-wider">
                            6511259236164
                          </span>
                          <button
                            type="button"
                            onClick={handleCopySTK}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${copiedStk
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                              : 'bg-fq-surface-2 hover:bg-fq-surface-3 text-fq-ink border border-fq-line-2'
                              }`}
                            title="Sao chép số tài khoản"
                          >
                            {copiedStk ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedStk ? 'Đã chép' : 'Sao chép'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: QR Image with Click to Zoom */}
                  <div className="shrink-0 flex flex-col items-center">
                    <div
                      onClick={() => setIsQrZoomed(true)}
                      className="bg-white p-2 rounded-xl shadow-xl w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center cursor-pointer group hover:scale-105 transition-all duration-300 relative border-2 border-fq-gold/45"
                      title="Nhấn để phóng to mã QR quét chuyển khoản"
                    >
                      <img
                        src="/assets/donate-qr.png"
                        alt="Mã QR Chuyển Khoản Ủng Hộ FaeQuest"
                        className="w-full h-full object-contain rounded-lg"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = vietQrFallbackUrl;
                        }}
                      />
                      <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 rounded-xl flex items-center justify-center transition-opacity text-white gap-1 font-bold text-xs">
                        <Maximize2 className="w-4 h-4 text-amber-300" />
                        <span>Phóng to</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-fq-ink-3 mt-1.5 flex items-center gap-1">
                      <QrCode className="w-3 h-3 text-fq-gold" />
                      <span>Chạm để phóng to QR</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-fq-surface-2/85 border-t border-fq-line flex justify-end shrink-0">
          <button
            onClick={() => setSettingsOpen(false)}
            className="px-5 py-2.5 rounded-xl rpg-btn-primary font-bold text-xs shadow hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            Đóng Cài Đặt
          </button>
        </div>
      </div>

      {/* QR Lightbox / Preview Modal */}
      {isQrZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 dark:bg-[#06141B]/90 backdrop-blur-md animate-in fade-in duration-200"
          {...qrBackdropProps}
        >
          <div
            className="rpg-card rounded-3xl p-6 sm:p-7 max-w-sm w-full text-center space-y-4 border-2 border-fq-gold/60 shadow-2xl relative animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsQrZoomed(false)}
              className="absolute top-4 right-4 text-fq-ink-3 hover:text-fq-ink p-1 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center gap-2 text-fq-gold">
              <Coffee className="w-5 h-5" />
              <h3 className="font-rpg font-bold text-lg text-fq-ink">Quét Mã VietQR Ủng Hộ</h3>
            </div>

            <div className="bg-white p-3 rounded-2xl shadow-inner mx-auto max-w-[280px] border border-fq-line">
              <img
                src="/assets/donate-qr.png"
                alt="QR Donate Phóng To"
                className="w-full h-auto object-contain rounded-xl"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = vietQrFallbackUrl;
                }}
              />
            </div>

            <div className="text-xs text-fq-ink-2 space-y-1">
              <p>Chủ tài khoản: <strong className="text-fq-ink font-bold">DOAN PHAN VINH PHU</strong></p>
              <p>Ngân hàng: <strong className="text-fq-gold font-bold">Agribank</strong> • STK: <strong className="font-mono text-fq-gold">6511259236164</strong></p>
              <p className="text-[11px] text-fq-ink-3 pt-1">
                Hỗ trợ ứng dụng bất kỳ ngân hàng nào tại Việt Nam qua chuẩn VietQR
              </p>
            </div>

            <button
              onClick={() => setIsQrZoomed(false)}
              className="w-full py-2.5 rounded-xl rpg-btn-primary font-bold text-xs shadow cursor-pointer"
            >
              Đóng Xem Lại
            </button>
          </div>
        </div>
      )}

      {/* Dedicated Popup: Tin Tức & Lịch Sử Cập Nhật (#271) */}
      {isNewsOpen && (
        <div
          className="fixed inset-0 w-screen h-[100dvh] z-[120] bg-black/65 dark:bg-[#06141B]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 touch-none overscroll-none animate-in fade-in duration-150"
          {...newsBackdropProps}
        >
          <div
            className="w-[94vw] max-w-xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <SystemNewsTimeline onClose={() => setIsNewsOpen(false)} />
          </div>
        </div>
      )}

      {/* 2-Step Confirmation Modal: Xóa toàn bộ Nhật Ký & Ảnh */}
      {deleteJournalsStep > 0 && (
        <div
          className="fixed inset-0 w-screen h-[100dvh] z-[120] bg-black/60 dark:bg-[#06141B]/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          {...deleteJournalBackdropProps}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-fq-surface border border-amber-500/40 p-5 sm:p-6 space-y-4 text-center shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/40 mx-auto flex items-center justify-center text-amber-600 dark:text-amber-300 shadow">
              <AlertTriangle className="w-6 h-6" />
            </div>

            {deleteJournalsStep === 1 ? (
              <>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    Bước 1 / 2
                  </span>
                  <h3 className="font-bold text-base text-fq-ink">
                    Xác Nhận Xóa Toàn Bộ Nhật Ký?
                  </h3>
                  <p className="text-xs text-fq-ink-2 leading-relaxed">
                    Toàn bộ bài viết cùng tất cả hình ảnh đính kèm sẽ được xóa sạch trên máy chủ và kho lưu trữ để giải phóng dung lượng.
                  </p>
                </div>

                <div className="flex justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeleteJournalsStep(0)}
                    className="px-4 py-2 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-xs font-semibold text-fq-ink transition cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteJournalsStep(2)}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-[#06141B] transition shadow cursor-pointer"
                  >
                    Tiếp Tục ➔
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/30">
                    Bước 2 / 2 • Xác Nhận Cuối
                  </span>
                  <h3 className="font-bold text-base text-rose-700 dark:text-rose-300">
                    Bạn Có Chắc Chắn 100% Không?
                  </h3>
                  <p className="text-xs text-fq-ink-2 leading-relaxed">
                    Hành động này <strong className="text-rose-600 dark:text-rose-400">KHÔNG THỂ hoàn tác</strong>! Sau khi xóa, tất cả ảnh và bài viết sẽ vĩnh viễn biến mất khỏi đám mây.
                  </p>
                </div>

                <div className="flex justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={isDeletingJournals}
                    onClick={() => setDeleteJournalsStep(1)}
                    className="px-4 py-2 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-xs font-semibold text-fq-ink transition cursor-pointer disabled:opacity-50"
                  >
                    Quay Lại
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingJournals}
                    onClick={handleConfirmDeleteJournals}
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-xs font-bold text-white transition shadow flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isDeletingJournals ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang xóa sạch...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa Sạch Toàn Bộ</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
