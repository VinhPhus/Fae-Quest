import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { AlertTriangle, X, Loader2, RotateCcw } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { INPUT_LIMITS } from '../../constants/inputLimits';

export const ResetModal: React.FC = () => {
  const { isResetOpen, setResetOpen, resetAllData } = useFaeQuestStore();
  const [isResetting, setIsResetting] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');

  const handleClose = () => {
    if (isResetting) return; // Khóa đóng modal khi đang đồng bộ ghi đè lên Supabase
    setConfirmInput('');
    setResetOpen(false);
  };

  const backdropProps = useBackdropClose(handleClose, isResetting);

  useBodyScrollLock(isResetOpen);

  if (!isResetOpen || typeof document === 'undefined') return null;

  const isConfirmed = confirmInput.trim().toUpperCase() === 'XAC NHAN';

  const handleResetAllData = async () => {
    if (!isConfirmed || isResetting) return;
    setIsResetting(true);

    try {
      const success = await resetAllData();
      if (success) {
        // Chờ 600ms để hiệu ứng âm thanh và toast hoàn tất trước khi reload xác nhận dữ liệu Cloud
        setTimeout(() => {
          if (typeof window !== 'undefined') {
            window.location.reload();
          }
        }, 600);
      } else {
        setIsResetting(false);
      }
    } catch (err) {
      console.error('Lỗi khi thực hiện reset hành trình:', err);
      setIsResetting(false);
    }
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
        className="rounded-2xl sm:rounded-3xl max-w-sm w-[94vw] sm:w-full max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-6 space-y-4 bg-fq-surface border border-rose-500/35 text-center shadow-[0_12px_40px_var(--fq-shadow)] relative animate-in fade-in zoom-in-95 duration-200"
      >
        {!isResetting && (
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-fq-ink-2 hover:text-fq-ink p-1 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 mx-auto flex items-center justify-center text-rose-600 dark:text-rose-400 border border-rose-500/40 shadow-lg">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-bold text-lg text-fq-ink tracking-wide">
            Khởi Tạo Lại Toàn Bộ Hành Trình?
          </h3>
          <p className="text-xs text-fq-ink-2 leading-relaxed">
            Hành động này sẽ giải phóng toàn bộ ảnh đã lưu, xóa toàn bộ nhiệm vụ, nhật ký, lịch sử mua đồ và đưa chỉ số EXP, Xu, Rank về ban đầu như tài khoản mới.
          </p>
        </div>

        {/* Input xác nhận chống bấm nhầm */}
        <div className="space-y-1.5 text-left pt-1">
          <label className="block text-[11px] font-bold text-fq-ink-2 uppercase tracking-wider">
            Nhập chính xác chữ <span className="text-rose-600 dark:text-rose-400 font-black">XAC NHAN</span> để tiếp tục:
          </label>
          <input
            type="text"
            maxLength={INPUT_LIMITS.ADMIN_CONFIRM_KEYWORD}
            value={confirmInput}
            onChange={(e) => setConfirmInput(e.target.value.slice(0, INPUT_LIMITS.ADMIN_CONFIRM_KEYWORD))}
            placeholder="XAC NHAN"
            disabled={isResetting}
            className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-rose-500/40 text-center text-sm font-bold tracking-widest text-fq-ink placeholder:text-fq-ink-3 focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        {isResetting && (
          <div className="py-2.5 px-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center gap-2.5 text-xs text-rose-700 dark:text-rose-300 animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-rose-600 dark:text-rose-400" />
            <span>Đang giải phóng ảnh & làm mới dữ liệu máy chủ...</span>
          </div>
        )}

        <div className="flex justify-center gap-2.5 pt-2">
          <button
            disabled={isResetting}
            onClick={handleClose}
            className="px-4 py-2.5 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold text-fq-ink transition cursor-pointer"
          >
            Giữ lại
          </button>
          <button
            disabled={!isConfirmed || isResetting}
            onClick={handleResetAllData}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-white transition shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            {isResetting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang khởi tạo lại...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại tất cả</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
