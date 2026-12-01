import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { Timer, Play, Pause, X, Maximize2, Zap, RotateCcw, Loader2 } from 'lucide-react';
import { formatFocusTime } from '../../utils/focusSession';

export const FocusFloatingBar: React.FC = () => {
  const {
    tasks,
    activeFocusTaskId,
    isFocusRunning,
    focusTimeLeft,
    focusTargetMinutes,
    toggleFocusRunning,
    cancelFocus,
    setFocusModalOpen,
    focusSession,
    isFocusCompleting,
    completeQuest,
  } = useFaeQuestStore();

  const task = tasks.find((t) => t.id === activeFocusTaskId);
  const pending = Boolean(focusSession?.finishRequested);

  const totalSeconds = (focusTargetMinutes || 25) * 60;
  const progressPercent = Math.min(
    100,
    Math.max(0, ((totalSeconds - focusTimeLeft) / totalSeconds) * 100)
  );

  const formattedTime = formatFocusTime(focusTimeLeft);

  return (
    <AnimatePresence>
      {focusSession && (
        <motion.div
          key="focus-floating-bar"
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 28, scale: 0.94 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-[138px] right-3 left-3 md:left-auto md:bottom-6 md:right-6 z-50 sm:max-w-md w-auto bg-fq-surface/95 backdrop-blur-md rounded-[24px] border border-fq-line-2 shadow-[0_12px_40px_var(--fq-shadow)] p-3 sm:p-3.5 overflow-hidden group select-none"
        >
          {/* Subtle timer progress bar at top edge */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-fq-surface-2">
            <div
              className="h-full bg-gradient-to-r from-fq-ink-2 to-fq-gold transition-all duration-1000"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-left">
            {/* Left: Timer Icon & Task Title (Clickable to open detailed modal) */}
            <div
              onClick={() => setFocusModalOpen(true)}
              className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 cursor-pointer"
              title="Bấm để mở chi tiết & chỉnh âm nền"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-fq-page border border-fq-line group-hover:border-fq-line-2 flex items-center justify-center text-fq-ink shadow-inner shrink-0 relative transition">
                <Timer className={`w-4 h-4 sm:w-5 sm:h-5 text-fq-ink ${isFocusRunning ? 'animate-pulse' : ''}`} />
                {isFocusRunning && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-fq-mint border border-fq-surface animate-ping" />
                )}
              </div>

              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-fq-ink-2 flex items-center gap-0.5">
                    <Zap className="w-2.5 h-2.5 fill-fq-gold text-fq-gold" />
                    <span>Focus</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-fq-surface-2 text-fq-ink font-bold border border-fq-line">
                    {focusTargetMinutes}p
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-fq-ink truncate transition leading-tight">
                  {task?.title ?? focusSession.questTitle}
                </p>
              </div>
            </div>

            {/* Middle: Countdown Timer */}
            <div
              onClick={() => setFocusModalOpen(true)}
              className="px-1.5 text-center shrink-0 cursor-pointer"
              title="Bấm để xem chi tiết thời gian"
            >
              <span className="text-lg sm:text-xl font-bold font-mono tracking-wider text-fq-ink">
                {formattedTime}
              </span>
            </div>

            {/* Right: Controls (Play/Pause, Expand, Cancel) */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Play / Pause Button */}
              <button
                type="button"
                onClick={() => {
                  if (pending) void completeQuest(focusSession.questId, { completedViaFocus: true });
                  else toggleFocusRunning();
                }}
                disabled={isFocusCompleting}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] active:scale-95 flex items-center justify-center font-bold shadow-[0_2px_10px_var(--fq-shadow)] transition cursor-pointer"
                title={isFocusCompleting ? 'Đang nghiệm thu' : pending ? 'Thử nghiệm thu lại' : isFocusRunning ? 'Tạm dừng đếm giờ' : 'Tiếp tục đếm giờ'}
              >
                {isFocusCompleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : pending ? (
                  <RotateCcw className="w-3.5 h-3.5" />
                ) : isFocusRunning ? (
                  <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                )}
              </button>

              {/* Expand to Full Modal Button */}
              <button
                type="button"
                onClick={() => setFocusModalOpen(true)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fq-page hover:bg-fq-surface-2 border border-fq-line hover:border-fq-line-2 text-fq-ink-2 hover:text-fq-ink flex items-center justify-center transition active:scale-95 cursor-pointer"
                title="Mở rộng chi tiết & cài đặt âm thanh"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>

              {/* Cancel Button */}
              <button
                type="button"
                onClick={cancelFocus}
                disabled={isFocusCompleting}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-fq-page hover:bg-rose-500/15 border border-fq-line hover:border-rose-500/50 text-fq-ink-2 hover:text-fq-danger flex items-center justify-center transition active:scale-95 cursor-pointer"
                title="Hủy phiên tập trung"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
