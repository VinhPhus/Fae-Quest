# Quy Tắc Phát Triển Dự Án FaeQuest

## An Toàn Quản Lý Phiên Bản (Git & GitHub)
- **Không tự ý `git push`**: Tuyệt đối KHÔNG tự ý thực hiện lệnh `git push` lên GitHub hoặc bất kỳ remote repository nào sau khi sửa mã nguồn hoặc commit.
- **Chỉ push khi có yêu cầu**: Chỉ thực thi lệnh `git push` khi và chỉ khi người dùng đưa ra chỉ thị rõ ràng (ví dụ: *"push lên github giúp tôi"*, *"đẩy code lên git"*).
- Các bước kiểm tra build (`npm run build`) và commit cục bộ (local commit) có thể thực hiện để bảo toàn tiến độ, nhưng việc đẩy lên remote phải chờ lệnh từ người dùng.

## Đồng Bộ Hướng Dẫn Tân Thủ (Interactive Tour) Khi Cập Nhật UI
- **Luôn rà soát Tour khi sửa UI/Layout**: Bất cứ khi nào thêm, xóa, sửa đổi bố cục, đổi ID/class, hoặc dời vị trí các thành phần giao diện cốt lõi (Top Bar, Sidebar, Bottom Nav, Task Grid, Profile, Shop/Inventory, Modals), BẮT BUỘC phải kiểm tra và cập nhật đồng bộ file `src/utils/onboardingTour.ts` và các ID `#tour-...` tương ứng.
- **Bảo đảm tính toàn vẹn của Target Element**:
  - Không để các selector trong tour bị mồ côi (trỏ vào element không tồn tại).
  - Với các thành phần hiển thị khác nhau giữa Desktop và Mobile (ví dụ: Sidebar Desktop vs Bottom Nav Mobile), phải sử dụng hàm selector động `() => (window.innerWidth >= 768 ? ... : ...)` để tránh lỗi hiển thị khi chuyển đổi kích thước màn hình.
- **Cập nhật kịch bản theo luồng người dùng mới**: Nếu cấu trúc chức năng thay đổi (ví dụ: gộp trang, tách tab, đổi tên tính năng), phải cập nhật lời thoại, tiêu đề và số bước hướng dẫn tương ứng để đảm bảo thông tin luôn chính xác.

## Đồng Bộ Tin Tức Cập Nhật Hệ Thống (Changelog / Có Gì Mới)
- **Luôn cập nhật `src/data/changelogs.ts` khi có thay đổi mới cho người dùng**: Bất cứ khi nào hoàn thiện tính năng mới, nâng cấp giao diện/trải nghiệm đáng kể, hoặc sửa lỗi quan trọng trên FaeQuest, BẮT BUỘC phải thêm/cập nhật bản ghi tương ứng ở đầu mảng `CHANGELOGS` trong `src/data/changelogs.ts` (bỏ qua với các sửa đổi thuần nội bộ như chỉnh comment hoặc format nhỏ không ảnh hưởng trải nghiệm).
- **Quy tắc đặt số phiên bản (`version`) theo quy mô cập nhật**:
  - **Cập nhật nhỏ / cải thiện cục bộ / fix bug nhỏ (`vX.Y.Z`):** Tăng chữ số patch thứ ba (ví dụ từ `v2.5` ➔ `v2.5.1` ➔ `v2.5.2`) cho các bản vá lỗi, tinh chỉnh UI/hiệu ứng, hoặc cải tiến nhỏ gọn.
  - **Cập nhật lớn (`vX.Y` — Big Update):** Chỉ tăng chữ số minor thứ hai (ví dụ từ `v2.4` ➔ `v2.5` ➔ `v2.6`) khi bổ sung hệ thống tính năng lớn hoặc nâng cấp quy mô toàn ứng dụng (như thêm Chế độ Sáng/Tối, làm lại module cốt lõi), khi đó đặt về dạng `v2.Y` không kèm số patch.
- **Đúng cấu trúc & thứ tự mới nhất trên cùng**:
  - Đặt bản ghi mới nhất ở vị trí đầu tiên (`CHANGELOGS[0]`) để `CURRENT_APP_VERSION` và thông báo chấm `Mới` (`faequest_seen_changelog_version`) tự động đồng bộ.
  - Điền đầy đủ `id` duy nhất (khớp version, ví dụ `'changelog-v2-5-1'` hoặc `'changelog-v2-6'`), `version`, `date` theo định dạng `'DD/MM/YYYY'`, `type` (`'new' | 'improved' | 'fixed'`), `title` và `description` ngắn gọn bằng tiếng Việt.
  - Với các bản phát hành lớn hoặc đáng chú ý, bổ sung thêm `highlights` (2–3 điểm nổi bật ngắn) và `previewTheme` (`'gold' | 'emerald' | 'indigo'`).
