import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useFaeQuestStore } from '../../store/useFaeQuestStore';
import { JournalMood } from '../../types';
import { RichTextEditor } from './RichTextEditor';
import { WheelDatePicker } from './WheelDatePicker';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload';
import { deleteCloudinaryImages } from '../../utils/cloudinaryDelete';
import { playSound } from '../../utils/soundEngine';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useBackdropClose } from '../../hooks/useBackdropClose';
import { INPUT_LIMITS } from '../../constants/inputLimits';
import {
  X,
  Calendar,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const MOOD_OPTIONS: { mood: JournalMood; emoji: string; label: string; activeColor: string }[] = [
  { mood: 'Tuyệt vời', emoji: '🤩', label: 'Tuyệt vời', activeColor: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50' },
  { mood: 'Tốt', emoji: '😊', label: 'Tốt', activeColor: 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/50' },
  { mood: 'Bình thường', emoji: '😐', label: 'Bình thường', activeColor: 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/50' },
  { mood: 'Căng thẳng', emoji: '😫', label: 'Stress', activeColor: 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/50' },
  { mood: 'Tệ', emoji: '😞', label: 'Tệ', activeColor: 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/50' },
];

export const WriteJournalModal: React.FC = () => {
  const {
    isWriteJournalOpen,
    editingJournal,
    setWriteJournalOpen,
    saveJournal,
    tasks,
    addToast,
  } = useFaeQuestStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalScrollRef = useRef<HTMLDivElement>(null);

  // Đặt lại vị trí cuộn về đầu khi mở modal
  useEffect(() => {
    if (isWriteJournalOpen) {
      if (modalScrollRef.current) {
        modalScrollRef.current.scrollTop = 0;
      }
    }
  }, [isWriteJournalOpen]);

  // Tự động hạ bàn phím ảo khi chạm vào vùng trống bên trong Modal
  const handleDismissKeyboard = (e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      !target.closest('input') &&
      !target.closest('textarea') &&
      !target.closest('button') &&
      !target.closest('a') &&
      !target.closest('.ProseMirror')
    ) {
      (document.activeElement as HTMLElement)?.blur();
    }
  };

  const [date, setDate] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [mood, setMood] = useState<JournalMood>('Bình thường');
  const [content, setContent] = useState<string>('');
  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Điền dữ liệu khi chỉnh sửa hoặc mở mới
  useEffect(() => {
    if (editingJournal) {
      setDate(editingJournal.date);
      setMood(editingJournal.mood);
      setContent(editingJournal.content);
      setImages(editingJournal.images || []);
    } else {
      const d = new Date();
      setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
      setMood('Bình thường');
      setContent('');
      setImages([]);
    }
  }, [editingJournal, isWriteJournalOpen]);

  // Kiểm tra điều kiện hoàn thành >= 3 nhiệm vụ khó trong ngày
  const hardCompletedCount = tasks.filter(
    (t) => t.completed && (t.difficulty === 'hard' || t.difficulty === 'boss')
  ).length;

  const placeholderText =
    hardCompletedCount >= 3
      ? 'Hôm nay bạn đã cày cuốc rất chăm chỉ, cảm giác hiện tại thế nào?...'
      : 'Ghi lại hành trình, bài học kỷ luật và những cảm nghĩ của bạn hôm nay...';

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newImageUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const uploadedUrl = await uploadImageToCloudinary(file);
        newImageUrls.push(uploadedUrl);
      } catch (err: any) {
        console.warn('Cloudinary upload warning, fallback to base64 DataURL:', err);
        // Fallback lưu Data URL để không mất ảnh người dùng
        const reader = new FileReader();
        const dataUrlPromise = new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        const dataUrl = await dataUrlPromise;
        newImageUrls.push(dataUrl);
      }
    }

    setImages((prev) => [...prev, ...newImageUrls]);
    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    addToast(`Đã thêm ${newImageUrls.length} ảnh đính kèm!`, 'success');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const removedUrl = images[indexToRemove];
    if (removedUrl && (removedUrl.includes('cloudinary.com') || removedUrl.includes('res.cloudinary.com'))) {
      deleteCloudinaryImages([removedUrl]).catch((err) =>
        console.warn('Lỗi xóa ảnh Cloudinary khi gỡ đính kèm:', err)
      );
    }
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSave = async () => {
    // Kiểm tra nội dung không được để trống (bỏ qua tag html rỗng)
    const textOnly = content.replace(/<[^>]*>/g, '').trim();
    if (!textOnly && images.length === 0) {
      addToast('Vui lòng viết nội dung hoặc đính kèm ảnh trước khi lưu!', 'error');
      return;
    }
    if (textOnly.length > INPUT_LIMITS.JOURNAL_CONTENT) {
      addToast(`Nội dung nhật ký tối đa ${INPUT_LIMITS.JOURNAL_CONTENT} ký tự!`, 'error');
      return;
    }

    setIsSaving(true);
    const success = await saveJournal({
      id: editingJournal?.id,
      date,
      mood,
      content,
      images,
    });
    setIsSaving(false);

    if (success) {
      setWriteJournalOpen(false);
    }
  };

  const backdropProps = useBackdropClose(() => setWriteJournalOpen(false));

  useBodyScrollLock(isWriteJournalOpen);

  if (!isWriteJournalOpen || typeof document === 'undefined') return null;

  // Format date display
  const [year, month, day] = date.split('-').map(Number);
  const formattedDisplayDate = `${day}/${month}/${year}`;

  return createPortal(
    <AnimatePresence>
      <div
        {...backdropProps}
        onTouchMove={(e) => {
          if (e.target === e.currentTarget) e.preventDefault();
        }}
        className="fixed inset-0 w-screen h-[100dvh] z-[100] bg-black/55 dark:bg-[#06141B]/80 backdrop-blur-md touch-none overscroll-none flex items-center justify-center p-3 sm:p-4"
      >
        <motion.div
          ref={modalScrollRef}
          onClick={(e) => {
            e.stopPropagation();
            handleDismissKeyboard(e);
          }}
          initial={{ opacity: 0, scale: 0.93, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="w-[94vw] max-w-[700px] max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y bg-fq-surface border border-fq-line-2 rounded-[32px] p-4 sm:p-7 shadow-[0_24px_70px_var(--fq-shadow)] relative my-auto scroll-smooth no-scrollbar"
        >
          {/* Subtle Ambient Light Glow */}
          <div className="absolute top-0 right-1/4 w-72 h-32 bg-fq-gold/10 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-fq-line">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-fq-surface-2 border border-fq-line flex items-center justify-center text-fq-ink shadow-inner">
                <BookOpen className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-fq-ink font-rpg tracking-wide flex items-center gap-2">
                  <span>{editingJournal ? 'Chỉnh Sửa Trang Nhật Ký' : 'Ghi Lại Trang Nhật Ký Mới'}</span>
                  {hardCompletedCount >= 3 && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/35 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Chăm chỉ hôm nay
                    </span>
                  )}
                </h3>
                <p className="text-xs text-fq-ink-2">Nhật ký cá nhân lưu trữ an toàn & riêng tư trên máy chủ</p>
              </div>
            </div>

            <button
              onClick={() => {
                playSound('ui_click');
                setWriteJournalOpen(false);
              }}
              className="w-8 h-8 rounded-full bg-fq-surface-2 border border-fq-line text-fq-ink-2 hover:text-fq-ink hover:border-fq-line-2 flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 pt-4">
            {/* ================= HÀNG 1: NGÀY (IOS WHEEL PICKER) & TÂM TRẠNG (MOOD) ================= */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-2xl bg-fq-surface-2/70 border border-fq-line">
              {/* iOS Wheel Date Picker */}
              <div className="flex items-center gap-2">
                <WheelDatePicker value={date} onChange={setDate} />
              </div>

              {/* Bộ chọn Tâm Trạng (Mood Selector) */}
              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                {MOOD_OPTIONS.map((item) => {
                  const isSelected = mood === item.mood;
                  return (
                    <button
                      key={item.mood}
                      type="button"
                      onClick={() => {
                        playSound('ui_click');
                        setMood(item.mood);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? item.activeColor + ' shadow-md scale-105 border'
                          : 'bg-fq-surface text-fq-ink-2 border border-fq-line hover:text-fq-ink hover:border-fq-line-2'
                      }`}
                      title={item.label}
                    >
                      <span className="text-sm">{item.emoji}</span>
                      <span className="hidden sm:inline">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ================= HÀNG 2: RICH TEXT EDITOR (TIPTAP) ================= */}
            <div>
              <RichTextEditor
                content={content}
                onChange={setContent}
                placeholder={placeholderText}
                maxLength={INPUT_LIMITS.JOURNAL_CONTENT}
              />
            </div>

            {/* ================= HÀNG 3: BỘ SƯU TẬP ẢNH ĐÍNH KÈM (CAROUSEL VUỐT NGANG) ================= */}
            {images.length > 0 && (
              <div className="space-y-2 p-3 rounded-2xl bg-fq-surface-2/70 border border-fq-line">
                <div className="flex items-center justify-between text-xs text-fq-ink-2 px-1">
                  <span className="font-bold flex items-center gap-1.5 text-fq-ink">
                    <ImageIcon className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>Bộ Sưu Tập Đính Kèm ({images.length} ảnh)</span>
                  </span>
                  <span className="text-[11px] text-fq-ink-3 italic">Vuốt ngang để xem toàn bộ</span>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto py-1 px-0.5 no-scrollbar snap-x scroll-smooth">
                  {images.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="w-36 h-28 sm:w-44 sm:h-32 rounded-2xl overflow-hidden relative group border border-fq-line hover:border-fq-line-2 shrink-0 bg-fq-surface shadow-md snap-start transition-all"
                    >
                      <img
                        src={imgUrl}
                        alt={`Ảnh đính kèm ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                      {/* Thứ tự ảnh badge */}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#06141B]/80 backdrop-blur-md text-[10px] font-bold text-[#CCD0CF] border border-white/10">
                        #{idx + 1}
                      </span>

                      {/* Nút xóa ảnh */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-rose-600/90 text-white flex items-center justify-center opacity-90 group-hover:opacity-100 hover:scale-110 transition-all cursor-pointer shadow-lg"
                        title="Xóa ảnh này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-2">
              {/* Nút đính kèm ảnh */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  multiple
                  onChange={handleImagePick}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-fq-surface-2 border border-fq-line hover:border-fq-line-2 text-fq-ink text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-600 dark:text-cyan-400" />
                      <span>Đang tải ảnh...</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      <span>🖼️ Đính kèm ảnh ({images.length})</span>
                    </>
                  )}
                </button>
              </div>

              {/* Nút Hủy & Lưu */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSound('ui_click');
                    setWriteJournalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-fq-surface-2 border border-fq-line text-fq-ink-2 hover:text-fq-ink hover:border-fq-line-2 text-xs font-bold transition-all cursor-pointer"
                >
                  Hủy
                </button>

                <button
                  type="button"
                  disabled={isSaving || isUploading}
                  onClick={handleSave}
                  className="px-5 py-2 rounded-xl bg-[#0F1F29] hover:bg-[#1E3342] text-[#FCFBF8] dark:bg-[#CCD0CF] dark:text-[#06141B] dark:hover:bg-white text-xs font-extrabold flex items-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50 active:scale-95"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <>
                      <span>Lưu Nhật Ký</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
