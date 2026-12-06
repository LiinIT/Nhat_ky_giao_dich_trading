import { HeartHandshake } from 'lucide-react';

export function VentAbout() {
  return (
    <section className="mb-4 overflow-hidden rounded-3xl bg-gradient-to-br from-tertiary/15 via-surface/80 to-accent/10 p-4 ring-1 ring-tertiary/25 sm:p-5">
      <h2 className="mb-2 flex items-center gap-2 text-base font-semibold">
        <HeartHandshake className="h-5 w-5 text-tertiary" /> Vì sao có Góc trải lòng?
      </h2>
      <div className="max-w-3xl space-y-2 text-sm leading-relaxed">
        <p>
          Trade là một trong những nghề <span className="font-semibold">cô đơn nhất thế giới</span>. Bạn ngồi một mình trước màn hình, tự ra quyết định, tự
          chịu thắng thua. Hiếm ai xung quanh thật sự hiểu cảm giác sau một chuỗi lệnh thua, hay áp lực của việc giữ kỷ luật mỗi ngày.
        </p>
        <p>
          Góc này được tạo ra để các trader <span className="font-semibold">chia sẻ tâm sự và đồng hành cùng nhau</span>. Ở đây không ai phán xét đúng sai,
          chỉ có những người cùng nghề lắng nghe nhau.
        </p>
        <p className="font-medium text-tertiary">Hãy để những trái tim này chạm vào nhau, để cùng vững vàng và cùng phát triển.</p>
      </div>
    </section>
  );
}
