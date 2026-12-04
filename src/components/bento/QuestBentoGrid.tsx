import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { CATEGORIES, DIFFICULTIES } from '../../constants/categories';
import { CoinIcon } from '../ui/CoinIcon';
import { toast } from '../../store/useToastStore';
import { Task, TaskCategory, TaskDifficulty, TaskStatus } from '../../types';
import { getTodayString } from '../../utils/dateUtils';
import { compareTasksPriority, getEffectiveTaskStatus } from '../../utils/taskOrder';
import './QuestKanban.css';
import {
  Check,
  Trash2,
  Play,
  Repeat,
  Sparkles,
  Plus,
  Swords,
  Timer,
  Sunrise,
  Loader2,
  Pencil,
  ChevronRight,
  SlidersHorizontal,
  X,
  RotateCcw,
  BookOpen,
  Briefcase,
  Dumbbell,
  Heart,
  Palette,
  Flame,
  Zap,
  GripVertical,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface ColumnDef {
  id: TaskStatus;
  title: string;
  mobileTitle: string;
  dotColor: string;
  emptyText: string;
}

const KANBAN_COLUMNS: ColumnDef[] = [
  {
    id: 'todo',
    title: 'Chờ Thực Hiện',
    mobileTitle: 'Chờ làm',
    dotColor: '#94A3B8',
    emptyText: 'Chưa có lệnh nào chờ thực hiện',
  },
  {
    id: 'in_progress',
    title: 'Đang Rèn Luyện',
    mobileTitle: 'Đang làm',
    dotColor: '#F5B942',
    emptyText: 'Kéo thẻ hoặc bấm Bắt đầu / Focus',
  },
  {
    id: 'done',
    title: 'Đã Nghiệm Thu',
    mobileTitle: 'Đã xong',
    dotColor: '#10B981',
    emptyText: 'Kéo thẻ vào đây để nhận EXP & Xu',
  },
];

const SHORT_DIFFICULTY_LABELS: Record<TaskDifficulty, string> = {
  easy: 'Dễ',
  medium: 'Vừa',
  hard: 'Khó',
  boss: 'Trùm',
};

const CATEGORY_ICONS: Record<TaskCategory, React.ReactNode> = {
  'hoc-tap': <BookOpen className="w-3.5 h-3.5 shrink-0" />,
  'cong-viec': <Briefcase className="w-3.5 h-3.5 shrink-0" />,
  'the-luc': <Dumbbell className="w-3.5 h-3.5 shrink-0" />,
  'ca-nhan': <Heart className="w-3.5 h-3.5 shrink-0" />,
  'sang-tao': <Palette className="w-3.5 h-3.5 shrink-0" />,
};

const DIFFICULTY_DOT_COLORS: Record<TaskDifficulty, string> = {
  easy: 'bg-emerald-500',
  medium: 'bg-indigo-500',
  hard: 'bg-orange-500',
  boss: 'bg-rose-500',
};

const getEffectiveStatus = getEffectiveTaskStatus;

interface DragState {
  task: Task;
  mode: 'mobile' | 'desktop';
  sourceStatus: TaskStatus;
  hoverStatus: TaskStatus;
  pointerX: number;
  pointerY: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  sourceRect: DOMRect;
  insertIndex: number;
}

interface LandingState {
  task: Task;
  left: number;
  top: number;
  width: number;
  targetStatus: TaskStatus;
}

export const QuestBentoGrid: React.FC = () => {
  const {
    tasks,
    activeCategoryFilter,
    setCategoryFilter,
    searchQuery,
    activeDayTab,
    setActiveDayTab,
    moveTaskStatus,
    reorderTaskPosition,
    deleteTask,
    setActivePomodoroTaskId,
    activeFocusTaskId,
    setCreateQuestOpen,
    setEditingTask,
    processingTaskIds,
    taskLocks,
  } = useFaeQuestStore();

  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [mobileColumnTab, setMobileColumnTab] = useState<TaskStatus>('todo');
  const filterAnchorRef = useRef<HTMLDivElement | null>(null);

  // Trạng thái hiệu ứng kéo-thả & hạ cánh
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [landingState, setLandingState] = useState<LandingState | null>(null);
  const [poppingCols, setPoppingCols] = useState<Record<TaskStatus, boolean>>({
    todo: false,
    in_progress: false,
    done: false,
  });

  const colRefs = useRef<Record<TaskStatus, HTMLDivElement | null>>({
    todo: null,
    in_progress: null,
    done: null,
  });
  const mobileColRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mobileCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const placeholderRef = useRef<HTMLDivElement | null>(null);
  const justDraggedRef = useRef(false);
  const dragStateRef = useRef<DragState | null>(null);
  dragStateRef.current = dragState;

  const todayStr = getTodayString();
  const isTomorrowTask = (t: Task) => Boolean(t.target_date && t.target_date > todayStr);

  const todayTasks = useMemo(() => tasks.filter((t) => !isTomorrowTask(t)), [tasks, todayStr]);
  const tomorrowTasks = useMemo(() => tasks.filter((t) => isTomorrowTask(t)), [tasks, todayStr]);

  const todayPendingCount = useMemo(
    () => todayTasks.filter((t) => getEffectiveStatus(t) !== 'done').length,
    [todayTasks]
  );
  const todayCompletedCount = useMemo(
    () => todayTasks.filter((t) => getEffectiveStatus(t) === 'done').length,
    [todayTasks]
  );
  const tomorrowPendingCount = useMemo(
    () => tomorrowTasks.filter((t) => getEffectiveStatus(t) !== 'done').length,
    [tomorrowTasks]
  );

  const currentDayTasks = activeDayTab === 'today' ? todayTasks : tomorrowTasks;

  // Đóng Popover bộ lọc khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    if (!isFilterOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (filterAnchorRef.current && !filterAnchorRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFilterOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFilterOpen]);

  // Thống kê số lượng thực tế theo Nhóm & Độ khó (tương thích tìm kiếm hiện tại)
  const filterStats = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const catCounts: Record<TaskCategory, number> = {
      'hoc-tap': 0,
      'cong-viec': 0,
      'the-luc': 0,
      'ca-nhan': 0,
      'sang-tao': 0,
    };
    const diffCounts: Record<TaskDifficulty, number> = {
      easy: 0,
      medium: 0,
      hard: 0,
      boss: 0,
    };
    for (const task of currentDayTasks) {
      if (q && !task.title.toLowerCase().includes(q)) continue;
      if (difficultyFilter === 'all' || task.difficulty === difficultyFilter) {
        if (task.category in catCounts) catCounts[task.category] += 1;
      }
      if (activeCategoryFilter === 'all' || task.category === activeCategoryFilter) {
        if (task.difficulty in diffCounts) diffCounts[task.difficulty] += 1;
      }
    }
    const topCategory = (Object.keys(catCounts) as TaskCategory[])
      .map((id) => ({ id, count: catCounts[id] }))
      .sort((a, b) => b.count - a.count)[0];
    return { catCounts, diffCounts, topCategory };
  }, [currentDayTasks, searchQuery, activeCategoryFilter, difficultyFilter]);

  const activeFilterCount =
    (activeCategoryFilter !== 'all' ? 1 : 0) + (difficultyFilter !== 'all' ? 1 : 0);

  const resetAllFilters = () => {
    setCategoryFilter('all');
    setDifficultyFilter('all');
  };

  // Áp dụng tìm kiếm + lọc Danh mục + lọc Độ khó đồng bộ trên cả 3 cột
  const filteredTasks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return currentDayTasks.filter((task) => {
      const matchSearch = !q || task.title.toLowerCase().includes(q);
      const matchCategory = activeCategoryFilter === 'all' || task.category === activeCategoryFilter;
      const matchDifficulty = difficultyFilter === 'all' || task.difficulty === difficultyFilter;
      return matchSearch && matchCategory && matchDifficulty;
    });
  }, [currentDayTasks, searchQuery, activeCategoryFilter, difficultyFilter]);

  const columnsMap = useMemo(() => {
    const groups: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      done: [],
    };
    for (const t of filteredTasks) {
      groups[getEffectiveStatus(t)].push(t);
    }
    groups.todo.sort(compareTasksPriority);
    groups.in_progress.sort(compareTasksPriority);
    groups.done.sort((a, b) => (b.completedAt || b.createdAt) - (a.completedAt || a.createdAt));
    return groups;
  }, [filteredTasks]);

  // Kích hoạt nảy số đếm đầu cột khi số lượng thay đổi
  const prevCountsRef = useRef<Record<TaskStatus, number>>({
    todo: columnsMap.todo.length,
    in_progress: columnsMap.in_progress.length,
    done: columnsMap.done.length,
  });

  useEffect(() => {
    const statuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
    const changed: TaskStatus[] = [];
    for (const s of statuses) {
      if (prevCountsRef.current[s] !== columnsMap[s].length) {
        changed.push(s);
        prevCountsRef.current[s] = columnsMap[s].length;
      }
    }
    if (changed.length > 0) {
      setPoppingCols((prev) => {
        const next = { ...prev };
        changed.forEach((c) => {
          next[c] = true;
        });
        return next;
      });
      const timer = setTimeout(() => {
        setPoppingCols((prev) => {
          const next = { ...prev };
          changed.forEach((c) => {
            next[c] = false;
          });
          return next;
        });
      }, 420);
      return () => clearTimeout(timer);
    }
  }, [columnsMap.todo.length, columnsMap.in_progress.length, columnsMap.done.length]);

  // ================= POINTER DRAG & DROP (DESKTOP & MOBILE GRIP) =================
  const getCardElement = (taskId: string, mode: 'mobile' | 'desktop'): HTMLDivElement | null =>
    mode === 'mobile' ? mobileCardRefs.current[taskId] : cardRefs.current[taskId];

  const computeColumnAndIndex = (
    clientX: number,
    clientY: number,
    draggedId: string,
    fallbackStatus: TaskStatus,
    mode: 'mobile' | 'desktop'
  ): { hoverStatus: TaskStatus; insertIndex: number } => {
    let hoverStatus: TaskStatus = fallbackStatus;
    if (mode === 'desktop') {
      const statuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
      for (const st of statuses) {
        const colEl = colRefs.current[st];
        if (!colEl) continue;
        const rect = colEl.getBoundingClientRect();
        if (
          clientX >= rect.left - 16 &&
          clientX <= rect.right + 16 &&
          clientY >= rect.top - 16 &&
          clientY <= rect.bottom + 16
        ) {
          hoverStatus = st;
          break;
        }
      }
    }

    const colTasks = columnsMap[hoverStatus].filter((t) => t.id !== draggedId);
    let insertIndex = colTasks.length;
    for (let i = 0; i < colTasks.length; i++) {
      const cardEl = getCardElement(colTasks[i].id, mode);
      if (!cardEl) continue;
      const r = cardEl.getBoundingClientRect();
      if (clientY < r.top + r.height / 2) {
        insertIndex = i;
        break;
      }
    }
    return { hoverStatus, insertIndex };
  };

  const startCardDrag = (
    task: Task,
    startX: number,
    startY: number,
    mode: 'mobile' | 'desktop',
    cardEl: HTMLDivElement,
    activateThresholdPx: number
  ) => {
    const sourceStatus = getEffectiveStatus(task);
    // Khóa thẻ ở cột Đã Nghiệm Thu khỏi thao tác kéo ngược
    if (sourceStatus === 'done') return;
    if (processingTaskIds?.includes(task.id)) return;
    if (taskLocks?.[task.id] && taskLocks[task.id] > Date.now()) return;

    const cardRect = cardEl.getBoundingClientRect();
    const offsetX = startX - cardRect.left;
    const offsetY = startY - cardRect.top;

    let draggingActivated = false;

    const onPointerMove = (moveEvt: PointerEvent) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;

      if (!draggingActivated) {
        if (Math.hypot(dx, dy) < activateThresholdPx) return;
        draggingActivated = true;
        justDraggedRef.current = true;
        document.body.classList.add('u255-grabbing');
      }

      const { hoverStatus, insertIndex } = computeColumnAndIndex(
        moveEvt.clientX,
        moveEvt.clientY,
        task.id,
        sourceStatus,
        mode
      );

      setDragState({
        task,
        mode,
        sourceStatus,
        hoverStatus,
        pointerX: moveEvt.clientX,
        pointerY: moveEvt.clientY,
        offsetX,
        offsetY,
        width: cardRect.width,
        height: cardRect.height,
        sourceRect: cardRect,
        insertIndex,
      });
    };

    const onPointerUp = async (upEvt: PointerEvent) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.body.classList.remove('u255-grabbing');

      if (!draggingActivated) return;

      const latest = dragStateRef.current;
      const targetStatus = latest ? latest.hoverStatus : sourceStatus;
      const dropIndex = latest ? latest.insertIndex : 0;
      const visibleTargetIds = columnsMap[targetStatus]
        .filter((t) => t.id !== task.id)
        .map((t) => t.id);
      const sourceList = columnsMap[sourceStatus];
      const originalIndex = sourceList.findIndex((t) => t.id === task.id);
      const didMovePosition =
        targetStatus !== sourceStatus || (originalIndex !== -1 && dropIndex !== originalIndex);

      const releaseLeft = upEvt.clientX - offsetX;
      const releaseTop = upEvt.clientY - offsetY;
      const phRect = placeholderRef.current?.getBoundingClientRect();

      // Đặt thẻ ở tọa độ hiện tại rồi trượt hạ cánh mượt tới ô giữ chỗ
      setDragState(null);
      setLandingState({
        task,
        left: releaseLeft,
        top: releaseTop,
        width: cardRect.width,
        targetStatus,
      });

      const commitCoords = phRect
        ? { x: phRect.left + phRect.width * 0.5, y: phRect.top + 20 }
        : { x: upEvt.clientX, y: upEvt.clientY };

      requestAnimationFrame(() => {
        if (phRect) {
          setLandingState((prev) =>
            prev ? { ...prev, left: phRect.left, top: phRect.top } : null
          );
        }
      });

      let moveSucceeded = true;
      if (didMovePosition) {
        if (targetStatus === 'done') {
          moveSucceeded = await moveTaskStatus(task.id, 'done', commitCoords);
        } else {
          moveSucceeded = await reorderTaskPosition(
            task.id,
            targetStatus,
            visibleTargetIds,
            dropIndex,
            commitCoords
          );
        }
      }

      if (!moveSucceeded) {
        // Bật ngược thẻ mượt về vị trí cũ nếu bị Anti-Cheat hoặc lỗi mạng từ chối
        setLandingState({
          task,
          left: phRect ? phRect.left : releaseLeft,
          top: phRect ? phRect.top : releaseTop,
          width: cardRect.width,
          targetStatus: sourceStatus,
        });
        requestAnimationFrame(() => {
          setLandingState((prev) =>
            prev
              ? {
                ...prev,
                left: cardRect.left,
                top: cardRect.top,
                targetStatus: sourceStatus,
              }
              : null
          );
        });
      }

      window.setTimeout(() => {
        setLandingState(null);
      }, 290);

      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 90);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const handleCardPointerDown = (task: Task, e: React.PointerEvent<HTMLDivElement>) => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, [data-no-drag="true"]')) return;
    startCardDrag(task, e.clientX, e.clientY, 'desktop', e.currentTarget, 5);
  };

  const handleGripPointerDown = (
    task: Task,
    mode: 'mobile' | 'desktop',
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (e.button !== 0 && e.pointerType !== 'touch') return;
    e.stopPropagation();
    e.preventDefault();
    const cardEl =
      (e.currentTarget.closest('[data-task-card="true"]') as HTMLDivElement | null) ||
      getCardElement(task.id, mode);
    if (!cardEl) return;
    startCardDrag(task, e.clientX, e.clientY, mode, cardEl, e.pointerType === 'touch' ? 2 : 3);
  };

  const handleNudgePriority = async (
    task: Task,
    status: TaskStatus,
    delta: -1 | 1,
    restoreFocusMode?: 'mobile' | 'desktop'
  ) => {
    if (status === 'done') return;
    if (processingTaskIds?.includes(task.id)) return;
    if (taskLocks?.[task.id] && taskLocks[task.id] > Date.now()) return;

    const colTasks = columnsMap[status];
    const currentIndex = colTasks.findIndex((t) => t.id === task.id);
    if (currentIndex === -1) return;

    const nextIndex = currentIndex + delta;
    if (nextIndex < 0 || nextIndex >= colTasks.length) return;

    const visibleTargetIds = colTasks.filter((t) => t.id !== task.id).map((t) => t.id);
    await reorderTaskPosition(task.id, status, visibleTargetIds, nextIndex);

    if (restoreFocusMode) {
      requestAnimationFrame(() => {
        getCardElement(task.id, restoreFocusMode)?.focus();
      });
    }
  };

  // ================= ĐIỀU HƯỚNG BÀN PHÍM (ArrowLeft / ArrowRight & ArrowUp / ArrowDown) =================
  const handleCardKeyDown = async (
    task: Task,
    mode: 'mobile' | 'desktop',
    e: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if ((e.target as HTMLElement).closest('button')) return;

    const currentStatus = getEffectiveStatus(task);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (currentStatus === 'done') return;
      e.preventDefault();
      await handleNudgePriority(task, currentStatus, e.key === 'ArrowUp' ? -1 : 1, mode);
      return;
    }

    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    if (currentStatus === 'done' && e.key === 'ArrowLeft') {
      e.preventDefault();
      toast.info('Lệnh đã được nghiệm thu', 'Không thể kéo ngược nhiệm vụ đã hoàn thành');
      return;
    }

    const order: TaskStatus[] = ['todo', 'in_progress', 'done'];
    const idx = order.indexOf(currentStatus);
    const nextIdx = e.key === 'ArrowRight' ? Math.min(2, idx + 1) : Math.max(0, idx - 1);
    const targetStatus = order[nextIdx];
    if (targetStatus === currentStatus) return;

    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    await moveTaskStatus(task.id, targetStatus, { x: rect.right, y: rect.top });
  };

  // Render nội dung 1 thẻ nhiệm vụ Dark Fantasy
  const renderCardInner = (
    task: Task,
    status: TaskStatus,
    options?: {
      rankIndex?: number;
      totalInCol?: number;
      mode?: 'mobile' | 'desktop';
      isPortal?: boolean;
    }
  ) => {
    const diff = DIFFICULTIES[task.difficulty] || DIFFICULTIES.medium;
    const cat = CATEGORIES[task.category] || CATEGORIES['ca-nhan'];
    const isTomorrow = isTomorrowTask(task);
    const isProcessing = Boolean(processingTaskIds?.includes(task.id));
    const isLocked = Boolean(taskLocks?.[task.id] && taskLocks[task.id] > Date.now());
    const isFocusingThis = activeFocusTaskId === task.id && status !== 'done';
    const isDone = status === 'done';
    const rankIndex = options?.rankIndex ?? -1;
    const totalInCol = options?.totalInCol ?? 0;
    const mode = options?.mode ?? 'desktop';
    const isPortal = Boolean(options?.isPortal);
    const isTopTodo = status === 'todo' && rankIndex === 0;

    return (
      <>
        {/* Dòng trên: Tay cầm kéo + Thẻ ưu tiên + Tiêu đề + Nút Đẩy Ưu Tiên / Sửa / Xóa */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-1.5 min-w-0 flex-1">
            {!isDone && !isPortal && (
              <button
                type="button"
                data-no-drag="true"
                onPointerDown={(e) => handleGripPointerDown(task, mode, e)}
                onClick={(e) => e.stopPropagation()}
                className="u255-grip mt-0.5 -ml-1 w-6 h-7 lg:w-5 lg:h-6 rounded-md text-fq-ink-3 hover:text-fq-ink hover:bg-fq-surface-2/80 flex items-center justify-center shrink-0 transition-colors cursor-grab active:cursor-grabbing"
                title="Kéo để sắp xếp ưu tiên"
                aria-label="Kéo để sắp xếp ưu tiên"
              >
                <GripVertical className="w-3.5 h-3.5" />
              </button>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                {!isDone && rankIndex >= 0 && (
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] tabular-nums leading-none ${isTopTodo
                      ? 'font-extrabold bg-[var(--fq-gold-soft)] border-[var(--fq-gold)]/45 text-[var(--fq-gold)] shadow-sm'
                      : 'font-bold bg-fq-surface-2/90 border-fq-line text-fq-ink-3'
                      }`}
                  >
                    <span>#{rankIndex + 1}</span>
                    {isTopTodo && <span>Ưu tiên</span>}
                  </span>
                )}
                {isFocusingThis && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/50 text-[10px] font-extrabold text-fq-gold animate-pulse">
                    <Timer className="w-2.5 h-2.5" />
                    <span>Đang Focus</span>
                  </span>
                )}
                {isTomorrow && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 dark:bg-amber-950/70 border border-amber-500/40 text-[10px] font-bold text-fq-gold">
                    <Sunrise className="w-2.5 h-2.5" />
                    <span>Ngày mai</span>
                  </span>
                )}
                {task.isDailyRecurring && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-fq-surface-2 border border-fq-line text-[9px] font-bold text-fq-ink-2">
                    <Repeat className="w-2.5 h-2.5" />
                    <span>Hằng ngày</span>
                  </span>
                )}
              </div>

              <h4
                className={`text-sm font-bold leading-snug break-words [overflow-wrap:anywhere] ${isDone ? 'line-through text-fq-ink-3' : 'text-fq-ink'
                  }`}
              >
                {task.title}
              </h4>
            </div>
          </div>

          {/* Nút Đổi Ưu Tiên (↑/↓) + Sửa & Xóa gọn khi hover trên Desktop, 1 chạm trên Mobile */}
          {!isPortal && (
            <div className="flex items-center gap-1 shrink-0 opacity-95 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              {!isDone && totalInCol > 1 && (
                <>
                  <button
                    type="button"
                    disabled={rankIndex <= 0}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleNudgePriority(task, status, -1);
                    }}
                    className={`w-8 h-8 lg:w-7 lg:h-7 rounded-xl lg:rounded-lg bg-fq-surface-2 border border-fq-line flex items-center justify-center transition ${rankIndex <= 0
                      ? 'opacity-35 cursor-not-allowed text-fq-ink-3'
                      : 'hover:bg-fq-surface-3 text-fq-ink-2 hover:text-fq-ink cursor-pointer'
                      }`}
                    title="Đẩy lên ưu tiên cao hơn"
                    aria-label="Đẩy lên ưu tiên cao hơn"
                  >
                    <ArrowUp className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={rankIndex >= totalInCol - 1}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleNudgePriority(task, status, 1);
                    }}
                    className={`w-8 h-8 lg:w-7 lg:h-7 rounded-xl lg:rounded-lg bg-fq-surface-2 border border-fq-line flex items-center justify-center transition ${rankIndex >= totalInCol - 1
                      ? 'opacity-35 cursor-not-allowed text-fq-ink-3'
                      : 'hover:bg-fq-surface-3 text-fq-ink-2 hover:text-fq-ink cursor-pointer'
                      }`}
                    title="Hạ xuống ưu tiên thấp hơn"
                    aria-label="Hạ xuống ưu tiên thấp hơn"
                  >
                    <ArrowDown className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
                  </button>
                </>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingTask(task);
                }}
                className="w-8 h-8 lg:w-7 lg:h-7 rounded-xl lg:rounded-lg bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-fq-ink-2 hover:text-fq-ink flex items-center justify-center transition cursor-pointer"
                title="Chỉnh sửa lệnh"
              >
                <Pencil className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}
                className="w-8 h-8 lg:w-7 lg:h-7 rounded-xl lg:rounded-lg bg-fq-surface-2 hover:bg-rose-500/15 border border-fq-line hover:border-rose-500/50 text-fq-ink-2 hover:text-fq-danger flex items-center justify-center transition cursor-pointer"
                title="Xóa nhiệm vụ"
              >
                <Trash2 className="w-3.5 h-3.5 lg:w-3 lg:h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Mô tả ngắn nếu có */}
        {task.description && (
          <p className="text-xs text-fq-ink-2 line-clamp-1 break-words [overflow-wrap:anywhere] mt-1">{task.description}</p>
        )}

        {/* Dòng giữa: Tag Danh mục (5 màu Lục Giác) + Nhãn Độ khó + Thưởng EXP/Xu */}
        <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cat.badgeBg}`}>
              {cat.label}
            </span>
            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${diff.badgeClass}`}>
              {SHORT_DIFFICULTY_LABELS[task.difficulty] || 'Vừa'}
            </span>
            {Boolean(task.focusDuration) && !isDone && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-fq-surface-2 border border-fq-line text-fq-gold inline-flex items-center gap-0.5">
                <Timer className="w-2.5 h-2.5" />
                <span>{task.focusDuration}p</span>
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-fq-surface-2 border border-fq-line text-[11px] font-extrabold shrink-0">
            <span className={isDone ? 'text-fq-mint' : 'text-fq-ink'}>
              +{task.lastAwardedExp ?? diff.exp} EXP
            </span>
            <span className="text-fq-ink-2 flex items-center gap-0.5 font-bold">
              <span>• +{task.lastAwardedCoins ?? diff.coins}</span>
              <CoinIcon size="xs" />
            </span>
          </div>
        </div>

        {/* Dòng đáy: Thao tác 1 chạm / Nút Focus / Dấu tích xanh */}
        <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-fq-line">
          {isDone ? (
            <>
              <span className="text-[11px] font-semibold text-fq-mint">
                Đã hoàn tất rèn luyện
              </span>
              <em title="Đã nghiệm thu thành công">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </em>
            </>
          ) : isTomorrow ? (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-fq-surface-2 border border-amber-500/35 text-[11px] font-bold text-fq-gold cursor-not-allowed">
              <Sunrise className="w-3 h-3" />
              <span>Mở khóa vào ngày mai</span>
            </div>
          ) : status === 'todo' ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void moveTaskStatus(task.id, 'in_progress');
                }}
                className="min-h-[40px] lg:min-h-[34px] px-3.5 lg:px-3 py-1.5 lg:py-1 rounded-full bg-fq-surface-2 hover:bg-amber-500/15 border border-fq-line hover:border-amber-500/50 text-xs font-bold text-fq-ink hover:text-fq-gold inline-flex items-center gap-1 transition cursor-pointer active:scale-95"
              >
                <span>Bắt đầu</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePomodoroTaskId(task.id);
                }}
                className="min-h-[40px] lg:min-h-[34px] px-3.5 lg:px-3 py-1.5 lg:py-1 rounded-full bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] font-extrabold text-xs inline-flex items-center gap-1.5 shadow transition cursor-pointer active:scale-95"
                title={`Bắt đầu Focus (${task.focusDuration || 25} phút)`}
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Focus</span>
              </button>
            </>
          ) : (
            /* Cột in_progress */
            <>
              <button
                type="button"
                disabled={isProcessing || isLocked}
                onClick={(e) => {
                  e.stopPropagation();
                  const r = e.currentTarget.getBoundingClientRect();
                  void moveTaskStatus(task.id, 'done', { x: r.right + 8, y: r.top });
                }}
                className={`min-h-[40px] lg:min-h-[34px] px-3.5 lg:px-3 py-1.5 lg:py-1 rounded-full border font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${isProcessing || isLocked
                  ? 'opacity-50 bg-fq-surface-2 border-fq-line text-fq-ink-2 cursor-not-allowed'
                  : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/45 text-fq-mint shadow-sm'
                  }`}
              >
                {isProcessing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                )}
                <span>{isProcessing ? 'Đang xử lý...' : 'Nghiệm thu'}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePomodoroTaskId(task.id);
                }}
                className={`min-h-[40px] lg:min-h-[34px] px-3.5 lg:px-3 py-1.5 lg:py-1 rounded-full font-extrabold text-xs inline-flex items-center gap-1.5 shadow transition cursor-pointer active:scale-95 ${isFocusingThis
                  ? 'bg-amber-400 text-[#06141B]'
                  : 'bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B]'
                  }`}
                title={`Mở đồng hồ Focus (${task.focusDuration || 25} phút)`}
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isFocusingThis ? 'Mở Focus' : 'Focus'}</span>
              </button>
            </>
          )}
        </div>
      </>
    );
  };

  // Render danh sách thẻ của 1 cột (hỗ trợ chèn khung giữ chỗ .u255-ph)
  const renderColumnList = (col: ColumnDef, mode: 'mobile' | 'desktop') => {
    const colTasks = columnsMap[col.id];
    const isDraggingHere = Boolean(
      dragState && dragState.mode === mode && dragState.hoverStatus === col.id
    );
    const listWithoutDragged =
      dragState && dragState.mode === mode
        ? colTasks.filter((t) => t.id !== dragState.task.id)
        : colTasks;

    if (listWithoutDragged.length === 0 && !isDraggingHere) {
      return (
        <div className="py-10 px-4 text-center rounded-xl border border-dashed border-fq-line bg-fq-surface/40">
          <p className="text-xs text-fq-ink-2 font-medium">{col.emptyText}</p>
        </div>
      );
    }

    const elements: React.ReactNode[] = [];
    const enableDragOnDesktop = mode === 'desktop';

    listWithoutDragged.forEach((task, idx) => {
      if (isDraggingHere && dragState && dragState.insertIndex === idx) {
        elements.push(
          <div
            key="kanban-placeholder"
            ref={placeholderRef}
            className="u255-ph"
            style={{ height: `${dragState.height}px` }}
          />
        );
      }

      const isBeingLanded = Boolean(
        landingState && landingState.task.id === task.id && landingState.targetStatus === col.id
      );
      const rankIndex = colTasks.findIndex((t) => t.id === task.id);
      const isTopPriority = col.id === 'todo' && rankIndex === 0;

      elements.push(
        <div
          key={task.id}
          ref={(el) => {
            if (mode === 'mobile') {
              mobileCardRefs.current[task.id] = el;
            } else {
              cardRefs.current[task.id] = el;
            }
          }}
          data-task-card="true"
          tabIndex={0}
          onKeyDown={(e) => void handleCardKeyDown(task, mode, e)}
          onPointerDown={
            enableDragOnDesktop ? (e) => handleCardPointerDown(task, e) : undefined
          }
          onClick={() => {
            if (!dragState && !justDraggedRef.current) setEditingTask(task);
          }}
          style={isBeingLanded ? { opacity: 0 } : undefined}
          className={`u255-cd group ${col.id !== 'done' ? 'is-draggable' : 'is-done'} ${isTopPriority ? 'is-top-priority' : ''
            }`}
        >
          {renderCardInner(task, col.id, {
            rankIndex,
            totalInCol: colTasks.length,
            mode,
          })}
        </div>
      );
    });

    if (isDraggingHere && dragState && dragState.insertIndex >= listWithoutDragged.length) {
      elements.push(
        <div
          key="kanban-placeholder"
          ref={placeholderRef}
          className="u255-ph"
          style={{ height: `${dragState.height}px` }}
        />
      );
    }

    return <div className="space-y-2.5">{elements}</div>;
  };

  const categoryEntries = Object.values(CATEGORIES);

  return (
    <div id="tour-task-grid" className="space-y-4">
      {/* ================= 1. THANH CÔNG CỤ GỌN & BỘ LỌC THÔNG MINH ================= */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          {/* Tiêu đề + Bộ đếm + Chip đang lọc (chỉ hiện khi đang kích hoạt) */}
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-fq-surface-2 border border-fq-line flex items-center justify-center text-fq-ink shadow-md shrink-0">
              {activeDayTab === 'today' ? (
                <Swords className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
              ) : (
                <Sunrise className="w-4 h-4 text-fq-gold" />
              )}
            </div>
            <h3 className="font-rpg font-extrabold text-base sm:text-xl text-fq-ink tracking-wide flex items-center gap-2 min-w-0">
              <span className="truncate">
                {activeDayTab === 'today' ? 'Bảng Lệnh Rèn Luyện' : 'Kế Hoạch Ngày Mai'}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-fq-surface-2 border border-fq-line text-fq-ink shrink-0">
                {activeDayTab === 'today'
                  ? `${todayCompletedCount}/${todayTasks.length}`
                  : `${tomorrowTasks.length} lệnh`}
              </span>
            </h3>

            {/* Chip tóm tắt bộ lọc đang bật — chạm 1 lần để gỡ ngay */}
            <AnimatePresence initial={false}>
              {activeCategoryFilter !== 'all' && CATEGORIES[activeCategoryFilter as TaskCategory] && (
                <motion.button
                  key={`chip-cat-${activeCategoryFilter}`}
                  type="button"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setCategoryFilter('all')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold cursor-pointer hover:brightness-95 transition ${CATEGORIES[activeCategoryFilter as TaskCategory].badgeBg
                    }`}
                  title="Bấm để bỏ lọc nhóm này"
                >
                  {CATEGORY_ICONS[activeCategoryFilter as TaskCategory]}
                  <span>{CATEGORIES[activeCategoryFilter as TaskCategory].label}</span>
                  <X className="w-3 h-3 opacity-80" />
                </motion.button>
              )}

              {difficultyFilter !== 'all' && (
                <motion.button
                  key={`chip-diff-${difficultyFilter}`}
                  type="button"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setDifficultyFilter('all')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-fq-gold/15 border border-fq-gold/40 text-[11px] font-bold text-fq-gold cursor-pointer hover:bg-fq-gold/25 transition"
                  title="Bấm để bỏ lọc độ khó"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${DIFFICULTY_DOT_COLORS[difficultyFilter as TaskDifficulty] || 'bg-fq-gold'
                      }`}
                  />
                  <span>
                    {SHORT_DIFFICULTY_LABELS[difficultyFilter as TaskDifficulty] || difficultyFilter}
                  </span>
                  <X className="w-3 h-3 opacity-80" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Cụm điều khiển bên phải: Smart Filter Pill + Hôm nay / Ngày mai */}
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
            {/* Nút mở Bộ Lọc Thông Minh (#SmartFilter) */}
            <div ref={filterAnchorRef} className="relative shrink-0">
              <button
                type="button"
                aria-expanded={isFilterOpen}
                aria-haspopup="dialog"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className={`min-h-[36px] sm:min-h-[34px] px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${isFilterOpen || activeFilterCount > 0
                  ? 'bg-fq-surface text-fq-ink border-fq-gold/50 shadow-sm ring-1 ring-fq-gold/20'
                  : 'bg-fq-surface-2 hover:bg-fq-surface-3 text-fq-ink-2 hover:text-fq-ink border-fq-line'
                  }`}
                title="Mở bộ lọc Nhóm & Độ khó thông minh"
              >
                <SlidersHorizontal
                  className={`w-3.5 h-3.5 ${activeFilterCount > 0 ? 'text-fq-gold' : 'text-fq-ink-2'
                    }`}
                />
                <span>Lọc</span>
                {activeFilterCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F1F29] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:text-[#06141B] text-[10px] font-black flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Smart Filter Popover */}
              <AnimatePresence>
                {isFilterOpen && (
                  <motion.div
                    role="dialog"
                    aria-label="Bộ lọc nhiệm vụ thông minh"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 sm:left-auto sm:right-0 top-[calc(100%+8px)] w-[min(92vw,376px)] rounded-2xl bg-fq-surface border border-fq-line-2 shadow-[0_18px_40px_var(--fq-shadow-strong)] p-3.5 sm:p-4 z-40 space-y-3.5"
                  >
                    {/* Header Popover */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-fq-line">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-fq-ink">
                          Bộ lọc thông minh
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-fq-surface-2 text-fq-ink-2 border border-fq-line tabular-nums">
                          {filteredTasks.length}/{currentDayTasks.length} lệnh
                        </span>
                      </div>

                      {activeFilterCount > 0 ? (
                        <button
                          type="button"
                          onClick={resetAllFilters}
                          className="text-[11px] font-bold text-fq-danger hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Đặt lại</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsFilterOpen(false)}
                          className="p-1 rounded-full text-fq-ink-3 hover:text-fq-ink hover:bg-fq-surface-2 transition cursor-pointer"
                          aria-label="Đóng bộ lọc"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Gợi ý nhanh theo dữ liệu thực tế */}
                    {currentDayTasks.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-fq-ink-3 block">
                          Gợi ý nhanh
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {filterStats.topCategory && filterStats.topCategory.count > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const topId = filterStats.topCategory.id;
                                setCategoryFilter(activeCategoryFilter === topId ? 'all' : topId);
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 transition cursor-pointer ${activeCategoryFilter === filterStats.topCategory.id
                                ? 'bg-[#0F1F29] text-[#FCFBF8] border-[#0F1F29] dark:bg-[#CCD0CF] dark:text-[#06141B] dark:border-[#CCD0CF]'
                                : 'bg-fq-surface-2 hover:bg-fq-surface-3 text-fq-ink border-fq-line'
                                }`}
                            >
                              <Sparkles className="w-3 h-3 text-fq-gold" />
                              <span>
                                Trọng tâm: {CATEGORIES[filterStats.topCategory.id].label} (
                                {filterStats.topCategory.count})
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setDifficultyFilter(difficultyFilter === 'boss' ? 'all' : 'boss')
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 transition cursor-pointer ${difficultyFilter === 'boss'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-fq-surface-2 hover:bg-fq-surface-3 text-fq-ink border-fq-line'
                              }`}
                          >
                            <Flame className="w-3 h-3 text-rose-500 dark:text-rose-400" />
                            <span>Săn Trùm ({filterStats.diffCounts.boss})</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setDifficultyFilter(difficultyFilter === 'easy' ? 'all' : 'easy')
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 transition cursor-pointer ${difficultyFilter === 'easy'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-fq-surface-2 hover:bg-fq-surface-3 text-fq-ink border-fq-line'
                              }`}
                          >
                            <Zap className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Nhanh gọn ({filterStats.diffCounts.easy})</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Nhóm Lệnh (Categories) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-fq-ink-3">
                          Nhóm Lệnh
                        </span>
                        {activeCategoryFilter !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setCategoryFilter('all')}
                            className="text-[10px] font-bold text-fq-ink-2 hover:text-fq-ink cursor-pointer"
                          >
                            Tất cả
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {categoryEntries.map((cat) => {
                          const selected = activeCategoryFilter === cat.id;
                          const count = filterStats.catCounts[cat.id] || 0;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setCategoryFilter(selected ? 'all' : cat.id)}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border inline-flex items-center gap-1.5 transition cursor-pointer ${selected
                                ? `${cat.badgeBg} ring-1 ring-current/25 shadow-sm`
                                : `bg-fq-page hover:bg-fq-surface-2 text-fq-ink border-fq-line ${count === 0 ? 'opacity-50' : ''
                                }`
                                }`}
                            >
                              {CATEGORY_ICONS[cat.id]}
                              <span>{cat.label}</span>
                              <span
                                className={`text-[10px] tabular-nums px-1 rounded ${selected ? 'bg-black/10 dark:bg-white/15' : 'text-fq-ink-3'
                                  }`}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Cấp Độ Khó (Difficulty Tiers) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-fq-ink-3">
                          Độ Khó
                        </span>
                        {difficultyFilter !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setDifficultyFilter('all')}
                            className="text-[10px] font-bold text-fq-ink-2 hover:text-fq-ink cursor-pointer"
                          >
                            Mọi độ khó
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(['easy', 'medium', 'hard', 'boss'] as TaskDifficulty[]).map((diffId) => {
                          const active = difficultyFilter === diffId;
                          const count = filterStats.diffCounts[diffId] || 0;
                          return (
                            <button
                              key={diffId}
                              type="button"
                              onClick={() => setDifficultyFilter(active ? 'all' : diffId)}
                              className={`px-2 py-1.5 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 transition cursor-pointer ${active
                                ? 'bg-[#0F1F29] text-[#FCFBF8] border-[#0F1F29] dark:bg-[#CCD0CF] dark:text-[#06141B] dark:border-[#CCD0CF] shadow-sm'
                                : `bg-fq-page hover:bg-fq-surface-2 text-fq-ink border-fq-line ${count === 0 ? 'opacity-50' : ''
                                }`
                                }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${DIFFICULTY_DOT_COLORS[diffId]}`}
                              />
                              <span>{SHORT_DIFFICULTY_LABELS[diffId]}</span>
                              <span
                                className={`text-[9.5px] tabular-nums ${active ? 'opacity-80' : 'text-fq-ink-3'
                                  }`}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Chuyển Ngày: Hôm nay vs Ngày mai */}
            <div className="grid grid-cols-2 sm:flex items-center p-1 rounded-full bg-fq-surface-2 border border-fq-line text-xs relative shadow-inner flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => setActiveDayTab('today')}
                className={`min-h-[34px] sm:min-h-0 px-3 py-1 rounded-full font-bold transition-colors cursor-pointer relative z-10 flex items-center justify-center gap-1.5 ${activeDayTab === 'today' ? 'text-fq-ink' : 'text-fq-ink-2 hover:text-fq-ink'
                  }`}
              >
                {activeDayTab === 'today' && (
                  <motion.div
                    layoutId="activeDayTabIndicator"
                    className="absolute inset-0 rounded-full bg-fq-surface border border-fq-line-2 shadow-sm z-[-1]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span>Hôm nay</span>
                {todayPendingCount > 0 && (
                  <span className="text-[10px] font-extrabold px-1.5 rounded-full bg-fq-page text-fq-ink border border-fq-line">
                    {todayPendingCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveDayTab('tomorrow')}
                className={`min-h-[34px] sm:min-h-0 px-3 py-1 rounded-full font-bold transition-colors cursor-pointer relative z-10 flex items-center justify-center gap-1.5 ${activeDayTab === 'tomorrow' ? 'text-fq-ink' : 'text-fq-ink-2 hover:text-fq-ink'
                  }`}
              >
                {activeDayTab === 'tomorrow' && (
                  <motion.div
                    layoutId="activeDayTabIndicator"
                    className="absolute inset-0 rounded-full bg-fq-surface border border-fq-line-2 shadow-sm z-[-1]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span>Ngày mai</span>
                {tomorrowPendingCount > 0 && (
                  <span className="text-[10px] font-extrabold px-1.5 rounded-full bg-amber-500/20 text-fq-gold border border-amber-500/35">
                    {tomorrowPendingCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 2. TRẠNG THÁI TRỐNG HOÀN TOÀN ================= */}
      {currentDayTasks.length === 0 ? (
        <div className="relative overflow-hidden rounded-[24px] p-8 sm:p-12 bg-[#FCFBF8] dark:bg-[#0B1922] border border-fq-line text-center shadow-xl">
          {/* Ảnh nền Bảng Nhiệm Vụ mờ dịu (chỉ hiện khi chưa có task nào) */}
          <img
            src="/assets/empty-quest-board.jpg"
            alt="Bảng nhiệm vụ FaeQuest"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.48] dark:opacity-[0.58] brightness-110 contrast-[1.06] saturate-[1.08] scale-[1.02] pointer-events-none select-none"
            loading="lazy"
          />

          {/* Lớp phủ tỏa tâm: bảo vệ độ đọc chữ ở giữa nhưng mở thoáng hình ảnh xung quanh cho cả Sáng & Tối */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(252,251,248,0.78)_0%,rgba(252,251,248,0.52)_34%,rgba(246,241,232,0.18)_68%,rgba(242,239,233,0.34)_100%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(11,25,34,0.48)_0%,rgba(8,20,28,0.24)_50%,rgba(6,20,27,0.52)_100%)] pointer-events-none" />

          <div className="relative z-10 space-y-3.5">
            <div className="w-14 h-14 rounded-2xl bg-[#FCFBF8]/90 dark:bg-[#10222E]/85 backdrop-blur-md border border-fq-line mx-auto flex items-center justify-center text-fq-ink shadow-md">
              {activeDayTab === 'today' ? (
                <Sparkles className="w-7 h-7 text-sky-600 dark:text-cyan-300" />
              ) : (
                <Sunrise className="w-7 h-7 text-fq-gold" />
              )}
            </div>
            <h4 className="text-base font-extrabold text-fq-ink [text-shadow:0_1px_10px_rgba(252,251,248,0.95)] dark:[text-shadow:0_1px_12px_rgba(6,20,27,0.95)]">
              {activeDayTab === 'today'
                ? 'Chưa có nhiệm vụ nào hôm nay'
                : 'Chưa có nhiệm vụ nào được lên lịch cho ngày mai'}
            </h4>
            <p className="text-xs text-[#2B3B47] dark:text-fq-ink-2 max-w-sm mx-auto font-semibold [text-shadow:0_1px_8px_rgba(252,251,248,0.95)] dark:[text-shadow:0_1px_10px_rgba(6,20,27,0.95)]">
              {activeDayTab === 'today'
                ? 'Hãy bắt đầu khắc lệnh nhiệm vụ mới để tích lũy EXP và thăng hạng Thợ Săn ngay hôm nay!'
                : 'Lên lịch trước các mục tiêu ngày mai để sẵn sàng bứt phá ngay khi thức dậy!'}
            </p>
            <button
              type="button"
              onClick={() => setCreateQuestOpen(true)}
              className="px-5 py-2.5 rounded-full bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] font-extrabold text-xs inline-flex items-center gap-1.5 shadow-lg active:scale-95 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{activeDayTab === 'today' ? 'Khắc Lệnh Đầu Tiên' : 'Lên Lịch Ngày Mai'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {filteredTasks.length === 0 && (activeFilterCount > 0 || searchQuery.trim().length > 0) && (
            <div className="rounded-2xl px-4 py-3 bg-fq-surface border border-fq-line flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <span className="text-xs font-semibold text-fq-ink-2">
                Không có lệnh nào khớp với bộ lọc hoặc từ khóa tìm kiếm hiện tại.
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-3 py-1 rounded-full bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-[11px] font-bold text-fq-ink inline-flex items-center gap-1 cursor-pointer transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Xóa bộ lọc</span>
              </button>
            </div>
          )}

          {/* ================= 3A. GIAO DIỆN MOBILE / TABLET (< 1024px): TAB 3 CỘT ================= */}
          <div className="lg:hidden space-y-3">
            {/* Thanh Tab 3 Cột Gọn Gàng (Không cắt chữ trên màn hình hẹp) */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-fq-surface-2 border border-fq-line">
              {KANBAN_COLUMNS.map((col) => {
                const count = columnsMap[col.id].length;
                const isSelected = mobileColumnTab === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setMobileColumnTab(col.id)}
                    className={`min-h-[44px] px-1.5 sm:px-2.5 py-1.5 rounded-xl flex items-center justify-center gap-1 sm:gap-1.5 text-xs font-bold transition relative cursor-pointer ${isSelected
                      ? 'text-fq-ink'
                      : 'text-fq-ink-2 hover:text-fq-ink'
                      }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="mobileKanbanColumnPill"
                        className="absolute inset-0 rounded-xl bg-fq-surface border border-fq-line-2 shadow-sm z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span
                      className="w-2 h-2 rounded-full shrink-0 relative z-10"
                      style={{ backgroundColor: col.dotColor }}
                    />
                    <span className="sm:hidden text-[11px] whitespace-nowrap relative z-10">
                      {col.mobileTitle}
                    </span>
                    <span className="hidden sm:inline text-[11px] truncate relative z-10">
                      {col.title}
                    </span>
                    <span className="u255-ch relative z-10">
                      <b className={poppingCols[col.id] ? 'is-pop' : ''}>{count}</b>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Danh sách thẻ thuộc cột đang chọn trên Mobile (cuộn dọc mượt 100%) */}
            <div
              ref={mobileColRef}
              className={`u255-col p-2.5 sm:p-3.5 ${dragState && dragState.mode === 'mobile' && dragState.hoverStatus === mobileColumnTab
                ? 'is-over-same'
                : ''
                }`}
              data-status={mobileColumnTab}
            >
              {renderColumnList(
                KANBAN_COLUMNS.find((c) => c.id === mobileColumnTab) || KANBAN_COLUMNS[0],
                'mobile'
              )}
            </div>
          </div>

          {/* ================= 3B. GIAO DIỆN DESKTOP (>= 1024px): BẢNG KANBAN 3 CỘT ================= */}
          <div className="hidden lg:grid lg:grid-cols-3 gap-4 items-start">
            {KANBAN_COLUMNS.map((col) => {
              const count = columnsMap[col.id].length;
              const isHoveringThis = Boolean(
                dragState && dragState.mode === 'desktop' && dragState.hoverStatus === col.id
              );
              const isOverDifferent = isHoveringThis && dragState?.sourceStatus !== col.id;
              const isOverSame = isHoveringThis && dragState?.sourceStatus === col.id;

              return (
                <div
                  key={col.id}
                  ref={(el) => {
                    colRefs.current[col.id] = el;
                  }}
                  data-status={col.id}
                  className={`u255-col flex flex-col p-3.5 ${isOverDifferent ? 'is-over' : isOverSame ? 'is-over-same' : ''
                    }`}
                >
                  {/* Đầu cột: Chấm màu + Tên cột + Số đếm bật nảy */}
                  <div className="u255-ch pb-3 mb-3 border-b border-fq-line shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow"
                        style={{
                          backgroundColor: col.dotColor,
                          boxShadow: `0 0 8px ${col.dotColor}88`,
                        }}
                      />
                      <span className="font-bold text-sm text-fq-ink truncate">{col.title}</span>
                    </div>
                    <b className={poppingCols[col.id] ? 'is-pop' : ''}>{count}</b>
                  </div>

                  {/* Khu vực thẻ cuộn độc lập mượt mà */}
                  <div className="max-h-[calc(100vh-300px)] min-h-[340px] overflow-y-auto pr-1 space-y-2.5 overscroll-contain [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-fq-line hover:[&::-webkit-scrollbar-thumb]:bg-fq-line-2 [&::-webkit-scrollbar-thumb]:rounded-full">
                    {renderColumnList(col, 'desktop')}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ================= 4. THẺ ĐANG NHẤC KÉO / ĐANG HẠ CÁNH (PORTAL) ================= */}
      {typeof document !== 'undefined' &&
        dragState &&
        createPortal(
          <div
            style={{
              left: `${dragState.pointerX - dragState.offsetX}px`,
              top: `${dragState.pointerY - dragState.offsetY}px`,
              width: `${dragState.width}px`,
            }}
            className="u255-cd is-lift"
          >
            {renderCardInner(dragState.task, dragState.sourceStatus, {
              rankIndex: columnsMap[dragState.sourceStatus].findIndex(
                (t) => t.id === dragState.task.id
              ),
              isPortal: true,
            })}
          </div>,
          document.body
        )}

      {typeof document !== 'undefined' &&
        landingState &&
        createPortal(
          <div
            style={{
              left: `${landingState.left}px`,
              top: `${landingState.top}px`,
              width: `${landingState.width}px`,
            }}
            className={`u255-cd is-land ${landingState.targetStatus === 'done' ? 'is-done' : ''}`}
          >
            {renderCardInner(landingState.task, landingState.targetStatus, {
              rankIndex: columnsMap[landingState.targetStatus].findIndex(
                (t) => t.id === landingState.task.id
              ),
              isPortal: true,
            })}
          </div>,
          document.body
        )}
    </div>
  );
};
