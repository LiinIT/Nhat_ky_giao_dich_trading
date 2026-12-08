import type { CourseModule } from '../../types/course';
import { buildCandles, type CandleStep } from '../../utils/candleBuilder';

const CALENDAR_WICK = 0.6;
const CALENDAR_BEFORE: CandleStep[] = [5088, 5091, 5090, 5094, 5097, 5099, 5100, 5099.5, 5100.5, 5100];
const CALENDAR_SPIKE: CandleStep = { o: 5100, c: 5111, h: 5113, l: 5092 };
/** 07:00 → 24:00 giờ VN, nến M30: phiên Á hẹp, London mở rộng, tin Mỹ và mở cửa chứng khoán lớn nhất. */
const TRADING_DAY_M30: CandleStep[] = [
  5100.6, 5100.2, 5101, 5100.5, 5101.2, 5100.7, 5101.4, 5100.9, 5101.5, 5101, 5101.6, 5101.1, 5101.5, 5101.2,
  { c: 5097.5, l: 5096 }, 5100, 5104, 5103, 5107, 5106, 5109, 5108, 5110, 5109, 5110.5,
  { c: 5118, h: 5120, l: 5106 }, 5114, { c: 5122, l: 5112 }, 5119, 5123, 5121, 5124, 5123, 5124.5,
];

