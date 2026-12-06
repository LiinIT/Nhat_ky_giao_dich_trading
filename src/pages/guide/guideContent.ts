export interface GuideSection {
  id: string;
  title: string;
  items: string[];
}

export const QUICK_START: GuideSection = {
  id: 'start',
  title: 'Bắt đầu nhanh',
  items: [
    'Vào Tài khoản → tạo tài khoản giao dịch (vd “FTMO 100K”, “Exness Pro”) với vốn ban đầu và đơn vị tiền.',
    'Vào Nhật ký → “Ghi lệnh” (phím N) để ghi lệnh thủ công, hoặc “Nhập” → Báo cáo MT5 để nhập lịch sử từ MetaTrader 5.',
    'Bổ sung xu hướng, mô hình, tâm lý, setup cho các lệnh có chấm vàng “Cần bổ sung”.',
    'Vào Phân tích & Kiểm kê để xem điểm mạnh/yếu, đặt checklist quy tắc và kiểm kê cuối tuần.',
    'Vào Tài khoản → Quản lý rủi ro để đặt giới hạn lỗ ngày, số lệnh tối đa, chuỗi thua — web sẽ cảnh báo khi vượt.',
  ],
};

export const PAGE_GUIDES: GuideSection[] = [
  { id: 'overview', title: 'Tổng quan', items: ['Đồng hồ giờ VN và các phiên forex (tự đổi theo giờ mùa hè/đông).', 'Thống kê tháng + 5 lệnh gần nhất, lọc theo từng tài khoản.', 'Tin nóng 24h và sự kiện kinh tế sắp diễn ra kèm đếm ngược.'] },
  { id: 'news', title: 'Tin tức', items: ['Lịch kinh tế tuần này + tuần sau: kỳ trước, kỳ vọng, xác suất Polymarket, thực tế, đồng tiền mạnh/yếu.', 'Khi đếm ngược về 0, dòng tin tự chờ và cập nhật số liệu thực tế.', 'Tin bài từ VnExpress, CafeF, Investing, Cointelegraph, CoinDesk kèm nhãn đối tượng tăng/giảm.'] },
  { id: 'journal', title: 'Nhật ký', items: ['Bảng lệnh chọn được cột hiển thị; bấm vào dòng để xem chi tiết (giá thoát, thời gian giữ lệnh...).', 'Kiểu thoát lệnh tự xác định: Chạm TP/SL, Hoà vốn, SL dời, Chốt lời sớm, Cắt lỗ sớm.', 'Nhập báo cáo MT5 / CSV có chống trùng; nút “Dọn trùng” để xoá lệnh trùng đã có.'] },
  { id: 'analysis', title: 'Phân tích & Kiểm kê', items: ['KPI toàn thời gian, equity curve, phân bố R, MAE/MFE.', 'Thống kê theo setup, tâm lý, phiên, giờ, kiểu thoát, tuân thủ quy tắc.', 'Checklist trước khi vào lệnh, kiểm kê định kỳ, công cụ tính khối lượng lệnh.'] },
  { id: 'bets', title: 'Cá cược theo tin', items: ['Kèo Polymarket cho từng lần ra tin (CPI, Fed, ECB, BoE, BoJ...), so với kỳ vọng của thị trường.', 'Kèo volume dưới $20K bị đánh dấu thanh khoản thấp.', 'Mỗi kèo có kịch bản XAUUSD và NQ (Nasdaq 100) khi số liệu cao hơn / thấp hơn kỳ vọng; kịch bản đã xảy ra hoặc đám đông đang nghiêng được tô nổi. Đây là phản ứng thường gặp, không chắc chắn.'] },
  { id: 'friends', title: 'Bạn bè', items: ['Đặt @username và quyền riêng tư ở trang Tài khoản.', 'Tìm bạn theo @username hoặc tên, gửi/nhận lời mời, chặn khi cần.', 'Xem nhật ký bạn bè (chỉ đọc, kèm lý do vào lệnh theo phương pháp) và bảng xếp hạng tháng theo R / win rate / kỷ luật. Không bao giờ hiển thị số tiền.'] },
  { id: 'course', title: 'Khóa học', items: ['Lý thuyết Price Action, SMC, ICT, Wyckoff: mỗi khái niệm có cách nhận diện, thành phần, cách dùng, tại sao hiệu quả, vì sao hình thành, ví dụ và hình minh hoạ.', 'Mô hình kết hợp (nâng cao) có các bước, điểm vào, cắt lỗ, chốt lời; quy trình 8 bước và bảng thuật ngữ (OB, FVG, BB, BOS…).', 'Bấm vòng tròn để đánh dấu “đã hiểu” (lưu trên trình duyệt này).'] },
  { id: 'market', title: 'Phân tích thị trường', items: ['Sức mạnh tiền tệ tuần này, nhiệt kế tin tức 24h, xác suất Polymarket nổi bật — tự động, không cần AI.', 'Phần AI (tuỳ chọn) chạy Claude Code bằng gói Claude Pro, cần mật khẩu mở khoá.'] },
];

