import React, { useState } from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { TaskCategory, TaskDifficulty } from '../../types';
import { CATEGORIES, DIFFICULTIES } from '../../constants/categories';
import { CoinIcon } from '../ui/CoinIcon';
import { PlusCircle, Sparkles, Repeat, Timer } from 'lucide-react';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { useImeLimit, blockInvalidIntegerKey } from '../../hooks/useImeLimit';
import { CharCounter } from '../ui/CharCounter';
import { toast } from '../../store/useToastStore';

export const AddQuestForm: React.FC = () => {
  const addTask = useFaeQuestStore((state) => state.addTask);

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('hoc-tap');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>('medium');
  const [isDailyRecurring, setIsDailyRecurring] = useState(false);
  const [focusDuration, setFocusDuration] = useState<number | null>(null);
  const [customFocus, setCustomFocus] = useState<string>('25');

  const titleIme = useImeLimit({
    maxLength: INPUT_LIMITS.QUEST_TITLE,
    onChangeValue: (val) => setTitle(val),
  });
  const descIme = useImeLimit({
    maxLength: INPUT_LIMITS.QUEST_DESCRIPTION,
    onChangeValue: (val) => setDescription(val),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle) {
      toast.err('Thiếu tên nhiệm vụ', 'Vui lòng nhập tên nhiệm vụ');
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

    addTask(cleanTitle, category, difficulty, isDailyRecurring, focusDuration, cleanDesc);
    setTitle('');
    setDescription('');
    setFocusDuration(null);
    setCustomFocus('25');
    setIsMobileOpen(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rpg-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-fq-gold/30 shadow-xl"
    >
      {/* Mobile Toggle Button (< lg) */}
      <div
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-fq-gold/20 border border-fq-gold/40 flex items-center justify-center text-fq-gold shrink-0">
            <PlusCircle className="w-4 h-4" />
          </div>
          <span className="font-rpg font-bold text-sm text-fq-ink">
            Khắc Lệnh Nhiệm Vụ Mới
          </span>
        </div>
        <button
          type="button"
          className="px-2.5 py-1 rounded-lg bg-fq-surface-2 text-[11px] font-bold text-fq-gold border border-fq-gold/35 hover:border-fq-gold transition"
        >
          {isMobileOpen ? 'Thu gọn ▲' : '➕ Mở form ▼'}
        </button>
      </div>

      {/* Desktop Header Banner (>= lg) */}
      <div className="hidden lg:flex items-center justify-between pb-3 border-b border-fq-line">
        <h3 className="font-rpg font-bold text-lg text-fq-ink flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-fq-gold" />
          <span>Khắc Lệnh Nhiệm Vụ</span>
        </h3>
        <span className="text-[11px] font-semibold text-fq-ink-2 uppercase tracking-wider">
          Mục tiêu mới
        </span>
      </div>

      {/* Collapsible Form Body on Mobile / Always visible on Desktop */}
      <div className={`${isMobileOpen ? 'block' : 'hidden'} lg:block space-y-4 pt-3 lg:pt-0`}>
        {/* Task Title Input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-fq-ink-2">
              Tên Nhiệm Vụ Cần Chinh Phục *
            </label>
            <CharCounter current={title.length} max={INPUT_LIMITS.QUEST_TITLE} />
          </div>
          <input
            type="text"
            value={title}
            {...titleIme.bind}
            placeholder="VD: Đọc 20 trang sách, Giải bài tập thuật toán, Chạy bộ..."
            required
            className="w-full px-4 py-3 rounded-2xl bg-fq-page border border-fq-line text-sm text-fq-ink placeholder:text-fq-ink-3 focus:outline-none focus:border-fq-gold focus:ring-1 focus:ring-fq-gold transition shadow-inner"
          />
        </div>

        {/* Task Description Textarea */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-fq-ink-2">
              Mô Tả Chi Tiết / Ghi Chú (Tùy chọn)
            </label>
            <CharCounter current={description.length} max={INPUT_LIMITS.QUEST_DESCRIPTION} />
          </div>
          <textarea
            rows={2}
            value={description}
            {...descIme.bind}
            placeholder="VD: Chuẩn bị tài liệu trước 15p, hoàn thành xong chương 3..."
            className="w-full px-4 py-2.5 rounded-2xl bg-fq-page border border-fq-line text-sm text-fq-ink placeholder:text-fq-ink-3 focus:outline-none focus:border-fq-gold focus:ring-1 focus:ring-fq-gold transition shadow-inner resize-none"
          />
        </div>

        {/* Category Selection */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-fq-ink-2 mb-2">
            Phân Loại Nhiệm Vụ
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(CATEGORIES) as TaskCategory[]).map((catKey) => {
              const cat = CATEGORIES[catKey];
              const isSelected = category === catKey;

              return (
                <button
                  type="button"
                  key={catKey}
                  onClick={() => setCategory(catKey)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border ${isSelected
                    ? 'bg-[#0F1F29] border-[#0F1F29] text-[#FCFBF8] dark:bg-opal dark:border-opal-light dark:text-parchment shadow-md'
                    : 'bg-fq-surface-2 border-fq-line text-fq-ink-2 hover:text-fq-ink hover:border-fq-line-2'
                    }`}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Selection */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-fq-ink-2 mb-2">
            Độ Khó & Thưởng EXP / Xu
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(Object.keys(DIFFICULTIES) as TaskDifficulty[]).map((diffKey) => {
              const diff = DIFFICULTIES[diffKey];
              const isSelected = difficulty === diffKey;

              return (
                <button
                  type="button"
                  key={diffKey}
                  onClick={() => setDifficulty(diffKey)}
                  className={`p-3 rounded-xl text-left border transition ${isSelected
                    ? 'bg-fq-gold/15 border-fq-gold shadow-md ring-1 ring-fq-gold/40'
                    : 'bg-fq-surface-2 border-fq-line hover:border-fq-line-2'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-extrabold ${diff.tagClass}`}>
                      {diff.label}
                    </span>
                    <span className="text-[11px] font-bold text-fq-gold">
                      +{diff.exp} EXP
                    </span>
                  </div>
                  <div className="text-[11px] text-fq-ink-2 mt-0.5 flex items-center gap-1">
                    <span>Thưởng: +{diff.coins}</span>
                    <CoinIcon size="xs" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focus Duration Selection (Fae Focus) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-fq-ink-2 flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-fq-gold" />
              <span>Thời Gian Tập Trung (Fae Focus)</span>
            </label>
            {focusDuration === null || focusDuration === 0 ? (
              <span className="text-xs font-bold text-fq-ink-3 bg-fq-surface-2 px-2.5 py-0.5 rounded-md border border-fq-line">
                Tắt
              </span>
            ) : (
              <span className="text-xs font-bold text-fq-gold bg-fq-gold/12 px-2.5 py-0.5 rounded-md border border-fq-gold/30">
                {focusDuration} phút
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Nút "Không dùng" */}
            <button
              type="button"
              onClick={() => setFocusDuration(null)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold transition border ${focusDuration === null || focusDuration === 0
                ? 'bg-fq-gold text-white border-fq-gold shadow-sm'
                : 'bg-fq-surface-2 text-fq-ink-2 hover:text-fq-ink border-fq-line hover:border-fq-line-2'
                }`}
            >
              Không dùng
            </button>

            {[10, 15, 25, 45, 60].map((min) => {
              const isSelected = focusDuration === min;
              return (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    setFocusDuration(min);
                    setCustomFocus(String(min));
                  }}
                  className={`py-1.5 px-2.5 rounded-xl text-xs font-bold transition border ${isSelected
                    ? 'bg-fq-gold text-white border-fq-gold shadow-sm'
                    : 'bg-fq-surface-2 text-fq-ink-2 hover:text-fq-ink border-fq-line hover:border-fq-line-2'
                    }`}
                >
                  {min === 25 ? '25p (Chuẩn)' : `${min}p`}
                </button>
              );
            })}

            <div
              className={`flex items-center gap-1.5 ml-auto pt-1 sm:pt-0 transition-opacity ${focusDuration === null || focusDuration === 0
                ? 'opacity-30 pointer-events-none'
                : 'opacity-100'
                }`}
            >
              <span className="text-[11px] text-fq-ink-2">Tùy ý:</span>
              <input
                type="number"
                min="5"
                max="180"
                onKeyDown={blockInvalidIntegerKey}
                disabled={focusDuration === null || focusDuration === 0}
                value={customFocus}
                onChange={(e) => {
                  setCustomFocus(e.target.value);
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val) && val >= 5 && val <= 180) {
                    setFocusDuration(val);
                  }
                }}
                onBlur={() => {
                  const val = parseInt(customFocus, 10);
                  if (isNaN(val) || val < 5) {
                    setFocusDuration(5);
                    setCustomFocus('5');
                  } else if (val > 180) {
                    setFocusDuration(180);
                    setCustomFocus('180');
                  }
                }}
                className="w-14 px-2 py-1 rounded-xl bg-fq-page border border-fq-line text-xs font-bold text-fq-gold text-center focus:outline-none focus:border-fq-gold disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="Phút"
              />
              <span className="text-[11px] text-fq-ink-2">phút</span>
            </div>
          </div>
        </div>

        {/* Daily Recurring Toggle */}
        <div className="pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-fq-ink-2 hover:text-fq-ink">
            <input
              type="checkbox"
              checked={isDailyRecurring}
              onChange={(e) => setIsDailyRecurring(e.target.checked)}
              className="w-4 h-4 rounded text-fq-gold focus:ring-0 accent-[#B87A14] dark:accent-[#F5B942] bg-fq-page"
            />
            <span className="flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5 text-fq-gold" />
              <span>Nhiệm vụ lặp lại hằng ngày (Tự làm mới mỗi sáng)</span>
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3.5 rounded-2xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-gradient-to-r dark:from-amber-500 dark:to-amber-600 dark:text-[#06141B] font-bold text-sm flex items-center justify-center gap-2 shadow-xl transition"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Ghi Vào Bảng Nhiệm Vụ</span>
        </button>
      </div>
    </form>
  );
};
