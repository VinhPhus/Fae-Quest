import React, { useState, useRef, useMemo } from 'react';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { SystemAchievement } from '../../types';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload';
import { localizeError } from '../../utils/errorLocalization';
import { playSound } from '../../utils/soundEngine';
import { CoinIcon } from '../ui/CoinIcon';
import { CharCounter } from '../ui/CharCounter';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import { useImeLimit, blockInvalidIntegerKey, sanitizeIntegerRangeInput } from '../../hooks/useImeLimit';
import {
  Trophy,
  Plus,
  Trash2,
  Edit2,
  Upload,
  Sparkles,
  Award,
  Check,
  X,
  Flame,
  CheckSquare,
  Zap,
  Clock,
  Layers,
  ClipboardPaste,
} from 'lucide-react';

export const AdminAchievementsTab: React.FC = () => {
  const {
    systemAchievements,
    addSystemAchievement,
    updateSystemAchievement,
    deleteSystemAchievement,
    adminAssets,
    addAdminAsset,
    soundEnabled,
    addToast,
  } = useFaeQuestStore();

  const achievementAssets = useMemo(() => {
    return adminAssets.filter((a) => a.category === 'all' || a.category === 'achievement');
  }, [adminAssets]);

  const handleSaveToVault = async () => {
    if (!iconUrl) return;
    const defaultName = title ? `Danh hiệu ${title}` : 'Biểu tượng Thành tựu mới';
    const assetName = window.prompt('Nhập tên gợi nhớ để lưu vào Kho Tài Nguyên:', defaultName);
    if (assetName && assetName.trim()) {
      await addAdminAsset({
        name: assetName.trim(),
        url: iconUrl,
        category: 'achievement',
      });
    }
  };

  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [editingAchievement, setEditingAchievement] = useState<SystemAchievement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Form states
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [iconUrl, setIconUrl] = useState<string>('/assets/titles/title-tan-binh.png');
  const [category, setCategory] = useState<string>('Kỷ Luật');
  const [rarity, setRarity] = useState<'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'>('RARE');
  const [achievementType, setAchievementType] = useState<
    'streak_counter' | 'milestone_tasks' | 'milestone_exp' | 'milestone_focus'
  >('streak_counter');
  const [targetValue, setTargetValue] = useState<number | ''>(14);
  const [rewardExp, setRewardExp] = useState<number | ''>(200);
  const [rewardCoins, setRewardCoins] = useState<number | ''>(50);
  const [grantedTitleName, setGrantedTitleName] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const titleIme = useImeLimit({
    maxLength: INPUT_LIMITS.ADMIN_ACHIEVEMENT_NAME,
    onChangeValue: (val) => setTitle(val),
  });
  const categoryIme = useImeLimit({
    maxLength: INPUT_LIMITS.PROFILE_CUSTOM_TITLE,
    onChangeValue: (val) => setCategory(val),
  });
  const descIme = useImeLimit({
    maxLength: INPUT_LIMITS.QUEST_DESCRIPTION,
    onChangeValue: (val) => setDescription(val),
  });
  const grantedTitleIme = useImeLimit({
    maxLength: INPUT_LIMITS.PROFILE_CUSTOM_TITLE,
    onChangeValue: (val) => setGrantedTitleName(val),
  });

  // Preset RPG 2D Title Icons
  const presetTitleIcons = [
    { label: 'FaeQuest', url: '/assets/logo.png' },
    { label: 'Xu Vàng', url: '/assets/coin.png' },
    { label: 'Tân Binh', url: '/assets/titles/title-tan-binh.png' },
    { label: 'Chiến Binh', url: '/assets/titles/title-chien-binh.png' },
    { label: 'Chế Ngự', url: '/assets/titles/title-che-ngu.png' },
    { label: 'Thể Phách', url: '/assets/titles/title-the-phach.png' },
    { label: 'Học Giả', url: '/assets/titles/title-hoc-gia.png' },
    { label: 'Thợ Săn', url: '/assets/titles/title-tho-san.png' },
    { label: 'Hiền Nhân', url: '/assets/titles/title-hien-nhan.png' },
    { label: 'Độc Cô', url: '/assets/titles/title-doc-co.png' },
    { label: 'Đồng', url: '/assets/ranks/rank-dong.png' },
    { label: 'Bạc', url: '/assets/ranks/rank-bac.png' },
    { label: 'Vàng', url: '/assets/ranks/rank-vang.png' },
    { label: 'Lục Bảo', url: '/assets/ranks/rank-luc-bao.png' },
    { label: 'Cao Thủ', url: '/assets/ranks/rank-cao-thu.png' },
    { label: 'Đại Cao Thủ', url: '/assets/ranks/rank-dai-cao-thu.png' },
    { label: 'Thách Đấu', url: '/assets/ranks/rank-thach-dau.png' },
  ];

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setIconUrl('/assets/titles/title-tan-binh.png');
    setCategory('Kỷ Luật');
    setRarity('RARE');
    setAchievementType('streak_counter');
    setTargetValue(14);
    setRewardExp(200);
    setRewardCoins(50);
    setGrantedTitleName('');
    setEditingAchievement(null);
    setIsAdding(false);
  };

  const handleEditClick = (ach: SystemAchievement) => {
    setEditingAchievement(ach);
    setTitle(ach.title);
    setDescription(ach.description || '');
    setIconUrl(ach.icon_url || '/assets/titles/title-tan-binh.png');
    setCategory(ach.category || 'Kỷ Luật');
    setRarity(ach.rarity || 'RARE');
    setAchievementType(ach.achievement_type || 'streak_counter');
    setTargetValue(ach.target_value);
    setRewardExp(ach.reward_exp);
    setRewardCoins(ach.reward_coins);
    setGrantedTitleName(ach.granted_title_name || '');
    setIsAdding(true);

    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setIconUrl(url);
      playSound('ui_click', soundEnabled);
      addToast('Tải ảnh biểu tượng thành công!', 'success');
    } catch (err: any) {
      addToast(localizeError(err, 'Lỗi khi tải ảnh biểu tượng'), 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePasteFromClipboard = async () => {
    if (isUploading) return;
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const file = new File([blob], `achievement_${Date.now()}.png`, { type: imgType });
            setIsUploading(true);
            try {
              const url = await uploadImageToCloudinary(file);
              setIconUrl(url);
              playSound('ui_click', soundEnabled);
              addToast('📋 Đã dán và tải ảnh từ Clipboard thành công!', 'success');
            } finally {
              setIsUploading(false);
            }
            return;
          }
        }
      }
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        const cleanText = text?.trim();
        if (cleanText && (cleanText.startsWith('http://') || cleanText.startsWith('https://'))) {
          setIconUrl(cleanText);
          playSound('ui_click', soundEnabled);
          addToast('📋 Đã dán link ảnh từ Clipboard!', 'success');
          return;
        }
      }
      addToast('Chưa có ảnh trong Clipboard! Hãy copy ảnh rồi bấm Ctrl + V.', 'info');
    } catch {
      addToast('Hãy bấm tổ hợp phím Ctrl + V để dán ảnh trực tiếp!', 'info');
    }
  };

  const handleFormPaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            e.preventDefault();
            const file = new File([blob], `achievement_${Date.now()}.png`, { type: blob.type });
            setIsUploading(true);
            uploadImageToCloudinary(file)
              .then((url) => {
                setIconUrl(url);
                playSound('ui_click', soundEnabled);
                addToast('📋 Đã dán và tải ảnh từ Clipboard thành công!', 'success');
              })
              .catch((err) => addToast(localizeError(err, 'Lỗi tải ảnh từ bộ nhớ tạm'), 'error'))
              .finally(() => setIsUploading(false));
            return;
          }
        }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanCategory = category.trim();
    const cleanGrantedTitle = grantedTitleName.trim();
    if (!cleanTitle) {
      addToast('Vui lòng nhập tên thành tựu', 'error');
      return;
    }
    if (cleanTitle.length > INPUT_LIMITS.ADMIN_ACHIEVEMENT_NAME) {
      addToast(`Tên thành tựu tối đa ${INPUT_LIMITS.ADMIN_ACHIEVEMENT_NAME} ký tự`, 'error');
      return;
    }
    if (cleanDesc.length > INPUT_LIMITS.QUEST_DESCRIPTION) {
      addToast(`Mô tả thử thách tối đa ${INPUT_LIMITS.QUEST_DESCRIPTION} ký tự`, 'error');
      return;
    }
    if (cleanGrantedTitle.length > INPUT_LIMITS.PROFILE_CUSTOM_TITLE) {
      addToast(`Tên danh hiệu tối đa ${INPUT_LIMITS.PROFILE_CUSTOM_TITLE} ký tự`, 'error');
      return;
    }
    if (typeof targetValue !== 'number' || targetValue <= 0) {
      addToast('Mục tiêu cần đạt phải lớn hơn 0', 'error');
      return;
    }

    const finalTarget = Math.min(999999, Math.max(1, Math.floor(targetValue)));
    const finalExp = typeof rewardExp === 'number' ? Math.min(999999, Math.max(0, Math.floor(rewardExp))) : 0;
    const finalCoins =
      typeof rewardCoins === 'number'
        ? Math.min(INPUT_LIMITS.SHOP_ITEM_COIN_MAX, Math.max(0, Math.floor(rewardCoins)))
        : 0;

    if (editingAchievement) {
      const success = await updateSystemAchievement(editingAchievement.id, {
        title: cleanTitle,
        description: cleanDesc,
        icon_url: iconUrl,
        category: cleanCategory || 'Chung',
        rarity,
        achievement_type: achievementType,
        target_value: finalTarget,
        reward_exp: finalExp,
        reward_coins: finalCoins,
        granted_title_name: cleanGrantedTitle || cleanTitle,
      });

      if (success) {
        addToast(`Đã cập nhật thành tựu "${cleanTitle}"!`, 'success');
        resetForm();
      }
    } else {
      const success = await addSystemAchievement({
        title: cleanTitle,
        description: cleanDesc,
        icon_url: iconUrl,
        category: cleanCategory || 'Chung',
        rarity,
        achievement_type: achievementType,
        target_value: finalTarget,
        reward_exp: finalExp,
        reward_coins: finalCoins,
        granted_title_name: cleanGrantedTitle || cleanTitle,
      });

      if (success) {
        addToast(`Đã tạo thành tựu mới "${title}"!`, 'success');
        resetForm();
      }
    }
  };

  const getRarityBadge = (r: string) => {
    switch (r) {
      case 'LEGENDARY':
        return 'bg-gradient-to-r from-amber-500/20 to-rose-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40';
      case 'EPIC':
        return 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/40';
      case 'RARE':
        return 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/40';
      default:
        return 'bg-fq-surface-2 text-fq-ink border-fq-line-2';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'streak_counter':
        return <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      case 'milestone_tasks':
        return <CheckSquare className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />;
      case 'milestone_exp':
        return <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-yellow-400" />;
      case 'milestone_focus':
        return <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />;
      default:
        return <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
    }
  };

  const getTypeName = (type: string) => {
    switch (type) {
      case 'streak_counter':
        return 'Bộ đếm chuỗi ngày (Streak)';
      case 'milestone_tasks':
        return 'Cột mốc Tổng Nhiệm vụ';
      case 'milestone_exp':
        return 'Cột mốc Tổng EXP';
      case 'milestone_focus':
        return 'Cột mốc Phiên Fae Focus';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-fq-surface border border-fq-line rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fq-surface-2 border border-fq-line-2 text-xs font-bold text-fq-ink">
            <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
            <span>Đại Sảnh Khắc Danh</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-fq-ink font-rpg tracking-wide">
            Quản Lý Thành Tựu & Danh Hiệu (Achievement Creator)
          </h2>
          <p className="text-xs sm:text-sm text-fq-ink-2 max-w-2xl leading-relaxed">
            Thiết kế các thử thách chuỗi kỷ luật hoặc cột mốc tự động, gắn kèm danh hiệu mở khóa để truyền cảm hứng mạnh mẽ cho cộng đồng Thợ Săn.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isAdding) {
              resetForm();
            } else {
              resetForm();
              setIsAdding(true);
            }
          }}
          className="px-4 py-2.5 rounded-full bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] font-extrabold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition cursor-pointer shrink-0"
        >
          {isAdding ? <X className="w-4 h-4 stroke-[3]" /> : <Plus className="w-4 h-4 stroke-[3]" />}
          <span>{isAdding ? (editingAchievement ? 'Hủy Chỉnh Sửa' : 'Đóng Biểu Mẫu') : 'Tạo Thành Tựu Mới'}</span>
        </button>
      </div>

      {/* Add / Edit Achievement Form */}
      {isAdding && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          onPaste={handleFormPaste}
          className={`bg-fq-surface border-2 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in fade-in duration-200 ${
            editingAchievement
              ? 'border-cyan-500/70 shadow-[0_0_30px_rgba(6,182,212,0.15)]'
              : 'border-cyan-500/45'
          }`}
        >
          <div className="flex items-center justify-between border-b border-fq-line pb-3">
            <div className="flex items-center gap-2">
              {editingAchievement ? (
                <Edit2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              ) : (
                <Award className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              )}
              <h3 className="text-base font-bold text-fq-ink font-rpg tracking-wide flex items-center gap-2">
                <span>{editingAchievement ? 'Chỉnh Sửa Thành Tựu Hệ Thống' : 'Khắc Ghi Thành Tựu & Danh Hiệu Mới'}</span>
                {editingAchievement && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/18 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 font-mono">
                    Đang chỉnh sửa
                  </span>
                )}
              </h3>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="text-fq-ink-2 hover:text-fq-ink cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 7 Cols: Basic Info & Logic */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-fq-ink-2 block">
                      Tên Thành Tựu *
                    </label>
                    <CharCounter current={title.length} max={INPUT_LIMITS.ADMIN_ACHIEVEMENT_NAME} />
                  </div>
                  <input
                    type="text"
                    value={title}
                    {...titleIme.bind}
                    placeholder="Ví dụ: Chiến Binh Thép 30 Ngày..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs sm:text-sm text-fq-ink focus:outline-none focus:border-fq-line-2"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-fq-ink-2 block">
                      Phân Loại
                    </label>
                    <CharCounter current={category.length} max={INPUT_LIMITS.PROFILE_CUSTOM_TITLE} />
                  </div>
                  <input
                    type="text"
                    value={category}
                    {...categoryIme.bind}
                    placeholder="Kỷ Luật / Thực Thi / Tập Trung..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs sm:text-sm text-fq-ink focus:outline-none focus:border-fq-line-2"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Mô Tả Thử Thách
                  </label>
                  <CharCounter current={description.length} max={INPUT_LIMITS.QUEST_DESCRIPTION} />
                </div>
                <textarea
                  rows={2}
                  value={description}
                  {...descIme.bind}
                  placeholder="Mô tả ý nghĩa và tinh thần của thử thách..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs sm:text-sm text-fq-ink focus:outline-none focus:border-fq-line-2 resize-none"
                />
              </div>

              {/* Rarity & Achievement Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Độ Hiếm (Rarity)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['COMMON', 'RARE', 'EPIC', 'LEGENDARY'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRarity(r)}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold transition cursor-pointer border ${
                          rarity === r
                            ? `${getRarityBadge(r)} shadow-sm`
                            : 'bg-fq-surface-2 text-fq-ink-2 border-fq-line'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Cơ Chế Tính Tiến Độ
                  </label>
                  <select
                    value={achievementType}
                    onChange={(e) => setAchievementType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-fq-ink focus:outline-none focus:border-fq-line-2 cursor-pointer"
                  >
                    <option value="streak_counter">1. Bộ đếm chuỗi ngày (Streak)</option>
                    <option value="milestone_tasks">2. Cột mốc Tổng Nhiệm Vụ</option>
                    <option value="milestone_exp">3. Cột mốc Tổng EXP</option>
                    <option value="milestone_focus">4. Cột mốc Số Phiên Focus</option>
                  </select>
                </div>
              </div>

              {/* Target & Rewards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Mục Tiêu Đạt *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999999}
                    onKeyDown={blockInvalidIntegerKey}
                    value={targetValue}
                    onChange={(e) => {
                      const cleaned = sanitizeIntegerRangeInput(e.target.value, 1, 999999);
                      setTargetValue(cleaned === '' ? '' : Number(cleaned));
                    }}
                    onBlur={() => {
                      if (targetValue === '' || targetValue < 1) setTargetValue(1);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-fq-ink font-bold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Thưởng EXP
                  </label>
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
                    className="w-full px-3 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-cyan-700 dark:text-cyan-400 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Thưởng Xu Vàng
                  </label>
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
                    className="w-full px-3 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-amber-700 dark:text-amber-300 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-fq-ink-2 block">
                    Tên Danh Hiệu Kèm Theo (Để trống sẽ tự động lấy theo Tên Thành Tựu)
                  </label>
                  <CharCounter current={grantedTitleName.length} max={INPUT_LIMITS.PROFILE_CUSTOM_TITLE} />
                </div>
                <input
                  type="text"
                  value={grantedTitleName}
                  {...grantedTitleIme.bind}
                  placeholder="Ví dụ: Kỷ Luật Chi Thần (người dùng mở khóa để trang bị)..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-fq-surface-2 border border-fq-line text-xs text-fq-ink focus:outline-none focus:border-fq-line-2"
                />
              </div>
            </div>

            {/* Right 5 Cols: Icon selection & Cloudinary */}
            <div className="lg:col-span-5 space-y-3.5 bg-fq-surface-2 p-4 rounded-2xl border border-fq-line">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-fq-ink-2 block">
                  Ảnh / Icon Biểu Tượng
                </label>

                {/* Live Preview */}
                <div className="w-14 h-14 rounded-2xl bg-fq-surface border border-fq-line-2 p-1.5 flex items-center justify-center shadow-inner overflow-hidden">
                  <img src={iconUrl} alt="preview" className="w-full h-full object-contain [image-rendering:pixelated] drop-shadow" />
                </div>
              </div>

              {/* Upload to Cloudinary & Paste */}
              <div className="grid grid-cols-2 gap-2">
                <label className="py-2 px-2.5 rounded-xl bg-fq-surface hover:bg-fq-surface-3 border border-fq-line-2 text-xs font-semibold text-fq-ink flex items-center justify-center gap-1.5 cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{isUploading ? 'Đang tải...' : 'Tải Từ Máy'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>

                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  disabled={isUploading}
                  className="py-2 px-2.5 rounded-xl bg-cyan-500/12 hover:bg-cyan-500/20 border border-cyan-500/40 text-xs font-semibold text-cyan-700 dark:text-cyan-300 flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
                  title="Dán ảnh trực tiếp từ bộ nhớ tạm Clipboard (Ctrl + V)"
                >
                  <ClipboardPaste className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Dán Ảnh (Ctrl+V)</span>
                </button>
              </div>

              {/* Direct URL input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-fq-ink-2">Hoặc dán URL ảnh trực tiếp:</span>
                  {iconUrl && (
                    <button
                      type="button"
                      onClick={handleSaveToVault}
                      className="text-[10px] text-cyan-700 dark:text-cyan-300 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 px-2 py-0.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                      title="Lưu link ảnh này vào Kho Tài Nguyên"
                    >
                      <span>📌 Lưu vào Kho</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={INPUT_LIMITS.ADMIN_URL}
                  value={iconUrl}
                  onChange={(e) => setIconUrl(e.target.value.slice(0, INPUT_LIMITS.ADMIN_URL))}
                  placeholder="https://... hoặc /assets/..."
                  className="w-full px-3 py-1.5 rounded-lg bg-fq-surface border border-fq-line text-xs text-fq-ink focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              {/* Preset 2D RPG Titles */}
              <div className="space-y-1 pt-1">
                <span className="text-[11px] text-fq-ink-2">Chọn Từ Bộ Icon RPG 2D:</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {presetTitleIcons.map((t) => (
                    <button
                      key={t.url}
                      type="button"
                      onClick={() => {
                        setIconUrl(t.url);
                        playSound('ui_click', soundEnabled);
                      }}
                      className={`p-1 rounded-xl flex flex-col items-center justify-center gap-1 border transition cursor-pointer ${
                        iconUrl === t.url
                          ? 'bg-cyan-500/15 border-cyan-500 scale-105 shadow-sm ring-1 ring-cyan-500/40'
                          : 'bg-fq-surface border-fq-line hover:bg-fq-surface-3'
                      }`}
                      title={t.label}
                    >
                      <img src={t.url} alt={t.label} className="w-7 h-7 object-contain [image-rendering:pixelated]" />
                      <span className="text-[9px] text-fq-ink-2 truncate max-w-full">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Saved Asset Vault Selector */}
              <div className="space-y-1.5 pt-2 border-t border-fq-line">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-fq-ink-2 flex items-center gap-1 font-semibold">
                    <span>🖼️ Kho Tài Nguyên Đã Lưu:</span>
                    <span className="text-[10px] text-cyan-700 dark:text-cyan-400 font-mono">({achievementAssets.length})</span>
                  </span>
                </div>

                {achievementAssets.length === 0 ? (
                  <div className="p-3 rounded-xl bg-fq-surface border border-fq-line text-center text-[10px] text-fq-ink-2">
                    Chưa có ảnh nào trong kho. Dán link và bấm "📌 Lưu vào Kho"!
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                    {achievementAssets.map((asset) => {
                      const isSelected = iconUrl === asset.url;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => {
                            setIconUrl(asset.url);
                            playSound('ui_click', soundEnabled);
                          }}
                          className={`p-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border transition cursor-pointer ${
                            isSelected
                              ? 'border-fq-gold bg-fq-gold/15 scale-105 shadow-md ring-1 ring-fq-gold/60'
                              : 'bg-fq-surface border-fq-line hover:bg-fq-surface-3 hover:border-fq-line-2'
                          }`}
                          title={asset.name}
                        >
                          <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                            <img
                              src={asset.url}
                              alt={asset.name}
                              className="w-10 h-10 object-contain [image-rendering:pixelated] drop-shadow"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/assets/logo.png';
                              }}
                            />
                          </div>
                          <span className="text-[11px] text-fq-ink-2 truncate w-full text-center font-medium">
                            {asset.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-fq-line">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 text-xs font-semibold text-fq-ink-2 hover:text-fq-ink transition cursor-pointer border border-fq-line"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:hover:bg-white dark:text-[#06141B] text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>{editingAchievement ? 'Cập Nhật Thành Tựu' : 'Lưu Thành Tựu Vào Hệ Thống'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Existing Achievements Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-fq-ink font-rpg tracking-wide">
            Danh Sách Thành Tựu Hệ Thống ({systemAchievements.length})
          </h3>
          <span className="text-xs text-fq-ink-2">
            Đồng bộ thời gian thực tới Đại Sảnh Vinh Dự của mọi người dùng
          </span>
        </div>

        {systemAchievements.length === 0 ? (
          <div className="py-12 bg-fq-surface border border-fq-line rounded-3xl text-center text-fq-ink-2 text-sm">
            Chưa có thành tựu động nào được thêm. Hãy bấm "Tạo Thành Tựu Mới"!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {systemAchievements.map((ach) => (
              <div
                key={ach.id}
                className={`rounded-3xl p-5 bg-fq-surface border flex flex-col justify-between gap-4 transition shadow-md ${
                  editingAchievement?.id === ach.id
                    ? 'border-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                    : 'border-fq-line hover:border-fq-line-2'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-fq-surface-2 border border-fq-line p-2 flex items-center justify-center shrink-0 shadow-inner">
                    <img src={ach.icon_url} alt={ach.title} className="w-full h-full object-contain [image-rendering:pixelated] drop-shadow" />
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getRarityBadge(
                        ach.rarity
                      )}`}
                    >
                      {ach.rarity}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-fq-ink-2">
                      {getTypeIcon(ach.achievement_type)}
                      <span>Mục tiêu: {ach.target_value}</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-fq-ink">{ach.title}</h4>
                  <p className="text-xs text-fq-ink-2 line-clamp-2 leading-relaxed">
                    {ach.description || 'Thử thách rèn luyện kỷ luật Thợ Săn.'}
                  </p>
                </div>

                {/* Rewards Bar */}
                <div className="p-2.5 rounded-xl bg-fq-surface-2 border border-fq-line flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-cyan-700 dark:text-cyan-400 font-bold">+{ach.reward_exp} EXP</span>
                    <span className="text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
                      <CoinIcon size="xs" />
                      <span>+{ach.reward_coins} Xu</span>
                    </span>
                  </div>

                  {ach.granted_title_name && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/35 text-purple-700 dark:text-purple-300 font-bold">
                      👑 {ach.granted_title_name}
                    </span>
                  )}
                </div>

                {/* Actions: Edit & Delete buttons */}
                <div className="pt-2 border-t border-fq-line flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditClick(ach)}
                    className="py-1 px-3 rounded-xl bg-fq-surface-2 hover:bg-fq-surface-3 border border-fq-line hover:border-fq-line-2 text-fq-ink text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm(`Bạn có chắc chắn muốn xóa thành tựu "${ach.title}"?`)) {
                        await deleteSystemAchievement(ach.id);
                        if (editingAchievement?.id === ach.id) {
                          resetForm();
                        }
                      }
                    }}
                    className="py-1 px-3 rounded-xl bg-fq-surface-2 hover:bg-rose-500/15 border border-fq-line hover:border-rose-500/50 text-fq-ink-2 hover:text-rose-600 dark:hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
