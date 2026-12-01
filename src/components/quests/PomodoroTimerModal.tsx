import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { DIFFICULTIES } from '../../constants/categories';
import { CoinIcon } from '../ui/CoinIcon';
import { Timer, Play, Pause, RotateCcw, X, Check, Sparkles, Info, Minimize2 } from 'lucide-react';
import { AmbientType } from '../../utils/soundEngine';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { blockInvalidIntegerKey } from '../../hooks/useImeLimit';
import { formatFocusTime, getFocusRewardMinutes } from '../../utils/focusSession';

const FOCUS_PRESETS = [10, 15, 25, 45, 60];

export const PomodoroTimerModal: React.FC = () => {
  const {
    activeFocusTaskId,
    isFocusModalOpen,
    setFocusModalOpen,
    isFocusRunning,
    toggleFocusRunning,
    focusTimeLeft,
    focusTargetMinutes,
    setFocusTargetMinutes,
    cancelFocus,
    tasks,
    streakDays,
    completeQuest,
    focusSession,
    isFocusCompleting,
    focusAmbient = 'rain',
    setFocusAmbient,
  } = useFaeQuestStore();

  const task = tasks.find((t) => t.id === activeFocusTaskId);

  const [customInput, setCustomInput] = useState(String(focusTargetMinutes || 25));
  const [showRewardInfo, setShowRewardInfo] = useState(false);

  useEffect(() => {
    if (focusTargetMinutes) {
      setCustomInput(String(focusTargetMinutes));
    }
  }, [focusTargetMinutes]);

  const handleClose = () => {
    // Minimize to floating bar instead of canceling
    setFocusModalOpen(false);
  };

  // Keyboard shortcut: Escape to minimize
  useEffect(() => {
    if (!isFocusModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusModalOpen]);

  const isOpen = Boolean(isFocusModalOpen && activeFocusTaskId && task);
  useBodyScrollLock(isOpen);

  const handleCloseModal = () => setFocusModalOpen(false);
  const backdropProps = useBackdropClose(handleCloseModal);

  if (!isOpen || !task || typeof document === 'undefined') return null;

  const targetMinutes = focusTargetMinutes || 25;
  const totalSeconds = targetMinutes * 60;
  const elapsedSeconds = totalSeconds - focusTimeLeft;
  const formattedTime = formatFocusTime(focusTimeLeft);

  const progress = Math.min(100, Math.max(0, (elapsedSeconds / totalSeconds) * 100));

  // Reward Calculations (Combining Task + Focus)
  const diff = DIFFICULTIES[task.difficulty] || DIFFICULTIES.medium;
  const streakBonusMultiplier = streakDays >= 3 ? 1.2 : 1.0;
  const isTaskAlreadyCompleted = Boolean(task.completed);
  const taskExp = !isTaskAlreadyCompleted ? Math.round(diff.exp * streakBonusMultiplier) : 0;
  const taskCoins = !isTaskAlreadyCompleted ? diff.coins : 0;

  const maxFocusExp = Math.round(targetMinutes * 1);
  const maxFocusCoins = Math.max(1, Math.floor(targetMinutes * 0.4));

  const totalCombinedExp = taskExp + (task.focusRewardClaimed ? 0 : maxFocusExp);
  const totalCombinedCoins = taskCoins + (task.focusRewardClaimed ? 0 : maxFocusCoins);

  // Proportional Early Finish Rewards
  const earlyFocusExp = getFocusRewardMinutes(elapsedSeconds * 1000);
  const earlyFocusCoins = Math.max(1, Math.floor(earlyFocusExp * 0.4));
  const earlyTotalExp = taskExp + (task.focusRewardClaimed ? 0 : earlyFocusExp);
  const earlyTotalCoins = taskCoins + (task.focusRewardClaimed ? 0 : earlyFocusCoins);

  // Soft Anti-Cheat: Need at least 50% elapsed time
  const pending = Boolean(focusSession?.finishRequested);
  const isPristine = !pending && !isFocusRunning && focusTimeLeft === totalSeconds;
  const canFinishEarly = !pending && !isPristine && elapsedSeconds >= totalSeconds * 0.5;
  const canSubmit = !isFocusCompleting && (pending || canFinishEarly);

  const handleSelectDuration = (min: number) => {
    if (!isPristine) return;
    const cleanMin = Math.min(180, Math.max(5, min));
    setFocusTargetMinutes(cleanMin);
    setCustomInput(String(cleanMin));
  };

  const handleCustomBlur = () => {
    if (!isPristine) return;
    const parsed = parseInt(customInput, 10);
    if (!isNaN(parsed) && parsed >= 5 && parsed <= 180) {
      handleSelectDuration(parsed);
    } else {
      setCustomInput(String(targetMinutes));
    }
  };

  return createPortal(
    <div
      {...backdropProps}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      className="fixed inset-0 w-screen h-[100dvh] z-[100] bg-black/55 dark:bg-[#06141B]/80 backdrop-blur-md touch-none overscroll-none flex items-center justify-center p-3 sm:p-4 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rounded-3xl max-w-md w-[94vw] sm:w-full max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-7 text-center relative border border-fq-line-2 bg-fq-surface shadow-2xl animate-in zoom-in-95 duration-200 custom-scrollbar cursor-default"
      >
        {/* Ambient Glow */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-fq-gold/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Right Buttons: Minimize & Close */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 z-10">
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full bg-fq-surface-2 border border-fq-line hover:border-fq-line-2 text-fq-ink-2 hover:text-fq-ink transition"
            title="Thu nhỏ về thanh nổi góc màn hình"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={cancelFocus}
            disabled={isFocusCompleting}
            className="p-1.5 rounded-full bg-fq-surface-2 border border-fq-line hover:border-rose-500/50 text-fq-ink-2 hover:text-fq-danger transition"
            title="Hủy toàn bộ phiên tập trung"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Header */}
        <div className="relative z-10 space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-fq-surface-2 border border-fq-line-2 mx-auto flex items-center justify-center text-fq-ink shadow-inner mb-1">
            <Timer className={`w-7 h-7 text-fq-ink ${isFocusRunning ? 'animate-pulse' : ''}`} />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-fq-surface-2 border border-fq-line text-[11px] font-bold text-fq-ink">
            <Sparkles className="w-3 h-3 text-fq-gold" />
            <span>Đồng Hồ Rèn Luyện Fae Focus</span>
          </div>

          <h3 className="font-bold text-lg sm:text-xl text-fq-ink truncate px-6">
            {task.title}
          </h3>
        </div>

        {/* Duration Selection */}
        <div className="relative z-10 my-4 p-3 rounded-2xl bg-fq-page border border-fq-line space-y-2">
          <div className="flex items-center justify-between text-xs text-fq-ink-2">
            <span className="font-semibold flex items-center gap-1">
              <span>Mục tiêu thời gian:</span>
              <strong className="text-fq-ink">{targetMinutes} phút</strong>
            </span>
            {!isPristine && (
              <span className="text-[10px] text-fq-ink-3 italic">
                (Đang chạy - không thể đổi)
              </span>
            )}
          </div>

          {/* Quick Presets */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
            {FOCUS_PRESETS.map((min) => {
              const isSelected = targetMinutes === min;
              return (
                <button
                  key={min}
                  type="button"
                  disabled={!isPristine}
                  onClick={() => handleSelectDuration(min)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${isSelected
                      ? 'bg-[#0F1F29] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:text-[#06141B] shadow-sm'
                      : isPristine
                        ? 'bg-fq-surface text-fq-ink-2 hover:text-fq-ink border border-fq-line'
                        : 'bg-fq-surface/40 text-fq-ink-3 border border-fq-line cursor-not-allowed'
                    }`}
                >
                  {min}p {min === 25 ? '(Chuẩn)' : ''}
                </button>
              );
            })}
          </div>

          {/* Custom Duration Input */}
          <div className="flex items-center justify-center gap-2 pt-1 text-xs text-fq-ink-2">
            <input
              type="number"
              min={5}
              max={180}
              onKeyDown={blockInvalidIntegerKey}
              disabled={!isPristine}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onBlur={handleCustomBlur}
              className={`w-16 px-2 py-1 text-center font-bold rounded-lg border focus:outline-none transition ${isPristine
                  ? 'bg-fq-surface border-fq-line text-fq-ink focus:border-fq-line-2'
                  : 'bg-fq-surface/30 border-transparent text-fq-ink-3 cursor-not-allowed'
                }`}
            />
            <span className="text-xs">phút (5 - 180)</span>
          </div>
        </div>

        {/* Big Countdown Timer */}
        <div className="relative z-10 my-4 py-2">
          <div className="text-5xl sm:text-6xl font-black font-mono tracking-widest text-fq-ink drop-shadow-sm">
            {formattedTime}
          </div>

          {/* Linear Progress Bar */}
          <div className="w-full h-2 rounded-full bg-fq-surface-2 border border-fq-line mt-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-fq-ink-2 to-fq-gold rounded-full transition-all duration-1000 ease-linear shadow-sm"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Combined Rewards Card */}
        <div className="relative z-10 mb-4 p-3 rounded-2xl bg-fq-page border border-fq-line text-left space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-fq-ink flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-fq-gold" />
              <span>Tổng Phần Thưởng</span>
            </span>
            <button
              type="button"
              onClick={() => setShowRewardInfo(!showRewardInfo)}
              className="text-fq-ink-2 hover:text-fq-ink transition p-0.5"
              title="Xem chi tiết cách tính phần thưởng"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>

          {showRewardInfo && (
            <div className="text-[11px] text-fq-ink-2 p-2 rounded-xl bg-fq-surface border border-fq-line space-y-1 animate-in fade-in duration-150">
              <p>• Thưởng Nhiệm Vụ: +{taskExp} EXP & +{taskCoins} Xu</p>
              <p>• Thưởng Focus ({targetMinutes}p): +{maxFocusExp} EXP & +{maxFocusCoins} Xu</p>
              <p className="text-fq-ink italic">✓ Hoàn thành phiên tập trung sẽ tự động đánh dấu xong nhiệm vụ!</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2 rounded-xl bg-fq-surface border border-fq-line">
              <span className="text-[10px] text-fq-ink-2 block">Kinh Nghiệm</span>
              <span className="text-sm font-black text-fq-ink">+{totalCombinedExp} EXP</span>
            </div>
            <div className="p-2 rounded-xl bg-fq-surface border border-fq-line">
              <span className="text-[10px] text-fq-ink-2 block">Xu Vàng</span>
              <span className="text-sm font-black text-fq-gold flex items-center justify-center gap-1">
                <span>+{totalCombinedCoins}</span>
                <CoinIcon size="xs" />
              </span>
            </div>
          </div>
        </div>

        {/* Ambient Sound Selection */}
        <div className="relative z-10 mb-4 p-3 rounded-2xl bg-fq-page border border-fq-line space-y-2 text-left">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-fq-ink flex items-center gap-1.5">
              <span>🎧 Âm Nền Tập Trung Sâu:</span>
            </span>
            {isFocusRunning && focusAmbient !== 'off' && (
              <span className="text-[10px] text-fq-mint font-medium flex items-center gap-1 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-fq-mint" />
                <span>Đang phát</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'off', label: 'Tắt', icon: '🔇' },
              { id: 'rain', label: 'Mưa Cổ', icon: '🌧️' },
              { id: 'hearth', label: 'Lửa Trại', icon: '🔥' },
              { id: 'abyss', label: 'Hư Không', icon: '🌌' },
            ].map((amb) => {
              const isSelected = focusAmbient === amb.id;
              return (
                <button
                  key={amb.id}
                  type="button"
                  onClick={() => setFocusAmbient(amb.id as AmbientType)}
                  className={`py-1.5 px-1 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1 border cursor-pointer ${isSelected
                      ? 'bg-[#0F1F29] text-[#FCFBF8] border-[#0F1F29] dark:bg-[#CCD0CF] dark:text-[#06141B] dark:border-[#CCD0CF] shadow-sm'
                      : 'bg-fq-surface text-fq-ink-2 hover:text-fq-ink border-fq-line'
                    }`}
                >
                  <span className="text-xs">{amb.icon}</span>
                  <span className="truncate">{amb.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Timer Controls */}
        <div className="relative z-10 pt-2 space-y-3">
          <div className="flex items-center justify-center gap-3">
            {/* Play / Pause */}
            <button
              onClick={toggleFocusRunning}
              disabled={pending}
              className="px-6 py-3 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              {isFocusRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              <span>{isFocusRunning ? 'Tạm Dừng' : 'Tiếp Tục'}</span>
            </button>

            {/* Reset */}
            <button
              onClick={() => {
                setFocusTargetMinutes(targetMinutes);
              }}
              disabled={pending}
              className="p-3 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line hover:border-fq-line-2 text-fq-ink-2 hover:text-fq-ink transition shadow cursor-pointer"
              title={`Đặt lại ${targetMinutes} phút`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Finished Early Button */}
            <button
              onClick={() => void completeQuest(task.id, { completedViaFocus: true })}
              disabled={!canSubmit}
              className={`px-4 py-3 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${canSubmit
                  ? 'bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 text-white shadow-md cursor-pointer hover:scale-105'
                  : 'bg-fq-surface-2 border border-fq-line text-fq-ink-3 cursor-not-allowed'
                }`}
              title={
                pending ? 'Đồng bộ nhiệm vụ và phần thưởng' : canFinishEarly
                  ? `Nhận tổng gộp: +${earlyTotalExp} EXP (+${taskExp} Task + ${earlyFocusExp} Focus) & +${earlyTotalCoins} Xu`
                  : 'Cần tập trung ít nhất 50% thời gian để mở khóa Xong Sớm'
              }
            >
              <Check className="w-4 h-4" />
              <span>{isFocusCompleting ? 'Đang nghiệm thu…' : pending ? 'Thử lại' : 'Xong Sớm'}</span>
            </button>
          </div>

          {/* Early finish qualification status hint */}
          {!pending && !canFinishEarly && !isPristine && (
            <p className="text-[11px] text-fq-ink-3 italic">
              🔒 Cần tập trung ít nhất 50% thời gian (còn {Math.max(0, Math.ceil(totalSeconds * 0.5 - elapsedSeconds))}s) để mở khóa "Xong Sớm".
            </p>
          )}

          {canFinishEarly && (
            <p className="text-[11px] text-fq-mint font-semibold flex items-center justify-center gap-1">
              <span>✓ Đã mở khóa Xong Sớm: Tự động xong task & nhận tổng +{earlyTotalExp} EXP & +{earlyTotalCoins} Xu</span>
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
