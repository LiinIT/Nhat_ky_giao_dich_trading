import type { ChartSource, ComboExample } from '../../types/course';

export const CHART_SOURCE_HANDLES: Record<ChartSource, string> = {
  'Zoom Trader': '@zoom_trader',
  'TrendForge.FX': 'TrendForge.FX',
};

export const SWEEP_CHOCH_FVG_EXAMPLES: ComboExample[] = [
  {
    image: 'zt-nzdusd-h1-2026-11-26.jpg',
    title: 'NZDUSD H1',
    direction: 'Hai chiều',
    source: 'Zoom Trader',
    reasons: [
      'Order flow (OF) giảm, giá phá đáy gần nhất (MSS) và để lại FVG phía trên.',
      'Lệnh bán: giá hồi về FVG → bán, cắt lỗ trên đỉnh tạo FVG. Sau đó giá tiếp tục BOS xuống.',
      'Khi xuống sâu, giá quét IDM rồi chạm vùng cầu → lệnh mua ngắn, mục tiêu là thanh khoản đỉnh (LiQ) gần nhất.',
    ],
    plan: 'Bán 0.55093 · SL 0.55171. Mua 0.54549 · SL 0.54464 · TP 0.54903 (≈ 1:4R).',
  },
  {
    image: 'zt-usdchf-m30-2026-05-27.jpg',
    title: 'USDCHF M30',
    direction: 'Hai chiều',
    source: 'Zoom Trader',
    reasons: [
      'Giai đoạn giảm: mỗi nhịp phá đáy để lại FVG/imbalance; giá hồi lấp FVG → bán theo order flow, đạt 1:6R và 1:5R.',
      'Giá chạm OB khung lớn ở đáy → CHoCH tăng: lúc này mới đổi bias, không bắt đáy trước đó.',
      'Sau CHoCH, mỗi BOS tăng để lại OB → mua khi giá hồi về OB (1:6R, 1:4R, 1:4R).',
    ],
    plan: 'Cắt lỗ luôn ngoài đỉnh/đáy tạo ra FVG hoặc OB nên R:R đạt 1:4–1:6.',
  },
];

export const SWEEP_MSS_OB_EXAMPLES: ComboExample[] = [
  {
    image: 'zt-xauusd-h1-2026-07-29.jpg',
    title: 'XAUUSD H1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Đỉnh cũ là thanh khoản; giá quét lên rồi phá đáy gần nhất (MSS) → bias giảm.',
      'Lệnh 1: giá hồi về mitigation OB ~4111 → bán, R:R 1:4.',
      'Giá tiếp tục tạo IDM, OF, FVG và BOS giảm; lệnh 2: bán ở OB 4045–4055, R:R 1:4.',
    ],
  },
  {
    image: 'zt-xauusd-m5-2026-11-18.jpg',
    title: 'XAUUSD M5',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'MSS giảm, order flow giảm, có đỉnh IDM phía trên.',
      'Giá quét thanh khoản (đỉnh IDM) đâm vào IOB (OB nội bộ) → bán; giá rơi phá đáy khung lớn (HTF BOS).',
      'Lặp lại lần 2: quét đỉnh IDM mới vào IOB 3778.7–3786.5 → bán, mục tiêu đáy HTF ~3742.',
    ],
  },
  {
    image: 'zt-gbpjpy-m15-2026-11-21.jpg',
    title: 'GBPJPY M15',
    direction: 'Mua',
    source: 'Zoom Trader',
    reasons: [
      'Khung lớn: giá quét thanh khoản đáy rồi MSS tăng → bias mua.',
      'Khung nhỏ: thêm hai lần quét đáy (LTF liq sweep) trước khi MSS tăng — người bán bị "rửa" xong.',
      'Mua sát đáy vừa quét nên cắt lỗ rất ngắn, mục tiêu thanh khoản đỉnh khung lớn (HTF LiQ).',
    ],
    plan: 'Mua 209.49 · SL 209.40 · TP 210.626 (≈ 1:12R).',
  },
  {
    image: 'zt-gbpusd-h1-2026-11-23.jpg',
    title: 'GBPUSD H1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Quét thanh khoản đỉnh → MSS giảm → bán ở IOB.',
      'Order flow + BOS giảm để lại FVG → bán lần 2 khi giá hồi FVG.',
      'Giá quét thêm một đỉnh nhỏ (LiQ) → bán lần 3, sau đó BOS; mục tiêu chung là thanh khoản đáy khung lớn.',
    ],
    plan: 'Bán 1.3214 (SL 1.32288) · 1.31547 (SL 1.31765) · 1.31133 (SL 1.31444) · TP 1.30245.',
  },
  {
    image: 'tf-xauusd-sweep-mss-fvg-ob.jpg',
    title: 'XAUUSD — Sweep + MSS + FVG + OB',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Giá vượt đỉnh cũ (X) — quét buy-side, tạo đỉnh mới thành "protected high".',
      'Nến giảm mạnh phá đáy gần nhất (MSS), để lại FVG và OB.',
      'Giá hồi vào OB → bán; cắt lỗ trên protected high.',
      'Mục tiêu SSL (đáy cũ) — giá xuyên qua bằng một nến rất dài.',
    ],
  },
  {
    image: 'tf-xauusd-textbook-flow.jpg',
    title: 'XAUUSD — Textbook institutional flow',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Xu hướng tăng với 2 BOS để lại EQL (hai đáy bằng nhau) phía dưới — thanh khoản chờ bị lấy.',
      'Giá quét đỉnh (X) hai lần rồi phá đáy (MSS), để lại imbalance và OB.',
      'Hồi về OB → bán, cắt lỗ trên protected high, mục tiêu EQL/mép vùng demand.',
    ],
  },
  {
    image: 'tf-sweep-mss-ob-buy.jpg',
    title: 'Strong structure starts with a sweep',
    direction: 'Mua',
    source: 'TrendForge.FX',
    reasons: [
      'Giá quét đáy (X) bằng râu dài rồi phá đỉnh (MSS), để lại imbalance và OB.',
      'BOS tiếp theo xác nhận cấu trúc tăng; phía trên có thanh khoản đường xu hướng ($$) và BSL.',
      'Giá hồi quét các đáy nhỏ ngay trên OB rồi chạm OB → mua, mục tiêu BSL.',
    ],
  },
  {
    image: 'tf-supply-mss-ob-eql.jpg',
    title: 'Structure + Liquidity + MSS + Entry Area',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Giá tăng vào vùng supply khung lớn.',
      'Phá đáy gần nhất (MSS) → cấu trúc đổi sang giảm, để lại OB chồng lên supply.',
      'Giá hồi vào OB → bán, mục tiêu EQL (đáy bằng nhau) ở dưới cùng.',
    ],
  },
];

