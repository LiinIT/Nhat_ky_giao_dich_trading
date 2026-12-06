import { HeartHandshake } from 'lucide-react';

export function VentNotice() {
  return (
    <div className="space-y-1.5 rounded-2xl bg-surface-2/60 p-3 text-xs leading-relaxed text-muted ring-1 ring-border/50">
      <p className="flex items-center gap-1.5 font-semibold text-text">
        <HeartHandshake className="h-4 w-4 text-tertiary" /> Trước khi đăng
      </p>
      <p>Bài ẩn danh không hiện tên với người dùng khác. Quản trị viên vẫn thấy tác giả để xử lý bài vi phạm.</p>
      <p>Không đăng: giới thiệu sàn / mã IB, kêu gọi vào nhóm, ủy thác, copy trade, link, số điện thoại, chửi bới. Bài vi phạm sẽ bị chặn ngay khi đăng.</p>
      <p>Buồn, chán, tự trách mình đều được — đây là chỗ để nói ra.</p>
      <p>Nếu bạn đang thấy bế tắc thật sự, hãy nói chuyện với người thân, hoặc gọi 115 khi khẩn cấp.</p>
    </div>
  );
}