export const MT5_IMPORT: GuideSection = {
  id: 'mt5',
  title: 'Nhập lệnh từ MT5 (FTMO, Exness...)',
  items: [
    'MT5 → Toolbox (Ctrl+T) → History → chuột phải → chọn “Positions” và khoảng thời gian.',
    'Chuột phải → Report → HTML hoặc Open XML (Excel .xlsx) → lưu file.',
    'Nhật ký → Nhập → chọn tài khoản → kéo thả file. Web tự nhận diện báo cáo MT5 hay bảng nhật ký (.html, .xlsx, .csv, .tsv, .txt).',
    'Với báo cáo MT5: chọn giờ server (FTMO: GMT+2/+3 theo mùa, Exness: GMT+0).',
    'Lệnh trùng (theo ticket hoặc cùng tài sản/chiều/giờ/entry) tự bỏ qua. Không cần và không bao giờ nhập investor password.',
  ],
};

export const DATA_SOURCES: GuideSection = {
  id: 'data',
  title: 'Nguồn dữ liệu & tần suất cập nhật',
  items: [
    'Lịch kinh tế: ForexFactory (tuần này; tuần sau khi được công bố). Số liệu thực tế: Myfxbook — thường có sau giờ ra tin 5–15 phút.',
    'Xác suất cược: Polymarket. Tin bài: RSS công khai.',
    'Dữ liệu được làm mới mỗi 5 phút qua GitHub Actions; lịch chạy có thể trễ. Bấm “Cập nhật tin” để lấy tin mới ngay (giới hạn 1 lần / 2 phút).',
    'Nhãn tăng/giảm “theo tiêu đề” dựa trên từ khoá, có thể sai. Nhãn AI chính xác hơn nhưng vẫn có thể sai.',
  ],
};

export const SHORTCUTS: [string, string][] = [
  ['N', 'Ghi lệnh mới'],
  ['/', 'Tìm kiếm trong nhật ký'],
  ['1 – 9', 'Chuyển nhanh giữa các trang theo thứ tự menu'],
  ['Esc', 'Đóng popup'],
];

export const DISCLAIMER: string[] = [
  'Ứng dụng này là công cụ ghi chép và thống kê cá nhân. Mọi nội dung — bao gồm tin tức, nhãn tăng/giảm, đồng tiền mạnh/yếu, xác suất Polymarket và phân tích AI — chỉ mang tính tham khảo, KHÔNG phải lời khuyên đầu tư, khuyến nghị mua/bán hay tư vấn tài chính.',
  'Dữ liệu lấy từ bên thứ ba (ForexFactory, Myfxbook, Polymarket, các trang tin) có thể chậm, thiếu hoặc sai. Chúng tôi không đảm bảo tính chính xác, đầy đủ hay kịp thời của dữ liệu.',
  'Phân tích do AI tạo ra có thể sai hoặc “bịa” thông tin. Xác suất trên Polymarket phản ánh kỳ vọng của người đặt cược, không phải kết quả chắc chắn.',
  'Giao dịch forex, vàng, crypto, chứng khoán và phái sinh có rủi ro cao, đặc biệt khi dùng đòn bẩy; bạn có thể mất toàn bộ vốn. Bạn tự chịu trách nhiệm hoàn toàn với mọi quyết định giao dịch của mình.',
  'Dữ liệu nhật ký được lưu trên Supabase và được bảo vệ để mỗi người chỉ xem được dữ liệu của mình. Không chia sẻ mật khẩu đăng nhập; ứng dụng không bao giờ yêu cầu mật khẩu tài khoản giao dịch hay investor password.',
  'Dịch vụ được cung cấp “nguyên trạng”, có thể gián đoạn hoặc thay đổi mà không báo trước.',
];
