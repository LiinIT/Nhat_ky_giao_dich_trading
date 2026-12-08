import type { ComboDistinction } from '../../types/course';

export const COMBO_DISTINCTIONS: Record<string, ComboDistinction[]> = {
  'sweep-choch-fvg': [
    { comboId: 'sweep-mss-ob', difference: 'Cùng quét + đổi cấu trúc; khác điểm vào: ở đây là FVG (khoảng trống 3 nến), bên kia là OB (nến ngược màu cuối cùng). FVG và OB trùng nhau → vùng mạnh nhất.' },
    { comboId: 'cisd', difference: 'CISD vào sớm hơn: chỉ cần đóng cửa vượt giá mở chuỗi nến, chưa cần phá đỉnh/đáy swing (CHoCH).' },
    { comboId: 'sweep-ifvg', difference: 'Ở đây vào FVG mới sinh ra từ cú CHoCH; ở IFVG thì vào FVG cũ ngược chiều đã bị phá xuyên và đổi vai.' },
    { comboId: 'smt-sweep', difference: 'Thêm cặp tương quan không xác nhận cú quét → thành SMT, tỉ lệ thắng thường cao hơn.' },
  ],
  'htf-poi-ltf': [
    { comboId: 'sweep-mss-ob', difference: 'Mô hình này bắt buộc có vùng khung lớn trước rồi mới tìm tín hiệu khung nhỏ; Quét → MSS → OB có thể xuất hiện trên một khung duy nhất.' },
    { comboId: 'crt', difference: 'CRT lấy biên độ một nến khung lớn làm vùng và mục tiêu, không cần OB/FVG khung lớn.' },
  ],
  'sweep-mss-ob': [
    { comboId: 'sweep-choch-fvg', difference: 'Vào ở OB thay vì FVG; OB thường rộng hơn nên cắt lỗ xa hơn một chút.' },
    { comboId: 'idm-ob', difference: 'IDM → OB không cần cú quét đỉnh/đáy lớn trước MSS; điểm mấu chốt là chờ quét IDM (đáy/đỉnh hồi nhỏ) trước khi chạm OB.' },
    { comboId: 'quasimodo', difference: 'QML cũng quét rồi phá, nhưng vào ở mức vai trái (đỉnh/đáy trước cú quét), không vào ở OB.' },
  ],
  'idm-ob': [
    { comboId: 'sweep-mss-ob', difference: 'Quét → MSS → OB lấy cú quét lớn trước MSS làm tín hiệu; IDM → OB lấy cú quét đáy/đỉnh hồi nhỏ sau MSS làm tín hiệu.' },
    { comboId: 'continuation-ob', difference: 'Tiếp diễn vào ở lần hồi đầu tiên về OB; IDM → OB cố ý bỏ qua lần hồi đầu và chờ IDM bị quét.' },
  ],
  'continuation-ob': [
    { comboId: 'idm-ob', difference: 'Tiếp diễn không đòi IDM bị quét — vào nhanh hơn nhưng dễ dính bẫy vùng nằm trước IDM.' },
    { comboId: 'ote-ob', difference: 'OTE lọc OB bằng Fibo 62–79%; Tiếp diễn chỉ cần OB/FVG của nhịp BOS, không bắt buộc Fibo.' },
    { comboId: 'breakout-retest-pin', difference: 'Phá vỡ – Retest dùng mức hỗ trợ/kháng cự ngang và nến xác nhận; Tiếp diễn dùng OB/FVG.' },
  ],
  'po3-killzone': [
    { comboId: 'crt', difference: 'CRT là PO3 nhìn trên nến khung lớn: nến 1 là tích luỹ, râu quét của nến 2 là thao túng, phần chạy về đầu bên kia là phân phối. PO3 gắn với giá mở cửa ngày và Kill Zone.' },
    { comboId: 'silver-bullet-fvg', difference: 'Silver Bullet là một cửa sổ giờ cụ thể và vào FVG; PO3 là khung của cả ngày.' },
    { comboId: 'asian-judas', difference: 'Biên phiên Á → Judas là phần "M" của PO3 tách riêng; PO3 cần thêm giá mở cửa ngày và bias.' },
  ],
  unicorn: [
    { comboId: 'sweep-ifvg', difference: 'Unicorn dùng Breaker Block trùng FVG; IFVG dùng chính FVG bị phá làm vùng vào, không cần Breaker.' },
    { comboId: 'sweep-choch-fvg', difference: 'Unicorn đòi FVG chồng lên Breaker → ít gặp hơn nhưng vùng vào chất lượng hơn.' },
  ],
  'ote-ob': [
    { comboId: 'continuation-ob', difference: 'OTE bắt buộc OB nằm trong vùng Fibo 62–79% của sóng; Tiếp diễn chấp nhận mọi OB/FVG của nhịp BOS.' },
  ],
  'silver-bullet-fvg': [
    { comboId: 'po3-killzone', difference: 'Silver Bullet chỉ tìm setup trong 1 giờ cố định; PO3 xét cấu trúc cả ngày.' },
    { comboId: 'sweep-choch-fvg', difference: 'Cùng cấu trúc quét → đổi hướng → FVG, nhưng Silver Bullet chỉ hợp lệ trong khung giờ.' },
  ],
  'spring-choch': [
    { comboId: 'utad-lpsy', difference: 'Spring là phía mua (quét đáy vùng tích luỹ); UTAD là phía bán (quét đỉnh vùng phân phối).' },
    { comboId: 'sweep-choch-fvg', difference: 'Spring đòi một vùng đi ngang rõ ràng trước cú quét; Quét → CHoCH chỉ cần một đáy cũ.' },
    { comboId: 'mmxm', difference: 'Spring chỉ nhìn đáy vùng tích luỹ; MMXM nhìn cả đường đi xuống để đặt mục tiêu.' },
  ],
  'breakout-retest-pin': [
    { comboId: 'continuation-ob', difference: 'Retest ở mức ngang + nến xác nhận; Tiếp diễn vào ở OB/FVG.' },
    { comboId: 'quasimodo', difference: 'Phá vỡ – Retest vào thuận chiều cú phá; QML là mô hình đảo chiều, vào ở vai trái sau một cú quét.' },
    { comboId: 'orb-ny', difference: 'ORB là phá – retest với biên theo thời gian (đầu phiên NY).' },
  ],
  crt: [
    { comboId: 'po3-killzone', difference: 'Cùng ý tưởng thao túng rồi phân phối; CRT đo bằng biên độ một nến, PO3 đo bằng giá mở cửa ngày và phiên.' },
    { comboId: 'htf-poi-ltf', difference: 'CRT không cần OB/FVG khung lớn — chính biên độ nến là vùng quan tâm.' },
    { comboId: 'sweep-choch-fvg', difference: 'CRT không bắt buộc CHoCH: tín hiệu là nến khung lớn đóng cửa quay vào trong. CHoCH khung nhỏ chỉ để vào tinh hơn.' },
  ],
  cisd: [
    { comboId: 'sweep-choch-fvg', difference: 'CHoCH cần phá đỉnh/đáy swing; CISD chỉ cần vượt giá mở chuỗi nến → nhanh hơn nhưng nhiều tín hiệu giả hơn.' },
    { comboId: 'sweep-mss-ob', difference: 'Cùng bắt đầu bằng cú quét; MSS là xác nhận mạnh hơn, CISD là xác nhận sớm hơn. Có thể vào nửa khối lượng ở CISD, thêm khi có MSS.' },
  ],
  quasimodo: [
    { comboId: 'sweep-mss-ob', difference: 'Cùng quét rồi phá cấu trúc; QML vào ở vai trái, Quét → MSS → OB vào ở OB.' },
    { comboId: 'breakout-retest-pin', difference: 'Breakout-retest là tiếp diễn sau cú phá; QML là đảo chiều sau cú quét.' },
    { comboId: 'utad-lpsy', difference: 'UTAD nằm trong một vùng đi ngang dài; QML chỉ cần chuỗi đỉnh – đáy – đỉnh cao hơn – đáy thấp hơn.' },
  ],
  'utad-lpsy': [
    { comboId: 'spring-choch', difference: 'Đối xứng: Spring quét đáy vùng để mua, UTAD quét đỉnh vùng để bán.' },
    { comboId: 'quasimodo', difference: 'UTAD + LPSY cần cả vùng phân phối và SOW; QML gọn hơn, chỉ cần 4 điểm cấu trúc.' },
  ],
  'sweep-ifvg': [
    { comboId: 'sweep-choch-fvg', difference: 'Ở đây vào FVG cũ đã đổi vai; Quét → CHoCH → FVG vào FVG mới sinh từ cú phá.' },
    { comboId: 'unicorn', difference: 'IFVG không cần Breaker Block; Unicorn cần Breaker trùng FVG.' },
  ],
  'asian-judas': [
    { comboId: 'po3-killzone', difference: 'PO3 lấy giá mở cửa ngày làm mốc và cần bias ngày; Biên phiên Á chỉ dùng đỉnh/đáy phiên Á — gọn hơn, dùng được cả khi bias chưa rõ.' },
    { comboId: 'pdh-pdl-sweep', difference: 'Cùng là quét một mức ai cũng thấy; ở đây là biên phiên Á (trong ngày), bên kia là đỉnh/đáy ngày hôm trước (biên lớn hơn, mục tiêu xa hơn).' },
    { comboId: 'crt', difference: 'Nếu coi phiên Á như "một nến", đây chính là CRT trên khung phiên; CRT chuẩn dùng nến H4/D1.' },
  ],
  'pdh-pdl-sweep': [
    { comboId: 'crt', difference: 'Quét PDH/PDL trên nến D1 gần như là CRT trên D1; khác ở chỗ ở đây chờ MSS khung nhỏ, CRT có thể vào ngay khi nến đóng cửa vào trong.' },
    { comboId: 'asian-judas', difference: 'Biên ngày hôm trước rộng hơn biên phiên Á → ít tín hiệu hơn nhưng mục tiêu xa hơn.' },
    { comboId: 'orb-ny', difference: 'ORB đi theo cú phá; Quét PDH/PDL đánh ngược cú phá. Phân biệt bằng việc nến có đóng cửa giữ được bên ngoài hay không.' },
  ],
  'orb-ny': [
    { comboId: 'breakout-retest-pin', difference: 'Cùng là phá – retest; ORB dùng biên thời gian (15–30 phút đầu phiên), Phá vỡ – Retest dùng kháng cự/hỗ trợ đã chạm nhiều lần.' },
    { comboId: 'pdh-pdl-sweep', difference: 'Ngược nhau: ORB theo cú phá giữ được, quét PDH/PDL ngược cú phá thất bại.' },
  ],
  'smt-sweep': [
    { comboId: 'sweep-choch-fvg', difference: 'SMT thêm một lớp lọc: cú quét chỉ đáng tin khi cặp tương quan không xác nhận. Không có SMT thì là Quét → CHoCH thường.' },
    { comboId: 'spring-choch', difference: 'Spring đọc trên một tài sản (vùng tích luỹ); SMT cần so sánh hai tài sản.' },
  ],
  'opening-gap-fvg': [
    { comboId: 'sweep-choch-fvg', difference: 'Vùng phản ứng ở đây là gap mở cửa, không phải một đáy thanh khoản; không bắt buộc có cú quét.' },
    { comboId: 'htf-poi-ltf', difference: 'Gap NWOG/NDOG đóng vai trò POI giống OB/FVG khung lớn; cách vào lệnh khung nhỏ tương tự.' },
  ],
  mmxm: [
    { comboId: 'po3-killzone', difference: 'PO3 là một ngày (A–M–D); MMXM là cả chu kỳ nhiều ngày/tuần, có các bậc chốt lời rõ ràng.' },
    { comboId: 'spring-choch', difference: 'Wyckoff đọc vùng đi ngang ở đáy; MMXM đọc cả đường đi xuống (bậc thang) và dùng nó làm mục tiêu cho đường đi lên.' },
    { comboId: 'htf-poi-ltf', difference: 'SMR chính là bước "vùng khung lớn + xác nhận khung nhỏ"; MMXM thêm bản đồ mục tiêu là các bậc giảm cũ.' },
  ],
  'volume-profile-vwap': [
    { comboId: 'continuation-ob', difference: 'Cùng là hồi về vùng để vào thuận xu hướng; ở đây vùng được xác định bằng khối lượng (POC/VWAP), không phải bằng nến (OB/FVG).' },
    { comboId: 'breakout-retest-pin', difference: 'VAH/VAL cũ hoạt động như hỗ trợ/kháng cự, nhưng được đo bằng khối lượng giao dịch thay vì số lần chạm.' },
  ],
  'news-sweep-mss': [
    { comboId: 'sweep-choch-fvg', difference: 'Cùng quét rồi đổi cấu trúc, nhưng thanh khoản ở đây là vùng đi ngang trước tin và chất xúc tác là chính cú tin; phải chờ spread hẹp lại trước khi vào.' },
    { comboId: 'news-candle-half', difference: 'Ở đây đánh ngược cú spike đầu tiên; Nến tin → 50% đi cùng hướng nến tin khi số liệu lệch rõ.' },
    { comboId: 'pdh-pdl-sweep', difference: 'Cùng ý tưởng quét một mức ai cũng thấy rồi MSS; ở đây mức đó là biên trước tin, chỉ xuất hiện vào giờ ra tin.' },
  ],
  'news-candle-half': [
    { comboId: 'news-sweep-mss', difference: 'Đi cùng hướng nến tin; Spike quét → MSS đi ngược cú giật đầu tiên. Độ lệch số liệu càng lớn càng nên ưu tiên đi cùng nến tin.' },
    { comboId: 'continuation-ob', difference: 'Cùng là hồi về rồi vào thuận hướng; ở đây vùng hồi là 50% của một nến tin duy nhất, không phải OB/FVG của nhịp BOS.' },
    { comboId: 'crt', difference: 'Cả hai dùng biên độ một cây nến; CRT đánh ngược cú quét về đầu bên kia, còn ở đây đi tiếp theo hướng nến tin.' },
  ],
  'fomc-next-day': [
    { comboId: 'pdh-pdl-sweep', difference: 'Gần giống quét PDH/PDL, nhưng biên được tạo trong đêm FOMC nên rộng và nhiều thanh khoản hơn; chỉ dùng ngày sau FOMC.' },
    { comboId: 'crt', difference: 'Có thể coi biên đêm FOMC như một nến CRT; khác ở chỗ ở đây luôn chờ MSS khung nhỏ trong Kill Zone London.' },
    { comboId: 'news-sweep-mss', difference: 'Spike quét → MSS vào ngay sau tin; ở đây đứng ngoài lúc tin và chờ đến phiên London hôm sau.' },
  ],
  'volume-breakout-retest': [
    { comboId: 'breakout-retest-pin', difference: 'Cùng phá vỡ rồi retest; ở đây bộ lọc là volume (phá có volume lớn, retest volume cạn) thay vì hình dạng pin bar.' },
    { comboId: 'volume-trend-pullback', difference: 'Cùng vào khi nhịp hồi volume cạn; ở đây nhịp hồi về một vùng vừa bị phá, còn combo kia là nhịp hồi giữa xu hướng đã có.' },
    { comboId: 'volume-profile-vwap', difference: 'Cùng dùng volume nhưng đo theo thời gian (cột dưới nến) chứ không theo mức giá (POC/Value Area).' },
  ],
  'volume-climax-reversal': [
    { comboId: 'spring-choch', difference: 'Cùng thuộc chu kỳ tích luỹ Wyckoff; Spring quét đáy vùng rồi đảo, còn ở đây tín hiệu chính là climax và nhịp test volume thấp.' },
    { comboId: 'sweep-choch-fvg', difference: 'Cả hai chờ CHoCH xác nhận; ở đây điểm bắt đầu là nến climax volume cực đại sau xu hướng dài, không phải cú quét một đỉnh/đáy bất kỳ.' },
    { comboId: 'volume-breakout-retest', difference: 'Đánh đảo chiều cuối xu hướng; combo kia đánh tiếp diễn sau khi giá phá khỏi vùng đi ngang.' },
  ],
  'volume-trend-pullback': [
    { comboId: 'continuation-ob', difference: 'Cùng vào thuận xu hướng ở nhịp hồi; ở đây điểm vào xác định bằng volume cạn (No supply) thay vì chạm OB.' },
    { comboId: 'volume-breakout-retest', difference: 'Combo kia cần một cú phá vùng trước; ở đây xu hướng đã chạy và chỉ chờ nhịp hồi.' },
    { comboId: 'volume-climax-reversal', difference: 'Đi thuận xu hướng đang có; combo kia đánh ngược lại khi xu hướng kết thúc bằng climax.' },
  ],
  'wyckoff-jac-buec': [
    { comboId: 'spring-choch', difference: 'Cùng chu kỳ tích luỹ; Spring + CHoCH vào sớm ngay ở đáy vùng (R:R cao, rủi ro cao), còn ở đây chờ giá vượt Creek rồi mới mua ở BUEC (xác nhận cao hơn).' },
    { comboId: 'volume-breakout-retest', difference: 'BUEC chính là retest volume cạn, nhưng ở đây vùng đi ngang phải là tích luỹ Wyckoff đầy đủ (SC, AR, Spring), không phải vùng đi ngang bất kỳ.' },
    { comboId: 'volume-climax-reversal', difference: 'Cả hai bắt đầu từ Selling climax; combo kia vào ngay sau CHoCH, còn ở đây kiên nhẫn chờ hết Pha B, C và JAC.' },
  ],
};
