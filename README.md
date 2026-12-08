# 📈 Nhật ký giao dịch (Trading Journal)

Dashboard nhật ký giao dịch: React + Vite + TypeScript, dữ liệu trên Supabase, host miễn phí bằng GitHub Pages. Cài được như app trên điện thoại (PWA).

| Trang | Nội dung |
|---|---|
| Tổng quan | Đồng hồ phiên forex theo giờ VN, thống kê tháng + 5 lệnh gần nhất theo tài khoản, tin nóng + sự kiện sắp diễn ra |
| Tin tức | Lịch kinh tế 2 tuần (đếm ngược, kỳ vọng + Polymarket, thực tế, dự báo AI, đồng tiền mạnh/yếu), tin bài RSS có nhãn đối tượng |
| Nhật ký lệnh | Ghi / sửa / nhân bản lệnh, kiểu thoát tự động, nhập báo cáo MT5 & CSV có chống trùng, dọn trùng, xuất CSV |
| Phân tích & Kiểm kê | KPI tổng thể, equity curve, thống kê theo nhóm, phân bố R, MAE/MFE, checklist, kiểm kê, tính khối lượng |
| Cá cược theo tin | Kèo Polymarket cho từng lần ra tin, ghép với lịch kinh tế, so với kỳ vọng; kèo dài hạn |
| Phân tích thị trường | Sức mạnh tiền tệ, nhiệt kế tin tức, xác suất nổi bật (không cần AI) + phân tích chuyên sâu AI (tuỳ chọn) |
| Bạn bè | Tìm theo @username/tên, kết bạn, xem nhật ký bạn bè (chỉ đọc, kèm lý do vào lệnh theo phương pháp, không có số tiền), xếp hạng tháng |
| Góc trải lòng | Bảng tâm sự chung: đăng ẩn danh hoặc ghi tên, chọn tâm trạng, thẻ cảm xúc, gắn lệnh/ngày giao dịch, câu gợi ý viết; lọc theo cảm xúc |
| Khóa học | Lý thuyết Price Action / SMC / ICT / Wyckoff bằng lời đơn giản, hình minh hoạ nến, mô hình kết hợp chuyên sâu, quy trình 8 bước, thuật ngữ |
| Tài khoản | Tài khoản giao dịch, nạp/rút, số dư, giới hạn rủi ro, hồ sơ, danh mục tuỳ chọn |
| Hướng dẫn & Miễn trừ | Hướng dẫn sử dụng, nguồn dữ liệu, phím tắt, thông báo miễn trách nhiệm |

Phím tắt: `N` ghi lệnh mới · `/` tìm kiếm · `1`–`9` chuyển trang.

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
3. **Variables** (tuỳ chọn): `VITE_TURNSTILE_SITE_KEY`, `VITE_ALLOW_SIGNUP`
4. Push lên `main` → tự test, build, deploy
5. **Actions → Fetch news → Run workflow** để lấy tin lần đầu (sau đó tự chạy mỗi 30 phút)

## ⚠️ Trước khi cho người khác dùng

| Việc | Làm ở đâu | Vì sao |
|---|---|---|
| **Gắn SMTP riêng** (vd Resend free 3.000 mail/tháng) | Supabase → Authentication → Emails → SMTP Settings | SMTP mặc định của Supabase chỉ gửi vài email/giờ → người dùng mới không nhận được mail xác nhận |
| **Chống spam đăng ký**: bật captcha | Tạo site Cloudflare Turnstile → dán *secret key* vào Supabase → Authentication → Attack Protection; dán *site key* vào biến `VITE_TURNSTILE_SITE_KEY` | Ai có link cũng đăng ký được và dùng chung quota free của bạn |
| Hoặc **đóng đăng ký** | Supabase → Authentication → Sign In / Providers → tắt *Allow new users to sign up*; đặt `VITE_ALLOW_SIGNUP=false`; mời người dùng qua *Users → Invite* | Chỉ người được mời mới dùng được |

## Phân tích thị trường bằng AI (Claude Code + gói Pro)
Workflow `AI market analysis` chạy **Claude Code** trong GitHub Actions, đăng nhập bằng **gói Claude Pro/Max** của bạn → **không tốn tiền API**. Mỗi lần chạy: đọc tin trong DB, tra cứu web, tạo bản phân tích thị trường (thẻ ở Tổng quan) và gắn nhãn AI cho tin chưa đánh giá (trang Tin tức).