export const IDM_OB_EXAMPLES: ComboExample[] = [
  {
    image: 'zt-nzdusd-d1-2026-03-07.jpg',
    title: 'NZDUSD D1',
    direction: 'Hai chiều',
    source: 'Zoom Trader',
    reasons: [
      'Giai đoạn giảm: quét thanh khoản đỉnh → BOS → bán ở các FVG theo order flow.',
      'Giá chạm FVG khung tuần, quét IDM rồi CHoCH tăng → đổi bias sang mua.',
      'Trong xu hướng tăng: chờ giá quét IDM (đáy hồi gần nhất) rồi mới mua ở OB/demand 0.582–0.586.',
      'Ở đỉnh, sau BOS và IDM, bán ở OB 0.6039–0.6045.',
    ],
  },
  {
    image: 'zt-gbpjpy-h1-2026-11-22.jpg',
    title: 'GBPJPY H1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Quét thanh khoản đỉnh → BOS giảm → bán ở supply 211.18–211.35.',
      'Giá quét tiếp một đỉnh nhỏ vào OB 210.55–210.81 → bán, giá BOS tiếp.',
      'Đỉnh IDM bị quét → bán ở OB 210.35, mục tiêu 209.145.',
    ],
  },
  {
    image: 'zt-xauusd-m1-2026-11-19.jpg',
    title: 'XAUUSD M1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Chuỗi BOS giảm; lấy thanh khoản rồi bán ở OB nội bộ (IN-OB), sau đó bán ở FVG.',
      'Giá quét đỉnh LiQ/IDM → bán; cắt lỗ đặt theo đỉnh tham chiếu (reference SL).',
      'Mục tiêu thanh khoản khung lớn 3710.5.',
    ],
    plan: 'Bán 3722.8 · SL 3728.8 · TP 3710.5 (≈ 1:2R).',
  },
  {
    image: 'tf-gbpaud-m15-demand.jpg',
    title: 'GBPAUD — Trade breakdown',
    direction: 'Mua',
    source: 'TrendForge.FX',
    reasons: [
      'Giá nằm trong vùng demand khung lớn; đỉnh cũ phía trên là BSL.',
      'Quét đáy (X) rồi nến mạnh phá đỉnh (MSS), để lại imbalance và demand M15.',
      'Không vào ngay: chờ giá quét IDM (đáy hồi đầu tiên) rồi chạm demand M15 → mua.',
      'Mục tiêu BSL — đạt đúng kế hoạch.',
    ],
  },
  {
    image: 'tf-h4-bias-m15-idm.jpg',
    title: 'H4 bias + M15 confirmation + Inducement',
    direction: 'Mua',
    source: 'TrendForge.FX',
    reasons: [
      'H4: giá phản ứng ở vùng demand → bias tăng.',
      'M15: quét đáy (X) → MSS tăng, để lại imbalance và vùng demand M15.',
      'Giá đi ngang khá lâu; chỉ mua khi giá quét thanh khoản đáy ($$$/IDM) và chạm demand.',
      'Cắt lỗ dưới demand, mục tiêu đỉnh cũ trên cùng.',
    ],
  },
  {
    image: 'tf-gbpjpy-inducement-ob.jpg',
    title: 'GBPJPY — Continuation entry',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Xu hướng giảm; phía trên có OB thật và một vùng "Inducement" nằm ngay dưới OB.',
      'Vùng Inducement là bẫy: người vào sớm ở đó bị quét khi giá chạy lên.',
      'Giá xuyên qua Inducement, quét các đỉnh nhỏ ($$$) rồi chạm OB → bán.',
      'Mục tiêu SSL — giá phá xuống đúng kế hoạch.',
    ],
  },
];

