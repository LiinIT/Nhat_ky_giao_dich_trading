import type { CourseModule } from '../../types/course';
import { buildCandles } from '../../utils/candleBuilder';

export const WYCKOFF_MODULE: CourseModule = {
  id: 'wyckoff',
  title: 'Wyckoff',
  description: 'Cách tiền lớn gom hàng (tích luỹ) và xả hàng (phân phối) trong một vùng đi ngang.',
  concepts: [
    {
      id: 'accumulation',
      name: 'Tích luỹ',
      short: 'Accumulation',
      summary: 'Sau một đợt giảm dài, giá đi ngang một thời gian để tiền lớn gom hàng, rồi tăng.',
      identify: [
        'SC (Selling Climax): cú bán tháo mạnh, tạo đáy.',
        'AR (Automatic Rally): bật lên tự động → tạo đỉnh của vùng.',
        'ST (Secondary Test): quay lại thử đáy, lực bán yếu hơn.',
        'Spring: thủng đáy vùng giả rồi kéo lên (bẫy người bán).',
        'SOS (Sign of Strength): tăng mạnh phá đỉnh vùng.',
        'LPS (Last Point of Support): hồi về lần cuối trước khi tăng dài.',
      ],
      use: ['Mua ở Spring (rủi ro cao hơn) hoặc ở LPS sau SOS (an toàn hơn).', 'Cắt lỗ dưới đáy Spring.'],
      why: 'Tiền lớn không thể mua hết một lúc mà không làm giá tăng vọt, nên họ mua từ từ trong vùng đi ngang.',
      origin: 'Người nhỏ lẻ chán nản bán ra ở đáy, tiền lớn âm thầm nhận hàng.',
      example: 'Vàng giảm từ 2100 về 1950 (SC), bật lên 1990 (AR), đi ngang 2 tuần, thủng 1945 (Spring) rồi tăng lên 2000 (SOS).',
      mistakes: ['Mua ngay khi giá vừa vào vùng đi ngang — chưa biết là tích luỹ hay phân phối.', 'Coi mọi cú thủng đáy vùng là Spring; nếu giá đóng cửa nhiều nến dưới đáy thì đó là phá thật.'],
      journalFactor: 'Spring',
      diagram: {
        candles: buildCandles(70, [64, 58, { c: 50, l: 47 }, 57, { c: 61, h: 62 }, 56, { c: 51, l: 49 }, 55, 59, { c: 61.5, h: 62.2 }, 55, { c: 50, l: 45 }, 56, 62, 66, { c: 63, l: 61 }, 68, 73]),
        annotations: [
          { kind: 'zone', from: 2, to: 15, top: 62.2, bottom: 48.5, label: 'Tích luỹ', tone: 'muted' },
          { kind: 'mark', at: 2, price: 47, label: 'SC', tone: 'bear', below: true },
          { kind: 'mark', at: 11, price: 45, label: 'Spring', tone: 'bull', below: true },
          { kind: 'mark', at: 14, price: 67.5, label: 'SOS', tone: 'bull' },
          { kind: 'mark', at: 15, price: 61, label: 'LPS', tone: 'bull', below: true },
        ],
      },
    },
    {
      id: 'distribution',
      name: 'Phân phối',
      short: 'Distribution',
      summary: 'Sau một đợt tăng dài, giá đi ngang để tiền lớn bán dần (xả hàng), rồi giảm.',
      identify: [
        'BC (Buying Climax): cú tăng hưng phấn, tạo đỉnh.',
        'AR: giảm tự động → đáy của vùng.',
        'UTAD: vượt đỉnh vùng giả rồi rơi lại (bẫy người mua).',
        'SOW (Sign of Weakness): giảm mạnh thủng đáy vùng.',
        'LPSY (Last Point of Supply): hồi lên lần cuối trước khi giảm dài.',
      ],
      use: ['Bán ở UTAD hoặc ở LPSY sau SOW.', 'Cắt lỗ trên đỉnh UTAD.'],
      why: 'Tiền lớn cần người mua để bán hết hàng, nên họ bán khi đám đông đang hưng phấn.',
      origin: 'Tin tốt tràn ngập ở đỉnh, nhỏ lẻ mua đuổi, tiền lớn chốt lời.',
      example: 'NQ tăng lên 21.000 (BC), đi ngang 20.600–21.000, vượt 21.100 (UTAD) rồi rơi thủng 20.600 (SOW).',
      mistakes: ['Bán khống khi chưa có dấu hiệu UTAD hoặc SOW.', 'Nhầm vùng tái tích luỹ giữa xu hướng tăng thành phân phối.'],
      journalFactor: 'Upthrust / UTAD',
      diagram: {
        candles: buildCandles(40, [46, 52, { c: 60, h: 63 }, 53, { c: 49, l: 48 }, 54, { c: 59, h: 61 }, 55, 51, { c: 48.5, l: 47.8 }, 55, { c: 60, h: 65 }, 54, 48, 44, { c: 47, h: 49 }, 42, 37]),
        annotations: [
          { kind: 'zone', from: 2, to: 15, top: 62, bottom: 47.8, label: 'Phân phối', tone: 'muted' },
          { kind: 'mark', at: 2, price: 63, label: 'BC', tone: 'bull' },
          { kind: 'mark', at: 11, price: 65, label: 'UTAD', tone: 'bear' },
          { kind: 'mark', at: 14, price: 42.5, label: 'SOW', tone: 'bear', below: true },
          { kind: 'mark', at: 15, price: 49, label: 'LPSY', tone: 'bear' },
        ],
      },
    },
  ],
};
