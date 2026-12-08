import type { CourseModule } from '../../types/course';
import { buildCandles } from '../../utils/candleBuilder';

const WICK = 0.6;

export const JOURNALING_MODULE: CourseModule = {
  id: 'journaling',
  title: 'Nhật ký giao dịch',
  description: 'Ghi lại từng lệnh, đo bằng R và review định kỳ để biết mình thắng nhờ đâu, thua vì đâu.',
  appLink: { path: '/journal', label: 'Mở Nhật ký' },
  concepts: [
    {
      id: 'journal-why',
      name: 'Vì sao phải ghi nhật ký',
      short: 'Trading journal',
      quizAnswers: ['Ghi nhật ký', 'Vì sao phải ghi nhật ký', 'Nhật ký giao dịch', 'Trading journal'],
      summary: 'Không ghi lại thì bạn chỉ nhớ lệnh thắng đẹp và quên lệnh thua ngớ ngẩn. Nhật ký biến cảm giác thành con số.',
      identify: [
        'Không trả lời được câu hỏi: setup nào của mình lời nhất?',
        'Lặp lại cùng một lỗi nhiều tuần liền.',
        'Đánh giá bản thân theo tâm trạng của lệnh gần nhất.',
      ],
      use: [
        'Ghi mọi lệnh, kể cả lệnh thua và lệnh ngoài kế hoạch.',
        'Ghi ngay sau khi đóng lệnh, lúc còn nhớ rõ cảm xúc.',
        'Trong app: trang Nhật ký → nút "Ghi lệnh".',
      ],
      why: 'Bạn không thể sửa thứ mình không đo. Sau 30–50 lệnh, nhật ký cho biết chính xác bạn kiếm tiền ở đâu và mất tiền ở đâu.',
      origin: 'Trader ở các quỹ đều phải báo cáo từng lệnh. Nhật ký là phiên bản cá nhân của bản báo cáo đó.',
      example: 'Sau 40 lệnh, nhật ký cho thấy setup Quét → CHoCH thắng +18R, còn các lệnh vào trong phiên Á thua −12R. Chỉ cần bỏ giao dịch phiên Á là kết quả tăng gần gấp đôi.',
      mistakes: ['Chỉ ghi lệnh thắng.', 'Ghi qua loa, thiếu cắt lỗ và lý do vào lệnh.'],
      diagram: {
        candles: buildCandles(5100, [5104, 5109, { c: 5114, h: 5115 }, 5110, 5106, { c: 5102, l: 5101 }, 5105, 5103, 5108], WICK),
        annotations: [
          { kind: 'mark', at: 3, price: 5115, label: 'Thắng +2R: nhớ mãi', tone: 'bull' },
          { kind: 'mark', at: 5, price: 5101, label: 'Thua −1R: quên ngay', tone: 'bear', below: true },
        ],
        caption: 'Trí nhớ giữ lại lệnh thắng và xoá lệnh thua. Nhật ký giữ cả hai, nên bạn thấy được bức tranh thật.',
      },
    },
    {
      id: 'journal-fields',
      name: 'Ghi gì cho mỗi lệnh',
      short: 'Trade log',
      quizAnswers: ['Ghi gì cho mỗi lệnh', 'Trade log'],
      summary: 'Một lệnh trong nhật ký cần đủ: kế hoạch (vào, cắt lỗ, chốt lời), lý do vào lệnh, kết quả theo R và cảm xúc lúc vào.',
      identify: [
        'Trước lệnh: tài sản, khung thời gian, xu hướng khung lớn và khung nhỏ, các yếu tố vào lệnh.',
        'Kế hoạch: giá vào, cắt lỗ, chốt lời → R:R dự kiến.',
        'Kết quả: R đạt được và cách thoát lệnh (chạm chốt lời, cắt lỗ, chốt sớm…).',
        'Tâm lý lúc vào: bình tĩnh, FOMO, sợ hãi, gỡ lỗ…',
      ],
      parts: [
        'Ảnh chụp chart lúc vào lệnh',
        'Checklist các quy tắc đã tuân thủ',
        'MAE / MFE: giá đi ngược / đi thuận tối đa (tính theo R)',
        'Ghi chú: một câu bài học',
      ],
      use: [
        'Ghi kết quả bằng R thay vì tiền để so sánh được giữa các lệnh và các tài khoản.',
        'Chụp ảnh chart có vẽ vùng, giá vào, cắt lỗ và chốt lời.',
        'Viết một câu bài học cho mỗi lệnh, kể cả lệnh thắng.',
      ],
      why: 'R loại bỏ khác biệt về khối lượng: lời 50$ với rủi ro 10$ (+5R) tốt hơn lời 100$ với rủi ro 100$ (+1R).',
      origin: 'Thống kê ở trang Phân tích của app đều tính theo R, nên ghi đúng cắt lỗ và kết quả R là điều kiện để các con số có ý nghĩa.',
      example: 'XAU/USD · M15 · Mua [5100] · Cắt lỗ [5090] · Chốt lời [5120] (1:2) · Yếu tố: quét thanh khoản + CHoCH · Tâm lý: bình tĩnh · Kết quả: chạm chốt lời +2R · Bài học: chờ nến đóng cửa xác nhận giúp không vào sớm.',
      mistakes: ['Không ghi cắt lỗ nên không tính được R.', 'Bỏ trống mục tâm lý nên không thấy cảm xúc nào gây thua.'],
      diagram: {
        candles: buildCandles(5104, [5101, { c: 5097, l: 5094 }, { c: 5101, h: 5102 }, 5104, 5103, 5108, 5113, 5117, { c: 5119, h: 5120.2 }], WICK),
        annotations: [
          { kind: 'line', price: 5120, from: 2, label: 'Chốt lời 5120', tone: 'bull', dashed: true, labelSide: 'start' },
          { kind: 'line', price: 5100, from: 2, label: 'Vào 5100', tone: 'accent' },
          { kind: 'line', price: 5090, from: 2, label: 'Cắt lỗ 5090', tone: 'bear', dashed: true },
          { kind: 'mark', at: 1, price: 5094, label: 'Quét', tone: 'bull', below: true },
        ],
        caption: 'Ảnh chụp chart nên có đủ: lý do vào (quét thanh khoản), giá vào, cắt lỗ và chốt lời. Nhìn lại là hiểu ngay lệnh đó.',
      },
    },
    {
      id: 'journal-review',
      name: 'Review tuần',
      short: 'Weekly review',
      quizAnswers: ['Review tuần', 'Weekly review'],
      summary: 'Mỗi cuối tuần dành 30 phút đọc lại nhật ký: tổng R, tỉ lệ thắng, setup tốt nhất và lỗi lặp lại nhiều nhất.',
      identify: [
        'Tổng R trong tuần và trong tháng.',
        'Tỉ lệ thắng và R trung bình mỗi lệnh (kỳ vọng).',
        'Kết quả theo setup, theo phiên và theo ngày trong tuần.',
        'Các lệnh phá quy tắc và kết quả của chúng.',
      ],
      use: [
        'Mở trang Phân tích: xem thống kê theo R, theo yếu tố vào lệnh và theo khung giờ.',
        'Chọn một lỗi lặp lại nhiều nhất và viết luật để sửa trong tuần tới.',
        'Giữ setup đang lời; giảm hoặc bỏ setup đang lỗ khi đã đủ mẫu (20–30 lệnh).',
      ],
      why: 'Kỳ vọng = tỉ lệ thắng × R thắng trung bình − tỉ lệ thua × R thua trung bình. Kỳ vọng dương thì chỉ cần giữ kỷ luật và lặp lại.',
      origin: 'Review định kỳ giống vận động viên xem lại băng hình trận đấu: không phải để tự trách mà để thấy chỗ cần tập.',
      example: 'Tuần này 10 lệnh: 4 thắng (+2R mỗi lệnh), 6 thua (−1R). Tổng +2R, kỳ vọng +0,2R mỗi lệnh. 4 trong 6 lệnh thua vào lúc 30 phút trước tin → luật tuần sau: không vào lệnh trong 30 phút trước tin đỏ.',
      mistakes: ['Đổi phương pháp sau 5–10 lệnh thua, khi mẫu còn quá nhỏ.', 'Review chỉ để tự trách, không rút ra luật cụ thể.'],
      diagram: {
        unit: 'R',
        candles: buildCandles(0, [2, 1, 0, 2, 1, 3, 2, 1, 3, 2], 0.15),
        annotations: [
          { kind: 'line', price: 0, label: 'Đầu tuần 0R', tone: 'muted', dashed: true },
          { kind: 'mark', at: 9, price: 3.25, label: '+2R', tone: 'bull' },
        ],
        caption: 'Đường vốn theo R của 10 lệnh: mỗi nến là một lệnh (xanh +2R, đỏ −1R). Thua nhiều hơn thắng vẫn kết thúc tuần +2R.',
      },
    },
    {
      id: 'journal-mistakes',
      name: 'Gắn nhãn lỗi và sửa từng lỗi',
      short: 'Mistake tracking',
      quizAnswers: ['Gắn nhãn lỗi', 'Gắn nhãn lỗi và sửa từng lỗi', 'Mistake tracking'],
      summary: 'Đặt tên cho từng lỗi (FOMO, không cắt lỗ, gỡ lỗ, vào ngoài giờ…), đếm xem lỗi nào tốn nhiều R nhất, rồi sửa từng lỗi một.',
      identify: [
        'Lệnh không theo setup chuẩn.',
        'Lệnh không đặt cắt lỗ hoặc dời cắt lỗ ra xa hơn.',
        'Lệnh thua lớn hơn 1R.',
        'Lệnh mở ngay sau một lệnh thua.',
      ],
      parts: [
        'Điểm kỷ luật (trang Tổng quan) tính từ 20 lệnh gần nhất: tuân thủ checklist, tỉ lệ setup chuẩn, có đặt cắt lỗ, thua không quá 1R, không gỡ lỗ trong 1 giờ, không vượt số lệnh mỗi ngày.',
      ],
      use: [
        'Khi ghi lệnh: bỏ chọn "Setup chuẩn" nếu lệnh ngoài kế hoạch và đánh dấu checklist đúng sự thật.',
        'Theo dõi Điểm kỷ luật ở trang Tổng quan mỗi tuần.',
        'Mỗi tháng chỉ tập trung sửa 1 lỗi; khi lỗi đó gần như biến mất mới chuyển sang lỗi tiếp theo.',
      ],
      why: 'Bỏ được lỗi đắt nhất thường hiệu quả hơn tìm thêm setup mới. Một lỗi tốn −10R mỗi tháng mà bỏ được thì bằng thêm 5 lệnh thắng 2R.',
      origin: 'Lỗi giao dịch lặp lại theo thói quen. Gọi đúng tên giúp bạn nhận ra nó ngay lúc đang xảy ra.',
      example: 'Tháng 3: 8 lệnh FOMO tổng −9R, 3 lệnh gỡ lỗ −7R. Tháng 4 chỉ tập trung bỏ FOMO bằng luật "chỉ vào khi giá hồi về vùng" → còn 1 lệnh FOMO, kết quả tháng tăng từ +2R lên +10R.',
      mistakes: ['Cố sửa mọi lỗi cùng lúc.', 'Ghi sai sự thật (đánh dấu đã theo checklist dù không) nên số liệu vô nghĩa.'],
      diagram: {
        candles: buildCandles(5100, [5106, 5112, { c: 5116, h: 5117 }, 5111, 5107, { c: 5104, l: 5103 }, 5109, 5114, 5119], WICK),
        annotations: [
          { kind: 'mark', at: 3, price: 5117, label: 'Lỗi FOMO: −1R', tone: 'bear' },
          { kind: 'mark', at: 6, price: 5103, label: 'Đúng setup: +2R', tone: 'bull', below: true },
        ],
        caption: 'Cùng một nhịp giá: lệnh mua đuổi ở đỉnh được gắn nhãn "FOMO", lệnh chờ hồi về vùng là "đúng setup". Cuối tháng đếm xem mỗi nhãn tốn bao nhiêu R.',
      },
    },
  ],
};