- **Bấm tay**: nút **✨ Phân tích** (Tổng quan / Tin tức) → Supabase gửi `repository_dispatch` tới GitHub → kết quả hiện sau 2–5 phút (tự cập nhật).
- **Tự động**: 3 lần/ngày, thứ 2–6 (07:30, 13:30, 19:30 giờ VN). Sửa `cron` trong `.github/workflows/ai-analysis.yml`.
- ⚠️ **Không tốn tiền nhưng tốn hạn mức Pro** (giới hạn theo cửa sổ ~5 giờ và theo tuần, dùng chung với claude.ai và Claude Code của bạn). Vì vậy có giới hạn **1 lần / 10 phút** và chỉ người trong bảng `ai_operators` được bấm. Token gắn với gói của **người tạo**, đừng chia sẻ cho người khác.

### Cài đặt (một lần)
1. **Token Claude**: cài Claude Code, chạy `claude setup-token`, thêm secret GitHub `CLAUDE_CODE_OAUTH_TOKEN`.
2. **Token GitHub để Supabase kích hoạt workflow**: GitHub → Settings → Developer settings → *Fine-grained tokens* → chỉ chọn repo này, quyền **Contents: Read and write** → copy token.
3. **Lưu vào Supabase Vault** (SQL Editor, tự chạy, không gửi token cho ai):
   ```sql
   select vault.create_secret('<github_pat_...>', 'github_dispatch_token');
   select vault.create_secret('<github-user>/<repo>', 'github_repo');
   ```
4. **Cho phép bạn bấm Phân tích**:
   ```sql
   insert into public.ai_operators (user_id)
   select id from auth.users where email = '<email-của-bạn>';
   ```
5. Workflow theo lịch chỉ chạy từ nhánh mặc định (`main`). Chạy thử: Actions → *AI market analysis* → Run workflow.
6. Nếu bước Claude báo lỗi quyền GitHub App: trong Claude Code chạy `/install-github-app` để cài Claude GitHub App cho repo.

## Nút "Cập nhật tin"
Ở Tổng quan, Tin tức và Cá cược có nút **Cập nhật tin**: tải lại ngay dữ liệu trong DB, đồng thời gửi yêu cầu chạy job lấy tin mới từ nguồn (qua Supabase → GitHub `repository_dispatch`, giới hạn 1 lần / 2 phút). Cần token GitHub trong Supabase Vault (`github_dispatch_token`, `github_repo` — xem mục Phân tích AI, bước 2–3). Chưa cấu hình thì nút chỉ tải lại dữ liệu đã có và báo thiếu cấu hình.

## Lịch lấy tin dự phòng (nếu GitHub không tự chạy theo lịch)
Lịch `schedule` của GitHub Actions đôi khi không chạy hoặc trễ rất lâu. Có thể để Supabase kích hoạt job mỗi 5 phút (dùng lại token GitHub trong Vault ở mục Phân tích AI):
```sql
create extension if not exists pg_cron;
select cron.schedule('fetch-news', '*/5 * * * *', $$
  select net.http_post(
    url := format('https://api.github.com/repos/%s/dispatches', (select decrypted_secret from vault.decrypted_secrets where name = 'github_repo')),
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'github_dispatch_token'),
      'Accept', 'application/vnd.github+json', 'User-Agent', 'trading-journal'),
    body := '{"event_type":"fetch-news"}'::jsonb)
$$);
```
Tắt: `select cron.unschedule('fetch-news');`

## Bảo mật & quản trị
**Có sẵn trong `schema.sql`:**
- **Chặn IP / tài khoản** trước mọi yêu cầu tới API dữ liệu (`check_request`, PostgREST pre-request). Ban tài khoản khoá cả đăng nhập (`auth.users.banned_until`).
- **Giới hạn ghi** theo tài khoản: lệnh 300/phút & 5000/ngày, bảng khác 60/phút & 1000/ngày; vượt mức bị bỏ qua + ghi log; tái phạm 5 lần/10 phút → tự ban IP.
- **Đăng nhập sai** (báo từ trang đăng nhập) 10 lần/15 phút từ một IP → tự ban IP. Thời hạn tự ban tăng dần: 1 giờ → 24 giờ → 7 ngày.
- **Giới hạn kích thước** ghi chú, quy tắc, kiểm kê, cài đặt hồ sơ.
- **Trang Quản trị** (chỉ admin): ban/gỡ ban theo IP hoặc email (bắt buộc lý do), lịch sử ban/gỡ ban, nhật ký sự kiện bảo mật. Admin không thể bị ban và không bị giới hạn.
- Người bị chặn thấy popup kèm liên hệ hỗ trợ (Gmail / Zalo — sửa ở `src/constants/support.ts`).

