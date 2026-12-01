import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { AdminUserOverview, MailRewardItem } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { useImeLimit, blockInvalidIntegerKey, sanitizeIntegerRangeInput } from '../../hooks/useImeLimit';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { CharCounter } from '../ui/CharCounter';
import {
  Mail,
  X,
  Send,
  AlertTriangle,
  Bell,
  Gift,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Plus,
  Coins,
  Star,
  Package,
} from 'lucide-react';

interface Props {
  user: AdminUserOverview | null;
  onClose: () => void;
  defaultType?: 'warning' | 'notice' | 'gift';
  defaultSubject?: string;
  defaultContent?: string;
}

export const AdminSendMailModal: React.FC<Props> = ({
  user,
  onClose,
  defaultType = 'warning',
  defaultSubject = '',
  defaultContent = '',
}) => {
  const { adminSendMail, addToast, systemShopItems, fetchSystemShopItems } = useFaeQuestStore();

  const [messageType, setMessageType] = useState<'warning' | 'notice' | 'gift'>(defaultType);
  const [subject, setSubject] = useState<string>(
    defaultSubject || (defaultType === 'warning' ? 'Cảnh báo hoạt động bất thường' : 'Thông báo từ Ban Quản Trị')
  );
  const [content, setContent] = useState<string>(defaultContent);
  const [sending, setSending] = useState<boolean>(false);

  // Rewards state
  const [isRewardsOpen, setIsRewardsOpen] = useState<boolean>(defaultType === 'gift');
  const [rewardExp, setRewardExp] = useState<number | ''>(0);
  const [rewardCoins, setRewardCoins] = useState<number | ''>(0);
  const [rewardStars, setRewardStars] = useState<number | ''>(0);
  const [rewardItems, setRewardItems] = useState<MailRewardItem[]>([]);

  // Item selector state
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState<number | ''>(1);

  const subjectIme = useImeLimit({
    maxLength: INPUT_LIMITS.ADMIN_SUBJECT,
    onChangeValue: (val) => setSubject(val),
  });
  const contentIme = useImeLimit({
    maxLength: INPUT_LIMITS.ADMIN_CONTENT,
    onChangeValue: (val) => setContent(val),
  });
  const backdropProps = useBackdropClose(onClose, sending);

  useEffect(() => {
    fetchSystemShopItems();
  }, [fetchSystemShopItems]);

  useEffect(() => {
    if (systemShopItems.length > 0 && !selectedItemId) {
      setSelectedItemId(systemShopItems[0].id);
    }
  }, [systemShopItems, selectedItemId]);

  useBodyScrollLock(!!user);

  if (!user) return null;

  const applyTemplate = (type: 'warning' | 'contract' | 'gift') => {
    if (type === 'warning') {
      setMessageType('warning');
      setSubject('⚠️ Cảnh báo: Phát hiện tần suất hoàn thành nhiệm vụ bất thường');
      setContent(
        `Chào Thợ Săn ${user.username},\n\nHệ thống Live-Ops vừa ghi nhận tài khoản của bạn có chuỗi hoàn thành nhiệm vụ hoặc tích lũy EXP với tốc độ bất thường trong thời gian ngắn.\n\nFaeQuest được tạo ra nhằm rèn luyện tính kỷ luật và phát triển bản thân thực thụ, không phải để chạy đua bằng thủ thuật spam. Vui lòng điều chỉnh lại tốc độ để bảo vệ uy danh Thợ Săn của mình.`
      );
    } else if (type === 'contract') {
      setMessageType('notice');
      setSubject('📜 Nhắc nhở tinh thần Khế Ước Thợ Săn');
      setContent(
        `Chào Thợ Săn ${user.username},\n\nBan Quản Trị gửi lời chào thân ái. Hãy nhớ rằng mỗi nhiệm vụ hoàn thành là một bước tiến của bạn ngoài đời thực. Hãy tập trung vào chất lượng công việc và duy trì chuỗi kỷ luật bền bỉ mỗi ngày nhé!`
      );
    } else if (type === 'gift') {
      setMessageType('gift');
      setIsRewardsOpen(true);
      setSubject('🎁 Quà Tặng Động Viên Từ Ban Quản Trị');
      setContent(
        `Chào Thợ Săn ${user.username},\n\nBan Quản Trị đánh giá cao tinh thần nỗ lực và sự kiên trì của bạn tại FaeQuest. Chúc bạn tiếp tục gặt hái nhiều thành tựu rực rỡ trên Đấu Trường!`
      );
      if (rewardExp === 0 && rewardCoins === 0) {
        setRewardExp(100);
        setRewardCoins(25);
      }
    }
  };

  const handleSelectMessageType = (type: 'warning' | 'notice' | 'gift') => {
    setMessageType(type);
    if (type === 'gift') {
      setIsRewardsOpen(true);
    }
  };

  const handleAttachItem = () => {
    if (!selectedItemId) {
      addToast('Vui lòng chọn vật phẩm từ Cửa Hàng Hệ Thống', 'error');
      return;
    }
    const item = systemShopItems.find((s) => s.id === selectedItemId);
    if (!item) return;

    const qty = Math.max(1, typeof selectedQuantity === 'number' ? selectedQuantity : 1);
    setRewardItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, count: p.count + qty } : p
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          icon: item.icon,
          cost: item.cost,
          count: qty,
          description: item.description,
        },
      ];
    });
    setSelectedQuantity(1);
  };

  const handleRemoveAttachedItem = (id: string) => {
    setRewardItems((prev) => prev.filter((p) => p.id !== id));
  };

  const expNum = typeof rewardExp === 'number' ? rewardExp : 0;
  const coinsNum = typeof rewardCoins === 'number' ? rewardCoins : 0;
  const starsNum = typeof rewardStars === 'number' ? rewardStars : 0;
  const totalItemsCount = rewardItems.reduce((acc, it) => acc + (it.count || 1), 0);
  const hasRewards = expNum > 0 || coinsNum > 0 || starsNum > 0 || rewardItems.length > 0;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    const cleanContent = content.trim();
    if (!cleanSubject || !cleanContent) {
      addToast('Vui lòng điền đầy đủ tiêu đề và nội dung thư', 'error');
      return;
    }
    if (cleanSubject.length > INPUT_LIMITS.ADMIN_SUBJECT) {
      addToast(`Tiêu đề thư tối đa ${INPUT_LIMITS.ADMIN_SUBJECT} ký tự`, 'error');
      return;
    }
    if (cleanContent.length > INPUT_LIMITS.ADMIN_CONTENT) {
      addToast(`Nội dung thư tối đa ${INPUT_LIMITS.ADMIN_CONTENT} ký tự`, 'error');
      return;
    }

    setSending(true);
    try {
      const success = await adminSendMail(
        user.id,
        cleanSubject,
        cleanContent,
        messageType,
        expNum,
        coinsNum,
        starsNum,
        rewardItems
      );
      if (success) {
        addToast(
          hasRewards
            ? `🎁 Đã gửi thư kèm quà tặng tới Thợ Săn "${user.username}" thành công!`
            : `Đã gửi thư tới Thợ Săn "${user.username}"`,
          'success'
        );
        onClose();
      }
    } finally {
      setSending(false);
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
        className="relative w-full max-w-xl bg-fq-surface border border-fq-line-2 rounded-3xl shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden text-fq-ink overscroll-contain touch-pan-y"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-fq-line flex items-center justify-between bg-fq-surface-2/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-fq-surface border border-fq-line-2 flex items-center justify-center text-fq-ink shadow-inner">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-fq-ink font-rpg tracking-wide">
                Gửi Thư / Cảnh Báo Trực Tiếp
              </h3>
              <p className="text-xs text-fq-ink-2">
                Gửi tới Thợ Săn: <span className="text-amber-700 dark:text-amber-300 font-bold">{user.username}</span>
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

        {/* Form Body */}
        <form onSubmit={handleSend} className="p-5 sm:p-6 overflow-y-auto space-y-4 max-h-[70vh] no-scrollbar">
          {/* Quick Templates Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-fq-ink-2 block">
              Mẫu Thư Nhanh
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyTemplate('warning')}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25 transition cursor-pointer flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3 h-3" />
                <span>Cảnh báo bất thường</span>
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('contract')}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 border border-cyan-500/35 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 transition cursor-pointer flex items-center gap-1.5"
              >
                <Bell className="w-3 h-3" />
                <span>Tinh thần Khế Ước</span>
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('gift')}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer flex items-center gap-1.5"
              >
                <Gift className="w-3 h-3" />
                <span>Khen thưởng (+Quà)</span>
              </button>
            </div>
          </div>

          {/* Message Type Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-fq-ink-2 block">
              Loại Thư
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'warning', label: 'Cảnh Báo', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
                { id: 'notice', label: 'Thông Báo', icon: <Bell className="w-3.5 h-3.5" /> },
                { id: 'gift', label: 'Quà Tặng', icon: <Gift className="w-3.5 h-3.5" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectMessageType(t.id as any)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border ${
                    messageType === t.id
                      ? 'bg-[#0F1F29] text-[#FCFBF8] border-[#0F1F29] dark:bg-[#CCD0CF] dark:text-[#06141B] dark:border-white shadow-sm'
                      : 'bg-fq-surface-2 text-fq-ink-2 border-fq-line hover:text-fq-ink'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subject Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-fq-ink-2 block">
                Tiêu Đề Thư
              </label>
              <CharCounter current={subject.length} max={INPUT_LIMITS.ADMIN_SUBJECT} />
            </div>
            <input
              type="text"
              value={subject}
              {...subjectIme.bind}
              placeholder="Nhập tiêu đề thư..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs sm:text-sm text-fq-ink focus:outline-none focus:border-fq-line-2 transition"
              required
            />
          </div>

          {/* Content Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-fq-ink-2 block">
                Nội Dung Thư
              </label>
              <CharCounter current={content.length} max={INPUT_LIMITS.ADMIN_CONTENT} />
            </div>
            <textarea
              rows={4}
              value={content}
              {...contentIme.bind}
              placeholder="Nhập nội dung nhắc nhở hoặc chỉ thị..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs sm:text-sm text-fq-ink focus:outline-none focus:border-fq-line-2 transition resize-none leading-relaxed"
              required
            />
            {messageType === 'warning' && (
              <p className="text-[11px] text-amber-700 dark:text-amber-400/90 italic">
                * Thư loại Cảnh Báo sẽ tự động bật Modal trang trọng trên màn hình của người dùng khi họ mở ứng dụng.
              </p>
            )}
          </div>

          {/* Expandable Reward Attachment Section */}
          <div className="border border-fq-line rounded-2xl bg-fq-surface-2/60 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => setIsRewardsOpen(!isRewardsOpen)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-fq-surface-3/40 transition cursor-pointer text-left"
            >
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold text-fq-ink tracking-wide">
                  🎁 Đính Kèm Phần Thưởng
                </span>
                {hasRewards && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/18 border border-emerald-500/40 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    Đã chọn quà
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-fq-ink-2">
                <span>{isRewardsOpen ? 'Thu gọn' : 'Tùy chỉnh'}</span>
                {isRewardsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {isRewardsOpen && (
              <div className="p-4 pt-1 border-t border-fq-line space-y-4">
                {/* Row 1: 3 Stat Input Fields (EXP, Xu Vàng, Sao Vinh Dự) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* EXP */}
                  <div className="p-2.5 rounded-xl bg-fq-surface border border-fq-line space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-fq-ink-2">
                      <span className="flex items-center gap-1 text-cyan-700 dark:text-cyan-300">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Điểm EXP</span>
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={999999}
                      onKeyDown={blockInvalidIntegerKey}
                      value={rewardExp}
                      onChange={(e) => {
                        const cleaned = sanitizeIntegerRangeInput(e.target.value, 0, 999999);
                        setRewardExp(cleaned === '' ? '' : Number(cleaned));
                      }}
                      onBlur={() => {
                        if (rewardExp === '' || rewardExp < 0) setRewardExp(0);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-fq-surface-2 border border-fq-line text-xs font-mono font-bold text-fq-ink focus:outline-none focus:border-cyan-500/50"
                      placeholder="0"
                    />
                    <div className="flex items-center gap-1 pt-0.5">
                      {[50, 100, 300].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setRewardExp((prev) => (typeof prev === 'number' ? prev + v : v))}
                          className="flex-1 py-0.5 text-[10px] font-semibold bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-fq-ink rounded transition cursor-pointer"
                        >
                          +{v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Xu Vàng */}
                  <div className="p-2.5 rounded-xl bg-fq-surface border border-fq-line space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-fq-ink-2">
                      <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300">
                        <Coins className="w-3.5 h-3.5" />
                        <span>Xu Vàng</span>
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={INPUT_LIMITS.SHOP_ITEM_COIN_MAX}
                      onKeyDown={blockInvalidIntegerKey}
                      value={rewardCoins}
                      onChange={(e) => {
                        const cleaned = sanitizeIntegerRangeInput(
                          e.target.value,
                          0,
                          INPUT_LIMITS.SHOP_ITEM_COIN_MAX
                        );
                        setRewardCoins(cleaned === '' ? '' : Number(cleaned));
                      }}
                      onBlur={() => {
                        if (rewardCoins === '' || rewardCoins < 0) setRewardCoins(0);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-fq-surface-2 border border-fq-line text-xs font-mono font-bold text-amber-700 dark:text-amber-300 focus:outline-none focus:border-amber-500/50"
                      placeholder="0"
                    />
                    <div className="flex items-center gap-1 pt-0.5">
                      {[10, 25, 50].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setRewardCoins((prev) => (typeof prev === 'number' ? prev + v : v))}
                          className="flex-1 py-0.5 text-[10px] font-semibold bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-amber-700 dark:text-amber-300 rounded transition cursor-pointer"
                        >
                          +{v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sao Vinh Dự */}
                  <div className="p-2.5 rounded-xl bg-fq-surface border border-fq-line space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-fq-ink-2">
                      <span className="flex items-center gap-1 text-amber-700 dark:text-yellow-300">
                        <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-yellow-400 text-amber-500 dark:text-yellow-400" />
                        <span>Sao Vinh Dự</span>
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      onKeyDown={blockInvalidIntegerKey}
                      value={rewardStars}
                      onChange={(e) => {
                        const cleaned = sanitizeIntegerRangeInput(e.target.value, 0, 9999);
                        setRewardStars(cleaned === '' ? '' : Number(cleaned));
                      }}
                      onBlur={() => {
                        if (rewardStars === '' || rewardStars < 0) setRewardStars(0);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-fq-surface-2 border border-fq-line text-xs font-mono font-bold text-amber-700 dark:text-yellow-300 focus:outline-none focus:border-yellow-500/50"
                      placeholder="0"
                    />
                    <div className="flex items-center gap-1 pt-0.5">
                      {[1, 3, 5].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setRewardStars((prev) => (typeof prev === 'number' ? prev + v : v))}
                          className="flex-1 py-0.5 text-[10px] font-semibold bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line text-amber-700 dark:text-yellow-300 rounded transition cursor-pointer"
                        >
                          +{v}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 2: Attach System Shop Items */}
                <div className="p-3 rounded-xl bg-fq-surface border border-fq-line space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-fq-ink flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-fq-ink-2" />
                      <span>Đính Kèm Vật Phẩm từ Cửa Hàng Hệ Thống</span>
                    </label>
                  </div>

                  {systemShopItems.length === 0 ? (
                    <p className="text-xs text-fq-ink-3 italic">
                      Chưa có vật phẩm hệ thống nào. Bạn có thể thêm trong tab Cửa Hàng Admin.
                    </p>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-2">
                      <select
                        value={selectedItemId}
                        onChange={(e) => setSelectedItemId(e.target.value)}
                        className="flex-1 w-full px-3 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-fq-ink focus:outline-none focus:border-fq-line-2"
                      >
                        {systemShopItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.icon} {item.name} ({item.cost} Xu)
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                          type="number"
                          min={1}
                          max={10}
                          onKeyDown={blockInvalidIntegerKey}
                          value={selectedQuantity}
                          onChange={(e) => {
                            const cleaned = sanitizeIntegerRangeInput(e.target.value, 1, 10);
                            setSelectedQuantity(cleaned === '' ? '' : Number(cleaned));
                          }}
                          onBlur={() => {
                            if (selectedQuantity === '' || selectedQuantity < 1) setSelectedQuantity(1);
                            else if (selectedQuantity > 10) setSelectedQuantity(10);
                          }}
                          className="w-16 px-2.5 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs font-mono text-center text-fq-ink focus:outline-none focus:border-fq-line-2"
                          title="Số lượng"
                        />
                        <button
                          type="button"
                          onClick={handleAttachItem}
                          className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 text-fq-ink text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-fq-line-2"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Đính kèm</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Attached Items Chip List */}
                  {rewardItems.length > 0 && (
                    <div className="pt-2 border-t border-fq-line flex flex-wrap gap-2">
                      {rewardItems.map((item) => (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-fq-surface-2 border border-fq-line-2 text-xs font-semibold text-fq-ink shadow-sm animate-in fade-in"
                        >
                          <span>{item.icon}</span>
                          <span>{item.name}</span>
                          <span className="font-mono text-amber-700 dark:text-amber-300 font-bold">x{item.count}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachedItem(item.id)}
                            className="p-0.5 ml-1 rounded-md text-fq-ink-2 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                            title="Gỡ vật phẩm này"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Package Preview Banner */}
          {hasRewards && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/12 via-fq-surface-2 to-cyan-500/12 border border-emerald-500/35 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2 shadow-sm animate-in fade-in">
              <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="truncate">
                <span className="font-bold">📦 Gói quà đính kèm: </span>
                <span className="font-mono text-fq-ink font-semibold">
                  {expNum > 0 && `+${expNum} EXP • `}
                  {coinsNum > 0 && `+${coinsNum} Xu • `}
                  {starsNum > 0 && `+${starsNum} Sao • `}
                  {totalItemsCount > 0 ? `${totalItemsCount} Vật phẩm` : ''}
                </span>
              </div>
            </div>
          )}

          {/* Submit Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-fq-line">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 text-xs font-semibold text-fq-ink-2 hover:text-fq-ink transition cursor-pointer border border-fq-line"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 shadow-md active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? 'Đang gửi...' : 'Gửi Thư'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
