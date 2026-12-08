import type { Diagram, ProcessStep } from '../../types/course';
import { buildCandles } from '../../utils/candleBuilder';

/** 8 bước cho mỗi lệnh; phần ví dụ đi theo cùng một lệnh mua vàng từ đầu đến cuối. */
export const TRADING_PROCESS: ProcessStep[] = [
  {
    title: 'Xem lịch tin',
    detail: 'Mở trang Tin tức, tìm tin đỏ trong ngày. Có tin đỏ trong 30 phút tới → không vào lệnh mới; lệnh đang chạy thì dời cắt lỗ về hoà vốn hoặc đóng.',
    check: 'Hôm nay có tin đỏ lúc mấy giờ?',
    example: 'Thứ Ba, 20:30 có CPI Mỹ (tin đỏ). → Được giao dịch phiên London, nhưng từ 20:00 không mở lệnh mới.',
  },
  {
    title: 'Chọn hướng cho ngày (bias)',
    detail: 'Khung D1/H4: xu hướng đang tăng hay giảm? Thanh khoản gần nhất (đỉnh/đáy cũ) nằm ở đâu? Chỉ giao dịch theo một hướng trong ngày.',
    check: 'Hôm nay ưu tiên MUA hay BÁN, và giá đang hút về đâu?',
    example: 'D1 vàng tăng. Đáy hôm qua (PDL – đáy ngày trước) [5180], đỉnh hôm qua (PDH – đỉnh ngày trước) [5226] chưa bị phá. → Bias MUA, mục tiêu [5226].',
  },
  {
    title: 'Đánh dấu vùng quan tâm (POI)',
    detail: 'Khung H4/H1: đánh dấu OB, FVG, Breaker hoặc hỗ trợ/kháng cự. Mua chỉ ở vùng Discount (nửa dưới nhịp giá), bán chỉ ở vùng Premium (nửa trên).',
    check: 'Vùng định vào có nằm đúng nửa Discount/Premium không?',
    example: 'Nhịp H1 từ [5180] lên [5250], 50% là [5215]. FVG H1 [5192]–[5198] nằm dưới 50% → vùng Discount, chọn làm POI mua.',
  },
  {
    title: 'Chờ đúng giờ (Kill Zone)',
    detail: 'Chỉ tìm lệnh trong Kill Zone London hoặc New York. Ngoài giờ đó thì đặt cảnh báo giá rồi rời màn hình.',
    check: 'Bây giờ có đang trong Kill Zone không?',
    example: 'Kill Zone London 14:00–17:00 (giờ VN, mùa đông). Đặt cảnh báo giá ở [5198] rồi làm việc khác.',
  },
  {
    title: 'Chờ tín hiệu ở khung nhỏ',
    detail: 'Giá chạm POI → xuống M15/M5 chờ đủ hai điều: quét thanh khoản (râu thủng đỉnh/đáy gần) và CHoCH/MSS cùng hướng bias.',
    check: 'Đã thấy cả quét thanh khoản và CHoCH chưa?',
    example: '14:40 giá vào FVG, quét đáy phiên Á [5190] xuống [5188] rồi bật lên. Nến M5 đóng trên đỉnh [5196] → CHoCH tăng.',
  },
  {
    title: 'Vào lệnh và đặt cắt lỗ',
    detail: 'Vào ở FVG/OB khung nhỏ vừa tạo. Cắt lỗ ngoài đỉnh/đáy vừa quét. Tính khối lượng sao cho thua chỉ mất tối đa 1% tài khoản.',
    check: 'Nếu chạm cắt lỗ, tôi mất đúng bao nhiêu tiền?',
    example: 'Mua chờ [5194] ở FVG M5, cắt lỗ [5186] (dưới đáy quét [5188]) → rủi ro 8 giá. Tài khoản 10.000$, 1% = 100$ → 0,12 lot (mỗi lot mất 800$ cho 8 giá).',
  },
  {
    title: 'Chốt lời và quản lý lệnh',
    detail: 'Chốt lời ở thanh khoản đối diện (đỉnh/đáy cũ). R:R tối thiểu 1:2, không đủ thì bỏ lệnh. Đạt 1:1 có thể dời cắt lỗ về hoà vốn.',
    check: 'Mục tiêu có cho R:R từ 1:2 trở lên không?',
    example: 'Chốt lời [5226] (PDH) → R:R 1:4. Giá lên [5202] (1:1) → dời cắt lỗ về [5194]. 16:30 chạm [5226]: +4R. Nếu 20:00 chưa chạm thì đóng trước tin CPI.',
  },
  {
    title: 'Ghi lệnh vào Nhật ký',
    detail: 'Ghi ngay sau khi đóng lệnh: chọn đúng các yếu tố vào lệnh, tâm lý lúc vào và kết quả R, kèm ảnh chụp chart. Trang Phân tích sẽ chỉ ra setup nào hiệu quả nhất.',
    check: 'Lệnh này có làm đủ 7 bước trên không?',
    example: 'XAUUSD · M5 · Mua [5194] · Cắt lỗ [5186] · Chốt lời [5226] · Yếu tố: quét đáy phiên Á, CHoCH, FVG, Kill Zone London · Tâm lý: bình tĩnh · +4R.',
  },
];

/** Toàn cảnh lệnh ví dụ trên M5. */
export const TRADING_PROCESS_EXAMPLE: Diagram = {
  candles: buildCandles(5202, [5204, 5201, 5203, 5199, 5197, { c: 5193, l: 5188 }, 5197, { c: 5199, h: 5200 }, 5196, { c: 5195, l: 5193.6 }, 5201, 5207, 5212, 5218, { c: 5225, h: 5226.4 }], 1.2),
  annotations: [
    { kind: 'zone', from: 0, to: 9, top: 5198, bottom: 5192, label: 'POI H1', tone: 'muted' },
    { kind: 'mark', at: 5, price: 5187.4, label: 'Quét đáy Á', tone: 'bull', below: true },
    { kind: 'mark', at: 7, price: 5200.6, label: 'CHoCH', tone: 'accent' },
    { kind: 'line', price: 5226, from: 9, label: 'Chốt lời 5226 (+4R)', tone: 'bull', dashed: true, labelSide: 'start' },
    { kind: 'line', price: 5194, from: 9, label: 'Vào 5194', tone: 'accent' },
    { kind: 'line', price: 5186, from: 9, label: 'Cắt lỗ 5186', tone: 'bear', dashed: true },
  ],
  caption: 'Giá vào POI H1, quét đáy phiên Á, CHoCH tăng, hồi về FVG thì mua; chạy thẳng tới đỉnh hôm qua.',
};
