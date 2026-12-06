# 📈 Nhật ký giao dịch (Trading Journal)

Dashboard nhật ký giao dịch: React + Vite + TypeScript, dữ liệu trên Supabase, host miễn phí bằng GitHub Pages. Cài được như app trên điện thoại (PWA).

| Trang | Nội dung |
|---|---|
| Tổng quan | KPI, equity curve, lịch PnL heatmap, R theo tháng, tin quan trọng 24h tới, cảnh báo vượt giới hạn rủi ro |
| Nhật ký lệnh | Ghi / sửa / nhân bản lệnh, bảng chọn cột, popup chi tiết, lọc, nhập & xuất CSV |
| Phân tích & Kiểm kê | Thống kê theo setup, tâm lý, phiên, giờ, tuân thủ quy tắc, theo tin...; phân bố R; MAE/MFE; checklist; kiểm kê; tính khối lượng lệnh |
| Tin tức | ForexFactory, Polymarket, RSS (VnExpress, CafeF, Investing, Cointelegraph, CoinDesk) + đánh giá AI (tuỳ chọn) + đánh giá của bạn |
| Tài khoản | Tài khoản giao dịch, nạp/rút, số dư, hồ sơ, giới hạn rủi ro, danh mục tuỳ chọn |

Phím tắt: `N` ghi lệnh mới · `/` tìm kiếm · `1`–`5` chuyển trang.

## Cài đặt

### 1. Supabase (bắt buộc)
1. Tạo project tại https://supabase.com
2. **SQL Editor** → dán toàn bộ `supabase/schema.sql` → Run (chạy lại nhiều lần an toàn)
3. **Authentication → URL Configuration**: *Site URL* = `https://<github-user>.github.io/<repo>/`
4. **Project Settings → API Keys**: lấy URL, publishable key, secret key

### 2. Chạy local
```bash
cp .env.example .env   # điền VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm install
npm run dev
npm test               # unit test thống kê / rủi ro / CSV
```

### 3. GitHub
1. **Settings → Pages → Source**: *GitHub Actions*
2. **Settings → Secrets and variables → Actions → Secrets**:
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable key)
   - `SUPABASE_SERVICE_ROLE_KEY` (secret key — chỉ dùng cho job lấy tin, **không bao giờ** đưa vào frontend)
   - `ANTHROPIC_API_KEY` (tuỳ chọn — bật đánh giá tin bằng AI)
3. **Variables** (tuỳ chọn): `VITE_TURNSTILE_SITE_KEY`, `VITE_ALLOW_SIGNUP`, `AI_MODEL`
4. Push lên `main` → tự test, build, deploy
5. **Actions → Fetch news → Run workflow** để lấy tin lần đầu (sau đó tự chạy mỗi 30 phút)

## ⚠️ Trước khi cho người khác dùng

| Việc | Làm ở đâu | Vì sao |
|---|---|---|
| **Gắn SMTP riêng** (vd Resend free 3.000 mail/tháng) | Supabase → Authentication → Emails → SMTP Settings | SMTP mặc định của Supabase chỉ gửi vài email/giờ → người dùng mới không nhận được mail xác nhận |
| **Chống spam đăng ký**: bật captcha | Tạo site Cloudflare Turnstile → dán *secret key* vào Supabase → Authentication → Attack Protection; dán *site key* vào biến `VITE_TURNSTILE_SITE_KEY` | Ai có link cũng đăng ký được và dùng chung quota free của bạn |
| Hoặc **đóng đăng ký** | Supabase → Authentication → Sign In / Providers → tắt *Allow new users to sign up*; đặt `VITE_ALLOW_SIGNUP=false`; mời người dùng qua *Users → Invite* | Chỉ người được mời mới dùng được |

## Đánh giá tin bằng AI (tuỳ chọn)
- Khi có secret `ANTHROPIC_API_KEY`, mỗi lần lấy tin, job gửi tối đa 25 tin **mới chưa đánh giá** (trong 48h) cho Claude, nhận về: tăng/giảm/trung lập, tài sản bị ảnh hưởng, 1 câu giải thích.
- Model mặc định `claude-opus-5-5` (effort `low`), bật fallback phía server khi model từ chối. Đổi model qua biến `AI_MODEL` (vd `claude-haiku-5-5` rẻ hơn ~40 lần).
- Chi phí ước tính với Opus 5.5: ~3–5 nghìn token mỗi lượt có tin mới ≈ $0.03–0.08/lượt, tối đa ~48 lượt/ngày. Đặt giới hạn chi tiêu trong Anthropic Console.

## Bảo mật
- Publishable key công khai là bình thường — mọi bảng bật **Row Level Security**, mỗi user chỉ đọc/ghi dữ liệu của mình (kể cả realtime).
- `news_items` chỉ cho đọc; chỉ secret key (GitHub Action) được ghi.
- Ảnh chart nén WebP trên trình duyệt, lưu bucket private `trade-screenshots` theo thư mục `<user_id>/`.

## Vận hành
- Workflow **Keepalive** bật lại các job theo lịch mỗi tuần (GitHub tự tắt sau 60 ngày repo không có commit). Job lấy tin 30 phút/lần cũng giữ Supabase free không bị pause.
- PWA: mở web trên điện thoại → *Thêm vào màn hình chính*. Khi offline vẫn mở được giao diện, dữ liệu cần mạng.

## Quy ước dữ liệu
- **R:R đạt được**: số R thực tế (thắng 2R → `2`, thua → `-1`, hoà → `0`). Bắt buộc khi lệnh đã có kết quả (tự điền -1 / 0 khi chọn Thua / Hoà). Mọi thống kê tính theo cột này.
- **Risk/Reward**: tỉ lệ dự kiến 1:x, có nút tự tính từ Entry/SL/TP.
- **MAE / MFE**: giá đi ngược / đi thuận tối đa so với entry, tính bằng R (số dương).
- **Quy tắc tuân thủ**: tick checklist khi ghi lệnh → thống kê lệnh tuân thủ 100% vs có vi phạm.
- **Phiên** tính theo giờ UTC; **giờ trong ngày** theo giờ máy bạn.
