import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { CATEGORIES, DIFFICULTIES } from '../../constants/categories';
import { CoinIcon } from '../ui/CoinIcon';
import { Check, Trash2, Scroll, Timer, Repeat } from 'lucide-react';

export const QuestList: React.FC = () => {
  const {
    tasks,
    activeCategoryFilter,
    activeStatusFilter,
    toggleTask,
    deleteTask,
    setActivePomodoroTaskId,
  } = useFaeQuestStore();

  const filtered = tasks.filter((task) => {
    const matchCat =
      activeCategoryFilter === 'all' || task.category === activeCategoryFilter;
    const matchStatus =
      activeStatusFilter === 'all' ||
      (activeStatusFilter === 'pending' && !task.completed) ||
      (activeStatusFilter === 'completed' && task.completed);
    return matchCat && matchStatus;
  });

  if (filtered.length === 0) {
    return (
      <div className="rpg-card rounded-3xl p-10 text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-fq-surface-2 border border-fq-line-2 mx-auto flex items-center justify-center text-fq-gold">
          <Scroll className="w-8 h-8" />
        </div>
        <h4 className="text-base font-bold text-fq-ink">Chưa có nhiệm vụ nào trong mục này</h4>
        <p className="text-xs text-fq-ink-2 max-w-md mx-auto">
          Hãy khắc nhiệm vụ mới ở khung bên cạnh để bắt đầu hành trình tích lũy EXP và thăng cấp Rank!
        </p>
      </div>
    );
  }

  // Sort pending first, then newest
  const sorted = [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return b.createdAt - a.createdAt;
  });

  return (
    <div className="space-y-3">
      {sorted.map((task) => {
        const diff = DIFFICULTIES[task.difficulty] || DIFFICULTIES.medium;
        const cat = CATEGORIES[task.category] || CATEGORIES['ca-nhan'];

        return (
          <div
            key={task.id}
            className={`rpg-card rounded-2xl p-3.5 sm:p-5 transition-all duration-200 hover:border-fq-gold/60 ${
              task.completed ? 'opacity-65' : ''
            }`}
          >
            <div className="flex items-start sm:items-center justify-between gap-2.5 sm:gap-3.5">
              {/* Custom RPG Checkbox + Task Info */}
              <div className="flex items-start sm:items-center gap-2.5 sm:gap-3.5 flex-1 min-w-0">
                <button
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    toggleTask(task.id, { x: rect.right + 10, y: rect.top });
                  }}
                  className={`mt-0.5 sm:mt-0 w-6 h-6 sm:w-7 sm:h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all ${
                    task.completed
                      ? 'bg-fq-gold border-fq-gold text-white shadow-md'
                      : 'bg-fq-surface-2 border-fq-gold/60 hover:border-fq-gold hover:scale-110 text-transparent'
                  }`}
                  title={task.completed ? 'Nhấn để hoàn tác' : 'Nhấn để hoàn thành & nhận EXP'}
                >
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                </button>

                <div className="space-y-1 sm:space-y-1.5 flex-1 min-w-0">
                  <p
                    className={`text-xs sm:text-base font-bold leading-snug break-words [overflow-wrap:anywhere] ${
                      task.completed ? 'line-through text-fq-ink-3' : 'text-fq-ink'
                    }`}
                  >
                    {task.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {/* Category Pill */}
                    <span
                      className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-lg border text-[10px] sm:text-xs font-medium ${cat.badgeBg}`}
                    >
                      <span>{cat.label}</span>
                    </span>

                    {/* Difficulty Pill */}
                    <span
                      className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-lg border text-[10px] sm:text-xs font-bold ${diff.badgeClass}`}
                    >
                      <span>{diff.label}</span>
                    </span>

                    {/* Daily Recurring badge */}
                    {task.isDailyRecurring && (
                      <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-fq-surface-2 text-[9px] sm:text-[10px] text-fq-ink-2 border border-fq-line">
                        <Repeat className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-fq-gold" />
                        <span>Hằng ngày</span>
                      </span>
                    )}

                    {/* Focus Duration badge */}
                    {Boolean(task.focusDuration) && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!task.completed) setActivePomodoroTaskId(task.id);
                        }}
                        className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-fq-surface-2 text-[9px] sm:text-[10px] text-fq-gold border border-fq-gold/30 hover:border-fq-gold/60 cursor-pointer transition"
                        title={`Bật Đồng Hồ Fae Focus (${task.focusDuration} phút)`}
                      >
                        <Timer className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-fq-gold" />
                        <span>{task.focusDuration}p</span>
                        {task.focusRewardClaimed && (
                          <span className="text-[9px] text-fq-mint font-bold ml-0.5">✓</span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: EXP/Coin Reward + Pomodoro + Delete */}
              <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <div className="text-right px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-fq-surface-2 border border-fq-gold/30">
                  <span className="block text-[11px] sm:text-sm font-extrabold text-fq-gold whitespace-nowrap">
                    +{diff.exp} EXP
                  </span>
                  <span className="flex items-center justify-end gap-1 text-[10px] sm:text-[11px] font-semibold text-fq-ink-2">
                    <span>+{diff.coins}</span>
                    <CoinIcon size="xs" />
                  </span>
                </div>

                {!task.completed && Boolean(task.focusDuration) && (
                  <button
                    onClick={() => setActivePomodoroTaskId(task.id)}
                    className="p-1.5 sm:p-2 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line-2 text-fq-ink hover:text-fq-gold transition"
                    title="Bật Đồng Hồ Tập Trung (Pomodoro)"
                  >
                    <Timer className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                )}

                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1.5 sm:p-2 rounded-xl bg-fq-surface-2 hover:bg-rose-500/15 border border-rose-500/20 text-fq-ink-3 hover:text-fq-danger transition"
                  title="Xóa nhiệm vụ"
                >
                  <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
