# 📈 Nhật ký giao dịch (Trading Journal)

Dashboard nhật ký giao dịch: React + Vite + TypeScript, dữ liệu trên Supabase, host miễn phí bằng GitHub Pages.

| Trang | Nội dung |
|---|---|
| Tổng quan | KPI (win rate, tổng R, profit factor, max DD...), equity curve, R theo tháng, hiệu suất theo tài sản |
| Nhật ký lệnh | Ghi/sửa lệnh, bảng lịch sử (chọn được cột hiển thị), click dòng để xem chi tiết, lọc, xuất CSV |
| Phân tích & Kiểm kê | Thống kê theo nhóm (setup, tâm lý, mô hình, TF, thứ...), nhận định tự động, checklist, kiểm kê định kỳ |
| Tin tức | Lịch kinh tế ForexFactory, Polymarket, RSS (VnExpress, CafeF, Investing, Cointelegraph, CoinDesk) + đánh giá của bạn |
| Tài khoản | Tài khoản giao dịch, nạp/rút, số dư, hồ sơ, danh mục tuỳ chọn cho form |

## Cài đặt

### 1. Supabase
1. Tạo project tại https://supabase.com
2. **SQL Editor** → dán toàn bộ `supabase/schema.sql` → Run
3. **Authentication → URL Configuration**: đặt *Site URL* = `https://<github-user>.github.io/<repo>/`
4. **Project Settings → API**: lấy `Project URL`, `anon key`, `service_role key`

### 2. Chạy local
```bash
cp .env.example .env   # điền VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

### 3. GitHub
1. **Settings → Pages → Source**: chọn *GitHub Actions*
2. **Settings → Secrets and variables → Actions** → thêm:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (chỉ dùng cho job lấy tin, **không bao giờ** đưa vào frontend)
3. Push lên `main` → workflow *Deploy to GitHub Pages* tự build & deploy
4. Tab **Actions → Fetch news → Run workflow** để lấy tin lần đầu (sau đó tự chạy mỗi 30 phút, đồng thời giữ Supabase free tier không bị pause)

## Bảo mật
- `anon key` công khai là bình thường — mọi bảng đều bật **Row Level Security**, mỗi user chỉ đọc/ghi dữ liệu của mình.
- Bảng `news_items` chỉ cho đọc; chỉ `service_role` (GitHub Action) được ghi.
- Ảnh chart lưu ở bucket private `trade-screenshots`, phân quyền theo thư mục `<user_id>/`.

## Quy ước dữ liệu
- **R:R đạt được**: số R lời/lỗ thực tế (thắng 2R → `2`, thua → `-1`, hoà → `0`). Mọi thống kê tính theo cột này.
- **Risk/Reward**: tỉ lệ dự kiến lúc vào lệnh (1:x), có nút tự tính từ Entry/SL/TP.
- **PnL**: số tiền (tuỳ chọn) — dùng để tính số dư tài khoản.
