import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { TaskCategory, TaskDifficulty } from '../../types';
import { CATEGORIES, DIFFICULTIES } from '../../constants/categories';
import { CoinIcon } from '../ui/CoinIcon';
import { X, Plus, Timer, Sparkles } from 'lucide-react';
import { MODAL_BACKDROP_VARIANTS, EASING_SPRING } from '../../constants/motion';
import { getTodayString, getTomorrowString } from '../../utils/dateUtils';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { useImeLimit, blockInvalidIntegerKey } from '../../hooks/useImeLimit';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { CharCounter } from '../ui/CharCounter';
import { toast } from '../../store/useToastStore';

const DIFFICULTY_OPTIONS: { key: TaskDifficulty; label: string; color: string }[] = [
  { key: 'easy', label: 'Dễ', color: 'text-emerald-700 dark:text-emerald-400' },
  { key: 'medium', label: 'Vừa', color: 'text-cyan-700 dark:text-cyan-400' },
  { key: 'hard', label: 'Khó', color: 'text-amber-700 dark:text-amber-400' },
  { key: 'boss', label: 'Trùm', color: 'text-rose-700 dark:text-rose-400' },
];

export const CreateQuestDrawer: React.FC = () => {
  const { isCreateQuestOpen, setCreateQuestOpen, addTask } = useFaeQuestStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDateType, setTargetDateType] = useState<'today' | 'tomorrow'>('today');
  const [category, setCategory] = useState<TaskCategory>('hoc-tap');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>('medium');
  const [focusDuration, setFocusDuration] = useState<number | null>(null);
  const [isPriorityTop, setIsPriorityTop] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const formScrollRef = useRef<HTMLFormElement>(null);

  const titleIme = useImeLimit({
    maxLength: INPUT_LIMITS.QUEST_TITLE,
    onChangeValue: (val) => setTitle(val),
  });
  const descIme = useImeLimit({
    maxLength: INPUT_LIMITS.QUEST_DESCRIPTION,
    onChangeValue: (val) => setDescription(val),
  });

  const handleClose = () => {
    setCreateQuestOpen(false);
  };
  const backdropProps = useBackdropClose(handleClose);

  // Responsive state for Bottom Sheet vs Centered Modal
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cuộn về đỉnh khi mở modal & chỉ autoFocus trên Desktop (chuột)
  useEffect(() => {
    if (isCreateQuestOpen) {
      if (formScrollRef.current) {
        formScrollRef.current.scrollTop = 0;
      }

      // Chỉ focus tự động trên Desktop có chuột, không mở bàn phím ảo trên Mobile
      const isDesktopPointer =
        typeof window !== 'undefined' &&
        window.innerWidth >= 768 &&
        window.matchMedia('(pointer: fine)').matches;

      if (isDesktopPointer) {
        const timer = setTimeout(() => {
          titleInputRef.current?.focus();
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [isCreateQuestOpen]);

  // Tự động hạ bàn phím ảo khi chạm vào vùng trống bên trong Modal
  const handleDismissKeyboard = (e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      !target.closest('input') &&
      !target.closest('textarea') &&
      !target.closest('button') &&
      !target.closest('a')
    ) {
      (document.activeElement as HTMLElement)?.blur();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle) {
      toast.err('Thiếu tên nhiệm vụ', 'Vui lòng nhập tên nhiệm vụ trước khi lưu');
      return;
    }
    if (cleanTitle.length > INPUT_LIMITS.QUEST_TITLE) {
      toast.err('Tên nhiệm vụ quá dài', `Tối đa ${INPUT_LIMITS.QUEST_TITLE} ký tự`);
      return;
    }
    if (cleanDesc.length > INPUT_LIMITS.QUEST_DESCRIPTION) {
      toast.err('Mô tả quá dài', `Tối đa ${INPUT_LIMITS.QUEST_DESCRIPTION} ký tự`);
      return;
    }

    const assignedDate = targetDateType === 'today' ? getTodayString() : getTomorrowString();

    addTask(
      cleanTitle,
      category,
      difficulty,
      false, // Không dùng lặp lại hằng ngày
      focusDuration,
      cleanDesc,
      assignedDate,
      isPriorityTop
    );

    // Reset form
    setTitle('');
    setDescription('');
    setTargetDateType('today');
    setFocusDuration(null);
    setIsPriorityTop(false);
    setCreateQuestOpen(false);
  };

  const selectedDiff = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;

  useBodyScrollLock(isCreateQuestOpen);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isCreateQuestOpen && (
        <motion.div
          variants={MODAL_BACKDROP_VARIANTS}
          initial="hidden"
          animate="visible"
          exit="exit"
          onTouchMove={(e) => {
            if (e.target === e.currentTarget) e.preventDefault();
          }}
          className="fixed inset-0 w-screen h-[100dvh] z-[100] bg-black/55 dark:bg-[#06141B]/80 backdrop-blur-md touch-none overscroll-none flex items-end md:items-center justify-center p-0 md:p-4"
          {...backdropProps}
        >
          <motion.div
            initial={isMobile ? { y: '100%' } : { scale: 0.95, opacity: 0, y: 15 }}
            animate={isMobile ? { y: 0 } : { scale: 1, opacity: 1, y: 0 }}
            exit={isMobile ? { y: '100%' } : { scale: 0.95, opacity: 0, y: 15 }}
            transition={{ duration: 0.3, ease: EASING_SPRING }}
            className={`w-full ${
              isMobile
                ? 'rounded-t-3xl max-h-[90dvh] pb-[calc(1rem+env(safe-area-inset-bottom,0px))] border-t border-fq-line-2'
                : 'max-w-md rounded-3xl max-h-[88vh] border border-fq-line-2'
            } bg-fq-surface shadow-[0_25px_60px_var(--fq-shadow)] overflow-hidden flex flex-col`}
            onClick={(e) => {
              e.stopPropagation();
              handleDismissKeyboard(e);
            }}
          >
            {/* Drag Handle on Mobile */}
            {isMobile && (
              <div className="pt-2.5 pb-1 shrink-0 flex justify-center">
                <div className="w-12 h-1.5 rounded-full bg-fq-line-2" />
              </div>
            )}

            {/* Header */}
            <div className="px-5 py-3.5 border-b border-fq-line flex items-center justify-between shrink-0 bg-fq-surface">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-fq-surface-2 border border-fq-line flex items-center justify-center text-fq-ink shadow-sm">
                  <Plus className="w-4 h-4 stroke-[3]" />
                </div>
                <div>
                  <h3 className="font-rpg font-extrabold text-base text-fq-ink tracking-wide">
                    Khắc Lệnh Nhiệm Vụ
                  </h3>
                  <p className="text-[11px] text-fq-ink-2">
                    Thiết lập mục tiêu rèn luyện & tích lũy EXP
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-7 h-7 rounded-full bg-fq-surface-2 border border-fq-line hover:border-fq-line-2 text-fq-ink-2 hover:text-fq-ink flex items-center justify-center transition cursor-pointer"
                title="Đóng"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Form Content */}
            <form
              ref={formScrollRef}
              onSubmit={handleSubmit}
              onClick={handleDismissKeyboard}
              className="p-4 sm:p-5 overflow-y-auto overscroll-contain touch-pan-y space-y-3.5 flex-1"
            >
              {/* Dòng 1 — Tên nhiệm vụ (text-base chống Safari iOS auto-zoom) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-fq-ink-2">
                    Nhiệm vụ cần chinh phục *
                  </label>
                  <CharCounter current={title.length} max={INPUT_LIMITS.QUEST_TITLE} />
                </div>
                <input
                  ref={titleInputRef}
                  type="text"
                  required
                  value={title}
                  {...titleIme.bind}
                  placeholder="VD: Đọc 20 trang sách, Giải 3 bài LeetCode..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-base text-fq-ink placeholder:text-fq-ink-3 focus:outline-none focus:border-fq-gold focus:ring-1 focus:ring-fq-gold/40 transition shadow-inner"
                />
              </div>

              {/* Dòng 2 — Thời điểm thực hiện: Hôm nay vs Ngày mai */}
              <div className="space-y-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-fq-ink-2">
                  Thời điểm thực hiện
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-fq-surface-2 border border-fq-line">
                  <button
                    type="button"
                    onClick={() => setTargetDateType('today')}
                    className={`relative py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                      targetDateType === 'today'
                        ? 'text-fq-ink'
                        : 'text-fq-ink-2 hover:text-fq-ink'
                    }`}
                  >
                    {targetDateType === 'today' && (
                      <motion.div
                        layoutId="createQuestDateSegment"
                        className="absolute inset-0 rounded-lg bg-fq-surface border border-fq-line-2 shadow-sm z-0"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10 font-bold">Hôm nay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTargetDateType('tomorrow')}
                    className={`relative py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                      targetDateType === 'tomorrow'
                        ? 'text-fq-ink'
                        : 'text-fq-ink-2 hover:text-fq-ink'
                    }`}
                  >
                    {targetDateType === 'tomorrow' && (
                      <motion.div
                        layoutId="createQuestDateSegment"
                        className="absolute inset-0 rounded-lg bg-fq-surface border border-fq-line-2 shadow-sm z-0"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10 font-bold">Ngày mai</span>
                  </button>
                </div>
              </div>

              {/* Dòng 2.5 — Mô tả nhiệm vụ (Tùy chọn) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-fq-ink-2">
                    Mô tả nhiệm vụ (Tùy chọn)
                  </label>
                  <CharCounter current={description.length} max={INPUT_LIMITS.QUEST_DESCRIPTION} />
                </div>
                <textarea
                  rows={2}
                  value={description}
                  {...descIme.bind}
                  placeholder="Thêm mô tả hoặc ghi chú cụ thể cho nhiệm vụ..."
                  className="w-full px-3.5 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-fq-ink placeholder:text-fq-ink-3 focus:outline-none focus:border-fq-gold transition shadow-inner resize-none leading-relaxed"
                />
              </div>

              {/* Dòng 3 — Phân loại: 5 cột xếp gọn gàng trên 1 hàng ngang */}
              <div className="space-y-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-fq-ink-2">
                  Phân loại
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {(Object.keys(CATEGORIES) as TaskCategory[]).map((catKey) => {
                    const cat = CATEGORIES[catKey];
                    const isSelected = category === catKey;
                    return (
                      <button
                        type="button"
                        key={catKey}
                        onClick={() => setCategory(catKey)}
                        className={`py-1.5 px-0.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer text-center truncate ${
                          isSelected
                            ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm font-black'
                            : 'bg-fq-surface-2 text-fq-ink-2 hover:text-fq-ink border border-fq-line'
                        }`}
                        title={cat.label}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dòng 4 — Độ khó: 4 nút gọn gàng, bỏ chữ EXP trùng lặp */}
              <div className="space-y-1">
                <label className="block text-[11px] font-black uppercase tracking-wider text-fq-ink-2">
                  Độ khó & Thử thách
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {DIFFICULTY_OPTIONS.map((item) => {
                    const isSelected = difficulty === item.key;
                    return (
                      <button
                        type="button"
                        key={item.key}
                        onClick={() => setDifficulty(item.key)}
                        className={`py-2 px-1 rounded-xl text-xs font-bold transition text-center cursor-pointer border ${
                          isSelected
                            ? 'bg-fq-surface-3 border-fq-gold shadow-sm font-black'
                            : 'bg-fq-surface-2 border-fq-line hover:border-fq-line-2'
                        }`}
                      >
                        <span className={isSelected ? 'text-fq-ink' : item.color}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dòng 5 — Đồng hồ Focus: Ô nhập số phút trực tiếp */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black uppercase tracking-wider text-fq-ink-2 flex items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
                    <span>Thời gian Focus (phút)</span>
                  </label>
                  {focusDuration ? (
                    <button
                      type="button"
                      onClick={() => setFocusDuration(null)}
                      className="text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:text-rose-500 transition cursor-pointer"
                    >
                      Tắt Focus
                    </button>
                  ) : (
                    <span className="text-[10px] text-fq-ink-3">Tùy chọn</span>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="1"
                    max="360"
                    onKeyDown={blockInvalidIntegerKey}
                    value={focusDuration ?? ''}
                    onChange={(e) => {
                      const val = e.target.value.trim();
                      if (!val || Number(val) <= 0) {
                        setFocusDuration(null);
                      } else {
                        setFocusDuration(Math.min(360, Math.max(1, Math.round(Number(val)))));
                      }
                    }}
                    placeholder="Điền số phút muốn tập trung (VD: 25, 45...)"
                    className="w-full pl-3.5 pr-14 py-2 rounded-xl bg-fq-surface-2 border border-fq-line focus:border-fq-gold text-base text-fq-ink placeholder:text-fq-ink-3 outline-none transition font-medium"
                  />
                  <span className="absolute right-3.5 text-xs font-bold text-fq-ink-2 pointer-events-none select-none">
                    phút
                  </span>
                </div>
              </div>

              {/* Đánh dấu ưu tiên lên đầu danh sách (#1) */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setIsPriorityTop((prev) => !prev)}
                  aria-pressed={isPriorityTop}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                    isPriorityTop
                      ? 'bg-fq-gold-soft border-fq-gold/50 text-fq-gold shadow-sm'
                      : 'bg-fq-surface-2 border-fq-line text-fq-ink-2 hover:text-fq-ink'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Đánh dấu ưu tiên hàng đầu (#1)</span>
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-fq-surface border border-fq-line">
                    {isPriorityTop ? 'Đang bật' : 'Mặc định cuối cột'}
                  </span>
                </button>
              </div>

              {/* Phần Thưởng Dự Kiến Preview */}
              <div className="p-2.5 rounded-xl bg-fq-surface-2 border border-fq-line flex items-center justify-between text-xs">
                <span className="text-fq-ink-2 text-[11px] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-300" />
                  <span>Phần thưởng nghiệm thu:</span>
                </span>
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="text-cyan-700 dark:text-cyan-300">+{selectedDiff.exp} EXP</span>
                  <span className="text-fq-ink-3">•</span>
                  <span className="text-amber-700 dark:text-amber-300 flex items-center gap-0.5">
                    +{selectedDiff.coins}
                    <CoinIcon size="xs" />
                  </span>
                </div>
              </div>

              {/* Nút Xác Nhận Dưới Cùng (h-11, gọn gàng, đổi nhãn theo ngày) */}
              <div className="pt-1">
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-lg active:scale-[0.98] transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{targetDateType === 'today' ? 'Khắc Lệnh Hôm Nay' : 'Lên Lịch Ngày Mai'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
