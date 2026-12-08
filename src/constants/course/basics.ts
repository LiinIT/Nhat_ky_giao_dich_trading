import type { Annotation, CourseModule } from '../../types/course';
import { buildCandles, type CandleStep } from '../../utils/candleBuilder';

const TIMEFRAME_WICK = 1.5;
const SWEEP_WICK = 0.6;
const SWEEP_BEFORE: CandleStep[] = [5096, { c: 5091, l: 5090 }, 5095, 5098, 5094, { c: 5091, l: 5090 }];
const SWEEP_CANDLE: CandleStep = { o: 5091, c: 5093, h: 5093.6, l: 5085 };
const RISK_WICK = 0.6;
const WEEK_WICK = 0.8;
/** Một tuần vàng trên H4 (6 nến/ngày): T2 đi ngang, T3 quét đáy, T4–T5 chạy lên đỉnh tuần trước, T6 NFP. */
const WEEK_H4: CandleStep[] = [
  5102, 5098, { c: 5103, h: 5105 }, { c: 5096, l: 5095 }, 5101, 5099,
  5094, { c: 5090, l: 5088 }, 5096, 5099, 5103, 5105,
  5109, 5107, 5112, 5115, 5113, 5118,
  5121, 5119, 5124, 5127, { c: 5129, h: 5131 }, 5126,
  5127, 5128, 5125, { c: 5124, h: 5129, l: 5118 }, 5125, 5124,
];
const RISK_SETUP: CandleStep[] = [5109, 5111, 5107, 5104, 5106, 5102, { c: 5100, l: 5098.5 }];
const RISK_ENTRY = 6;

/** Vào 5100, cắt lỗ 5090 (−1R), chốt lời 5120 (+2R), vẽ từ cây nến `fromIndex`. */
function riskLevels(fromIndex: number, stopLabelSide: 'start' | 'end' = 'end'): Annotation[] {
  return [
    { kind: 'zone', from: fromIndex, top: 5120, bottom: 5100, label: '', tone: 'bull' },
    { kind: 'zone', from: fromIndex, top: 5100, bottom: 5090, label: '', tone: 'bear' },
    { kind: 'line', price: 5120, from: fromIndex, label: 'Chốt lời 5120 (+2R)', tone: 'bull', dashed: true },
    { kind: 'line', price: 5100, from: fromIndex, label: 'Vào 5100', tone: 'accent' },
    { kind: 'line', price: 5090, from: fromIndex, label: 'Cắt lỗ 5090 (−1R)', tone: 'bear', dashed: true, labelSide: stopLabelSide },
  ];
}

