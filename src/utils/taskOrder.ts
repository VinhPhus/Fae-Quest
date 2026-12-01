import { Task, TaskStatus } from '../types';
import { getTodayString } from './dateUtils';

export function getEffectiveTaskStatus(task: Task): TaskStatus {
  if (task.completed || task.is_completed || task.status === 'done') return 'done';
  if (task.status === 'in_progress') return 'in_progress';
  return 'todo';
}

export function getTaskOrderValue(task: Task): number {
  return typeof task.sort_order === 'number' && Number.isFinite(task.sort_order)
    ? task.sort_order
    : 0;
}

/**
 * Sắp xếp thẻ theo sort_order tăng dần (nhỏ nằm trên = ưu tiên cao),
 * nếu dữ liệu cũ cùng bằng 0 thì fallback theo createdAt tăng dần.
 */
export function compareTasksPriority(a: Task, b: Task): number {
  const diff = getTaskOrderValue(a) - getTaskOrderValue(b);
  if (diff !== 0) return diff;
  return (a.createdAt || 0) - (b.createdAt || 0);
}

export function isTaskInTomorrowBucket(task: Task, todayStr = getTodayString()): boolean {
  return Boolean(task.target_date && task.target_date > todayStr);
}

/**
 * Tính sort_order cho nhiệm vụ mới tạo trong cột Chờ Thực Hiện (todo) để không trùng mốc 0.
 */
export function computeNewTaskOrder(
  tasks: Task[],
  assignedTargetDate: string,
  isPriorityTop = false
): number {
  const todayStr = getTodayString();
  const isTomorrow = assignedTargetDate > todayStr;
  const todoSiblings = tasks.filter(
    (t) =>
      getEffectiveTaskStatus(t) === 'todo' &&
      isTaskInTomorrowBucket(t, todayStr) === isTomorrow
  );

  if (todoSiblings.length === 0) return 1000;

  const orders = todoSiblings.map(getTaskOrderValue);
  if (isPriorityTop) {
    return Math.min(...orders) - 1000;
  }
  return Math.max(...orders, 0) + 1000;
}

/**
 * Tính toán mảng tasks mới khi kéo-thả hoặc đẩy thứ tự bằng phương pháp trung điểm.
 * Tự động chuẩn hóa lại toàn cột (1000, 2000, 3000...) nếu gặp dữ liệu cũ cùng mốc 0
 * hoặc khoảng cách hai thẻ liền kề < 0.001.
 */
export function applyMidpointReorder(
  tasks: Task[],
  taskId: string,
  targetStatus: TaskStatus,
  visibleTargetIds: string[],
  insertIndex: number
): Task[] {
  const targetTask = tasks.find((t) => t.id === taskId);
  if (!targetTask || targetStatus === 'done') return tasks;

  const todayStr = getTodayString();
  const isTomorrow = isTaskInTomorrowBucket(targetTask, todayStr);

  const siblings = tasks
    .filter(
      (t) =>
        t.id !== taskId &&
        getEffectiveTaskStatus(t) === targetStatus &&
        isTaskInTomorrowBucket(t, todayStr) === isTomorrow
    )
    .sort(compareTasksPriority);

  const otherVisibleIds = visibleTargetIds.filter((vid) => vid !== taskId);
  const clampedIdx = Math.max(0, Math.min(insertIndex, otherVisibleIds.length));
  const prevVisibleId = clampedIdx > 0 ? otherVisibleIds[clampedIdx - 1] : null;
  const nextVisibleId =
    clampedIdx < otherVisibleIds.length ? otherVisibleIds[clampedIdx] : null;

  const prevTask = prevVisibleId ? siblings.find((t) => t.id === prevVisibleId) : undefined;
  const nextTask = nextVisibleId ? siblings.find((t) => t.id === nextVisibleId) : undefined;

  let needsNormalization = false;
  for (let i = 0; i < siblings.length - 1; i++) {
    if (
      Math.abs(getTaskOrderValue(siblings[i + 1]) - getTaskOrderValue(siblings[i])) < 0.001
    ) {
      needsNormalization = true;
      break;
    }
  }

  let newOrder = 1000;
  if (!needsNormalization) {
    if (!prevTask && nextTask) {
      newOrder = getTaskOrderValue(nextTask) - 1000;
    } else if (prevTask && !nextTask) {
      newOrder = getTaskOrderValue(prevTask) + 1000;
    } else if (prevTask && nextTask) {
      const prevOrd = getTaskOrderValue(prevTask);
      const nextOrd = getTaskOrderValue(nextTask);
      if (Math.abs(nextOrd - prevOrd) < 0.001) {
        needsNormalization = true;
      } else {
        newOrder = (prevOrd + nextOrd) / 2;
      }
    }
  }

  if (!needsNormalization) {
    const collidesWithHidden = siblings.some(
      (t) => Math.abs(getTaskOrderValue(t) - newOrder) < 0.001
    );
    if (collidesWithHidden) {
      needsNormalization = true;
    }
  }

  if (needsNormalization) {
    let fullInsertIdx = siblings.length;
    if (nextTask) {
      const found = siblings.findIndex((t) => t.id === nextTask.id);
      fullInsertIdx = found !== -1 ? found : 0;
    } else if (prevTask) {
      const found = siblings.findIndex((t) => t.id === prevTask.id);
      fullInsertIdx = found !== -1 ? found + 1 : siblings.length;
    } else if (clampedIdx === 0) {
      fullInsertIdx = 0;
    }

    const updatedTarget: Task = {
      ...targetTask,
      status: targetStatus,
      completed: false,
      is_completed: false,
    };

    const normalizedList = [
      ...siblings.slice(0, fullInsertIdx),
      updatedTarget,
      ...siblings.slice(fullInsertIdx),
    ];

    const orderMap = new Map<string, number>();
    normalizedList.forEach((t, idx) => {
      orderMap.set(t.id, (idx + 1) * 1000);
    });

    return tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...updatedTarget,
          sort_order: orderMap.get(t.id) ?? 1000,
        };
      }
      if (orderMap.has(t.id)) {
        return {
          ...t,
          sort_order: orderMap.get(t.id)!,
        };
      }
      return t;
    });
  }

  return tasks.map((t) =>
    t.id === taskId
      ? {
          ...t,
          status: targetStatus,
          completed: false,
          is_completed: false,
          sort_order: newOrder,
        }
      : t
  );
}
