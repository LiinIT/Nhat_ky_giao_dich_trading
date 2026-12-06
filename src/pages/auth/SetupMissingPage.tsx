export function SetupMissingPage() {
  return (
    <div className="mx-auto max-w-xl p-8 text-sm leading-6">
      <h1 className="mb-3 text-xl font-semibold">Chưa cấu hình Supabase</h1>
      <p className="text-muted">
        Thiếu biến môi trường <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_ANON_KEY</code>. Chạy local: copy{' '}
        <code>.env.example</code> thành <code>.env</code> và điền giá trị. Trên GitHub: thêm 2 biến này vào Settings →
        Secrets and variables → Actions.
      </p>
    </div>
  );
}
