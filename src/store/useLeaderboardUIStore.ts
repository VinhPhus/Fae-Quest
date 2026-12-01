import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../utils/supabaseClient';
import { fetchCommunityLeaderboard } from '../utils/syncManager';
import { useFaeQuestStore } from './useFaeQuestStore';
import { toast } from './useToastStore';

interface LeaderboardUIState {
  isLoading: boolean;
  totalHuntersCount: number | null;
  lastRefreshed: string;
  statusMessage: string;
  refreshLeaderboard: (options?: { manual?: boolean }) => Promise<void>;
  resetLeaderboardUI: () => void;
}

let inFlightPromise: Promise<void> | null = null;

async function fetchActiveHuntersCount(): Promise<number | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const { count, error } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .or('role.is.null,role.neq.admin');
    if (error || typeof count !== 'number') return null;
    return count;
  } catch {
    return null;
  }
}

export const useLeaderboardUIStore = create<LeaderboardUIState>((set, get) => ({
  isLoading: false,
  totalHuntersCount: null,
  lastRefreshed: '',
  statusMessage: '',

  resetLeaderboardUI: () => {
    inFlightPromise = null;
    set({
      isLoading: false,
      totalHuntersCount: null,
      lastRefreshed: '',
      statusMessage: '',
    });
  },

  refreshLeaderboard: async (options) => {
    const manual = Boolean(options?.manual);
    if (inFlightPromise) {
      return inFlightPromise;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDelayMs = prefersReduced ? 0 : 450;

    set({
      isLoading: true,
      statusMessage: 'Đang cập nhật Bảng Xếp Hạng...',
    });

    const task = (async () => {
      try {
        const minTimer = new Promise<void>((resolve) => {
          window.setTimeout(resolve, minDelayMs);
        });

        // Đồng bộ nhẹ lên mây song song không làm chặn tải BXH
        useFaeQuestStore
          .getState()
          .syncToCloud(true)
          .catch((e) => console.warn('Background sync error in leaderboard:', e));

        const [lbRes, realCount] = await Promise.all([
          fetchCommunityLeaderboard(50),
          fetchActiveHuntersCount(),
          minTimer,
        ]);

        if (lbRes.error) {
          set({ statusMessage: 'Không thể cập nhật Bảng Xếp Hạng' });
          if (manual) {
            toast.err('Không thể làm mới Bảng Xếp Hạng', lbRes.error);
          }
          return;
        }

        useFaeQuestStore.setState({
          communityProfiles: lbRes.profiles || [],
        });

        set({
          totalHuntersCount:
            typeof realCount === 'number' ? realCount : get().totalHuntersCount,
          lastRefreshed: new Date().toLocaleTimeString('vi-VN'),
          statusMessage: 'Đã cập nhật Bảng Xếp Hạng',
        });

        if (manual) {
          toast.ok('Đã làm mới Bảng Xếp Hạng', 'Dữ liệu thứ hạng đã được đồng bộ');
        }
      } catch (err: any) {
        console.error('Leaderboard refresh error:', err);
        set({ statusMessage: 'Không thể cập nhật Bảng Xếp Hạng' });
        if (manual) {
          toast.err(
            'Không thể làm mới Bảng Xếp Hạng',
            err?.message || 'Kết nối máy chủ bị gián đoạn, đang giữ dữ liệu hiện có'
          );
        }
      } finally {
        inFlightPromise = null;
        set({ isLoading: false });
      }
    })();

    inFlightPromise = task;
    return task;
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('faequest:reset_leaderboard_ui', () => {
    useLeaderboardUIStore.getState().resetLeaderboardUI();
  });
}
