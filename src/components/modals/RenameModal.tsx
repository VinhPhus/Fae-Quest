import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { toast } from '../../store/useToastStore';
import { Pencil, X } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { useImeLimit } from '../../hooks/useImeLimit';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { CharCounter } from '../ui/CharCounter';
import {
  MAX_HUNTER_NAME_LENGTH,
  MIN_HUNTER_NAME_LENGTH,
  collapseHunterNameSpaces,
  validateHunterName,
} from '../../utils/hunterName';

export const RenameModal: React.FC = () => {
  const { isRenameOpen, setRenameOpen, playerName, setPlayerName } = useFaeQuestStore();
  const [name, setName] = useState(playerName);
  const [error, setError] = useState<string | null>(null);

  const nameIme = useImeLimit({
    maxLength: INPUT_LIMITS.PROFILE_DISPLAY_NAME,
    onChangeValue: (val) => {
      setName(val);
      if (error) setError(null);
    },
  });

  const backdropProps = useBackdropClose(() => setRenameOpen(false));

  useEffect(() => {
    setName(playerName);
    setError(null);
  }, [playerName, isRenameOpen]);

  useBodyScrollLock(isRenameOpen);

  if (!isRenameOpen || typeof document === 'undefined') return null;

  const cleanLen = collapseHunterNameSpaces(name).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateHunterName(name);
    if (!res.valid) {
      const msg = res.error || `Tên Thợ Săn cần từ ${MIN_HUNTER_NAME_LENGTH} đến ${MAX_HUNTER_NAME_LENGTH} ký tự`;
      setError(msg);
      toast.err('Không thể lưu tên', msg);
      return;
    }
    setPlayerName(res.cleanName);
    setRenameOpen(false);
  };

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
        className="rpg-card rounded-2xl sm:rounded-3xl max-w-sm w-[94vw] sm:w-full max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-6 space-y-4 border border-fq-line-2 shadow-2xl relative"
      >
        <button
          onClick={() => setRenameOpen(false)}
          className="absolute top-4 right-4 text-fq-ink-3 hover:text-fq-ink p-1 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="font-rpg font-bold text-lg text-fq-ink flex items-center gap-2">
          <Pencil className="w-4 h-4 text-fq-gold" />
          <span>Đổi Tên Nhân Vật</span>
        </h3>
        <p className="text-xs text-fq-ink-2">
          Nhập biệt danh hiệp sĩ bạn muốn xuất hiện trên Bảng Xếp Hạng.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <input
              type="text"
              value={name}
              {...nameIme.bind}
              placeholder={`Nhập biệt danh (${MIN_HUNTER_NAME_LENGTH}–${MAX_HUNTER_NAME_LENGTH} ký tự)...`}
              required
              minLength={MIN_HUNTER_NAME_LENGTH}
              className="w-full px-4 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line-2 text-sm text-fq-ink focus:border-fq-gold focus:outline-none shadow-inner"
            />
            <div className="flex items-center justify-between text-[11px] px-1">
              <span className={error ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-fq-ink-2'}>
                {error || `Từ ${MIN_HUNTER_NAME_LENGTH} đến ${MAX_HUNTER_NAME_LENGTH} ký tự`}
              </span>
              <CharCounter current={cleanLen} max={MAX_HUNTER_NAME_LENGTH} />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRenameOpen(false)}
              className="px-4 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs font-semibold text-fq-ink-2 hover:text-fq-ink transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={cleanLen < MIN_HUNTER_NAME_LENGTH || cleanLen > MAX_HUNTER_NAME_LENGTH}
              className="px-5 py-2 rounded-xl rpg-btn-primary text-xs font-bold shadow disabled:opacity-50 cursor-pointer"
            >
              Lưu Tên
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
