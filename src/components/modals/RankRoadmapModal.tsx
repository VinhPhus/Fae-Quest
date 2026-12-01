import React from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { RANK_TIERS, getRankIndexByExp } from '../../constants/ranks';
import { RankEmblemSvg } from '../hero/RankEmblemSvg';
import { CoinIcon } from '../ui/CoinIcon';
import { X, Trophy, CheckCircle, Lock, Star, Sparkles } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';

export const RankRoadmapModal: React.FC = () => {
  const { isRoadmapOpen, setRoadmapOpen, exp, playerName } = useFaeQuestStore();

  useBodyScrollLock(isRoadmapOpen);
  const backdropProps = useBackdropClose(() => setRoadmapOpen(false));

  if (!isRoadmapOpen || typeof document === 'undefined') return null;

  const currentIdx = getRankIndexByExp(exp);
  const currentTier = RANK_TIERS[currentIdx];
  const nextTier = currentIdx < RANK_TIERS.length - 1 ? RANK_TIERS[currentIdx + 1] : null;

  let progressPercent = 100;
  let expNeeded = 0;
  if (nextTier) {
    const span = nextTier.minExp - currentTier.minExp;
    const gainedInTier = exp - currentTier.minExp;
    progressPercent = Math.min(100, Math.max(3, Math.round((gainedInTier / span) * 100)));
    expNeeded = nextTier.minExp - exp;
  }

  return createPortal(
    <div
      {...backdropProps}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      className="fixed inset-0 w-screen h-[100dvh] z-[100] bg-black/55 dark:bg-[#06141B]/80 backdrop-blur-md touch-none overscroll-none flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rpg-card rounded-2xl sm:rounded-3xl max-w-3xl w-[94vw] sm:w-full max-h-[90dvh] flex flex-col overflow-hidden overscroll-contain touch-pan-y border border-fq-gold/45 shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-fq-line flex items-center justify-between bg-fq-surface-2/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-fq-surface border border-fq-gold/40 flex items-center justify-center shadow">
              <Trophy className="w-6 h-6 text-amber-600 dark:text-amber-300" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-fq-gold font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hệ Thống Phân Hạng 2026</span>
              </div>
              <h3 className="font-rpg font-bold text-lg sm:text-xl text-fq-ink">
                Lộ Trình Chinh Phục Đỉnh Thách Đấu
              </h3>
            </div>
          </div>
          <button
            onClick={() => setRoadmapOpen(false)}
            className="text-fq-ink-3 hover:text-fq-ink p-1 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable list */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Top Summary Banner: Current Status & Progress */}
          <div className="p-4 sm:p-5 rounded-2xl bg-fq-surface-2 border border-fq-gold/35 shadow-inner flex flex-col sm:flex-row items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-fq-surface border border-fq-gold/45 flex items-center justify-center p-1.5 shrink-0 rank-shine-fx">
              <RankEmblemSvg
                iconUrl={currentTier.iconUrl}
                alt={currentTier.name}
                className="w-full h-full"
                showPulse={false}
              />
            </div>

            <div className="space-y-2 flex-1 min-w-0 w-full text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-xs text-fq-ink-2 font-semibold">{playerName}:</span>
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold font-rpg bg-[#0F1F29] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:text-[#06141B]">
                  BẬC {currentTier.name.toUpperCase()}
                </span>
                <span className="text-xs text-fq-gold font-bold">({exp.toLocaleString()} EXP)</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-fq-surface h-3 rounded-full overflow-hidden p-0.5 border border-fq-line-2">
                <div
                  className="exp-bar-fill h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-fq-ink-2">
                <span>
                  {nextTier ? (
                    <>
                      Còn thiếu <strong className="text-fq-gold font-bold">{expNeeded} EXP</strong> để lên{' '}
                      <strong className="text-fq-ink font-bold">BẬC {nextTier.name.toUpperCase()}</strong>
                    </>
                  ) : (
                    <strong className="text-fq-gold">Đạt đỉnh vinh quang Thách Đấu!</strong>
                  )}
                </span>
                <span className="text-amber-700 dark:text-amber-300 font-bold inline-flex items-center gap-1">
                  {nextTier ? (
                    <>
                      <span>Thưởng: +{nextTier.bonusCoins || nextTier.coinBonus}</span>
                      <CoinIcon size="xs" />
                    </>
                  ) : (
                    'Tối Đa'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* List of 7 Tiers */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-fq-ink-2 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-fq-gold" />
              <span>Danh Sách 7 Bậc Danh Vọng & Thưởng Thăng Hạng</span>
            </h4>

            {RANK_TIERS.map((tier, idx) => {
              const isCurrent = idx === currentIdx;
              const isUnlocked = idx <= currentIdx;

              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl p-4 sm:p-4.5 border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isCurrent
                      ? 'bg-gradient-to-r from-fq-gold/15 via-fq-surface to-fq-surface-2 border-fq-gold shadow-xl ring-2 ring-fq-gold/40 scale-[1.01]'
                      : isUnlocked
                      ? 'bg-fq-surface-2/85 border-fq-line-2 opacity-95 hover:border-fq-gold/50'
                      : 'bg-fq-surface-2/45 border-fq-line opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-2xl bg-fq-surface border border-fq-gold/40 flex items-center justify-center shrink-0 p-1.5 shadow-inner rank-shine-fx">
                      <RankEmblemSvg
                        iconUrl={tier.iconUrl}
                        alt={tier.name}
                        className="w-full h-full"
                        showPulse={isCurrent}
                      />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h5 className="font-rpg font-bold text-base sm:text-lg text-fq-ink">
                          Bậc {tier.name}
                        </h5>
                        {isCurrent && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#0F1F29] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:text-[#06141B] shadow">
                            Bậc Hiện Tại
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-fq-ink-2 italic">"{tier.quote}"</p>
                      <div className="flex items-center gap-3 text-xs text-fq-ink-2 pt-0.5 flex-wrap">
                        <span>
                          Mốc EXP: <strong className="text-fq-ink">{tier.minExp} - {tier.maxExp >= 999999 ? 'Trở Lên' : tier.maxExp} EXP</strong>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-bold">
                          <CoinIcon size="xs" />
                          <span>Thưởng Thăng Hạng: +{tier.bonusCoins || tier.coinBonus} Xu</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="self-end sm:self-center shrink-0">
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-fq-gold/15 border border-fq-gold text-xs font-bold text-fq-gold">
                        <CheckCircle className="w-4 h-4" />
                        <span>Đang Tại Bậc</span>
                      </span>
                    ) : isUnlocked ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle className="w-4 h-4" />
                        <span>Đã Chinh Phục</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs font-semibold text-fq-ink-3">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Chưa Mở Khóa</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-fq-surface-2/80 border-t border-fq-line text-center shrink-0">
          <button
            onClick={() => setRoadmapOpen(false)}
            className="px-6 py-2 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line-2 text-xs font-bold text-fq-ink transition cursor-pointer"
          >
            Đóng Lộ Trình
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
