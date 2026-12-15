# Fashion AI Studio

Ứng dụng web tĩnh siêu nhẹ chạy trực tiếp trên **GitHub Pages** (0 đồng tiền server, máy yếu hay điện thoại đều chạy mượt): đưa **1 Ảnh sản phẩm thời trang** + **1 Video mẫu** để phân tích tạo bộ Prompt chuẩn miễn phí, hoặc tự động ghép ảnh & xuất video AI mới bằng Google Gemini API.

## Tính năng chính

1. **Tách khung hình mẫu (Frame 0) ngay trên trình duyệt**: Kéo chọn đúng giây đẹp nhất của video mẫu và tải về làm ảnh tham chiếu pose.
2. **Chế độ Miễn phí (Phân tích & Sinh Prompt)**: Dùng `gemini-4-hydrogen` (hỗ trợ gói Free Tier của Google AI Studio) xem video mẫu + ảnh sản phẩm → xuất phân tích Tiếng Việt + **Prompt ghép ảnh** + **Prompt tạo video** sẵn sàng copy sang Gemini / Meta AI / Dreamina.
3. **Chế độ Tự động 100% (Tạo Ảnh & Video AI)**:
   - **Luồng 2 bước**: Thay đồ vào khung hình mẫu bằng `gemini-nano-banana-2.1` / `gemini-nano-banana-3` → tạo video chuyển động (hỗ trợ loop mượt đầu = cuối) bằng `gemini-omni-1.2-flash`.
   - **Luồng 1 bước**: Đổi mẫu thời trang trực tiếp trên video mẫu bằng `gemini-omni-1.2-flash` (giữ nguyên chuyển động & nhạc gốc).
   - Hỗ trợ **chỉnh sửa tiếp video (Turn-by-turn)** mà không cần tải lại file.
4. **Dịch nhanh Việt ↔ Anh / Trung**: Dịch chuẩn ngôn ngữ Prompt AI (hoặc dịch miễn phí không cần API Key qua MyMemory).

## Bảo mật API Key
- Mã nguồn trên GitHub **không chứa bất kỳ API Key nào**.
- Khi dùng web, bạn dán Gemini API Key cá nhân (lấy tại [aistudio.google.com/apikey](https://aistudio.google.com/apikey)) vào nút **Nhập Gemini API Key**. Key chỉ được lưu cục bộ trong trình duyệt của bạn (`localStorage`).

## Cách đưa lên GitHub Pages (2 phút, không cần cài Git)
1. Vào [github.com/new](https://github.com/new), tạo một repository mới (ví dụ: `fashion-ai-studio`), chọn **Public**.
2. Bấm vào dòng **uploading an existing file** và kéo thả cả 4 file (`index.html`, `style.css`, `app.js`, `README.md`) lên rồi bấm **Commit changes**.
3. Vào **Settings → Pages → Branch**, chọn `main` và thư mục `/ (root)` → bấm **Save**.
4. Chờ 1–2 phút, mở link `https://<ten-tai-khoan>.github.io/fashion-ai-studio/` là dùng được ngay trên mọi thiết bị!
