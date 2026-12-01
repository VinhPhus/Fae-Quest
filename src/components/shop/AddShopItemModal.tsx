import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { toast } from '../../store/useToastStore';
import { CoinIcon } from '../ui/CoinIcon';
import { CharCounter } from '../ui/CharCounter';
import { Plus, X } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { useImeLimit, blockInvalidIntegerKey, sanitizeIntegerRangeInput } from '../../hooks/useImeLimit';
import { INPUT_LIMITS } from '../../constants/inputLimits';

export const AddShopItemModal: React.FC = () => {
  const { isAddShopItemOpen, setAddShopItemOpen, addShopItem } = useFaeQuestStore();

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [cost, setCost] = useState<number | ''>(25);
  const [emoji, setEmoji] = useState('🎁');

  const popularEmojis = ['🎁', '🍜', '🧋', '🎮', '🎬', '🛍️', '🏖️', '🍕', '💆', '🍦', '☕', '🎧'];

  const titleIme = useImeLimit({
    maxLength: INPUT_LIMITS.SHOP_ITEM_NAME,
    onChangeValue: (val) => setTitle(val),
  });
  const descIme = useImeLimit({
    maxLength: INPUT_LIMITS.SHOP_ITEM_DESC,
    onChangeValue: (val) => setDesc(val),
  });
  const backdropProps = useBackdropClose(() => setAddShopItemOpen(false));

  useBodyScrollLock(isAddShopItemOpen);

  if (!isAddShopItemOpen || typeof document === 'undefined') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = desc.trim();
    if (!cleanTitle) {
      toast.err('Thiếu tên phần thưởng', 'Vui lòng nhập tên phần thưởng');
      return;
    }
    if (cleanTitle.length > INPUT_LIMITS.SHOP_ITEM_NAME) {
      toast.err('Tên phần thưởng quá dài', `Tối đa ${INPUT_LIMITS.SHOP_ITEM_NAME} ký tự`);
      return;
    }
    if (cleanDesc.length > INPUT_LIMITS.SHOP_ITEM_DESC) {
      toast.err('Mô tả quá dài', `Tối đa ${INPUT_LIMITS.SHOP_ITEM_DESC} ký tự`);
      return;
    }

    const finalCost =
      typeof cost === 'number'
        ? Math.min(INPUT_LIMITS.SHOP_ITEM_COIN_MAX, Math.max(INPUT_LIMITS.SHOP_ITEM_COIN_MIN, Math.floor(cost)))
        : INPUT_LIMITS.SHOP_ITEM_COIN_MIN;
    addShopItem(cleanTitle, cleanDesc, finalCost, emoji);
    setTitle('');
    setDesc('');
    setCost(25);
    setEmoji('🎁');
  };

  return createPortal(
    <div
      {...backdropProps}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      className="fixed inset-0 w-screen h-[100dvh] z-[100] bg-black/50 dark:bg-[#06141B]/80 backdrop-blur-md touch-none overscroll-none flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rpg-card rounded-2xl sm:rounded-3xl max-w-md w-[94vw] sm:w-full max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-7 space-y-4 border border-fq-gold/45 shadow-2xl relative"
      >
        <button
          onClick={() => setAddShopItemOpen(false)}
          className="absolute top-4 right-4 text-fq-ink-3 hover:text-fq-ink p-1 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="font-rpg font-bold text-xl text-fq-ink flex items-center gap-2">
          <span>Tạo Phần Thưởng Tự Thưởng Mới</span>
        </h3>
        <p className="text-xs text-fq-ink-2">
          Hãy thiết lập món quà bạn mơ ước để tạo động lực hoàn thành nhiệm vụ!
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase text-fq-ink-2">
                Tên Phần Thưởng *
              </label>
              <CharCounter current={title.length} max={INPUT_LIMITS.SHOP_ITEM_NAME} />
            </div>
            <input
              type="text"
              value={title}
              {...titleIme.bind}
              placeholder="VD: Đi massage cổ vai gáy, Mua album nhạc..."
              required
              className="w-full px-4 py-2.5 rounded-xl bg-fq-page border border-fq-line text-sm text-fq-ink focus:border-fq-gold focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase text-fq-ink-2">
                Mô Tả Thưởng Thức
              </label>
              <CharCounter current={desc.length} max={INPUT_LIMITS.SHOP_ITEM_DESC} />
            </div>
            <input
              type="text"
              value={desc}
              {...descIme.bind}
              placeholder="VD: Thư giãn thoải mái sau 1 tuần hoàn thành KPI"
              className="w-full px-4 py-2.5 rounded-xl bg-fq-page border border-fq-line text-sm text-fq-ink focus:border-fq-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-fq-ink-2 mb-1 flex items-center gap-1.5">
                <span>Giá Quy Đổi</span>
                <CoinIcon size="xs" />
                <span>*</span>
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={INPUT_LIMITS.SHOP_ITEM_COIN_MIN}
                max={INPUT_LIMITS.SHOP_ITEM_COIN_MAX}
                onKeyDown={blockInvalidIntegerKey}
                value={cost}
                onChange={(e) => {
                  const cleaned = sanitizeIntegerRangeInput(
                    e.target.value,
                    INPUT_LIMITS.SHOP_ITEM_COIN_MIN,
                    INPUT_LIMITS.SHOP_ITEM_COIN_MAX
                  );
                  setCost(cleaned === '' ? '' : Number(cleaned));
                }}
                onBlur={() => {
                  if (cost === '' || cost < INPUT_LIMITS.SHOP_ITEM_COIN_MIN) {
                    setCost(INPUT_LIMITS.SHOP_ITEM_COIN_MIN);
                  }
                }}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-fq-page border border-fq-line text-sm font-bold text-fq-gold focus:border-fq-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-fq-ink-2 mb-1">
                Biểu Tượng Emoji
              </label>
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value.slice(0, INPUT_LIMITS.SHOP_ITEM_EMOJI))}
                maxLength={INPUT_LIMITS.SHOP_ITEM_EMOJI}
                className="w-full px-4 py-2.5 rounded-xl bg-fq-page border border-fq-line text-center text-xl text-fq-ink focus:border-fq-gold focus:outline-none"
              />
            </div>
          </div>

          {/* Quick emoji selection */}
          <div>
            <span className="block text-[11px] text-fq-ink-2 mb-1.5">Gợi ý emoji:</span>
            <div className="flex flex-wrap gap-2">
              {popularEmojis.map((e) => (
                <button
                  type="button"
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition ${emoji === e ? 'bg-fq-gold/25 border border-fq-gold' : 'bg-fq-surface-2 border border-fq-line hover:border-fq-line-2'
                    }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-fq-line">
            <button
              type="button"
              onClick={() => setAddShopItemOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-fq-surface-2 text-xs font-semibold text-fq-ink-2 hover:text-fq-ink"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-gradient-to-r dark:from-amber-500 dark:to-amber-600 dark:text-[#06141B] text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Vào Shop</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