export const CONTINUATION_EXAMPLES: ComboExample[] = [
  {
    image: 'zt-audusd-d1-2026-02-09.jpg',
    title: 'AUDUSD D1',
    direction: 'Hai chiều',
    source: 'Zoom Trader',
    reasons: [
      'Downtrend: bán ở các FVG khi giá hồi; một lệnh bán ở mức Fibo 80% (vùng premium sâu).',
      'Giá chạm OB khung lớn ~0.643 rồi CHoCH tăng → đổi bias.',
      'Uptrend: mua ở FVG, ở hỗ trợ sau BOS + order flow, và ở imbalance ~0.69 sau BOS.',
    ],
  },
  {
    image: 'zt-gbpusd-d1-2026-11-28.jpg',
    title: 'GBPUSD D1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Xu hướng tăng với các BOS; đỉnh ~1.367 là thanh khoản → giá quét rồi MSS giảm.',
      'Order flow giảm để lại Order Block INT 1.347–1.350.',
      'Giá hồi quét IDM lên đúng OB INT rồi MSS giảm → bán theo dòng lệnh, giá xuống phá đáy ~1.30.',
      'Đường vẽ cuối hình chỉ là kịch bản dự kiến (quét đáy rồi hồi lên), chưa phải lệnh.',
    ],
  },
  {
    image: 'zt-eurjpy-h1-2026-11-24.jpg',
    title: 'EURJPY H1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Từ HTF High giá giảm, các đỉnh hồi tạo IDM rồi BOS → bias giảm.',
      'Lệnh 1: giá hồi quét 2 IDM, lấp FVG phía trên → bán 175.788, SL 176.252.',
      'Lệnh 2: OF + BOS mới; giá quét đỉnh nhỏ vào Order Block INT → bán, mục tiêu HTF Order Block ~173.29.',
      'Lệnh 3 (đang chạy lúc chụp): giá bật từ HTF OB lên lại OB INT → bán 174.619, SL 175.091, TP 173.209. Lệnh này đi ngược phản ứng của HTF OB nên rủi ro cao hơn.',
    ],
  },
  {
    image: 'zt-nzdusd-m45-2026-11-27.jpg',
    title: 'NZDUSD M45',
    direction: 'Mua',
    source: 'Zoom Trader',
    reasons: [
      'Sau chuỗi BOS giảm, giá phá đỉnh hồi gần nhất (MSS) → bias ngắn hạn tăng.',
      'Lệnh 1: mua ở OB dưới MSS, mục tiêu thanh khoản đỉnh (LiQ).',
      'Giá phá đỉnh (BOS), để lại Order Block INT.',
      'Lệnh 2: giá hồi về OB INT → mua, mục tiêu thanh khoản ngoài (Extm Liquidity) — đạt TP.',
    ],
    plan: 'Mua 0.54549 · SL 0.54464 · TP 0.54903. Mua 0.54563 · SL 0.54511 · TP 0.55009 (≈ 1:8R).',
  },
  {
    image: 'tf-xauusd-continuation.jpg',
    title: 'XAUUSD — Simple continuation',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Cấu trúc giảm rõ: 3 lần BOS, đỉnh sau thấp hơn đỉnh trước; HTF OB phía trên giữ giá.',
      'Nhịp giảm mới để lại FVG và quét IDM bên dưới.',
      'Giá hồi vào OB ngay dưới đỉnh (Sh) → bán, mục tiêu SSL.',
    ],
  },
  {
    image: 'tf-continuation-ob-buy.jpg',
    title: 'SMC — Simple continuation entry',
    direction: 'Mua',
    source: 'TrendForge.FX',
    reasons: [
      'Giá bật từ demand khung lớn, phá đỉnh (MSS) rồi BOS → xu hướng tăng.',
      'Các đáy bằng nhau ($$$) nằm ngay trên OB — thanh khoản sẽ bị lấy trước.',
      'Giá quét $$$ chạm OB → mua, mục tiêu mép dưới vùng supply.',
    ],
  },
  {
    image: 'tf-bullish-ob-bsl.jpg',
    title: 'Giá phản ứng với OB tăng',
    direction: 'Mua',
    source: 'TrendForge.FX',
    reasons: [
      'BOS tăng mạnh để lại OB phía dưới.',
      'Giá đi ngang với đường xu hướng ($$) phía trên và đáy bằng nhau ($$$) ngay trên OB.',
      'Giá quét $$$ vào OB → mua; cắt lỗ dưới OB, mục tiêu BSL — đạt TP.',
    ],
  },
];

