import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../utils/supabaseClient';
import { AdminUserOverview, ActivityLog } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import {
  Scroll,
  X,
  Lock,
  AlertTriangle,
  Clock,
  Sparkles,
  Zap,
  ShoppingBag,
  Flame,
} from 'lucide-react';
import { CoinIcon } from '../ui/CoinIcon';
import { useBackdropClose } from '../../hooks/useBackdropClose';

interface Props {
  user: AdminUserOverview | null;
  onClose: () => void;
}

export const AdminUserLogsModal: React.FC<Props> = ({ user, onClose }) => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const backdropProps = useBackdropClose(onClose);

  useEffect(() => {
    if (!user) return;
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('activity_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50);

        if (!error && data) {
          setLogs(data as ActivityLog[]);
        }
      } catch (e) {
        console.error('Error fetching user logs:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [user]);

  useBodyScrollLock(!!user);

  if (!user) return null;

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'TASK_COMPLETE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300">
            <Zap className="w-3 h-3" />
            <span>Nhiệm Vụ</span>
          </span>
        );
      case 'FOCUS_COMPLETE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300">
            <Clock className="w-3 h-3" />
            <span>Fae Focus</span>
          </span>
        );
      case 'SHOP_PURCHASE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300">
            <ShoppingBag className="w-3 h-3" />
            <span>Mua Đồ</span>
          </span>
        );
      case 'STREAK_CHECKIN':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300">
            <Flame className="w-3 h-3" />
            <span>Điểm Danh</span>
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-fq-surface-2 text-fq-ink border border-fq-line">
            {action}
          </span>
        );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 w-screen h-[100dvh] z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/55 dark:bg-[#06141B]/80 backdrop-blur-md animate-in fade-in duration-200 touch-none overscroll-none"
      {...backdropProps}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <div
        className="relative w-full max-w-3xl bg-fq-surface border border-fq-line-2 rounded-3xl shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden text-fq-ink overscroll-contain touch-pan-y"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-fq-line flex items-center justify-between bg-fq-surface-2/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-fq-surface border border-fq-line-2 flex items-center justify-center text-fq-ink shadow-inner">
              <Scroll className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-fq-ink font-rpg tracking-wide">
                  Nhật Ký Hoạt Động Thợ Săn
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-fq-surface text-amber-700 dark:text-amber-300 font-bold border border-fq-line-2">
                  {user.username}
                </span>
              </div>
              <p className="text-xs text-fq-ink-2">
                Xem xét tần suất nhận thưởng & lịch sử hoạt động để thẩm tra nghi vấn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-2 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Privacy Banner - Absolute Rule */}
        <div className="bg-emerald-500/10 px-5 py-2.5 border-b border-fq-line flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
          <Lock className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>🔒 Tên nhiệm vụ cá nhân đã được ẩn để bảo vệ quyền riêng tư người dùng.</span>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3 max-h-[60vh] no-scrollbar">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-6 h-6 border-2 border-cyan-600 dark:border-cyan-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-fq-ink-2">Đang trích xuất nhật ký hoạt động...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-fq-ink-2 text-sm">
              Chưa có nhật ký hoạt động nào được ghi nhận cho tài khoản này.
            </div>
          ) : (
            <div className="space-y-2.5">
              {logs.map((log) => {
                const formattedTime = new Date(log.created_at).toLocaleString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                });

                return (
                  <div
                    key={log.id}
                    className={`p-3.5 rounded-2xl border transition ${
                      log.is_flagged
                        ? 'bg-rose-500/10 border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                        : 'bg-fq-surface-2/80 border-fq-line'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {getActionBadge(log.action_type)}
                        {log.category && (
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-fq-surface border border-fq-line text-fq-ink">
                            {log.category}
                          </span>
                        )}
                        {log.difficulty && (
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-fq-surface border border-fq-line text-amber-700 dark:text-amber-300 font-bold uppercase">
                            Độ khó: {log.difficulty}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        {log.exp_delta > 0 && (
                          <span className="text-xs font-bold text-cyan-700 dark:text-cyan-400 flex items-center gap-0.5">
                            <Sparkles className="w-3 h-3" />
                            <span>+{log.exp_delta} EXP</span>
                          </span>
                        )}
                        {log.coins_delta !== 0 && (
                          <span
                            className={`text-xs font-bold flex items-center gap-1 ${
                              log.coins_delta > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            <CoinIcon size="xs" />
                            <span>
                              {log.coins_delta > 0 ? `+${log.coins_delta}` : log.coins_delta} Xu
                            </span>
                          </span>
                        )}
                        <span className="text-[11px] text-fq-ink-2 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-fq-ink-3" />
                          <span>{formattedTime}</span>
                        </span>
                      </div>
                    </div>

                    {log.is_flagged && (
                      <div className="mt-2.5 pt-2 border-t border-rose-500/30 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 font-semibold bg-rose-500/12 p-2 rounded-xl">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                        <div>
                          <span>CẢNH BÁO BẤT THƯỜNG: </span>
                          <span className="font-normal">{log.flag_reason || 'Tần suất hoàn thành đột biến'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-fq-line bg-fq-surface-2/80 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-fq-surface hover:bg-fq-surface-3 text-fq-ink text-xs font-bold transition cursor-pointer border border-fq-line-2"
          >
            Đóng Nhật Ký
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
