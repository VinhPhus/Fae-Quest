import React from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { RankEmblemSvg } from '../hero/RankEmblemSvg';
import { CoinIcon } from '../ui/CoinIcon';
import { Sparkles, Trophy } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';

export const RankUpModal: React.FC = () => {
  const { rankUpData, closeRankUpModal } = useFaeQuestStore();
  const isOpen = Boolean(rankUpData);

  useBodyScrollLock(isOpen);
  const backdropProps = useBackdropClose(closeRankUpModal);

  if (!isOpen || !rankUpData || typeof document === 'undefined') return null;

  const { achievedTier, bonusCoins } = rankUpData;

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
        className="rpg-card rounded-2xl sm:rounded-3xl max-w-md w-[94vw] sm:w-full max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-7 text-center relative overflow-hidden border-2 border-fq-gold/60 shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Glow rays */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 bg-fq-gold/25 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0F1F29] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:text-[#06141B] font-extrabold text-xs uppercase tracking-widest shadow">
            <Sparkles className="w-4 h-4 text-fq-gold" />
            <span>Thăng Cấp Thành Công!</span>
          </div>

          <h3 className="font-rpg text-3xl font-extrabold text-fq-ink">THĂNG HẠNG MỚI</h3>

          {/* New Rank Emblem with Gamified Shine & Pulse */}
          <div className="w-40 h-40 mx-auto rounded-3xl bg-gradient-to-b from-fq-surface-2 via-fq-surface-3 to-fq-surface-2 border-2 border-fq-gold/60 flex items-center justify-center shadow-xl relative p-3 rank-shine-fx">
            <RankEmblemSvg
              iconUrl={achievedTier.iconUrl}
              svgString={achievedTier.svg}
              alt={achievedTier.name}
              className="w-full h-full"
              showPulse={true}
            />
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-fq-ink-3">Bạn đã đạt đến cảnh giới</p>
            <p className="font-rpg text-3xl font-extrabold text-fq-gold mt-1">
              BẬC {achievedTier.name.toUpperCase()}
            </p>
            <p className="text-xs text-fq-ink-2 mt-2 px-4 italic">
              "{achievedTier.quote}"
            </p>
          </div>

          {/* Coin Bonus Box */}
          {bonusCoins > 0 && (
            <div className="bg-fq-surface-2 rounded-2xl p-4 border border-fq-gold/45 flex items-center justify-center gap-3.5 shadow-inner">
              <CoinIcon size="2xl" />
              <div className="text-left">
                <span className="text-xs text-fq-ink-2 block">Phần thưởng Thăng Cấp Rank</span>
                <span className="text-xl font-extrabold text-fq-ink flex items-center gap-1.5">
                  <span className="text-fq-gold">+{bonusCoins}</span>
                  <span className="text-base font-bold text-amber-700 dark:text-amber-300">Xu Vàng</span>
                </span>
              </div>
            </div>
          )}

          <button
            onClick={closeRankUpModal}
            className="w-full py-3.5 rounded-xl rpg-btn-primary font-bold text-sm shadow-xl cursor-pointer"
          >
            Tuyệt Vời! Tiếp Tục Chinh Phục
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
