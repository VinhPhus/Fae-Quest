-- Migration: Bổ sung thứ tự ưu tiên bền vững (sort_order) cho Bảng Lệnh Rèn Luyện Kanban #255
-- Kiến trúc FaeQuest lưu danh sách nhiệm vụ trong JSONB `public.user_states.state_json->'tasks'`.
-- Nếu bạn có thêm bảng tách rời `public.quests` hoặc `public.tasks` trên Supabase, khối lệnh bên dưới sẽ an toàn bổ sung cột `sort_order`.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'quests'
  ) THEN
    ALTER TABLE public.quests ADD COLUMN IF NOT EXISTS sort_order double precision DEFAULT 0;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'tasks'
  ) THEN
    ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS sort_order double precision DEFAULT 0;
  END IF;
END $$;

-- Đảm bảo các nhiệm vụ hiện có trong `public.user_states.state_json` có trường số `sort_order` hợp lệ
UPDATE public.user_states
SET state_json = jsonb_set(
  state_json,
  '{tasks}',
  (
    SELECT COALESCE(
      jsonb_agg(
        CASE
          WHEN elem ? 'sort_order' THEN elem
          ELSE elem || jsonb_build_object('sort_order', 0)
        END
      ),
      '[]'::jsonb
    )
    FROM jsonb_array_elements(COALESCE(state_json->'tasks', '[]'::jsonb)) AS elem
  )
)
WHERE state_json ? 'tasks';