export const HTF_POI_LTF_EXAMPLES: ComboExample[] = [
  {
    image: 'tf-h4-supply-m15-ob.jpg',
    title: 'SMC — H4 supply → M15 entry',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Giá trong vùng supply H4; đỉnh quét (X) trở thành protected high.',
      'M15: 2 lần BOS giảm, để lại imbalance và OB M15.',
      'Giá hồi quét các đỉnh nhỏ ($$) vào OB M15 → bán, mục tiêu đáy BOS.',
    ],
  },
  {
    image: 'tf-usdjpy-m15-ob.jpg',
    title: 'USDJPY — Confirmation entry',
    direction: 'Mua',
    source: 'TrendForge.FX',
    reasons: [
      'Giá về vùng demand khung lớn (dưới BOS cũ).',
      'Quét đáy (X) → MSS tăng phá đường xu hướng giảm ($$$), để lại imbalance và OB M15.',
      'Giá hồi về OB M15 → mua, mục tiêu vùng supply M30 phía trên.',
    ],
  },
  {
    image: 'tf-m30-ob-confirmation.jpg',
    title: 'SMC — Confirmation model',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Vùng quan tâm: OB M30 phía trên.',
      'Giá tăng dạng cong, gom thanh khoản đường xu hướng ($$) bên dưới, rồi chạm OB M30.',
      'Khung nhỏ: MSS giảm, để lại OB mới → bán khi giá hồi, mục tiêu SSL.',
    ],
  },
  {
    image: 'tf-gbpusd-supply-mss.jpg',
    title: 'GBPUSD — Simple confirmation entry',
    direction: 'Bán',
    source: 'TrendForge.FX',
    reasons: [
      'Giá tăng vào supply khung lớn, quét hai đỉnh nhỏ (X).',
      'MSS giảm, hình thành supply khung nhỏ.',
      'Giá hồi vào supply nhỏ → bán; mục tiêu là đáy khởi đầu nhịp tăng (Target).',
    ],
  },
  {
    image: 'zt-xauusd-h1-2026-12-03.jpg',
    title: 'XAUUSD H1',
    direction: 'Hai chiều',
    source: 'Zoom Trader',
    reasons: [
      'Bán 1: quét LiQ đáy nhỏ rồi hồi lên FVG → bán, TP ~3545.',
      'Giá chạm HTF Order Block ~3430–3445 → MSS tăng, BOS xác nhận → bias mua.',
      'Bán 2 là lệnh lướt ngược bias: quét đỉnh Liquidity → bán về đáy BOS ~3588.',
      'Mua chính: giá về HTF Order Block lần 2 tại POI → mua, cắt lỗ dưới HTF OB, mục tiêu thanh khoản đỉnh.',
    ],
    plan: 'Mua 3587.334 · SL 3556.62 · TP 3703.31 (≈ 1:3.8R). Giá sau đó lên tới ~3760.',
  },
  {
    image: 'zt-gbpusd-h1-2026-12-01.jpg',
    title: 'GBPUSD H1',
    direction: 'Bán',
    source: 'Zoom Trader',
    reasons: [
      'Giá quét đáy vùng (LiQ Swip) rồi quét đỉnh vùng (Liquidity), sau đó MSS giảm.',
      'Hai lần OF giảm; bán khi giá hồi về vùng lệnh, mục tiêu HTF Order Block.',
      'Từ HTF OB giá bật lên quét IDM/LiQ → bán lần 2, mục tiêu dưới đáy (BOS).',
    ],
    plan: 'Bán 1.30675 · SL 1.30928 · TP ~1.302. Bán 1.30805 · SL 1.30937 · TP 1.30150 (≈ 1:5R).',
  },
];