export const BASICS_MODULE: CourseModule = {
  id: 'basics',
  title: 'Nền tảng',
  description: 'Những thứ phải hiểu trước khi học bất kỳ phương pháp nào.',
  concepts: [
    {
      id: 'candle',
      name: 'Nến Nhật',
      short: 'Candlestick',
      quizAnswers: ['Nến Nhật', 'Candlestick'],
      summary: 'Mỗi cây nến cho biết giá đã đi thế nào trong một khoảng thời gian (ví dụ 15 phút, 1 giờ, 1 ngày).',
      identify: [
        'Thân nến: từ giá mở cửa đến giá đóng cửa.',
        'Râu trên: giá cao nhất từng chạm. Râu dưới: giá thấp nhất từng chạm.',
        'Nến xanh (tăng): đóng cửa cao hơn mở cửa. Nến đỏ (giảm): đóng cửa thấp hơn mở cửa.',
      ],
      parts: ['Mở cửa (Open)', 'Cao nhất (High)', 'Thấp nhất (Low)', 'Đóng cửa (Close)'],
      use: [
        'Thân dài = một phe thắng áp đảo.',
        'Râu dài = giá bị đẩy ra rồi bị kéo ngược lại → phe kia đang phản công.',
        'Luôn đợi nến đóng cửa rồi mới kết luận.',
      ],
      why: 'Nến gói gọn trận "kéo co" giữa người mua và người bán vào một hình nhỏ, nhìn là biết bên nào mạnh hơn.',
      origin: 'Mỗi cây nến là bản tóm tắt một khoảng thời gian. Khi bắt đầu, giá ở mức mở cửa. Trong thời gian đó người mua đẩy giá lên, người bán ép giá xuống: mức xa nhất mỗi bên đẩy tới để lại hai đầu râu (cao nhất, thấp nhất). Hết giờ, giá dừng ở đâu thì đó là giá đóng cửa. Bên nào giữ được giá khi hết giờ thì nến mang màu bên đó: đóng trên mở là nến xanh (phe mua thắng), đóng dưới mở là nến đỏ (phe bán thắng). Cách vẽ này do thương nhân gạo Nhật Bản nghĩ ra từ thế kỷ 18.',
      example: 'Nến 1 giờ của vàng mở [5100], lên [5110], xuống [5095], đóng [5108] → nến xanh, râu dưới dài: người bán đẩy xuống [5095] nhưng người mua kéo lên lại.',
      mistakes: ['Kết luận khi nến chưa đóng cửa — râu dài có thể biến mất trong vài phút cuối.', 'Đọc một cây nến đơn lẻ mà không nhìn nó nằm ở đâu (gần hỗ trợ/kháng cự hay giữa vùng).'],
      slides: [
        {
          title: 'Cấu tạo nến',
          candles: [
            { open: 50, close: 70, high: 80, low: 40 },
            { open: 70, close: 50, high: 80, low: 40 },
          ],
          annotations: [
            { kind: 'callout', at: 0, price: 80, label: 'Cao nhất (High)', tone: 'muted', side: 'left' },
            { kind: 'callout', at: 0, price: 70, label: 'Đóng cửa (Close)', tone: 'bull', side: 'left' },
            { kind: 'callout', at: 0, price: 50, label: 'Mở cửa (Open)', tone: 'bull', side: 'left' },
            { kind: 'callout', at: 0, price: 40, label: 'Thấp nhất (Low)', tone: 'muted', side: 'left' },
            { kind: 'callout', at: 1, price: 75, label: 'Râu trên', tone: 'muted', side: 'right' },
            { kind: 'callout', at: 1, price: 70, label: 'Mở cửa', tone: 'bear', side: 'right' },
            { kind: 'callout', at: 1, price: 60, label: 'Thân nến', tone: 'bear', side: 'right' },
            { kind: 'callout', at: 1, price: 50, label: 'Đóng cửa', tone: 'bear', side: 'right' },
            { kind: 'callout', at: 1, price: 45, label: 'Râu dưới', tone: 'muted', side: 'right' },
          ],
          caption: 'Nến xanh: mở dưới, đóng trên. Nến đỏ ngược lại: mở trên, đóng dưới. Thân = mở → đóng, râu = giá cao/thấp nhất.',
        },
        {
          title: 'Nến hình thành thế nào',
          candles: [
            { open: 5100, close: 5104, high: 5106, low: 5099 },
            { open: 5104, close: 5096, high: 5105, low: 5095 },
            { open: 5096, close: 5103, high: 5104, low: 5095.5 },
            { open: 5103, close: 5108, high: 5110, low: 5102 },
            { open: 5100, close: 5108, high: 5110, low: 5095 },
          ],
          annotations: [
            { kind: 'divider', at: 0, label: '4 nến M15' },
            { kind: 'divider', at: 4, label: '= 1 nến H1' },
            { kind: 'mark', at: 1, price: 5095, label: 'Bán ép xuống', tone: 'bear', below: true },
            { kind: 'callout', at: 4, price: 5110, label: 'Cao 5110', tone: 'muted', side: 'right' },
            { kind: 'callout', at: 4, price: 5108, label: 'Đóng 5108', tone: 'bull', side: 'right' },
            { kind: 'callout', at: 4, price: 5100, label: 'Mở 5100', tone: 'bull', side: 'right' },
            { kind: 'callout', at: 4, price: 5095, label: 'Thấp 5095', tone: 'muted', side: 'right' },
          ],
          caption: 'Vàng 1 giờ: mở [5100], bị ép xuống [5095], được kéo lên [5110], đóng [5108]. Gộp 4 nến M15 lại thành đúng 1 nến H1 xanh có râu dưới dài.',
        },
        {
          title: 'Đọc thân và râu',
          candles: [
            { open: 50, close: 72, high: 73, low: 49 },
            { open: 66, close: 69, high: 70, low: 48 },
            { open: 55, close: 55.6, high: 60, low: 50 },
          ],
          annotations: [
            { kind: 'mark', at: 0, price: 73, label: 'Thân dài', tone: 'bull' },
            { kind: 'mark', at: 1, price: 48, label: 'Râu dài', tone: 'bull', below: true },
            { kind: 'callout', at: 2, price: 55.3, label: 'Lưỡng lự', tone: 'muted', side: 'right' },
          ],
          caption: 'Thân càng dài, phe thắng càng mạnh. Râu dài là chỗ giá bị đẩy tới rồi bị kéo ngược lại. Thân rất nhỏ là hai bên cân bằng.',
        },
      ],
    },
    {
      id: 'structure',
      name: 'Cấu trúc thị trường',
      short: 'HH · HL · LH · LL',
      quizAnswers: ['Cấu trúc thị trường', 'Market structure'],
      summary: 'Giá không đi thẳng mà đi theo hình răng cưa. Nhìn các đỉnh và đáy để biết xu hướng.',
      identify: [
        'Xu hướng tăng: đỉnh sau cao hơn đỉnh trước (HH), đáy sau cao hơn đáy trước (HL).',
        'Xu hướng giảm: đỉnh sau thấp hơn (LH), đáy sau thấp hơn (LL).',
        'Đi ngang: đỉnh và đáy gần bằng nhau.',
      ],
      parts: ['Đỉnh (swing high): cây nến cao hơn các nến hai bên', 'Đáy (swing low): cây nến thấp hơn các nến hai bên'],
      use: [
        'Tăng → chỉ tìm lệnh MUA ở các đáy HL.',
        'Giảm → chỉ tìm lệnh BÁN ở các đỉnh LH.',
        'Đi ngang → mua gần đáy vùng, bán gần đỉnh vùng, hoặc đứng ngoài.',
        'CHoCH (thay đổi cấu trúc): đang tăng mà giá phá đáy HL gần nhất (hoặc đang giảm mà phá đỉnh LH gần nhất) → xu hướng có thể đã đổi, ngừng vào theo hướng cũ. Phần SMC sẽ học kỹ.',
      ],
      why: 'Đi theo xu hướng giống bơi xuôi dòng: tỉ lệ thắng cao hơn bơi ngược.',
      origin: 'Giá đi lên khi người mua nhiều hơn; khi họ chốt lời, giá hồi lại một chút rồi đi tiếp → tạo hình răng cưa.',
      example: 'Vàng: đáy [5080] → đỉnh [5100] → đáy [5090] (HL) → đỉnh [5115] (HH). Đây là xu hướng tăng, nên đợi giá hồi về gần đáy mới để mua.',
      mistakes: ['Đánh dấu quá nhiều đỉnh đáy nhỏ → rối. Chỉ đánh dấu các đỉnh đáy rõ ràng.'],
      journalFactor: 'HH-HL / LH-LL',
      diagram: {
        candles: buildCandles(46, [50, 56, 62, 58, 55, 61, 67, 72, 68, 65, 70, 76, 82]),
        annotations: [
          { kind: 'mark', at: 2, price: 63.5, label: 'H', tone: 'muted' },
          { kind: 'mark', at: 4, price: 53.5, label: 'HL', tone: 'bull', below: true },
          { kind: 'mark', at: 7, price: 73.5, label: 'HH', tone: 'bull' },
          { kind: 'mark', at: 9, price: 63.5, label: 'HL', tone: 'bull', below: true },
          { kind: 'mark', at: 12, price: 83.5, label: 'HH', tone: 'bull' },
        ],
        caption: 'Xu hướng tăng: đỉnh và đáy sau đều cao hơn trước.',
      },
    },
    {
      id: 'support-resistance',
      name: 'Hỗ trợ & Kháng cự',
      short: 'Support / Resistance',
      quizAnswers: ['Hỗ trợ & Kháng cự', 'Hỗ trợ và kháng cự', 'Support / Resistance', 'Support and Resistance'],
      summary: 'Hỗ trợ là "sàn nhà" giá hay bật lên. Kháng cự là "trần nhà" giá hay bị chặn lại.',
      identify: [
        'Tìm chỗ giá đã chạm và quay đầu ít nhất 2 lần.',
        'Vẽ thành VÙNG (một khoảng giá), không phải một đường mảnh.',
        'Số tròn ([5000], 1.1000) thường là hỗ trợ/kháng cự.',
      ],
      use: [
        'Mua gần hỗ trợ, đặt cắt lỗ ngay dưới hỗ trợ.',
        'Bán gần kháng cự, đặt cắt lỗ ngay trên kháng cự.',
        'Khi kháng cự bị phá, nó thường biến thành hỗ trợ (và ngược lại).',
      ],
      why: 'Nhiều người cùng nhìn thấy một mức giá → cùng đặt lệnh ở đó → mức giá đó có lực.',
      origin: 'Người lỡ mua/bán ở vùng đó lần trước sẽ chờ giá quay lại để vào thêm hoặc thoát hoà vốn.',
      example: 'Giá bật lên ở 1.0800 ba lần → 1.0800 là hỗ trợ. Lần thứ tư chạm 1.0800 mà có nến rút râu dưới → cân nhắc mua.',
      mistakes: ['Chạm càng nhiều lần, vùng càng yếu dần (lệnh chờ đã bị dùng hết) — đừng tin mù quáng.'],
      journalFactor: 'Hỗ trợ / Kháng cự',
      diagram: {
        candles: buildCandles(54, [58, 64, 68, { c: 65, h: 70.5 }, 60, 55, { c: 53, l: 49.8 }, 58, 64, { c: 67, h: 70.4 }, 62, 57, { c: 54, l: 50.2 }, 59]),
        annotations: [
          { kind: 'line', price: 70.5, label: 'Kháng cự', tone: 'bear', dashed: true },
          { kind: 'line', price: 49.8, label: 'Hỗ trợ', tone: 'bull', dashed: true },
        ],
        caption: 'Giá bị kẹp giữa sàn (hỗ trợ) và trần (kháng cự).',
      },
    },
    {
      id: 'liquidity',
      name: 'Thanh khoản',
      short: 'Liquidity',
      quizAnswers: ['Thanh khoản', 'Liquidity'],
      summary: 'Thanh khoản là chỗ có nhiều lệnh chờ (đặc biệt là lệnh cắt lỗ). Giá thường bị "hút" về đó.',
      identify: [
        'Trên các đỉnh cũ: cắt lỗ của người bán → gọi là BSL (Buy-side liquidity).',
        'Dưới các đáy cũ: cắt lỗ của người mua → gọi là SSL (Sell-side liquidity).',
        'Hai đỉnh/đáy bằng nhau (Equal High / Equal Low) = nhiều thanh khoản nhất.',
      ],
      use: [
        'Dự đoán giá sẽ chạy tới đâu: chỗ có nhiều thanh khoản là "nam châm".',
        'Không đặt cắt lỗ đúng chỗ ai cũng đặt (ngay trên đỉnh/dưới đáy rõ ràng).',
        'Đợi giá quét qua thanh khoản rồi quay đầu mới vào lệnh.',
      ],
      why: 'Quỹ lớn cần rất nhiều lệnh đối ứng để khớp lệnh to. Cắt lỗ của nhỏ lẻ chính là nguồn lệnh đối ứng đó.',
      origin: 'Người giao dịch thường đặt cắt lỗ ở cùng chỗ (ngay ngoài đỉnh/đáy) → lệnh dồn cục ở đó.',
      example: 'Vàng có hai đỉnh [5150] và [5150.5]. Rất nhiều người bán đặt cắt lỗ ở [5152]. Giá thường vọt lên [5153] (quét) rồi mới giảm.',
      mistakes: ['Đặt cắt lỗ ngay sát đỉnh/đáy rõ ràng — đúng chỗ mọi người cùng đặt, dễ bị quét.', 'Nghĩ giá chạm đỉnh/đáy cũ là sẽ đảo chiều; nhiều khi giá lấy thanh khoản xong rồi chạy tiếp.'],
      journalFactor: 'Equal High / Equal Low',
      diagram: {
        candles: buildCandles(55, [60, 66, { c: 68, h: 70.3 }, 63, 60, 64, { c: 68, h: 70.2 }, 64, 61]),
        annotations: [{ kind: 'line', price: 70.3, label: 'Equal High → BSL (cắt lỗ phe bán)', tone: 'accent', dashed: true }],
        caption: 'Hai đỉnh bằng nhau = chỗ nhiều lệnh cắt lỗ đang chờ.',
      },
    },
    {
      id: 'liquidity-sweep',
      name: 'Quét thanh khoản',
      short: 'Liquidity sweep · SFP · Turtle Soup',
      quizAnswers: ['Quét thanh khoản', 'Liquidity sweep', 'SFP', 'Turtle Soup'],
      summary: 'Giá chọc qua đỉnh/đáy cũ để kích hoạt cắt lỗ rồi quay đầu ngay.',
      identify: [
        'Râu nến vượt qua đỉnh/đáy rõ ràng (hoặc Equal High/Low).',
        'Nến đóng cửa quay trở lại bên trong.',
        'Thường kèm CHoCH (thay đổi cấu trúc) ngay sau đó.',
      ],
      use: [
        'Đừng vào lệnh lúc phá vỡ. Đợi quét + đóng cửa quay lại.',
        'Vào ngược hướng cú quét, cắt lỗ ngoài đầu râu.',
        'Mạnh nhất khi xảy ra đầu phiên London/New York.',
      ],
      why: 'Cắt lỗ của người khác là lệnh đối ứng tiền lớn cần để vào lệnh to. Lấy xong thì không còn lý do ở lại đó.',
      origin: 'Cắt lỗ dồn cục ngoài đỉnh/đáy → giá bị hút tới, khớp hết, rồi quay về.',
      example: 'Hai đáy vàng [5090]. Giá xuống [5085] (quét) rồi đóng nến [5093] → mua, cắt lỗ [5083].',
      mistakes: ['Vào ngay khi giá vừa thủng đỉnh/đáy — chưa biết là quét hay phá thật.', 'Không chờ nến đóng cửa quay lại trong vùng hoặc CHoCH xác nhận.'],
      journalFactor: 'Liquidity sweep',
      slides: [
        {
          title: 'Trước quét',
          candles: buildCandles(5101, SWEEP_BEFORE, SWEEP_WICK),
          annotations: [
            { kind: 'line', price: 5090, to: 4, label: 'Hai đáy 5090', tone: 'muted', dashed: true },
            { kind: 'zone', from: 1, top: 5089.6, bottom: 5086, label: '', tone: 'bear' },
            { kind: 'callout', at: 5, price: 5087.8, label: 'Cắt lỗ dồn ở đây', tone: 'bear', side: 'right' },
          ],
          caption: 'Hai đáy bằng nhau ở [5090]: ai mua ở đây cũng đặt cắt lỗ ngay dưới [5090]. Đó là thanh khoản tiền lớn nhắm tới.',
        },
        {
          title: 'Cú quét',
          candles: buildCandles(5101, [...SWEEP_BEFORE, SWEEP_CANDLE], SWEEP_WICK),
          annotations: [
            { kind: 'line', price: 5090, to: 4, label: 'SSL', tone: 'muted', dashed: true },
            { kind: 'mark', at: 6, price: 5085, label: 'Quét 5085', tone: 'bear', below: true },
            { kind: 'callout', at: 6, price: 5093, label: 'Đóng 5093', tone: 'bull', side: 'right' },
          ],
          caption: 'Râu chọc xuống [5085] kích hoạt hết cắt lỗ, nhưng nến đóng cửa quay lại trên [5090]. Đây là quét, không phải phá thật.',
        },
        {
          title: 'Sau quét: vào lệnh',
          candles: buildCandles(5101, [...SWEEP_BEFORE, SWEEP_CANDLE, 5097, 5101, 5105, 5109], SWEEP_WICK),
          annotations: [
            { kind: 'line', price: 5093, from: 6, label: 'Mua 5093', tone: 'bull' },
            { kind: 'line', price: 5083, from: 6, label: 'Cắt lỗ 5083', tone: 'bear', dashed: true },
          ],
          caption: 'Mua khi nến quét đóng cửa ([5093]), cắt lỗ ngoài đầu râu ([5083]). Giá rời vùng vì phía dưới đã hết thanh khoản.',
        },
      ],
    },
    {
      id: 'timeframes',
      name: 'Đa khung thời gian',
      short: 'Top-down analysis',
      quizAnswers: ['Đa khung thời gian', 'Đa khung', 'Top-down analysis', 'Multi-timeframe'],
      summary: 'Nhìn khung lớn để biết hướng đi, nhìn khung nhỏ để chọn điểm vào.',
      identify: [
        'Khung lớn (D1, H4): xác định xu hướng và vùng quan trọng.',
        'Khung trung (H1): chờ giá về vùng.',
        'Khung nhỏ (M15, M5): tìm tín hiệu vào lệnh.',
      ],
      parts: ['Tỉ lệ thường dùng: khung nhỏ nhỏ hơn khung lớn khoảng 4–6 lần (H4 → M30/M15, H1 → M5)'],
      use: [
        'Bước 1: D1/H4 tăng hay giảm?',
        'Bước 2: Vùng nào đáng chú ý (hỗ trợ, OB – vùng lệnh tổ chức, FVG – khoảng trống giá…)?',
        'Bước 3: Giá về vùng → xuống M15/M5 chờ tín hiệu cùng hướng khung lớn.',
      ],
      why: 'Khung lớn có nhiều tiền đứng sau hơn nên mạnh hơn. Khung nhỏ giúp cắt lỗ ngắn → R:R lớn.',
      origin: 'Mỗi nhóm người chơi một khung khác nhau; khung lớn là của quỹ, khung nhỏ là của người lướt sóng.',
      example: 'H4 vàng tăng, giá hồi về hỗ trợ [5100]. Xuống M15 thấy CHoCH (thay đổi cấu trúc) tăng → mua, cắt lỗ dưới đáy M15 (ngắn), mục tiêu đỉnh H4 (xa).',
      slides: [
        {
          title: 'H4: xu hướng & vùng',
          candles: buildCandles(5066, [5076, 5086, { c: 5080, l: 5078 }, 5094, 5108, { c: 5102, l: 5100 }, 5118, 5132, { c: 5140, h: 5144 }, 5130, 5119, 5109, { c: 5103, l: 5099 }], TIMEFRAME_WICK),
          annotations: [
            { kind: 'zone', from: 8, top: 5105, bottom: 5095, label: 'Vùng hỗ trợ H4', tone: 'accent' },
            { kind: 'mark', at: 3, price: 5078, label: 'HL', tone: 'bull', below: true },
            { kind: 'mark', at: 6, price: 5100, label: 'HL', tone: 'bull', below: true },
            { kind: 'mark', at: 9, price: 5144, label: 'Đỉnh H4', tone: 'muted' },
          ],
          caption: 'Bước 1–2: H4 đang tăng (đáy sau cao hơn đáy trước). Vùng [5095]–[5105] là đỉnh cũ, nay thành hỗ trợ. Chỉ tìm lệnh MUA.',
        },
        {
          title: 'H1: giá về vùng',
          candles: buildCandles(5132, [5127, 5129, 5121, 5124, 5116, 5118, 5110, 5112, 5105, { c: 5101, l: 5098 }, 5102, 5100], TIMEFRAME_WICK),
          annotations: [
            { kind: 'zone', from: 9, top: 5105, bottom: 5095, label: 'Vùng H4', tone: 'accent' },
            { kind: 'mark', at: 2, price: 5130, label: 'Nhịp hồi giảm', tone: 'bear' },
            { kind: 'mark', at: 10, price: 5098, label: 'Chờ, chưa vào', tone: 'muted', below: true },
          ],
          caption: 'H1: nhịp hồi giảm dần về đúng vùng H4. Đây là lúc chờ, chưa vào lệnh vì chưa có tín hiệu.',
        },
        {
          title: 'M15: tín hiệu vào',
          candles: buildCandles(5104, [5101, { c: 5102.5, h: 5103 }, 5099.5, { c: 5100.5, h: 5101.2 }, 5098, { c: 5097.5, l: 5096.5 }, 5099, 5100.5, 5102.5, 5101.8, 5104, 5106], 0.4),
          annotations: [
            { kind: 'line', price: 5101.2, from: 3, to: 8, label: 'CHoCH', tone: 'bull', dashed: true },
            { kind: 'line', price: 5096, from: 5, to: 11, label: 'Cắt lỗ dưới đáy M15', tone: 'bear', dashed: true },
            { kind: 'mark', at: 9, price: 5103, label: 'Mua', tone: 'bull' },
          ],
          caption: 'Bước 3: trong vùng H4, M15 phá đỉnh gần nhất (CHoCH) → mua khi hồi nhẹ. Cắt lỗ dưới đáy M15 (ngắn), mục tiêu đỉnh H4 [5144] (xa) → R:R lớn.',
        },
      ],
      mistakes: ['Vào lệnh theo tín hiệu khung nhỏ ngược hướng khung lớn.', 'Nhảy qua lại quá nhiều khung → mỗi khung một ý, không dám vào lệnh.', 'Dùng khung nhỏ quá (M1) khi mới học — nhiễu rất nhiều.'],
      journalFactor: 'Cùng xu hướng khung lớn',
    },
    {
      id: 'weekly-profile',
      name: 'Giao dịch theo tuần',
      short: 'Weekly profile',
      quizAnswers: ['Giao dịch theo tuần', 'Weekly profile', 'Nến tuần'],
      summary: 'Mỗi tuần là một cây nến W1. Biết cây nến tuần thường hình thành ra sao giúp bạn chọn ngày nên giao dịch mạnh tay và ngày nên đứng ngoài.',
      identify: [
        'Thứ Hai: thị trường dò đường, biên độ hẹp; đỉnh/đáy thứ Hai hay bị quét trong tuần.',
        'Thứ Ba – thứ Tư: hay tạo đỉnh hoặc đáy của cả tuần bằng một cú quét ngược hướng, rồi chạy theo hướng chính.',
        'Thứ Năm: chạy tiếp theo hướng tuần, hoặc đảo chiều nếu giá đã chạm mục tiêu tuần (đỉnh/đáy tuần trước).',
        'Thứ Sáu: nhiều người chốt lời trước cuối tuần; thứ Sáu đầu tháng có NFP (tin việc làm Mỹ) nên biến động rất mạnh.',
      ],
      parts: [
        'Giá mở cửa tuần: mốc chia tuần thành nửa trên và nửa dưới.',
        'Đỉnh / đáy tuần trước: thanh khoản tuần này hay nhắm tới.',
        'Nến W1 tuần trước: thân dài theo hướng nào thì tuần này ưu tiên hướng đó.',
        'Lịch tin trong tuần: ngày có tin đỏ như CPI (lạm phát), FOMC (lãi suất Fed), NFP là ngày biến động mạnh.',
      ],
      use: [
        'Chủ nhật / sáng thứ Hai: xem nến W1 và D1 để chọn hướng của tuần; đánh dấu giá mở cửa tuần, đỉnh/đáy tuần trước và các tin đỏ.',
        'Thứ Hai: chủ yếu quan sát, đánh dấu đỉnh/đáy thứ Hai; hạn chế vào lệnh lớn.',
        'Thứ Ba – thứ Năm: ngày chính để giao dịch theo hướng tuần. Tuần tăng thì ưu tiên mua khi giá ở dưới giá mở cửa tuần (tuần giảm thì ngược lại).',
        'Thứ Sáu: chốt bớt, không mở lệnh mới sau phiên Mỹ; tuần có NFP thì đứng ngoài trước giờ tin.',
        'Cuối tuần: ghi lại vào Nhật ký hướng tuần đúng hay sai, ngày nào thắng, ngày nào thua.',
      ],
      why: 'Tổ chức lớn lên kế hoạch theo tuần và theo lịch tin. Đỉnh hoặc đáy của tuần thường hình thành sớm, khi giá quét thanh khoản ngược hướng trước khi chạy thật. Nắm nhịp này giúp bạn tránh mua đỉnh, bán đáy giữa tuần.',
      origin: 'Đầu tuần thanh khoản còn mỏng và tin quan trọng thường dồn vào giữa – cuối tuần. Thị trường dò đường trước, chọn hướng khi có số liệu, rồi thứ Sáu nhiều người chốt lời để tránh rủi ro cuối tuần.',
      example: 'Nến W1 vàng tuần trước tăng, đỉnh [5130] → tuần này ưu tiên MUA. Giá mở cửa tuần [5100]. Thứ Hai đi ngang [5095]–[5105]. Thứ Ba quét xuống [5088] (dưới đáy thứ Hai) rồi đóng lại trên [5095] → mua [5096], cắt lỗ [5085]. Thứ Tư – thứ Năm chạy lên chạm [5130] (đỉnh tuần trước) → chốt lời. Thứ Sáu có NFP → không mở lệnh mới.',
      mistakes: [
        'Coi nhịp theo ngày là quy luật cứng. Đây chỉ là xu hướng thường gặp, luôn chờ tín hiệu trên chart.',
        'Vào lệnh lớn sáng thứ Hai khi biên độ còn hẹp, dễ bị quét.',
        'Mở lệnh mới chiều thứ Sáu rồi giữ qua cuối tuần.',
      ],
      journalFactor: 'Weekly open',
      slides: [
        {
          title: 'Một tuần tăng (H4)',
          candles: buildCandles(5100, WEEK_H4, WEEK_WICK),
          annotations: [
            { kind: 'divider', at: 0, label: 'T2' },
            { kind: 'divider', at: 6, label: 'T3' },
            { kind: 'divider', at: 12, label: 'T4' },
            { kind: 'divider', at: 18, label: 'T5' },
            { kind: 'divider', at: 24, label: 'T6' },
            { kind: 'line', price: 5100, label: 'Mở cửa tuần 5100', tone: 'accent', dashed: true },
            { kind: 'line', price: 5130, to: 21, label: '', tone: 'muted', dashed: true },
            { kind: 'callout', at: 22, price: 5130, label: 'Đỉnh tuần trước 5130', tone: 'muted', side: 'left' },
            { kind: 'mark', at: 7, price: 5088, label: 'Đáy tuần', tone: 'bull', below: true },
            { kind: 'mark', at: 27, price: 5118, label: 'NFP', tone: 'muted', below: true },
          ],
          caption: 'Thứ Hai đi ngang quanh giá mở cửa tuần. Thứ Ba quét xuống [5088] tạo đáy tuần rồi bật lên. Thứ Tư – thứ Năm chạy tới đỉnh tuần trước [5130]. Thứ Sáu NFP giật hai chiều rồi chững lại.',
        },
        {
          title: 'Gộp lại: nến W1',
          candles: [
            { open: 5050, close: 5072, high: 5078, low: 5046 },
            { open: 5072, close: 5066, high: 5080, low: 5058 },
            { open: 5066, close: 5100, high: 5130, low: 5062 },
            { open: 5100, close: 5124, high: 5131, low: 5088 },
          ],
          annotations: [
            { kind: 'mark', at: 2, price: 5130, label: 'Đỉnh tuần trước', tone: 'muted' },
            { kind: 'callout', at: 3, price: 5131, label: 'Đỉnh: thứ Năm', tone: 'bull', side: 'right' },
            { kind: 'callout', at: 3, price: 5100, label: 'Mở 5100', tone: 'accent', side: 'right' },
            { kind: 'callout', at: 3, price: 5088, label: 'Đáy: thứ Ba', tone: 'bull', side: 'right' },
          ],
          caption: 'Cả tuần đó chỉ là 1 nến W1 xanh có râu dưới: đáy tạo sớm (thứ Ba), đỉnh chạm mục tiêu tuần trước (thứ Năm). Tuần sau đọc nến này để chọn hướng.',
        },
      ],
    },
    {
      id: 'risk',
      name: 'Quản lý vốn & R:R',
      short: 'Risk management',
      quizAnswers: ['Quản lý vốn', 'Quản lý vốn & R:R', 'Risk management'],
      summary: 'Quy định mỗi lệnh được mất tối đa bao nhiêu, và lời bao nhiêu so với mức mất đó.',
      identify: [
        '1R = số tiền bạn chấp nhận mất nếu chạm cắt lỗ.',
        'R:R = lời dự kiến chia lỗ dự kiến. Ví dụ cắt lỗ 10 giá, chốt lời 20 giá → R:R 1:2.',
      ],
      use: [
        'Mỗi lệnh chỉ rủi ro 0,5–1% tài khoản.',
        'Chỉ vào lệnh có R:R từ 1:2 trở lên.',
        'Tính khối lượng lệnh theo khoảng cắt lỗ, không theo cảm giác.',
        'Thua 3 lệnh liên tiếp → nghỉ hết ngày.',
      ],
      why: 'Với R:R 1:2, bạn chỉ cần thắng hơn 34% số lệnh là đã có lời. Quản lý vốn giúp sống sót qua chuỗi thua.',
      origin: 'Không ai thắng 100%. Người thắng lâu dài là người thua nhỏ, thắng lớn.',
      example: 'Tài khoản 1.000$, rủi ro 1% = 10$. 10 lệnh: thắng 4 × 20$ = 80$, thua 6 × 10$ = 60$ → vẫn lời 20$ dù thua nhiều hơn thắng.',
      slides: [
        {
          title: 'Đặt lệnh',
          candles: buildCandles(5106, RISK_SETUP, RISK_WICK),
          annotations: riskLevels(0),
          caption: 'Tài khoản 1.000$, rủi ro 1% = 10$ = 1R. Cắt lỗ cách 10 giá, chốt lời cách 20 giá → R:R 1:2. Biết trước mất bao nhiêu rồi mới vào.',
        },
        {
          title: 'Sai: mất 1R',
          candles: buildCandles(5106, [...RISK_SETUP, 5097, 5093, { c: 5091, l: 5089.5 }], RISK_WICK),
          annotations: [...riskLevels(RISK_ENTRY, 'start'), { kind: 'mark', at: 9, price: 5089.5, label: '−10$', tone: 'bear', below: true }],
          caption: 'Giá chạy ngược, chạm cắt lỗ: mất đúng 10$ như đã định. Không dời cắt lỗ, không gồng.',
        },
        {
          title: 'Đúng: lời 2R',
          candles: buildCandles(5106, [...RISK_SETUP, 5104, 5109, 5107, 5114, { c: 5118, h: 5120.2 }], RISK_WICK),
          annotations: riskLevels(RISK_ENTRY),
          caption: 'Giá chạm chốt lời: lời 20$ = 2R. Thắng 4/10 lệnh: +80$ − 60$ vẫn lời 20$.',
        },
      ],
      mistakes: ['Dời cắt lỗ xa hơn khi giá chạy ngược.', 'Gồng lỗ, gấp thếp để gỡ.'],
    },
  ],
};
