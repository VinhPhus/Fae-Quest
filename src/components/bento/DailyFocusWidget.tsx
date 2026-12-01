import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { CATEGORIES, DIFFICULTIES } from '../../constants/categories';
import { CoinIcon } from '../ui/CoinIcon';
import { Flame, Check, Loader2 } from 'lucide-react';

export const DailyFocusWidget: React.FC = () => {
  const { tasks, toggleTask, processingTaskIds, taskLocks } = useFaeQuestStore();

  // Pick daily recurring tasks first; if fewer than 3, fill with top pending tasks
  const dailyTasks = tasks.filter((t) => t.isDailyRecurring);
  const displayTasks =
    dailyTasks.length > 0
      ? dailyTasks.slice(0, 4)
      : tasks.filter((t) => !t.completed).slice(0, 3);

  const completedDailyCount = dailyTasks.filter((t) => t.completed).length;

  return (
    <div className="rounded-[28px] p-5 bg-fq-surface border border-fq-line shadow-[0_12px_32px_var(--fq-shadow)] space-y-3.5 text-left">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-fq-gold">
            <Flame className="w-4 h-4 fill-amber-500 dark:fill-amber-300" />
          </div>
          <h4 className="font-rpg font-bold text-sm text-fq-ink tracking-wide">
            {dailyTasks.length > 0 ? 'Nhiệm Vụ Hằng Ngày' : 'Tiêu Điểm Nhanh'}
          </h4>
        </div>

        {dailyTasks.length > 0 ? (
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-fq-surface-2 border border-fq-line-2 text-fq-ink">
            {completedDailyCount}/{dailyTasks.length} xong
          </span>
        ) : (
          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-fq-surface-2 border border-fq-line-2 text-fq-ink">
            {displayTasks.length > 0 ? `${displayTasks.length} việc cần làm` : 'Ưu tiên'}
          </span>
        )}
      </div>

      {/* Task Stack */}
      {displayTasks.length === 0 ? (
        <div className="p-4 rounded-2xl bg-fq-page border border-fq-line text-center space-y-1">
          <p className="text-xs text-fq-ink-2">
            Hiện không có nhiệm vụ ưu tiên nào chưa xong.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayTasks.map((task) => {
            const diff = DIFFICULTIES[task.difficulty] || DIFFICULTIES.medium;
            const cat = CATEGORIES[task.category] || CATEGORIES['ca-nhan'];

            const isProcessing = Boolean(processingTaskIds?.includes(task.id));
            const isLocked = Boolean(taskLocks?.[task.id] && taskLocks[task.id] > Date.now());

            return (
              <div
                key={task.id}
                className={`p-3 rounded-2xl bg-fq-page hover:bg-fq-surface-2 border border-fq-line transition-all flex items-center justify-between gap-2.5 shadow-sm group ${
                  task.completed ? 'opacity-60' : ''
                }`}
              >
                {/* Left: Category Icon & Title */}
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-fq-surface-2 border border-fq-line-2 flex items-center justify-center text-xs shrink-0 text-fq-ink">
                    <span>{cat.label.slice(0, 2)}</span>
                  </div>

                  <div className="space-y-0.5 flex-1 min-w-0">
                    <p
                      className={`text-xs font-bold truncate leading-tight ${
                        task.completed ? 'line-through text-fq-ink-3' : 'text-fq-ink'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="text-fq-ink font-bold">+{diff.exp} EXP</span>
                      <span className="text-fq-ink-2">•</span>
                      <span className="text-fq-gold font-bold flex items-center gap-0.5">
                        <span>+{diff.coins}</span>
                        <CoinIcon size="xs" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Quick Check Button / Done Status */}
                {task.completed ? (
                  <span className="text-[10px] font-black text-fq-mint bg-fq-surface-2 px-2 py-0.5 rounded-full border border-fq-line-2 flex items-center gap-1 shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                    <span>Xong</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isProcessing || isLocked}
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      toggleTask(task.id, { x: rect.right, y: rect.top });
                    }}
                    className={`w-6 h-6 rounded-lg border bg-fq-surface flex items-center justify-center shrink-0 transition ${
                      isProcessing || isLocked
                        ? 'opacity-50 border-fq-line cursor-not-allowed'
                        : 'border-fq-line-2 hover:border-fq-gold text-transparent hover:scale-105 cursor-pointer'
                    }`}
                    title={
                      isLocked
                        ? 'Đang tạm khóa để chống spam thao tác'
                        : isProcessing
                        ? 'Đang nghiệm thu...'
                        : 'Hoàn thành ngay'
                    }
                  >
                    {isProcessing ? (
                      <Loader2 className="w-3 h-3 animate-spin text-fq-ink" />
                    ) : (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
