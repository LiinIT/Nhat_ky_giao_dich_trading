import type { CourseModule } from '../../types/course';
import { buildCandles } from '../../utils/candleBuilder';

const VOLUME_WICK = 0.35;

export const VOLUME_MODULE: CourseModule = {
  id: 'volume',
  title: 'Volume',
  description: 'Đọc nến cùng với volume: lực mua bán phía sau mỗi cây nến cho biết cú chạy là thật hay chỉ là bẫy.',
  concepts: [
    {
      id: 'volume-basics',
      name: 'Volume là gì',
      short: 'Volume / Tick volume',
      summary: 'Volume là số lượng giao dịch khớp trong một cây nến. Nến cho biết giá đi đâu, volume cho biết bao nhiêu người tham gia vào cú đi đó.',
      identify: [
        'Khung volume nằm dưới biểu đồ giá, mỗi cột ứng với một cây nến; cột xanh là nến tăng, cột đỏ là nến giảm.',
        'Đường MA của volume (thường 10–20 nến) là mốc "bình thường"; cột cao hơn hẳn MA là volume lớn, thấp hơn hẳn là volume nhỏ.',
        'Cổ phiếu, hợp đồng tương lai, crypto có volume thật. Forex và CFD vàng chỉ có tick volume — số lần giá thay đổi.',
        'Tick volume vẫn tương quan khá sát với volume thật, đủ để so sánh tương đối giữa các nến.',
      ],
      use: [
        'Luôn đọc volume tương đối: so với MA và với các nến xung quanh, không nhìn con số tuyệt đối.',
        'So sánh cùng phiên: volume phiên Á luôn thấp hơn London/New York, đừng coi đó là tín hiệu.',
        'Với vàng/forex, nếu cần volume thật hơn có thể xem hợp đồng tương lai (GC, 6E) trên TradingView.',
      ],
      why: 'Giá có thể bị đẩy đi bởi vài lệnh nhỏ lúc thanh khoản mỏng; chỉ cú đi có volume lớn mới cho thấy tổ chức thật sự tham gia.',
      origin: 'Richard Wyckoff và sau đó là Tom Williams (VSA) đặt nền móng cho việc đọc giá cùng volume để thấy dấu vết của "dòng tiền lớn".',
      example: 'Vàng H1 đi ngang, volume quanh MA. Một nến tăng phá đỉnh với volume gấp 2,5 lần MA → có tiền lớn tham gia, khả năng phá thật cao hơn hẳn một cú phá với volume dưới MA.',
      mistakes: [
        'So volume phiên Á với volume phiên Mỹ rồi kết luận "volume tăng đột biến".',
        'Dùng con số volume tuyệt đối của broker này để so với broker khác (tick volume mỗi nơi một khác).',
      ],
      journalFactor: 'Volume tăng đột biến',
      diagram: {
        candles: buildCandles(100, [
          { c: 100.6, v: 1 }, { c: 100.2, v: 0.9 }, { c: 100.9, v: 1.1 }, { c: 100.5, v: 0.8 }, { c: 101, v: 1 }, { c: 100.6, v: 0.9 },
          { c: 103, h: 103.3, l: 100.5, v: 2.6 }, { c: 103.6, v: 1.4 }, { c: 103.2, v: 1 }, { c: 104, v: 1.2 }, { c: 103.7, v: 0.9 }, { c: 104.4, v: 1.1 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'zone', from: 0, to: 5, top: 102.3, bottom: 98.6, label: 'Đi ngang', tone: 'muted' },
          { kind: 'mark', at: 6, price: 103.3, label: 'Nến phá', tone: 'bull' },
          { kind: 'volumeMark', at: 6, label: 'Gấp 2,5 lần MA', tone: 'bull' },
        ],
        caption: 'Khung dưới là volume, đường đứt là MA 10. Nến phá vùng có volume vượt hẳn MA → có lực thật phía sau.',
      },
    },
    {
      id: 'volume-effort-result',
      name: 'Nỗ lực và kết quả',
      short: 'Effort vs Result (VSA)',
      summary: 'Volume là nỗ lực, độ dài thân nến là kết quả. Hai thứ khớp nhau thì cú đi khoẻ; nỗ lực lớn mà kết quả nhỏ là có lực đối nghịch đang chặn.',
      identify: [
        'Hài hoà: nến thân dài + volume lớn, hoặc nến thân ngắn + volume nhỏ.',
        'Bất thường 1: volume rất lớn nhưng thân nến ngắn, râu dài → phe kia đang hấp thụ lệnh.',
        'Bất thường 2: thân nến dài nhưng volume nhỏ → giá trôi trong thanh khoản mỏng, dễ bị kéo ngược.',
        'Vị trí quan trọng hơn hết: bất thường ở vùng hỗ trợ/kháng cự hoặc cuối một nhịp dài mới đáng chú ý.',
      ],
      use: [
        'Với mỗi nến quan trọng, hỏi: volume (nỗ lực) có tương xứng với thân nến (kết quả) không?',
        'Nỗ lực lớn – kết quả nhỏ ngược chiều xu hướng ở vùng cản → chuẩn bị cho khả năng đảo chiều.',
        'Kết quả lớn – nỗ lực nhỏ → không đuổi theo, chờ giá hồi.',
      ],
      why: 'Nếu có rất nhiều lệnh mua mà giá không lên được, nghĩa là có người đang bán ra lượng tương đương — thường là tổ chức đang phân phối.',
      origin: 'Định luật thứ ba của Wyckoff (Effort vs Result), được Tom Williams hệ thống lại trong phương pháp VSA (Volume Spread Analysis).',
      example: 'EURUSD tăng 4 nến liền tới kháng cự, nến thứ 5 có volume lớn nhất chuỗi nhưng thân chỉ bằng 1/3 các nến trước và để râu trên dài → phe bán đang chặn, không mua đuổi.',
      mistakes: [
        'Chỉ nhìn volume lớn rồi nghĩ "lực mua mạnh" mà không xem thân nến đi được bao xa.',
        'Áp dụng ở giữa vùng đi ngang, nơi tín hiệu bất thường ít ý nghĩa.',
      ],
      journalFactor: 'Nỗ lực – kết quả (VSA)',
      diagram: {
        candles: buildCandles(100, [
          { c: 100.4, v: 0.9 }, { c: 101.6, v: 1.3 }, { c: 102.8, v: 1.4 }, { c: 104, v: 1.5 }, { c: 105.2, v: 1.4 },
          { o: 105.2, c: 105.6, h: 107, l: 105, v: 2.8 }, { c: 105, v: 1.2 }, { c: 104.2, v: 1.3 }, { c: 103.4, v: 1.2 }, { c: 103.7, v: 0.8 }, { c: 102.8, v: 1.1 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'line', price: 106.8, from: 2, label: 'Kháng cự', tone: 'bear', dashed: true },
          { kind: 'mark', at: 5, price: 107, label: 'Thân ngắn, râu dài', tone: 'bear' },
          { kind: 'volumeMark', at: 5, label: 'Nỗ lực lớn nhất', tone: 'bear' },
        ],
        caption: 'Volume lớn nhất chuỗi nhưng thân nến ngắn tại kháng cự: nỗ lực lớn, kết quả nhỏ → phe bán đang chặn.',
      },
    },
    {
      id: 'volume-breakout',
      name: 'Phá vỡ có volume xác nhận',
      short: 'Breakout volume',
      summary: 'Cú phá vỡ thật thường đi kèm volume lớn; cú phá với volume yếu dễ là phá giả và giá quay lại vùng.',
      identify: [
        'Phá thật: nến đóng cửa ngoài vùng, thân dài, volume vượt rõ MA (thường ≥ 1,5 lần).',
        'Phá yếu: volume dưới MA, thân ngắn hoặc chỉ có râu chọc qua → nghi phá giả.',
        'Sau phá thật, nhịp hồi về (retest) thường có volume nhỏ hơn hẳn nến phá.',
      ],
      use: [
        'Không vào ngay nến phá; ghi nhận volume, chờ retest với volume giảm rồi mới vào.',
        'Phá với volume yếu: không theo, chuẩn bị kịch bản giá quay lại vùng (phá giả).',
        'Kết hợp bài Phá vỡ & Kiểm định lại và Phá vỡ giả trong Price Action.',
      ],
      why: 'Để giá vượt một mức nhiều người đặt lệnh chờ, phải có lượng lệnh lớn hơn phía đối diện; volume thấp nghĩa là chưa có lực đó.',
      origin: 'Nguyên tắc cổ điển của phân tích kỹ thuật (Edwards & Magee): mô hình phá vỡ chỉ đáng tin khi volume tăng.',
      example: 'Nasdaq đi ngang 18.000–18.120. Nến M15 đóng ở 18.160 với volume gấp đôi MA. Giá hồi về 18.125 với 3 nến volume nhỏ → mua 18.130, cắt lỗ 18.090.',
      mistakes: [
        'Mua đuổi ngay nến phá có volume lớn, vào đúng đỉnh ngắn hạn.',
        'Tin vào cú phá xảy ra trong phiên Á volume mỏng.',
      ],
      journalFactor: 'Volume xác nhận phá vỡ',
      diagram: {
        candles: buildCandles(100, [
          { c: 101.2, v: 1 }, { c: 100.4, v: 0.9 }, { c: 101.4, v: 1 }, { c: 100.6, v: 0.8 }, { c: 101.3, v: 0.9 },
          { c: 103.4, h: 103.7, l: 101.1, v: 2.4 }, { c: 104, v: 1.5 }, { c: 103.2, v: 0.8 }, { c: 102.4, v: 0.6 }, { c: 102.2, l: 101.9, v: 0.5 },
          { c: 103.6, v: 1.6 }, { c: 104.8, v: 1.4 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'line', price: 101.9, from: 0, to: 4, label: 'Đỉnh vùng', tone: 'muted', dashed: true },
          { kind: 'mark', at: 5, price: 103.7, label: 'Phá', tone: 'bull' },
          { kind: 'mark', at: 9, price: 101.7, label: 'Retest', tone: 'bull', below: true },
          { kind: 'volumeMark', at: 5, label: 'Volume lớn', tone: 'bull' },
          { kind: 'volumeMark', at: 9, label: 'Cạn', tone: 'muted' },
        ],
        caption: 'Nến phá có volume lớn; nhịp retest volume cạn dần → phe bán không phản công, mua ở retest.',
      },
    },
    {
      id: 'volume-pullback',
      name: 'Hồi về với volume cạn',
      short: 'Low-volume pullback',
      summary: 'Trong xu hướng khoẻ, nhịp đẩy có volume lớn còn nhịp hồi có volume nhỏ dần. Hồi mà volume tăng mạnh là dấu hiệu xu hướng đang yếu.',
      identify: [
        'Xu hướng tăng khoẻ: nến tăng volume lớn, nến hồi giảm volume nhỏ, thân ngắn.',
        'Volume cạn dần ở cuối nhịp hồi (dưới MA) → phe ngược xu hướng hết lực.',
        'Cảnh báo: nhịp hồi có volume lớn hơn nhịp đẩy trước đó → có thể đang đổi xu hướng.',
      ],
      use: [
        'Chờ nhịp hồi vào vùng (OB – vùng lệnh tổ chức, FVG – khoảng trống giá, hỗ trợ cũ, EMA) với volume cạn.',
        'Vào khi xuất hiện nến tín hiệu thuận xu hướng có volume tăng trở lại.',
        'Bỏ qua lệnh nếu nhịp hồi có volume lớn bất thường.',
      ],
      why: 'Nhịp hồi volume nhỏ chỉ là chốt lời của phe đang thắng, không phải phe kia vào lệnh mới; xu hướng vì thế dễ tiếp diễn.',
      origin: 'Wyckoff gọi đây là kiểm tra (test) với volume thấp; VSA gọi nến hồi volume thấp nhất là No Supply / No Demand.',
      example: 'Vàng H1 tăng từ 2.320 lên 2.350 với volume lớn, rồi hồi về 2.338 trong 5 nến volume dưới MA. Nến tăng thứ 6 có volume vượt MA → mua 2.340, cắt lỗ 2.333.',
      mistakes: [
        'Vào lệnh khi nhịp hồi chưa cạn volume, bị cuốn theo đà giảm.',
        'Bỏ qua cảnh báo khi nhịp hồi có volume lớn hơn nhịp đẩy.',
      ],
      journalFactor: 'Volume cạn khi hồi',
      diagram: {
        candles: buildCandles(100, [
          { c: 101.4, v: 1.5 }, { c: 102.8, v: 1.6 }, { c: 104.2, v: 1.7 }, { c: 105.4, v: 1.5 },
          { c: 104.8, v: 0.8 }, { c: 104.3, v: 0.7 }, { c: 103.9, v: 0.6 }, { c: 103.6, l: 103.2, v: 0.4 },
          { c: 105, v: 1.5 }, { c: 106.4, v: 1.6 }, { c: 107.4, v: 1.4 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'mark', at: 1, price: 100.8, label: 'Đẩy', tone: 'bull', below: true },
          { kind: 'zone', from: 4, to: 7, top: 105.8, bottom: 103.2, label: 'Hồi', tone: 'muted' },
          { kind: 'mark', at: 8, price: 106.6, label: 'Vào', tone: 'bull' },
          { kind: 'volumeMark', at: 7, label: 'Cạn kiệt', tone: 'muted' },
        ],
        caption: 'Nhịp đẩy volume lớn, nhịp hồi volume nhỏ dần đến cạn; nến tăng volume lớn trở lại là điểm vào thuận xu hướng.',
      },
    },
    {
      id: 'volume-climax',
      name: 'Climax volume',
      short: 'Selling / Buying climax',
      summary: 'Sau một nhịp dài, một nến biên độ rất lớn với volume cao nhất nhiều tuần là dấu hiệu phe đang thắng xả hết — thường là điểm kết thúc xu hướng.',
      identify: [
        'Xuất hiện sau xu hướng kéo dài, không phải giữa vùng đi ngang.',
        'Nến biên độ rộng nhất, volume cao nhất trong 20–50 nến gần đây.',
        'Selling climax: nến giảm mạnh, thường đóng cửa xa đáy (có râu dưới). Buying climax: ngược lại ở đỉnh.',
        'Sau climax giá bật mạnh (Automatic Rally / Reaction) rồi đi ngang.',
      ],
      use: [
        'Không vào lệnh ngay ở nến climax; đánh dấu đỉnh/đáy của nó.',
        'Chờ giá test lại vùng climax với volume nhỏ, kèm CHoCH (thay đổi cấu trúc) khung nhỏ mới vào lệnh đảo chiều.',
        'Đang có lệnh thuận xu hướng: climax là lúc chốt lời, không phải lúc nhồi thêm.',
      ],
      why: 'Climax là lúc đám đông hoảng loạn (hoặc hưng phấn) cắt lệnh hàng loạt; tổ chức dùng thanh khoản đó để gom (hoặc xả) với khối lượng lớn.',
      origin: 'Một sự kiện then chốt trong chu kỳ tích luỹ/phân phối của Wyckoff: SC (bán cao trào) và BC (mua cao trào), học kỹ ở phần Wyckoff ngay sau.',
      example: 'Vàng giảm 3 ngày liền. Nến H4 giảm 25 giá với volume gấp 3 lần MA nhưng đóng cửa cách đáy 10 giá → selling climax. Hai ngày sau giá test đáy với volume chỉ bằng một nửa → mua.',
      mistakes: [
        'Bắt đáy ngay trong nến climax khi giá còn đang rơi.',
        'Gọi mọi nến volume lớn là climax dù chưa có xu hướng kéo dài trước đó.',
      ],
      journalFactor: 'Selling climax',
      diagram: {
        candles: buildCandles(110, [
          { c: 109, v: 1 }, { c: 107.6, v: 1.1 }, { c: 106.4, v: 1.2 }, { c: 105, v: 1.3 }, { c: 103.6, v: 1.4 },
          { o: 103.6, c: 100.6, h: 103.8, l: 98, v: 3.2 }, { c: 103, v: 1.8 }, { c: 102, v: 1.1 }, { c: 101, v: 0.8 }, { c: 100, l: 98.6, v: 0.6 },
          { c: 101.8, v: 1.2 }, { c: 103.2, v: 1.3 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'line', price: 98, from: 5, to: 8, label: 'Đáy climax', tone: 'bull', dashed: true },
          { kind: 'mark', at: 5, price: 97.6, label: 'SC', tone: 'bull', below: true },
          { kind: 'mark', at: 6, price: 103.6, label: 'AR', tone: 'muted' },
          { kind: 'mark', at: 9, price: 98.3, label: 'Test', tone: 'bull', below: true },
          { kind: 'volumeMark', at: 5, label: 'Cao nhất', tone: 'bull' },
          { kind: 'volumeMark', at: 9, label: 'Nhỏ', tone: 'muted' },
        ],
        caption: 'Selling climax: nến rộng nhất, volume cao nhất sau nhịp giảm dài. Test lại đáy với volume nhỏ → phe bán đã cạn.',
      },
    },
    {
      id: 'volume-absorption',
      name: 'Hấp thụ',
      short: 'Absorption / Stopping volume',
      summary: 'Giá đâm vào một vùng với volume lớn nhiều nến liền nhưng không đi tiếp được: lệnh của một phe đang bị phe kia "hấp thụ" hết.',
      identify: [
        '2–4 nến liên tiếp volume cao tại cùng một vùng giá.',
        'Thân nến ngắn dần, râu dài về phía hướng đang đẩy.',
        'Giá không đóng cửa vượt được vùng dù volume rất lớn.',
      ],
      use: [
        'Đánh dấu vùng hấp thụ là vùng cản mạnh.',
        'Chờ nến đầu tiên đi ngược hướng cũ với volume lớn rồi vào theo hướng mới.',
        'Đặt cắt lỗ ngoài râu xa nhất của cụm hấp thụ.',
      ],
      why: 'Một tổ chức muốn mua lượng lớn sẽ để lệnh chờ ở một vùng; mọi lệnh bán đổ vào đều được khớp hết, nên giá không giảm thêm được dù bán rất mạnh.',
      origin: 'VSA gọi là Stopping Volume; giới order flow gọi là absorption khi nhìn thấy trên footprint.',
      example: 'EURUSD giảm về 1.0800, 3 nến M15 liền có volume gấp đôi MA nhưng đều đóng cửa trên 1.0805 với râu dưới dài. Nến thứ tư tăng mạnh volume lớn → mua 1.0815, cắt lỗ 1.0792.',
      mistakes: [
        'Bán tiếp vì thấy "volume bán rất lớn" mà không để ý giá không xuống được.',
        'Vào trước khi có nến xác nhận đi ngược hướng.',
      ],
      journalFactor: 'Hấp thụ volume',
      diagram: {
        candles: buildCandles(106, [
          { c: 105, v: 1.1 }, { c: 103.8, v: 1.2 }, { c: 102.6, v: 1.3 },
          { o: 102.6, c: 102.2, h: 102.8, l: 100.6, v: 2.3 }, { o: 102.2, c: 102, h: 102.5, l: 100.7, v: 2.5 }, { o: 102, c: 102.3, h: 102.6, l: 100.8, v: 2.2 },
          { c: 104, v: 2 }, { c: 104.8, v: 1.4 }, { c: 104.2, v: 0.9 }, { c: 105.6, v: 1.3 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'zone', from: 3, to: 5, top: 101.6, bottom: 100.6, label: '', tone: 'bull' },
          { kind: 'mark', at: 4, price: 100.3, label: 'Hấp thụ', tone: 'bull', below: true },
          { kind: 'mark', at: 6, price: 104.4, label: 'Xác nhận', tone: 'bull' },
          { kind: 'volumeMark', at: 4, label: 'Volume lớn, giá đứng yên', tone: 'bull' },
        ],
        caption: 'Ba nến volume lớn nhưng giá không đóng cửa thấp hơn được, râu dưới dài → lệnh bán bị hấp thụ.',
      },
    },
    {
      id: 'volume-no-demand',
      name: 'No demand / No supply',
      short: 'VSA test bar',
      summary: 'Nến thân hẹp có volume thấp nhất trong 2–3 nến gần nhất: không ai muốn đẩy giá theo hướng đó. Đây là tín hiệu nhỏ nhưng chính xác khi đặt đúng vị trí.',
      identify: [
        'No demand: nến tăng thân hẹp, volume thấp hơn 2 nến trước, xuất hiện trong xu hướng giảm hoặc tại kháng cự.',
        'No supply: nến giảm thân hẹp, volume thấp hơn 2 nến trước, xuất hiện trong xu hướng tăng hoặc tại hỗ trợ.',
        'Nến thường đóng cửa ở giữa thân, không có râu dài.',
      ],
      use: [
        'No supply tại hỗ trợ trong xu hướng tăng → chuẩn bị mua khi nến kế tiếp phá đỉnh nến No supply.',
        'No demand tại kháng cự trong xu hướng giảm → chuẩn bị bán khi nến kế tiếp phá đáy.',
        'Chỉ dùng thuận xu hướng khung lớn; ngược xu hướng tín hiệu này rất yếu.',
      ],
      why: 'Giá không thể tiếp tục giảm nếu không còn ai bán; volume thấp ở nến giảm cho thấy phe bán đã rút lui.',
      origin: 'Khái niệm cốt lõi của VSA (Tom Williams, sách "Master the Markets").',
      example: 'Vàng H1 tăng, hồi về hỗ trợ 2.340. Nến giảm thân 1 giá, volume thấp nhất 5 nến → No supply. Nến sau vượt đỉnh nó → mua 2.343, cắt lỗ 2.338.',
      mistakes: [
        'Dùng No supply giữa xu hướng giảm mạnh.',
        'Vào ngay ở nến No supply thay vì chờ nến sau xác nhận.',
      ],
      journalFactor: 'No demand / No supply',
      diagram: {
        candles: buildCandles(100, [
          { c: 101.6, v: 1.4 }, { c: 103, v: 1.5 }, { c: 104.2, v: 1.4 }, { c: 103.4, v: 1.1 }, { c: 102.6, v: 0.9 },
          { o: 102.6, c: 102.3, h: 102.8, l: 102, v: 0.4 }, { c: 103.6, v: 1.3 }, { c: 105, v: 1.5 }, { c: 106.2, v: 1.4 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'line', price: 102, from: 0, to: 3, label: 'Hỗ trợ', tone: 'bull', dashed: true },
          { kind: 'mark', at: 5, price: 101.6, label: 'No supply', tone: 'bull', below: true },
          { kind: 'mark', at: 6, price: 104, label: 'Vào', tone: 'bull' },
          { kind: 'volumeMark', at: 5, label: 'Thấp nhất', tone: 'muted' },
        ],
        caption: 'Nến giảm hẹp với volume thấp nhất tại hỗ trợ: phe bán đã cạn. Mua khi nến sau vượt đỉnh nến No supply.',
      },
    },
    {
      id: 'volume-divergence',
      name: 'Phân kỳ volume',
      short: 'Volume divergence',
      summary: 'Giá lập đỉnh (đáy) mới nhưng volume của mỗi nhịp đẩy giảm dần: xu hướng đang mất lực dù giá vẫn đi tiếp.',
      identify: [
        'Ba nhịp tăng liên tiếp tạo đỉnh cao hơn, volume của nhịp sau thấp hơn nhịp trước.',
        'Nến phá đỉnh cuối thân ngắn, volume dưới MA.',
        'Thường đi cùng phân kỳ RSI và cú quét đỉnh cũ.',
      ],
      use: [
        'Coi là cảnh báo, không phải tín hiệu vào lệnh: dời cắt lỗ, chốt bớt lệnh thuận xu hướng.',
        'Vào lệnh đảo chiều chỉ khi có thêm CHoCH (thay đổi cấu trúc) hoặc MSS (dịch chuyển cấu trúc) khung nhỏ.',
        'Kết hợp với Liquidity sweep: đỉnh mới volume thấp quét thanh khoản rồi đảo là mẫu hình mạnh.',
      ],
      why: 'Mỗi đỉnh mới cần ít người tham gia hơn: phe mua đang cạn dần, chỉ còn quán tính và lệnh dừng lỗ của phe bán đẩy giá.',
      origin: 'Nguyên lý Dow: volume phải xác nhận xu hướng. Phân kỳ volume là khi xác nhận đó biến mất.',
      example: 'Nasdaq H1 lập 3 đỉnh 18.200 → 18.260 → 18.300, volume nhịp tăng giảm từ 1,8 → 1,3 → 0,8 lần MA. M5 xuất hiện MSS giảm → bán 18.280, cắt lỗ 18.315.',
      mistakes: [
        'Bán ngay khi thấy phân kỳ mà không có xác nhận cấu trúc — xu hướng có thể đi tiếp rất xa.',
        'So volume giữa các nhịp có độ dài khác hẳn nhau.',
      ],
      journalFactor: 'Tick volume phân kỳ',
      diagram: {
        candles: buildCandles(100, [
          { c: 101.4, v: 1.6 }, { c: 102.8, h: 103.1, v: 1.8 }, { c: 101.8, v: 1 }, { c: 101.4, v: 0.9 },
          { c: 102.8, v: 1.3 }, { c: 104, h: 104.3, v: 1.3 }, { c: 103, v: 0.9 }, { c: 102.6, v: 0.8 },
          { c: 103.8, v: 0.9 }, { c: 104.8, h: 105.3, v: 0.7 }, { c: 103.4, v: 1.2 }, { c: 102, v: 1.4 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'segment', from: 1, fromPrice: 103.1, to: 9, toPrice: 105.3, label: '', tone: 'bull' },
          { kind: 'mark', at: 9, price: 105.3, label: 'Đỉnh mới', tone: 'bull' },
          { kind: 'volumeMark', at: 1, label: 'Mạnh', tone: 'bull' },
          { kind: 'volumeMark', at: 5, label: 'Yếu hơn', tone: 'muted' },
          { kind: 'volumeMark', at: 9, label: 'Yếu nhất', tone: 'bear' },
        ],
        caption: 'Giá lập đỉnh cao dần nhưng volume mỗi nhịp đẩy thấp dần → phe mua mất lực, chuẩn bị đảo chiều.',
      },
    },
    {
      id: 'volume-sweep',
      name: 'Volume tại cú quét thanh khoản',
      short: 'Sweep volume',
      summary: 'Cú quét đỉnh/đáy thật thường có volume tăng vọt (lệnh dừng lỗ bị kích hoạt) rồi giá đảo chiều ngay; nếu volume tiếp tục lớn bên ngoài vùng thì đó là phá thật.',
      identify: [
        'Nến chọc qua đỉnh/đáy cũ, volume vượt MA, nhưng đóng cửa lại bên trong vùng với râu dài.',
        'Nến ngay sau đi ngược lại với volume còn lớn → tổ chức đã khớp xong lệnh tại vùng quét.',
        'Phá thật: các nến sau tiếp tục đóng cửa bên ngoài, volume duy trì trên MA.',
      ],
      use: [
        'Dùng volume để phân biệt quét và phá: volume lớn + đóng cửa lại trong vùng = quét.',
        'Vào theo hướng đảo chiều khi có MSS (dịch chuyển cấu trúc) hoặc CHoCH (thay đổi cấu trúc) sau nến quét.',
        'Cắt lỗ ngoài râu nến quét.',
      ],
      why: 'Lệnh dừng lỗ nằm dày ở trên đỉnh/dưới đáy; khi bị kích hoạt chúng tạo ra volume lớn, đúng lượng thanh khoản tổ chức cần để vào lệnh ngược lại.',
      origin: 'Kết hợp khái niệm Liquidity sweep (quét thanh khoản) với Upthrust/Spring (cú quét biên vùng tích luỹ/phân phối) của Wyckoff — cả hai đều nhấn mạnh volume ở điểm quét.',
      example: 'Vàng M15 quét đáy phiên Á 2.330 xuống 2.327 với volume gấp 2,2 lần MA, đóng cửa lại 2.332. Nến sau tăng volume lớn, M5 CHoCH → mua 2.334, cắt lỗ 2.326.',
      mistakes: [
        'Thấy volume lớn ở nến phá đáy liền bán theo, trong khi nến đóng cửa lại trong vùng.',
        'Vào lệnh đảo chiều khi giá vẫn đóng cửa bên ngoài vùng với volume duy trì cao.',
      ],
      journalFactor: 'Liquidity sweep',
      diagram: {
        candles: buildCandles(104, [
          { c: 103, v: 1 }, { c: 102.2, l: 101.8, v: 1.1 }, { c: 103.4, v: 1 }, { c: 104.2, v: 0.9 }, { c: 103.2, v: 0.9 }, { c: 102.6, v: 1 },
          { o: 102.6, c: 102.8, h: 103, l: 100.6, v: 2.4 }, { c: 104.2, v: 1.9 }, { c: 105, v: 1.4 }, { c: 104.6, v: 0.9 }, { c: 105.8, v: 1.2 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'line', price: 101.8, from: 1, to: 4, label: 'Đáy cũ (SSL)', tone: 'muted', dashed: true },
          { kind: 'mark', at: 6, price: 100.2, label: 'Quét', tone: 'bull', below: true },
          { kind: 'volumeMark', at: 6, label: 'Stop bị kích hoạt', tone: 'bull' },
        ],
        caption: 'Nến quét đáy có volume vọt lên nhưng đóng cửa lại trong vùng; nến sau tăng mạnh → quét, không phải phá.',
      },
    },
    {
      id: 'volume-candle-patterns',
      name: 'Mô hình nến + volume',
      short: 'Pin bar / Engulfing + volume',
      summary: 'Pin bar, nến nhấn chìm hay búa chỉ đáng tin khi volume xác nhận: nến tín hiệu volume lớn ở đúng vùng mạnh hơn nhiều so với cùng hình dạng nhưng volume yếu.',
      identify: [
        'Pin bar mạnh: râu dài tại vùng, volume trên MA (lực từ chối thật).',
        'Engulfing mạnh: nến nhấn chìm có volume lớn hơn nến bị nhấn chìm.',
        'Mô hình đẹp nhưng volume dưới MA → độ tin cậy thấp, dễ bị phá.',
        'Inside bar volume rất nhỏ sau nhịp mạnh → nén lực, chờ hướng phá.',
      ],
      use: [
        'Thêm một câu hỏi vào checklist trước khi vào lệnh theo mô hình nến: volume có xác nhận không?',
        'Ưu tiên mô hình xuất hiện ở vùng (OB – vùng lệnh tổ chức, FVG – khoảng trống giá, hỗ trợ/kháng cự) kèm volume trên MA.',
        'Nến tín hiệu volume yếu: giảm khối lượng lệnh hoặc chờ thêm xác nhận.',
      ],
      why: 'Hình dạng nến chỉ là kết quả; volume cho biết có bao nhiêu tiền đứng sau kết quả đó.',
      origin: 'Mô hình nến Nhật (Steve Nison) kết hợp với nguyên tắc xác nhận volume của phân tích kỹ thuật phương Tây.',
      example: 'Hai pin bar giống hệt nhau tại hỗ trợ 1.0800 của EURUSD: pin bar thứ nhất volume 0,7 lần MA bị phá sau 2 nến; pin bar thứ hai volume 1,9 lần MA, giá bật 40 pip.',
      mistakes: [
        'Vào lệnh chỉ vì nến "đẹp" mà bỏ qua volume.',
        'Đòi volume lớn cho Inside bar — mô hình nén cần volume nhỏ.',
      ],
      journalFactor: 'Pin bar',
      diagram: {
        candles: buildCandles(104, [
          { c: 103.2, v: 1 }, { c: 102.4, v: 1.1 }, { o: 102.4, c: 102.2, h: 102.6, l: 100.8, v: 0.6 }, { c: 101.2, v: 1.2 }, { c: 100.6, v: 1.1 },
          { o: 100.6, c: 100.9, h: 101.1, l: 98.6, v: 2 }, { c: 102.2, v: 1.5 }, { c: 103.4, v: 1.4 }, { c: 104.2, v: 1.2 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'mark', at: 2, price: 100.4, label: 'Pin yếu', tone: 'muted', below: true },
          { kind: 'mark', at: 5, price: 98.2, label: 'Pin mạnh', tone: 'bull', below: true },
          { kind: 'volumeMark', at: 2, label: 'Dưới MA', tone: 'muted' },
          { kind: 'volumeMark', at: 5, label: 'Trên MA', tone: 'bull' },
        ],
        caption: 'Hai pin bar cùng hình dạng: cây volume yếu bị phá, cây volume lớn tạo đáy thật.',
      },
    },
    {
      id: 'volume-session',
      name: 'Volume theo phiên và theo tin',
      short: 'Session volume',
      summary: 'Volume có nhịp riêng trong ngày: thấp ở phiên Á, tăng ở London, cao nhất khi London và New York chồng nhau và lúc ra tin. Đọc volume phải đặt vào đúng bối cảnh đó.',
      identify: [
        'Phiên Á: volume thấp, giá đi ngang hẹp, tín hiệu volume ít ý nghĩa.',
        'Mở cửa London và New York: volume tăng vọt theo lịch, không phải tín hiệu riêng.',
        'Giờ ra tin đỏ: volume cực lớn trong vài nến, rồi giảm dần.',
        'Gần cuối phiên New York và trước ngày lễ: volume mỏng, giá dễ trôi.',
      ],
      use: [
        'So volume nến hiện tại với cùng giờ các ngày trước, không chỉ với vài nến liền trước.',
        'Volume tăng mạnh trong phiên Á, ngoài giờ tin → bất thường, đáng chú ý.',
        'Cú phá vỡ lúc volume mỏng (cuối phiên, ngày lễ) → nghi ngờ, chờ phiên chính xác nhận.',
      ],
      why: 'Volume tăng theo lịch là do có thêm người tham gia, không phải do có ý đồ mới; chỉ volume lệch khỏi nhịp bình thường mới mang thông tin.',
      origin: 'Quan sát từ hồ sơ volume theo giờ (volume by time of day) mà các bàn giao dịch tổ chức dùng để chia nhỏ lệnh lớn.',
      example: 'Nến M15 lúc 14:00 giờ VN (mở cửa London) có volume gấp đôi nến 13:45 — bình thường. Nhưng nến 10:00 (giữa phiên Á) có volume gấp đôi MA mà không có tin → có tiền lớn hoạt động sớm, chú ý vùng giá đó.',
      mistakes: [
        'Gọi volume lúc mở cửa London là "đột biến".',
        'Vào lệnh theo cú phá vỡ lúc 4–5 giờ sáng (giờ VN) khi thị trường gần như đóng băng.',
      ],
      diagram: {
        candles: buildCandles(100, [
          { c: 100.3, v: 0.4 }, { c: 100.1, v: 0.35 }, { c: 100.4, v: 0.4 }, { c: 100.2, v: 0.3 }, { c: 100.5, v: 0.4 },
          { c: 101.4, v: 1.2 }, { c: 100.8, v: 1 }, { c: 101.8, v: 1.3 }, { c: 101.2, v: 1 },
          { c: 103.2, h: 103.6, l: 101, v: 2.6 }, { c: 102.4, v: 1.6 }, { c: 103, v: 1.3 },
        ], VOLUME_WICK),
        annotations: [
          { kind: 'divider', at: 0, label: 'Phiên Á' },
          { kind: 'divider', at: 5, label: 'London' },
          { kind: 'divider', at: 9, label: 'New York' },
        ],
        caption: 'Volume tăng theo lịch từ phiên Á sang London rồi New York; so sánh trong cùng phiên mới đúng.',
      },
    },
  ],
};
