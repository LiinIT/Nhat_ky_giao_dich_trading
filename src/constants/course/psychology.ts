import type { CourseModule } from '../../types/course';
import { buildCandles } from '../../utils/candleBuilder';

const WICK = 0.6;

export const PSYCHOLOGY_MODULE: CourseModule = {
  id: 'psychology',
  title: 'Quản lý cảm xúc',
  description: 'Nhận diện những cảm xúc làm hỏng lệnh và dựng sẵn quy tắc để cảm xúc không quyết định thay bạn.',
  appLink: { path: '/vent', label: 'Mở Góc trải lòng' },
  concepts: [
    {
      id: 'emotion-fomo',
      name: 'FOMO – Sợ bỏ lỡ',
      short: 'Fear of missing out',
      summary: 'Thấy giá chạy mạnh mà mình chưa có lệnh, bạn sốt ruột nhảy vào đuổi theo, thường đúng ở đỉnh của cú chạy.',
      identify: [
        'Vào lệnh khi nến đã chạy rất xa khỏi vùng, không còn chỗ đặt cắt lỗ hợp lý.',
        'Lý do vào lệnh là "sợ lỡ" chứ không phải một setup trong kế hoạch.',
        'Tự nhủ "lần này khác" và bỏ qua bước chờ giá hồi.',
      ],
      use: [
        'Lỡ thì thôi: thị trường luôn có cơ hội khác. Chờ giá hồi về vùng rồi mới tính.',
        'Chỉ vào khi đặt được cắt lỗ đúng chỗ và R:R từ 1:2 trở lên.',
        'Chọn "FOMO" ở mục Tâm lý khi ghi lệnh để sau này thống kê được.',
      ],
      why: 'Đuổi giá nghĩa là mua sau khi người khác đã mua xong: cắt lỗ xa, R:R kém và dễ dính ngay nhịp hồi sau đó.',
      origin: 'Não người ghét cảm giác bị bỏ lại. Một cây nến xanh dài tạo cảm giác "ai cũng đang kiếm tiền trừ mình", khiến bạn bỏ qua kế hoạch.',
      example: 'Vàng tăng một mạch từ 2000 lên 2020 trong 30 phút. Bạn mua đuổi ở 2020, cắt lỗ 2010. Giá hồi về 2008 chạm cắt lỗ rồi mới tăng tiếp lên 2029. Nếu chờ hồi về 2008 mới mua, cắt lỗ 2002, lệnh đó lời hơn 3R.',
      mistakes: ['Vào lệnh không có cắt lỗ vì "giá đang chạy mạnh".', 'Tăng khối lượng để "bù" cho việc vào muộn.'],
      diagram: {
        candles: buildCandles(2000, [2002, 2001, 2004, 2009, 2015, { c: 2020, h: 2021 }, 2016, 2011, { c: 2008, l: 2007 }, 2012, 2018, 2024, 2029], WICK),
        annotations: [
          { kind: 'mark', at: 5, price: 2021, label: 'Mua đuổi 2020', tone: 'bear' },
          { kind: 'zone', from: 6, to: 9, top: 2012.5, bottom: 2006, label: '', tone: 'muted' },
          { kind: 'mark', at: 8, price: 2007, label: 'Chờ hồi: mua 2008', tone: 'bull', below: true },
        ],
        caption: 'Mua đuổi ở đỉnh cú chạy thì cắt lỗ xa và dễ bị nhịp hồi quét. Chờ giá hồi về vùng mới mua thì cắt lỗ ngắn, lời nhiều hơn.',
      },
    },
    {
      id: 'emotion-revenge',
      name: 'Gỡ lỗ – Revenge trade',
      short: 'Revenge trading',
      summary: 'Vừa thua một lệnh, bạn vào ngay lệnh khác, thường to hơn, để "lấy lại" tiền từ thị trường.',
      identify: [
        'Lệnh mới mở trong vòng 1 giờ sau lệnh thua, không có setup rõ ràng.',
        'Khối lượng lớn hơn bình thường để gỡ cho nhanh.',
        'Cảm giác tức giận, muốn chứng minh mình đúng.',
        'Điểm kỷ luật ở trang Tổng quan bị trừ khi có lệnh mở trong 1 giờ sau lệnh thua.',
      ],
      use: [
        'Sau mỗi lệnh thua: đứng dậy, rời màn hình ít nhất 15–30 phút.',
        'Đặt giới hạn rủi ro ở trang Tài khoản: lỗ tối đa mỗi ngày, số lệnh tối đa, số lệnh thua liên tiếp.',
        'Viết vài dòng vào Góc trải lòng trước khi cho phép mình vào lệnh tiếp.',
      ],
      why: 'Một lệnh thua đúng kế hoạch chỉ mất 1R. Gỡ lỗ biến 1R thành 3–5R trong một buổi và là nguyên nhân cháy tài khoản phổ biến nhất.',
      origin: 'Mất tiền gây cảm giác đau gấp đôi niềm vui khi được cùng số tiền đó. Não muốn xoá cơn đau ngay lập tức nên đẩy bạn vào lệnh tiếp theo.',
      example: 'Thua lệnh vàng 1R lúc 20:00. 20:10 bán ngược lại với khối lượng gấp đôi, không chờ setup → thua thêm 2R. 20:30 gấp ba → tổng cộng mất 6R trong 30 phút, bằng cả tháng lời.',
      mistakes: ['Tự nhủ "chỉ một lệnh nữa thôi".', 'Tắt giới hạn rủi ro trong app khi đang thua.'],
      diagram: {
        candles: buildCandles(2010, [2006, 2009, 2003, 2008, 2001, 2007, 1999, 2005, 1998, 2004], WICK),
        annotations: [
          { kind: 'mark', at: 1, price: 2004.8, label: 'Thua −1R', tone: 'bear', below: true },
          { kind: 'mark', at: 4, price: 1999.8, label: 'Gấp đôi: −2R', tone: 'bear', below: true },
          { kind: 'mark', at: 8, price: 1996.8, label: 'Gấp ba: −3R', tone: 'bear', below: true },
        ],
        caption: 'Giá đi ngang hỗn loạn, mỗi lệnh gỡ lại to hơn lệnh trước: 1R thành 6R chỉ trong 30 phút.',
      },
    },
    {
      id: 'emotion-fear',
      name: 'Sợ hãi & cắt lời sớm',
      short: 'Fear',
      summary: 'Sợ mất phần lời đang có nên đóng lệnh quá sớm, hoặc sợ thua nên không dám vào một setup đúng kế hoạch.',
      identify: [
        'Đóng lệnh ở +0,5R dù mục tiêu là 2R.',
        'Thấy setup chuẩn nhưng chần chừ đến khi giá chạy mất.',
        'Kéo cắt lỗ sát quá mức ngay khi vừa vào lệnh.',
      ],
      use: [
        'Đặt sẵn chốt lời và cắt lỗ khi vào lệnh, rồi để lệnh tự chạy.',
        'Giữ rủi ro nhỏ (0,5–1% mỗi lệnh) để thua lệnh nào cũng không đau.',
        'Ghi MAE/MFE trong Nhật ký để thấy giá thường chạy bao xa sau khi bạn đóng sớm.',
      ],
      why: 'Thắng nhỏ mà thua đủ 1R thì dù thắng nhiều lệnh vẫn lỗ. R:R 1:2 chỉ có tác dụng khi bạn để lệnh chạy tới 2R.',
      origin: 'Khi đang lời, não muốn "chốt cho chắc" để thấy an toàn; khi đang lỗ lại muốn "chờ thêm chút". Đó là lý do người mới hay cắt lời sớm và gồng lỗ lâu.',
      example: 'Mua vàng 2000, cắt lỗ 1990, chốt lời 2020. Giá lên 2005 rồi hồi về 2003 → sợ mất lời nên đóng ở +0,3R. Một giờ sau giá chạm 2020: lệnh đúng setup nhưng chỉ lấy được một phần nhỏ.',
      mistakes: ['Kéo cắt lỗ về hoà vốn quá sớm nên bị quét trước khi giá chạy.', 'Chờ "chắc chắn" mới vào, tức là luôn vào muộn.'],
      diagram: {
        candles: buildCandles(1996, [2000, 2003, 2005, 2003, 2007, 2011, 2009, 2014, 2018, { c: 2019, h: 2020.2 }], WICK),
        annotations: [
          { kind: 'line', price: 2020, from: 1, label: 'Chốt lời 2020', tone: 'bull', dashed: true, labelSide: 'start' },
          { kind: 'line', price: 2000, from: 1, label: 'Vào 2000', tone: 'accent' },
          { kind: 'line', price: 1990, from: 1, label: 'Cắt lỗ 1990', tone: 'bear', dashed: true },
          { kind: 'mark', at: 3, price: 2006, label: 'Đóng sớm +0,3R', tone: 'bear' },
        ],
        caption: 'Sợ mất phần lời nhỏ nên đóng ở 2003; giá vẫn chạy tới chốt lời 2020 như kế hoạch.',
      },
    },
    {
      id: 'emotion-overconfidence',
      name: 'Tự tin quá sau chuỗi thắng',
      short: 'Overconfidence',
      summary: 'Sau vài lệnh thắng liên tiếp, bạn nghĩ mình "đọc được thị trường", tăng khối lượng và bỏ bớt quy tắc.',
      identify: [
        'Tăng khối lượng sau 3–4 lệnh thắng.',
        'Vào lệnh ngoài kế hoạch vì "cảm giác đang tốt".',
        'Bỏ qua bước kiểm tra checklist.',
      ],
      use: [
        'Giữ nguyên rủi ro mỗi lệnh dù đang thắng; chỉ tăng sau khi đã review ít nhất một tháng.',
        'Sau chuỗi thắng, đọc lại checklist trước mỗi lệnh.',
        'Đặt mục tiêu ngày: đạt +3R thì nghỉ.',
      ],
      why: 'Chuỗi thắng thường đến từ điều kiện thị trường thuận lợi, không phải vì bạn giỏi lên đột ngột. Một lệnh thua với khối lượng gấp bốn có thể xoá sạch cả chuỗi.',
      origin: 'Thắng liên tục tạo cảm giác hưng phấn và kiểm soát, khiến bạn đánh giá thấp rủi ro.',
      example: 'Thắng 4 lệnh liền +6R với rủi ro 1%. Lệnh thứ năm tăng rủi ro lên 4% vì "chắc ăn" → thua, mất 4%, gần hết phần lời của cả chuỗi.',
      mistakes: ['Nghĩ chuỗi thắng sẽ kéo dài mãi.', 'Đổi phương pháp liên tục vì thấy mình "đã giỏi".'],
      diagram: {
        candles: buildCandles(2000, [2004, 2008, 2012, 2016, 2020, { c: 2023, h: 2024 }, { c: 2010, l: 2008 }, 2006], WICK),
        annotations: [
          { kind: 'mark', at: 1, price: 1998.5, label: 'Thắng 4 lệnh', tone: 'bull', below: true },
          { kind: 'mark', at: 6, price: 2024.8, label: 'Rủi ro ×4: −4R', tone: 'bear' },
        ],
        caption: 'Bốn lệnh thắng với rủi ro 1% bị xoá gần hết chỉ bằng một lệnh thua rủi ro 4%.',
      },
    },
    {
      id: 'emotion-rules',
      name: 'Quy tắc dừng & thói quen trước lệnh',
      short: 'Circuit breaker',
      summary: 'Đặt sẵn những luật buộc phải dừng khi cảm xúc lên cao, và một thói quen ngắn trước mỗi lệnh để giữ đầu óc tỉnh táo.',
      identify: [
        'Thua 2–3 lệnh liên tiếp trong ngày.',
        'Lỗ trong ngày chạm mức đã đặt (ví dụ −3R).',
        'Tim đập nhanh, muốn vào lệnh ngay, không chờ được.',
        'Mệt, thiếu ngủ hoặc đang có chuyện buồn ngoài đời.',
      ],
      parts: [
        'Giới hạn rủi ro trong app: lỗ tối đa mỗi ngày (R), số lệnh tối đa mỗi ngày, số lệnh thua liên tiếp.',
        'Checklist trước lệnh (tab Quy trình 8 bước).',
        'Góc trải lòng để xả cảm xúc trước khi giao dịch tiếp.',
      ],
      use: [
        'Vào trang Tài khoản đặt 3 giới hạn rủi ro ngay hôm nay; app sẽ cảnh báo khi chạm.',
        'Trước mỗi lệnh: hít sâu 3 lần, đọc checklist, tự hỏi "lệnh này có trong kế hoạch không?".',
        'Chạm luật dừng → tắt nền tảng giao dịch, quay lại vào ngày mai.',
      ],
      why: 'Quyết định lúc cảm xúc lên cao luôn tệ hơn quyết định lúc bình tĩnh. Luật đặt trước là "bạn lúc bình tĩnh" bảo vệ "bạn lúc đang nóng".',
      origin: 'Phi công và bác sĩ phẫu thuật đều dùng checklist và luật dừng vì con người sai nhiều nhất khi căng thẳng. Giao dịch cũng vậy.',
      example: 'Luật: thua 2 lệnh liền hoặc lỗ −2R trong ngày thì nghỉ. Thứ Ba thua 2 lệnh liền lúc 15:00 → tắt máy. Tối đó giá chạy hỗn loạn hai chiều; bạn đã tránh được thêm vài lệnh gỡ lỗ.',
      mistakes: ['Đặt luật nhưng tự cho phép "ngoại lệ hôm nay".', 'Đặt giới hạn quá rộng nên chẳng bao giờ chạm tới.'],
      diagram: {
        candles: buildCandles(2005, [2002, 2006, 2001, 2004, 1999, 2010, 1995, 2012, 1994, 2011], WICK),
        annotations: [
          { kind: 'mark', at: 2, price: 1999.8, label: 'Thua 1', tone: 'bear', below: true },
          { kind: 'mark', at: 4, price: 1995.5, label: 'Thua 2 → dừng', tone: 'bear', below: true },
          { kind: 'zone', from: 5, top: 2013, bottom: 1993, label: 'Đứng ngoài', tone: 'muted' },
        ],
        caption: 'Chạm luật dừng thì nghỉ. Phần giá hỗn loạn phía sau là chỗ những lệnh gỡ lỗ thường thua tiếp.',
      },
    },
  ],
};