export const NEWS_MODULE: CourseModule = {
  id: 'news',
  title: 'Tin tức',
  description: 'Nhận diện tin kinh tế quan trọng, hiểu vì sao giá phản ứng và cách đưa tin tức vào kế hoạch giao dịch.',
  appLink: { path: '/news', label: 'Mở lịch tin kinh tế' },
  concepts: [
    {
      id: 'news-calendar',
      name: 'Đọc lịch kinh tế',
      short: 'Economic calendar',
      summary: 'Thời gian biểu các tin có thể làm giá chạy mạnh. Mỗi dòng cho biết: mấy giờ ra, tin của đồng tiền nào, mạnh hay yếu, và con số thị trường đang chờ.',
      identify: [
        'Giờ: lúc tin ra. Tin Mỹ thường 8:30 sáng New York = 19:30 giờ VN (mùa hè Mỹ) hoặc 20:30 (mùa đông).',
        'Tiền tệ: tin của nước nào. Tin USD tác động lên mọi cặp có USD, vàng (XAU/USD) và Nasdaq.',
        'Tác động Cao (đỏ): giá có thể chạy vài chục giá trong vài phút. Trung bình (cam): chú ý nếu đúng đồng tiền bạn giao dịch. Thấp (vàng): gần như bỏ qua.',
        'Previous = số kỳ trước. Forecast = số thị trường đang chờ. Actual = số thật, chỉ có khi tin ra.',
      ],
      parts: [
        'Giờ: 19:30, thứ Tư',
        'Tiền tệ: USD',
        'Tác động: Cao (đỏ)',
        'Tin: CPI m/m (lạm phát tháng)',
        'Previous 0,2% · Forecast 0,3% · Actual 0,5% → lạm phát cao hơn chờ đợi',
      ],
      use: [
        'Sáng thứ Hai: lọc các tin tác động Cao trong tuần, ghi ra ngày và giờ.',
        'Mỗi sáng: xem hôm nay có tin Cao không và ra lúc mấy giờ.',
        '30 phút trước tin Cao: không mở lệnh mới; lệnh đang lời thì chốt bớt hoặc dời cắt lỗ về hoà vốn.',
        'Sau tin 15–30 phút: chờ giá ổn định, spread thu hẹp rồi mới tìm điểm vào.',
        'Trang Tin tức của app có sẵn bộ lọc, đếm ngược và kịch bản cho vàng / Nasdaq.',
      ],
      why: 'Đúng giờ tin Cao, giá có thể chạy trong 1 phút bằng cả buổi bình thường, spread giãn rộng và lệnh dễ bị trượt giá. Biết lịch trước thì bạn chủ động né hoặc chuẩn bị, thay vì bị bất ngờ.',
      origin: 'Quỹ và ngân hàng điều chỉnh vị thế theo số liệu kinh tế (lạm phát, việc làm, lãi suất). Họ chờ số liệu ra mới hành động, nên trước tin giá đi ngang, còn đúng giờ tin thì lệnh lớn đổ vào cùng lúc.',
      example: 'Thứ Sáu đầu tháng có NFP lúc 19:30 (giờ VN, mùa hè). 19:00 bạn đang có lệnh mua vàng lời 1R → chốt một nửa và dời cắt lỗ về hoà vốn. 19:30 giá giật mạnh nhưng lệnh đã an toàn. Sau 15–30 phút giá ổn định mới tìm điểm vào mới.',
      mistakes: [
        'Chỉ nhìn tin đỏ mà bỏ qua tin cam của chính đồng tiền đang giao dịch.',
        'Quên đổi giờ mùa hè / mùa đông nên vào lệnh đúng lúc tin ra.',
        'Vào lệnh ngay khi tin vừa ra, lúc spread còn giãn rộng.',
      ],
      journalFactor: 'Tin tức kinh tế',
      timeWindows: [
        { label: 'Mở cửa Tokyo (phiên Á)', summer: '07:00', winter: '07:00', note: 'Biến động thấp, đi ngang hẹp; tạo đỉnh/đáy cho phiên sau quét.' },
        { label: 'Mở cửa London', summer: '14:00', winter: '15:00', note: 'Biến động tăng vọt, hay quét đỉnh/đáy phiên Á rồi mới chạy.' },
        { label: 'Chồng phiên London – New York', summer: '19:00–23:00', winter: '20:00–24:00', note: 'Thanh khoản cao nhất ngày, giá chạy xa nhất.' },
        { label: 'Tin Mỹ 8:30 (NFP, CPI, bán lẻ…)', summer: '19:30', winter: '20:30', note: 'Mốc mạnh nhất ngày khi có tin đỏ.' },
        { label: 'Mở cửa chứng khoán Mỹ', summer: '20:30', winter: '21:30', note: 'Nasdaq, US30 giật mạnh 15–30 phút đầu.' },
        { label: 'Tin Mỹ 10:00 (ISM, JOLTS…)', summer: '21:00', winter: '22:00', note: 'Đợt biến động thứ hai của phiên Mỹ.' },
        { label: 'FOMC (8 lần/năm)', summer: '01:00', winter: '02:00', note: 'Rạng sáng hôm sau; họp báo 30 phút sau đó, giá có thể đảo chiều nhiều lần.' },
      ],
      slides: [
        {
          title: '19:00 – Trước tin',
          candles: buildCandles(5084, CALENDAR_BEFORE, CALENDAR_WICK),
          annotations: [
            { kind: 'line', price: 5090, from: 1, label: 'Vào 5090 → cắt lỗ mới', tone: 'accent' },
            { kind: 'line', price: 5080, from: 1, label: 'Cắt lỗ cũ 5080', tone: 'bear', dashed: true },
            { kind: 'mark', at: 7, price: 5101, label: '+1R', tone: 'bull' },
          ],
          caption: 'Còn 30 phút đến NFP, lệnh mua vàng đang lời 1R. Không mở lệnh mới; chốt một nửa và dời cắt lỗ từ [5080] lên hoà vốn [5090].',
        },
        {
          title: '19:30 – Tin ra',
          candles: buildCandles(5084, [...CALENDAR_BEFORE, CALENDAR_SPIKE, 5109, 5112], CALENDAR_WICK),
          annotations: [
            { kind: 'divider', at: 10, label: 'NFP 19:30' },
            { kind: 'line', price: 5090, from: 4, label: 'Cắt lỗ hoà vốn 5090', tone: 'accent', dashed: true, labelSide: 'start' },
            { kind: 'callout', at: 10, price: 5092, label: 'Giật 5092', tone: 'bear', side: 'right' },
          ],
          caption: 'Nến tin giật xuống [5092] rồi bật lên [5113] chỉ trong vài phút. Cắt lỗ đã ở hoà vốn nên giá đi hướng nào bạn cũng không lỗ.',
        },
        {
          title: 'Sau tin – Chờ ổn định',
          candles: buildCandles(5084, [...CALENDAR_BEFORE, CALENDAR_SPIKE, 5109, 5112, 5108, 5109.5, 5107.5, 5109, 5112, 5115, 5118], CALENDAR_WICK),
          annotations: [
            { kind: 'divider', at: 10, label: 'NFP' },
            { kind: 'zone', from: 13, to: 16, top: 5112.6, bottom: 5106, label: 'Chờ 15–30 phút', tone: 'muted' },
            { kind: 'mark', at: 17, price: 5108.4, label: 'Vào lại', tone: 'bull', below: true },
          ],
          caption: 'Sau 15–30 phút giá đi ngang lại, spread thu hẹp. Lúc này mới tìm điểm vào mới theo hướng số liệu.',
        },
        {
          title: 'Một ngày giao dịch',
          candles: buildCandles(5100, TRADING_DAY_M30, CALENDAR_WICK),
          annotations: [
            { kind: 'divider', at: 0, label: 'Á 07:00' },
            { kind: 'divider', at: 14, label: 'London 14:00' },
            { kind: 'divider', at: 25, label: 'Tin Mỹ 19:30' },
            { kind: 'zone', from: 0, to: 13, top: 5102.2, bottom: 5099.4, label: '', tone: 'muted' },
            { kind: 'mark', at: 14, price: 5096, label: 'Quét đáy Á', tone: 'bear', below: true },
          ],
          caption: 'Nến M30, giờ VN mùa hè: phiên Á đi ngang hẹp; London mở cửa quét đáy phiên Á rồi chạy; tin Mỹ 19:30 và mở cửa chứng khoán 20:30 cho những cây nến lớn nhất ngày.',
        },
      ],
    },
    {
      id: 'news-surprise',
      name: 'Kỳ vọng và thực tế',
      short: 'Surprise',
      summary: 'Giá phản ứng với độ lệch giữa Actual và Forecast, không phải với việc số liệu "tốt" hay "xấu".',
      identify: [
        'Actual lệch xa Forecast → phản ứng mạnh.',
        'Actual sát Forecast → giá thường giật hai chiều rồi quay về xu hướng cũ.',
        'Số kỳ trước bị điều chỉnh (revision) cũng có thể đổi hướng phản ứng.',
        'Thị trường đã định giá trước: giá chạy trước tin, ra đúng kỳ vọng thì đảo chiều ("mua tin đồn, bán sự thật").',
      ],
      use: [
        'Trước tin: viết sẵn kịch bản "cao hơn dự báo" và "thấp hơn dự báo" cho tài sản bạn giao dịch.',
        'Sau tin: so Actual với Forecast trước khi nhìn nến, để biết cú chạy có cơ sở hay chỉ là nhiễu.',
      ],
      why: 'Kỳ vọng đã nằm sẵn trong giá; chỉ phần bất ngờ mới buộc thị trường định giá lại.',
      origin: 'Tổ chức xây vị thế theo Forecast từ trước, phần lệch mới tạo ra dòng lệnh mới.',
      example: 'CPI dự báo 3,1%, ra 3,4% → USD tăng mạnh, vàng giảm. Nếu ra 3,1% đúng dự báo, vàng có thể giật 5 giá hai chiều rồi đi tiếp xu hướng cũ.',
      mistakes: [
        'Nghĩ "số liệu tốt thì USD tăng" mà không so với dự báo.',
        'Bỏ qua việc thị trường đã chạy trước tin cả tuần.',
      ],
      journalFactor: 'Trước / sau tin',
      diagram: {
        candles: buildCandles(100, [101, 102, 102.8, 103.6, 104.2, 104.8, { c: 105, h: 106.4, l: 104.6 }, 103.2, 102, 101.2, 100.4, 99.8]),
        annotations: [
          { kind: 'segment', from: 0, fromPrice: 100, to: 5, toPrice: 104.8, label: 'Chạy trước tin', tone: 'bull' },
          { kind: 'divider', at: 6, label: 'Ra đúng kỳ vọng' },
          { kind: 'mark', at: 9, price: 100, label: 'Bán sự thật', tone: 'bear', below: true },
        ],
        caption: 'Giá đã chạy trước theo kỳ vọng; tin ra đúng dự báo nên phe mua chốt lời và giá đảo chiều.',
      },
    },
    {
      id: 'news-nfp',
      name: 'NFP và thị trường lao động',
      short: 'Non-Farm Payrolls',
      summary: 'Báo cáo việc làm Mỹ, ra thứ Sáu đầu tháng lúc 8:30 New York, gồm số việc làm mới, tỷ lệ thất nghiệp và tiền lương.',
      identify: [
        'NFP cao hơn dự báo → lao động mạnh → Fed khó cắt lãi → USD tăng, vàng giảm.',
        'Tỷ lệ thất nghiệp tăng → ngược lại: USD yếu, vàng tăng.',
        'Tiền lương theo giờ (Average Hourly Earnings) là phần lạm phát của báo cáo, nhiều khi quan trọng hơn số việc làm.',
        'Ba con số có thể trái chiều nhau → nến đầu giật hai chiều.',
      ],
      parts: ['Non-Farm Payrolls (số việc làm)', 'Unemployment Rate (tỷ lệ thất nghiệp)', 'Average Hourly Earnings (lương)'],
      use: [
        'Không giữ lệnh có cắt lỗ hẹp qua giờ NFP.',
        'Chờ 15–30 phút sau tin, để nến M15 đầu tiên đóng cửa rồi mới tìm setup.',
        'Đỉnh/đáy của nến tin là thanh khoản cho phiên New York.',
      ],
      why: 'Việc làm là một trong hai nhiệm vụ của Fed, nên NFP thay đổi kỳ vọng lãi suất ngay lập tức.',
      origin: 'Cục Thống kê Lao động Mỹ (BLS) công bố; các tổ chức tái cân bằng vị thế USD và trái phiếu theo số này.',
      example: 'NFP dự báo 180K, ra 260K, thất nghiệp giảm. Vàng rơi 25 giá trong 5 phút, hồi 50% rồi tiếp tục giảm trong phiên New York.',
      mistakes: [
        'Vào lệnh ngay giây đầu theo con số tiêu đề, bị quét khi phần lương trái chiều.',
        'Coi mọi tháng NFP đều mạnh như nhau, bỏ qua bối cảnh Fed đang lo lạm phát hay lo suy thoái.',
      ],
      journalFactor: 'Tin NFP',
      diagram: {
        candles: buildCandles(110, [110.4, 110.1, 110.5, 110.3, { c: 104, h: 111.8, l: 103.2 }, 106.6, 105.2, 104.4, 103, 101.8, 102.4, 100.6]),
        annotations: [
          { kind: 'divider', at: 4, label: 'NFP 19:30' },
          { kind: 'line', price: 107.5, from: 4, to: 8, label: '50% nến tin', tone: 'accent', dashed: true },
          { kind: 'mark', at: 11, price: 100, label: 'Hướng thật', tone: 'bear', below: true },
        ],
        caption: 'Vàng khi NFP mạnh hơn dự báo: râu giật lên quét đỉnh, rồi hướng giảm thật xuất hiện sau nhịp hồi.',
      },
    },
    {
      id: 'news-cpi',
      name: 'CPI và lạm phát',
      short: 'CPI / PCE',
      summary: 'Chỉ số giá tiêu dùng (CPI) và PCE đo lạm phát; lạm phát cao hơn dự báo kéo kỳ vọng lãi suất lên.',
      identify: [
        'Thị trường nhìn Core CPI (bỏ thực phẩm, năng lượng) nhiều hơn CPI tổng.',
        'Có hai cách đo: so với tháng trước (m/m) và so với cùng kỳ năm trước (y/y); bất ngờ ở m/m thường gây phản ứng mạnh hơn.',
        'CPI cao → lợi suất trái phiếu tăng → USD tăng, vàng và Nasdaq giảm.',
        'PCE là thước đo Fed ưu tiên, thường ra cuối tháng; PPI (giá sản xuất) là tín hiệu sớm.',
      ],
      use: [
        'Ngày CPI: giảm khối lượng hoặc đứng ngoài trước tin.',
        'Sau tin: nếu cả USD, lợi suất và vàng cùng xác nhận một hướng thì xu hướng trong ngày đáng tin hơn.',
      ],
      why: 'Lạm phát quyết định Fed tăng hay giảm lãi suất; lãi suất quyết định giá của tiền.',
      origin: 'Tổ chức định giá lại trái phiếu ngay khi CPI ra, kéo theo USD, vàng và cổ phiếu.',
      example: 'Core CPI m/m dự báo 0,3%, ra 0,2% → lợi suất 10 năm giảm mạnh, Nasdaq tăng 1,5% trong phiên, vàng phá đỉnh tuần.',
      mistakes: [
        'Chỉ đọc CPI tổng mà bỏ qua Core CPI.',
        'Đọc nhầm m/m với y/y nên hiểu sai mức bất ngờ.',
      ],
      journalFactor: 'Tin CPI',
      diagram: {
        candles: buildCandles(100, [99.6, 100.1, 99.8, 100.2, 99.9, { c: 103.8, h: 104.2, l: 98.6 }, 103.2, 104.5, 104, 105.4, 106, 107]),
        annotations: [
          { kind: 'divider', at: 5, label: 'CPI thấp hơn dự báo' },
          { kind: 'mark', at: 5, price: 98.6, label: 'Quét đáy', tone: 'bull', below: true },
          { kind: 'segment', from: 6, fromPrice: 102.4, to: 11, toPrice: 106.4, label: 'Nasdaq xu hướng trong ngày', tone: 'bull' },
        ],
        caption: 'Nasdaq khi CPI thấp hơn dự báo: quét đáy trong giây đầu rồi tăng thành xu hướng cả phiên.',
      },
    },
    {
      id: 'news-fomc',
      name: 'FOMC và lãi suất',
      short: 'FOMC',
      summary: 'Quyết định lãi suất của Fed lúc 14:00 New York (1:00 hoặc 2:00 sáng giờ VN), họp báo 30 phút sau.',
      identify: [
        'Quyết định lãi suất thường đã được dự báo trước; bất ngờ nằm ở thông cáo, dot plot và họp báo.',
        'Dot plot (4 kỳ/năm): dự báo lãi suất của từng thành viên Fed.',
        'Giọng "diều hâu" (hawkish: lo lạm phát, giữ lãi cao) → USD tăng; "bồ câu" (dovish: sẵn sàng cắt lãi) → USD giảm.',
        'Phản ứng ban đầu lúc 14:00 hay bị đảo ngược trong họp báo lúc 14:30.',
      ],
      use: [
        'Đóng hoặc thu nhỏ lệnh trước 14:00 New York.',
        'Không giao dịch trong khoảng 14:00–15:00; ngày hôm sau dùng đỉnh/đáy đêm FOMC làm thanh khoản.',
      ],
      why: 'Lãi suất Fed là mức giá gốc của USD; mọi tài sản định giá bằng USD đều phải điều chỉnh theo.',
      origin: 'Ủy ban Thị trường Mở Liên bang (FOMC) họp 8 lần/năm; ngân hàng trung ương khác (ECB, BoE, BoJ) có lịch riêng.',
      example: 'Fed giữ lãi như dự báo, vàng giật lên 15 giá lúc 14:00. Trong họp báo, chủ tịch Fed nói "chưa vội cắt lãi" → vàng đảo chiều giảm 30 giá.',
      mistakes: [
        'Vào lệnh theo nến 14:00 rồi bị họp báo đảo ngược.',
        'Thức khuya giao dịch FOMC khi mệt, phá kỷ luật.',
      ],
      journalFactor: 'FOMC / lãi suất',
      diagram: {
        candles: buildCandles(100, [100.3, 100, 100.2, { c: 103.5, h: 104.2, l: 99.8 }, 103, 102.6, { c: 99, h: 103.4, l: 98.2 }, 97.6, 98.2, 96.8, 96, 95.2]),
        annotations: [
          { kind: 'divider', at: 3, label: '14:00 quyết định' },
          { kind: 'divider', at: 6, label: '14:30 họp báo' },
          { kind: 'mark', at: 11, price: 94.5, label: 'Đảo chiều', tone: 'bear', below: true },
        ],
        caption: 'Phản ứng lúc công bố quyết định bị họp báo đảo ngược — lý do không nên vào lệnh theo nến đầu.',
      },
    },
    {
      id: 'news-tier2',
      name: 'Tin hạng 2',
      short: 'GDP, PMI, Retail Sales, Claims',
      summary: 'GDP, PMI/ISM, doanh số bán lẻ và đơn trợ cấp thất nghiệp: thường ít mạnh hơn NFP/CPI nhưng có thể đổi hướng ngày giao dịch.',
      identify: [
        'Initial Jobless Claims: thứ Năm hằng tuần, 8:30 New York; số tăng = lao động yếu đi.',
        'ISM / PMI: trên 50 = mở rộng, dưới 50 = thu hẹp; ISM ra 10:00 New York.',
        'Retail Sales: chi tiêu tiêu dùng, chiếm phần lớn kinh tế Mỹ.',
        'GDP sơ bộ (Advance) gây phản ứng mạnh hơn các bản điều chỉnh sau.',
      ],
      use: [
        'Trong tuần không có tin đỏ, tin hạng 2 là chất xúc tác chính cho phiên New York.',
        'Nhiều tin hạng 2 cùng chiều trong một tuần → củng cố bias tuần.',
      ],
      why: 'Các số liệu này cập nhật bức tranh tăng trưởng và việc làm giữa hai kỳ NFP/CPI.',
      origin: 'Thị trường dùng chúng để điều chỉnh dần kỳ vọng về quyết định FOMC tiếp theo.',
      example: 'ISM dịch vụ dự báo 52, ra 48,5 (dưới 50) → USD yếu, vàng tăng 12 giá lúc 21:00 giờ VN.',
      mistakes: [
        'Coi tin hạng 2 là "không quan trọng" rồi để cắt lỗ sát.',
        'Quên rằng ISM ra 10:00 New York, khác giờ 8:30 của đa số tin.',
      ],
      journalFactor: 'Tin tức kinh tế',
      diagram: {
        candles: buildCandles(100, [100.5, 101, 100.6, 101.2, 100.9, { c: 98.6, h: 101.4, l: 98 }, 99, 98.4, 97.8, 98.2, 97.4]),
        annotations: [
          { kind: 'divider', at: 5, label: 'ISM 21:00' },
          { kind: 'line', price: 99.8, from: 0, to: 5, label: 'Đáy phiên', tone: 'muted', dashed: true },
          { kind: 'mark', at: 10, price: 96.8, label: 'Đổi hướng ngày', tone: 'bear', below: true },
        ],
        caption: 'Tin hạng 2 bất ngờ phá đáy phiên và đổi hướng cả buổi giao dịch.',
      },
    },
    {
      id: 'news-asset-reaction',
      name: 'Phản ứng theo tài sản',
      short: 'USD, vàng, chỉ số, JPY',
      summary: 'Cùng một tin, mỗi tài sản phản ứng khác nhau; chìa khoá là lợi suất trái phiếu Mỹ và chỉ số USD (DXY).',
      identify: [
        'USD mạnh lên (DXY tăng) → EURUSD, GBPUSD, vàng thường giảm.',
        'Lợi suất tăng → vàng (không trả lãi) và cổ phiếu công nghệ (Nasdaq) chịu áp lực.',
        'USDJPY bám rất sát lợi suất Mỹ 10 năm.',
        'Khi hoảng loạn (risk-off), vàng, JPY và CHF có thể tăng cùng USD.',
      ],
      use: [
        'Mở song song DXY và lợi suất 10 năm (US10Y) khi ra tin để xác nhận hướng.',
        'Chọn tài sản phản ứng rõ nhất với loại tin: lạm phát → vàng, Nasdaq; lao động → USD; lãi suất → tất cả.',
      ],
      why: 'Tin kinh tế Mỹ thay đổi kỳ vọng lãi suất → lợi suất → giá trị USD → mọi tài sản định giá bằng USD.',
      origin: 'Dòng tiền tổ chức luân chuyển giữa trái phiếu, USD, vàng và cổ phiếu theo lãi suất thực.',
      example: 'NFP mạnh: DXY +0,6%, US10Y +8 điểm cơ bản, vàng −1,2%, Nasdaq −0,9%, USDJPY +1 yên.',
      mistakes: [
        'Mua vàng và mua EURUSD cùng lúc, tưởng là hai lệnh khác nhau trong khi cả hai đều là bán USD — rủi ro nhân đôi.',
        'Bỏ qua lợi suất, chỉ nhìn chart vàng.',
      ],
      journalFactor: 'Tương quan vàng – USD',
      diagram: {
        candles: buildCandles(100, [100.4, 100.2, 100.6, { c: 97, h: 100.9, l: 96.4 }, 97.6, 96.8, 96, 96.5, 95.4]),
        annotations: [
          { kind: 'divider', at: 3, label: 'Lợi suất tăng' },
          { kind: 'segment', from: 3, fromPrice: 98, to: 8, toPrice: 95, label: 'Vàng giảm theo', tone: 'bear' },
        ],
        caption: 'Vàng giảm khi lợi suất trái phiếu Mỹ và USD cùng tăng sau tin.',
      },
    },
    {
      id: 'news-candle-structure',
      name: 'Cấu trúc nến khi ra tin',
      short: 'Spike → hồi → hướng thật',
      summary: 'Nến tin thường đi qua 3 nhịp: cú giật (spike) quét thanh khoản, nhịp hồi, rồi hướng thật khi thị trường đã tiêu hoá số liệu.',
      identify: [
        'Spike: nến rất dài trong 1–5 phút đầu, hay quét đỉnh/đáy gần nhất.',
        'Hồi: giá quay lại 50% nến tin hoặc lấp một phần khoảng trống.',
        'Hướng thật: cấu trúc M5/M15 phá đỉnh/đáy theo hướng phù hợp với độ lệch số liệu.',
        'Nếu giá xuyên qua cả nến tin theo chiều ngược lại → phản ứng ban đầu đã thất bại.',
      ],
      use: [
        'Đánh dấu đỉnh, đáy và 50% của nến tin M5.',
        'Chờ quét + MSS (dịch chuyển cấu trúc) hoặc hồi về 50% có phản ứng, rồi mới vào.',
      ],
      why: 'Giây đầu là lúc thuật toán và lệnh cắt lỗ chạy; dòng tiền có định hướng chỉ xuất hiện sau đó.',
      origin: 'Lệnh chờ và cắt lỗ dồn quanh đỉnh/đáy trước tin bị kích hoạt hàng loạt trong cú spike.',
      example: 'CPI ra, vàng M5 giật xuống 12 giá (quét đáy phiên Á) rồi bật lên. 15 phút sau MSS tăng, giá tăng 30 giá theo hướng số liệu yếu.',
      mistakes: [
        'Đuổi theo nến spike, vào ở đúng đỉnh/đáy của nó.',
        'Đặt cắt lỗ trong vùng nến tin, bị quét trong nhịp hồi.',
      ],
      journalFactor: 'Trước / sau tin',
      diagram: {
        candles: buildCandles(100, [100.3, 100, 100.4, { c: 97.2, h: 100.6, l: 96 }, 98.6, 99.4, 98.8, 100.6, 101.8, 101.2, 103, 104]),
        annotations: [
          { kind: 'divider', at: 3, label: 'Ra tin' },
          { kind: 'mark', at: 3, price: 96, label: '1. Spike', tone: 'bear', below: true },
          { kind: 'line', price: 98.3, from: 3, to: 7, label: '2. Hồi 50%', tone: 'accent', dashed: true },
          { kind: 'mark', at: 11, price: 105, label: '3. Hướng thật', tone: 'bull' },
        ],
        caption: 'Ba nhịp quen thuộc của nến tin: spike quét thanh khoản, hồi, rồi hướng thật.',
      },
    },
    {
      id: 'news-playbook',
      name: 'Ba cách xử lý tin',
      short: 'News playbook',
      summary: 'Có ba lựa chọn khi có tin đỏ: đứng ngoài, vào sau tin, hoặc vào trước/đúng lúc tin (straddle). Với trader nhỏ lẻ, hai cách đầu an toàn hơn nhiều.',
      identify: [
        'Đứng ngoài: không mở lệnh từ 30 phút trước đến 15–30 phút sau tin.',
        'Vào sau tin: chờ cấu trúc rõ: quét + MSS (dịch chuyển cấu trúc) hoặc hồi 50%, rồi giao dịch như bình thường.',
        'Straddle: đặt lệnh chờ hai đầu trước tin — dễ bị trượt giá và khớp cả hai đầu.',
        'Giữ lệnh qua tin: chỉ khi lệnh đã lời và cắt lỗ đã dời về hoà vốn.',
      ],
      use: [
        'Ghi rõ trong kế hoạch ngày: tin nào, cách xử lý nào.',
        'Chọn yếu tố "Trước / sau tin" trong nhật ký để trang Phân tích cho biết cách nào hợp với bạn.',
      ],
      why: 'Không có kế hoạch cho tin là để cảm xúc quyết định đúng lúc thị trường biến động nhất.',
      origin: 'Tổ chức có hạ tầng tốc độ cao; nhỏ lẻ chỉ có lợi thế ở sự kiên nhẫn chờ sau tin.',
      example: 'Thứ Tư có CPI 19:30. Kế hoạch: đóng lệnh trước 19:00, không giao dịch đến 20:00, sau đó tìm quét + MSS trên M5 theo hướng số liệu.',
      mistakes: [
        'Straddle với cắt lỗ hẹp: trượt giá làm lỗ lớn hơn dự tính.',
        'Đổi kế hoạch phút cuối vì "cảm thấy" tin sẽ tốt.',
      ],
      journalFactor: 'Trước / sau tin',
      diagram: {
        candles: buildCandles(100, [100.2, 100, 100.3, 100.1, { c: 102.8, h: 103.6, l: 98.4 }, 101.4, 100.6, 101.2, 102.6, 103.8, 104.6]),
        annotations: [
          { kind: 'zone', from: 0, to: 3, top: 101, bottom: 99.2, label: 'Đứng ngoài', tone: 'muted' },
          { kind: 'divider', at: 4, label: 'Ra tin' },
          { kind: 'mark', at: 6, price: 99.6, label: 'Vào sau tin', tone: 'bull', below: true },
        ],
        caption: 'Đứng ngoài trước tin, chờ giá hồi và có cấu trúc rồi mới vào.',
      },
    },
    {
      id: 'news-risk',
      name: 'Quản trị rủi ro quanh tin',
      short: 'Spread & slippage',
      summary: 'Khi ra tin, spread giãn rộng và lệnh có thể khớp xa giá đặt (trượt giá); rủi ro thật lớn hơn khoảng cắt lỗ trên chart.',
      identify: [
        'Spread vàng có thể từ 0,2 lên 1–3 giá trong vài giây quanh tin đỏ.',
        'Lệnh dừng lỗ (stop) khớp ở giá thị trường kế tiếp, không đảm bảo đúng giá đặt.',
        'Thanh khoản mỏng ngay trước tin làm giá nhảy cóc.',
        'Lệnh chờ sát giá dễ bị kích hoạt bởi spread chứ không phải bởi giá thật.',
      ],
      use: [
        'Giảm khối lượng 50% hoặc hơn nếu buộc phải giao dịch gần tin.',
        'Dời cắt lỗ về hoà vốn hoặc chốt một phần trước tin nếu đang có lời.',
        'Huỷ lệnh chờ nằm gần giá trước tin đỏ.',
      ],
      why: 'Một lần trượt giá lớn có thể xoá lợi nhuận nhiều lệnh và phá quy tắc rủi ro 1%.',
      origin: 'Nhà cung cấp thanh khoản rút báo giá trước tin để tránh rủi ro, làm spread giãn.',
      example: 'Lệnh mua vàng cắt lỗ 3 giá (rủi ro 1%). NFP ra, giá nhảy qua mức cắt lỗ, khớp xa hơn 4 giá → lỗ 2,3%.',
      mistakes: [
        'Tính rủi ro theo khoảng cắt lỗ trên chart mà quên trượt giá.',
        'Để lệnh chờ sát giá qua giờ tin rồi bị khớp vì spread.',
      ],
      diagram: {
        candles: buildCandles(100, [100.4, 100.2, 100.5, { c: 96, h: 100.7, l: 95.4 }, 96.6, 97.4, 97]),
        annotations: [
          { kind: 'line', price: 98.8, from: 0, to: 4, label: 'Cắt lỗ đặt', tone: 'bear', dashed: true },
          { kind: 'line', price: 96.6, from: 3, to: 6, label: 'Khớp thực tế', tone: 'bear' },
          { kind: 'divider', at: 3, label: 'Ra tin' },
        ],
        caption: 'Giá nhảy qua mức cắt lỗ; lệnh khớp ở giá kế tiếp, lỗ lớn hơn kế hoạch.',
      },
    },
    {
      id: 'news-risk-sentiment',
      name: 'Risk-on / risk-off và tin bất ngờ',
      short: 'Risk sentiment & headlines',
      summary: 'Ngoài lịch kinh tế, tin địa chính trị, phát biểu bất ngờ hay khủng hoảng làm dòng tiền chuyển giữa tài sản rủi ro và tài sản trú ẩn.',
      identify: [
        'Risk-on: cổ phiếu, AUD, crypto tăng; vàng, JPY, CHF yếu đi.',
        'Risk-off: cổ phiếu giảm; vàng, JPY, CHF, trái phiếu được mua.',
        'Tin bất ngờ (headline): chiến sự, thuế quan, phát biểu ngoài lịch của quan chức Fed.',
        'Phản ứng headline mạnh nhưng thường bị lấy lại nếu không có hậu quả thật.',
      ],
      use: [
        'Đặt cảnh báo tin nóng; khi có headline lớn, giảm khối lượng và nới cắt lỗ hoặc đứng ngoài.',
        'Dùng bối cảnh risk-on/off để lọc hướng cho chỉ số và vàng.',
      ],
      why: 'Khi sợ hãi, nhà đầu tư bán tài sản rủi ro để giữ tiền mặt và tài sản an toàn.',
      origin: 'Quỹ lớn giảm đòn bẩy cùng lúc, tạo ra các cú di chuyển đồng loạt giữa thị trường.',
      example: 'Tin căng thẳng quân sự cuối tuần: thứ Hai vàng mở gap tăng 20 giá, Nasdaq mở gap giảm, USDJPY giảm.',
      mistakes: [
        'Đuổi theo headline khi giá đã chạy xa.',
        'Giữ lệnh lớn qua cuối tuần khi đang có căng thẳng địa chính trị.',
      ],
      journalFactor: 'Risk-on / Risk-off',
      diagram: {
        candles: buildCandles(100, [100.6, 101, 101.4, 101.8, { c: 105.6, h: 106.4, l: 101.6 }, 104.6, 103.8, 103, 102.6]),
        annotations: [
          { kind: 'divider', at: 4, label: 'Headline' },
          { kind: 'mark', at: 4, price: 106.4, label: 'Vàng tăng vọt', tone: 'bull' },
          { kind: 'mark', at: 8, price: 101.8, label: 'Lấy lại một phần', tone: 'bear', below: true },
        ],
        caption: 'Vàng tăng vọt vì headline rồi trả lại một phần khi thị trường bình tĩnh lại.',
      },
    },
    {
      id: 'news-weekend-gap',
      name: 'Gap cuối tuần và tin ngoài giờ',
      short: 'Weekend gap',
      summary: 'Tin ra khi thị trường đóng cửa (cuối tuần, ngày lễ) khiến giá mở cửa phiên mới nhảy cóc, bỏ qua mức cắt lỗ.',
      identify: [
        'Khoảng trống giữa giá đóng cửa thứ Sáu và giá mở cửa đầu tuần (sáng thứ Hai giờ VN).',
        'Gap lớn thường do tin chính trị, bầu cử, phát biểu cuối tuần.',
        'Giá hay quay lại lấp một phần gap trong tuần (NWOG – khoảng trống mở cửa tuần, học kỹ ở phần ICT).',
      ],
      use: [
        'Giảm khối lượng hoặc đóng lệnh trước khi thị trường đóng cửa thứ Sáu nếu cuối tuần có sự kiện lớn.',
        'Không mở lệnh trong 1 giờ đầu sau khi mở cửa; spread rất rộng.',
      ],
      why: 'Cắt lỗ không chạy khi thị trường đóng; giá mở cửa là mức khớp đầu tiên có thể.',
      origin: 'Thông tin tích luỹ cả cuối tuần được định giá một lần lúc mở cửa.',
      example: 'Thứ Sáu vàng đóng 2.320. Cuối tuần có tin căng thẳng, thứ Hai mở 2.338: lệnh bán cắt lỗ 2.326 khớp ở 2.338.',
      mistakes: [
        'Nghĩ cắt lỗ bảo vệ được rủi ro qua cuối tuần.',
        'Vào lệnh ngay khi thị trường mở cửa lúc spread còn rộng.',
      ],
      journalFactor: 'Gap cuối tuần',
      diagram: {
        candles: [
          ...buildCandles(100, [100.6, 100.2, 100.8, 100.4]),
          ...buildCandles(103.2, [{ o: 103.2, c: 103.8 }, 103.4, 102.8, 103.2, 102.4]),
        ],
        annotations: [
          { kind: 'divider', at: 4, label: 'Mở cửa thứ Hai' },
          { kind: 'zone', from: 3, to: 5, top: 103.2, bottom: 100.4, label: 'Gap', tone: 'accent' },
        ],
        caption: 'Giá mở cửa đầu tuần nhảy qua cả vùng giá; lệnh cắt lỗ trong vùng gap khớp ở giá mở cửa.',
      },
    },
  ],
};