**Cấp quyền admin cho bạn** (SQL Editor):
```sql
insert into public.app_admins (user_id) select id from auth.users where email = '<email-của-bạn>';
```

**Nên cấu hình thêm trong Supabase Dashboard:**
- Authentication → Rate Limits: giảm giới hạn đăng ký / đăng nhập / gửi email theo IP.
- Authentication → Providers → Email: độ dài mật khẩu tối thiểu 8+, yêu cầu chữ hoa/số/ký tự đặc biệt.
- Authentication → Attack Protection: bật CAPTCHA (Turnstile) + điền `VITE_TURNSTILE_SITE_KEY`.
- SMTP riêng (xem mục trên).

**Giới hạn:** chặn IP chỉ áp dụng cho API dữ liệu; không chặn được việc tải trang tĩnh (GitHub Pages) hay tấn công DDoS tầng mạng (do GitHub/Supabase xử lý). Yêu cầu đọc (GET) không bị đếm tần suất (giao dịch chỉ đọc). Người dùng chung IP (4G, VPN) có thể bị ảnh hưởng khi ban IP — nên ban có thời hạn.

**Tắt khẩn cấp** (nếu lỡ tự khoá):
```sql
alter role authenticator reset pgrst.db_pre_request;
notify pgrst, 'reload config';
```

## Bảo mật dữ liệu
- Publishable key công khai là bình thường — mọi bảng bật **Row Level Security**, mỗi user chỉ đọc/ghi dữ liệu của mình (kể cả realtime).
- `news_items` chỉ cho đọc; chỉ secret key (GitHub Action) được ghi.
- Ảnh chart nén WebP trên trình duyệt, lưu bucket private `trade-screenshots` theo thư mục `<user_id>/`.

## Vận hành
- Workflow **Keepalive** bật lại các job theo lịch mỗi tuần (GitHub tự tắt sau 60 ngày repo không có commit). Job lấy tin 30 phút/lần cũng giữ Supabase free không bị pause.
- PWA: mở web trên điện thoại → *Thêm vào màn hình chính*. Khi offline vẫn mở được giao diện, dữ liệu cần mạng.

## Nhập lệnh từ MT5 (FTMO, Exness, ...)
1. MT5 → Toolbox (Ctrl+T) → **History** → chuột phải → **Positions** → chọn khoảng thời gian.
2. Chuột phải → **Report → HTML** hoặc **Open XML (.xlsx)** → lưu file.
3. Web → Nhật ký lệnh → **Nhập** → chọn tài khoản → kéo thả file (.html/.xlsx/.csv/.tsv/.txt — tự nhận diện MT5 hay bảng nhật ký) → chọn giờ server (FTMO: GMT+2/+3 theo mùa, Exness: GMT+0).
- Nhập lại nhiều lần không bị trùng (theo số ticket + tài khoản).
- R tính từ SL cuối cùng trong báo cáo; lệnh không có SL hoặc đã dời SL về hoà vốn sẽ không có R → cần nhập tay.
- Lệnh nhập vào được đánh dấu **Cần bổ sung**; sửa và lưu lệnh sẽ bỏ đánh dấu.
- Không cần và không lưu investor password.

## Quy ước dữ liệu
- **R:R đạt được**: số R thực tế (thắng 2R → `2`, thua → `-1`, hoà → `0`). Bắt buộc khi lệnh đã có kết quả (tự điền -1 / 0 khi chọn Thua / Hoà). Mọi thống kê tính theo cột này.
- **Risk/Reward**: tỉ lệ dự kiến 1:x, có nút tự tính từ Entry/SL/TP.
- **MAE / MFE**: giá đi ngược / đi thuận tối đa so với entry, tính bằng R (số dương).
- **Quy tắc tuân thủ**: tick checklist khi ghi lệnh → thống kê lệnh tuân thủ 100% vs có vi phạm.
- **Phiên** tính theo giờ UTC; **giờ trong ngày** theo giờ máy bạn.
