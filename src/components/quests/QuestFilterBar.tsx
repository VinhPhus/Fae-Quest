import React from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { CATEGORIES } from '../../constants/categories';
import { TaskCategory } from '../../types';

export const QuestFilterBar: React.FC = () => {
  const {
    activeCategoryFilter,
    setCategoryFilter,
    activeStatusFilter,
    setStatusFilter,
  } = useFaeQuestStore();

  return (
    <div className="rpg-card rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 overflow-hidden">
      {/* Category Filter Pills (Vuốt ngang mượt mà trên mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 whitespace-nowrap w-full sm:w-auto">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 ${
            activeCategoryFilter === 'all'
              ? 'bg-fq-gold text-white dark:text-thorn-dark shadow'
              : 'bg-fq-surface-2 text-fq-ink-2 hover:text-fq-ink'
          }`}
        >
          Tất cả
        </button>

        {(Object.keys(CATEGORIES) as TaskCategory[]).map((catKey) => {
          const cat = CATEGORIES[catKey];
          const isSelected = activeCategoryFilter === catKey;

          return (
            <button
              key={catKey}
              onClick={() => setCategoryFilter(catKey)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-fq-gold text-white dark:text-thorn-dark font-bold shadow'
                  : 'bg-fq-surface-2 text-fq-ink-2 hover:text-fq-ink'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-1 bg-fq-surface-2 p-1 rounded-xl border border-fq-line self-start sm:self-auto shrink-0">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
            activeStatusFilter === 'all'
              ? 'bg-fq-surface text-fq-ink shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink'
          }`}
        >
          Tất cả
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
            activeStatusFilter === 'pending'
              ? 'bg-fq-surface text-fq-ink font-bold shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink'
          }`}
        >
          Chưa xong
        </button>
        <button
          onClick={() => setStatusFilter('completed')}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
            activeStatusFilter === 'completed'
              ? 'bg-fq-surface text-fq-ink font-bold shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink'
          }`}
        >
          Đã xong
        </button>
      </div>
    </div>
  );
};
