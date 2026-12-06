# Nhật ký giao dịch — React + Vite + TS + Supabase (host GitHub Pages)

Dự án web (không phải Flutter). Áp dụng tinh thần MVC của rule chung, map sang React:

| Layer | Thư mục |
|---|---|
| Model | `src/types/` (data type), `src/services/` (gọi Supabase, chỉ trả data) |
| Controller | `src/hooks/` (React Query hooks + context, điều phối state) |
| View | `src/pages/<page>/` + `src/pages/<page>/components/`, `src/components/` (dùng chung ≥2 trang) |

- Component không gọi `services/` trực tiếp → qua hooks (ngoại lệ: auth/storage upload trong form).
- Log qua `src/lib/logger.ts` (`log.d/i/w/e`), không `console.log`.
- Routing dùng `HashRouter` (GitHub Pages không có SPA fallback).
- Mọi bảng mới phải bật RLS trong `supabase/schema.sql`.
- Thống kê tính theo cột `rr_achieved` (R), logic ở `src/utils/stats.ts`.

Kiểm tra trước commit: `npx tsc -b && npm test && npm run build`.
