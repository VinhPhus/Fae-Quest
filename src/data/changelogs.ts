export type ChangelogType = 'new' | 'improved' | 'fixed';

export type ChangelogPreviewTheme = 'gold' | 'emerald' | 'indigo';

export interface ChangelogEntry {
  id: string;
  version: string;
  date: string;
  type: ChangelogType;
  title: string;
  description: string;
  highlights?: string[];
  previewTheme?: ChangelogPreviewTheme;
}

/**
 * Lịch sử cập nhật hệ thống FaeQuest (sắp xếp từ mới nhất -> cũ nhất).
 * Để phát hành phiên bản mới: chỉ cần thêm 1 phần tử mới lên đầu mảng này.
 */
export const CHANGELOGS: ChangelogEntry[] = [
  {
    id: 'changelog-v2-5-4',
    version: 'v2.5.4',
    date: '01/12/2026',
    type: 'fixed',
    title: 'Sửa lỗi kéo-thả hoặc hạ thứ tự ưu tiên từ trên xuống trên Kanban',
    description:
      'Khắc phục lỗi lệch chỉ số danh sách thẻ hiển thị khiến thao tác kéo nhiệm vụ từ trên xuống dưới (hoặc bấm nút ↓) bị bật ngược về vị trí cũ.',
  },
  {
    id: 'changelog-v2-5-3',
    version: 'v2.5.3',
    date: '01/12/2026',
    type: 'new',
    previewTheme: 'gold',
    title: 'Kéo-thả sắp xếp thứ tự ưu tiên trên Bảng Lệnh Rèn Luyện',
    description:
      'Bổ sung tính năng kéo-thả sắp xếp mức độ ưu tiên ngay trong cùng cột hoặc chọn đúng vị trí khi chuyển cột trên Bảng Lệnh (Kanban #255), tự động lưu bền vững lên đám mây.',
    highlights: [
      'Kéo-thả mượt trong cùng cột Chờ Thực Hiện & Đang Rèn Luyện, gắn huy hiệu #1 Ưu tiên nổi bật',
      'Hỗ trợ tay cầm kéo cảm ứng (⋮⋮) trên Mobile, nút đẩy nhanh ↑ / ↓ và phím mũi tên Lên/Xuống',
      'Lưu thứ tự tức thì qua thuật toán trung điểm, giữ nguyên đồng bộ Focus Timer & Anti-Cheat',
    ],
  },
  {
    id: 'changelog-v2-5-2',
    version: 'v2.5.2',
    date: '01/12/2026',
    type: 'fixed',
    title: 'Tối ưu Chế Độ Sáng cho trình phát nhạc Chilly Healing',
    description:
      'Gỡ bỏ ép nền tối trên trình phát nhạc Chilly Healing ở chế độ thường để đồng bộ hoàn toàn bảng màu Ngà Cổ Điển cho khung tìm nhạc, tải file/YouTube và danh sách Yêu Thích (giữ nguyên Dark Glass khi mở Toàn màn hình).',
  },
  {
    id: 'changelog-v2-5-1',
    version: 'v2.5.1',
    date: '01/12/2026',
    type: 'improved',
    title: 'Hiệu ứng tải Bảng Xếp Hạng #439 & Pop-up Có Gì Mới',
    description:
      'Làm mới hiệu ứng tải dữ liệu Bảng Xếp Hạng với khung Skeleton Shimmer hai chế độ Sáng/Tối, mở lệch tầng mượt mà không giật khung và đồng bộ nút Làm Mới lò xo kết nối Supabase.',
    highlights: [
      'Chuyển cảnh chồng lớp Zero Layout Shift kèm hiệu ứng mở lệch tầng cho Top 1–3, Hạng 4–50 và Thanh thứ hạng cá nhân',
      'Nút Làm Mới đàn hồi vật lý, khóa chống bấm lặp và đồng bộ thông báo Toast #070',
      'Thu gọn mục Có Gì Mới trong Cài Đặt thành nút mở pop-up riêng tránh cuộn lồng',
    ],
    previewTheme: 'emerald',
  },
  {
    id: 'changelog-v2-5',
    version: 'v2.5',
    date: '01/12/2026',
    type: 'new',
    title: 'Chế độ Sáng (Ivory Sanctuary) & Nhật Ký Cập Nhật',
    description:
      'Bổ sung giao diện Ngà Cổ Điển dịu mắt kèm công tắc Ngày/Đêm và mục theo dõi lịch sử phát triển ngay trong Cài Đặt.',
    highlights: [
      'Chuyển đổi mượt mà Tối (Obsidian) ⇄ Sáng (Ivory Sanctuary) với công tắc Ngày/Đêm chuẩn #447',
      'Thu gọn Bộ Lọc Thông Minh theo Nhóm & Độ khó ngay trên thanh Bảng Lệnh Rèn Luyện',
      'Bổ sung mục Tin Tức & Lịch Sử Cập Nhật trực quan ngay trong trang Cài Đặt',
    ],
    previewTheme: 'gold',
  },
  {
    id: 'changelog-v2-4',
    version: 'v2.4',
    date: '27/11/2026',
    type: 'fixed',
    title: 'Cô lập dữ liệu đa tài khoản & tối ưu nhập liệu',
    description:
      'Khắc phục lưu sót kho đồ khi đổi tài khoản trên cùng thiết bị, giới hạn độ dài ký tự an toàn gõ tiếng Việt và sửa lỗi kéo bôi đen đóng hộp thoại.',
  },
  {
    id: 'changelog-v2-3',
    version: 'v2.3',
    date: '25/11/2026',
    type: 'improved',
    title: 'Hắc Thẻ Thợ Săn 3D, Ngọn Lửa Chuỗi & Phong Độ 7 Ngày',
    description:
      'Nâng cấp thẻ thành tích 3D hai mặt tương thích iOS Safari, ngọn lửa SVG chúc mừng qua 00:00 và chuẩn hóa biểu đồ 7 ngày theo giờ địa phương.',
    highlights: [
      'Khắc phục xuyên thấu mặt thẻ 3D trên iOS Safari & hoàn thiện xuất ảnh PNG sắc nét',
      'Ngọn lửa chuỗi kỷ luật SVG hoạt hình tự đồng bộ ngay thời khắc 00:00',
      'Thống nhất nguồn nhật ký bất biến cho biểu đồ Phong Độ 7 Ngày & EXP theo danh mục',
    ],
    previewTheme: 'indigo',
  },
  {
    id: 'changelog-v2-2',
    version: 'v2.2',
    date: '22/11/2026',
    type: 'new',
    title: 'Bảng Nhiệm Vụ Kanban, Hộp Thư Popover & Hiệu Ứng Túi Đồ',
    description:
      'Kéo-thả nhiệm vụ 3 cột liên kết thẳng Focus Timer, hộp thư bung nhanh và hiệu ứng vật phẩm bay vòng cung vào túi đồ.',
  },
  {
    id: 'changelog-v2-1',
    version: 'v2.1',
    date: '18/11/2026',
    type: 'improved',
    title: 'Xác thực bảo mật & Cài đặt App đa nền tảng',
    description:
      'Thanh đo độ mạnh mật khẩu khi đăng ký, nút đăng nhập biến hình và hướng dẫn cài đặt ứng dụng tối ưu cho iOS, Android và Máy tính.',
  },
];

export const CURRENT_APP_VERSION: string = CHANGELOGS[0]?.version ?? 'v2.5';
