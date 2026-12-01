import React, { useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { CharCounter } from '../ui/CharCounter';
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  List as ListIcon,
  ListOrdered as OrderedListIcon,
  Heading2 as HeadingIcon,
  Palette,
  RotateCcw,
  RotateCw,
} from 'lucide-react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  maxLength?: number;
}

const COLOR_PALETTE = [
  { label: 'Mực Chữ Chuẩn', value: 'inherit' },
  { label: 'Gold Amber', value: '#D97706' },
  { label: 'Sky Blue', value: '#0284C7' },
  { label: 'Emerald Green', value: '#059669' },
  { label: 'Rose Red', value: '#E11D48' },
  { label: 'Arcane Purple', value: '#9333EA' },
];

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  content,
  onChange,
  placeholder,
  maxLength,
}) => {
  const [showColorPicker, setShowColorPicker] = React.useState(false);
  const isComposingRef = useRef(false);
  const lastValidHtmlRef = useRef(content);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      Underline,
      TextStyle,
      Color,
    ],
    content,
    editorProps: {
      attributes: {
        class:
          'min-h-[220px] max-h-[400px] overflow-y-auto px-4 py-3 text-sm text-fq-ink leading-relaxed focus:outline-none selection:bg-fq-gold/25 selection:text-fq-ink [overflow-wrap:anywhere]',
      },
      handleDOMEvents: {
        compositionstart: () => {
          isComposingRef.current = true;
          return false;
        },
        compositionend: (view) => {
          isComposingRef.current = false;
          if (maxLength && editor) {
            const textLen = editor.getText().length;
            if (textLen > maxLength) {
              const trimCount = textLen - maxLength;
              const endPos = view.state.doc.content.size;
              const tr = view.state.tr.delete(
                Math.max(1, endPos - trimCount - 1),
                Math.max(1, endPos - 1)
              );
              view.dispatch(tr);
            }
          }
          return false;
        },
      },
    },
    onUpdate: ({ editor }) => {
      if (maxLength && !isComposingRef.current) {
        const currentLen = editor.getText().length;
        if (currentLen > maxLength) {
          if (lastValidHtmlRef.current && editor.getHTML() !== lastValidHtmlRef.current) {
            editor.commands.setContent(lastValidHtmlRef.current, { emitUpdate: false });
          }
          return;
        }
      }
      const nextHtml = editor.getHTML();
      lastValidHtmlRef.current = nextHtml;
      onChange(nextHtml);
    },
  });

  // Đồng bộ nội dung khi editingJournal thay đổi từ ngoài
  React.useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
      lastValidHtmlRef.current = content;
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-fq-line bg-fq-surface overflow-hidden flex flex-col focus-within:border-fq-line-2 transition-colors">
      {/* 1. Editor Toolbar */}
      <div className="px-3 py-2 bg-fq-surface-2/80 border-b border-fq-line flex flex-wrap items-center gap-1.5 shrink-0">
        {/* Bold */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center transition-all ${
            editor.isActive('bold')
              ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60'
          }`}
          title="In đậm (Ctrl+B)"
        >
          <BoldIcon className="w-4 h-4" />
        </button>

        {/* Italic */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center transition-all ${
            editor.isActive('italic')
              ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60'
          }`}
          title="In nghiêng (Ctrl+I)"
        >
          <ItalicIcon className="w-4 h-4" />
        </button>

        {/* Underline */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center transition-all ${
            editor.isActive('underline')
              ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60'
          }`}
          title="Gạch chân (Ctrl+U)"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-4 bg-fq-line mx-1" />

        {/* Heading */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center transition-all ${
            editor.isActive('heading', { level: 2 })
              ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60'
          }`}
          title="Tiêu đề mục (Heading)"
        >
          <HeadingIcon className="w-4 h-4" />
        </button>

        {/* Bullet List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center transition-all ${
            editor.isActive('bulletList')
              ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60'
          }`}
          title="Danh sách gạch đầu dòng"
        >
          <ListIcon className="w-4 h-4" />
        </button>

        {/* Ordered List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded-lg text-xs font-semibold flex items-center transition-all ${
            editor.isActive('orderedList')
              ? 'bg-fq-surface-3 text-fq-ink border border-fq-line-2 shadow-sm'
              : 'text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60'
          }`}
          title="Danh sách đánh số"
        >
          <OrderedListIcon className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-4 bg-fq-line mx-1" />

        {/* Color Palette dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowColorPicker(!showColorPicker)}
            className="p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60 transition-all"
            title="Màu chữ"
          >
            <Palette className="w-4 h-4" />
          </button>

          {showColorPicker && (
            <div className="absolute top-full left-0 mt-1.5 p-2 bg-fq-surface border border-fq-line-2 rounded-xl shadow-2xl flex items-center gap-1.5 z-20">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    if (c.value === 'inherit') {
                      editor.chain().focus().unsetColor().run();
                    } else {
                      editor.chain().focus().setColor(c.value).run();
                    }
                    setShowColorPicker(false);
                  }}
                  className="w-5 h-5 rounded-full border border-fq-line-2 hover:scale-125 transition-transform"
                  style={{
                    backgroundColor: c.value === 'inherit' ? 'var(--fq-ink)' : c.value,
                  }}
                  title={c.label}
                />
              ))}
            </div>
          )}
        </div>

        {/* Undo / Redo */}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="p-1.5 rounded-lg text-xs text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            title="Hoàn tác (Ctrl+Z)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="p-1.5 rounded-lg text-xs text-fq-ink-2 hover:text-fq-ink hover:bg-fq-surface-3/60 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            title="Làm lại (Ctrl+Y)"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Editor Body */}
      <div className="relative flex-1">
        {editor.isEmpty && placeholder && (
          <div className="absolute top-3 left-4 text-xs sm:text-sm text-fq-ink-3 pointer-events-none select-none italic leading-relaxed">
            {placeholder}
          </div>
        )}
        <EditorContent editor={editor} />
      </div>

      {maxLength ? (
        <div className="px-3.5 py-1.5 bg-fq-surface-2/60 border-t border-fq-line flex items-center justify-end">
          <CharCounter current={editor.getText().length} max={maxLength} />
        </div>
      ) : null}
    </div>
  );
};
