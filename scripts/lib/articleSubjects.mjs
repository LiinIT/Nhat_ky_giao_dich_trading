// Nhận diện đối tượng (tài sản) được nhắc tới trong tiêu đề tin, để nhãn tăng/giảm có nghĩa rõ ràng.
const MAX_SUBJECTS = 2;

export const SUBJECTS = [
  { asset: 'XAUUSD', label: 'Vàng', keywords: ['giá vàng', 'vàng miếng', 'vàng nhẫn', 'vàng thế giới', 'vàng', 'gold', 'xau'] },
  { asset: 'BTCUSD', label: 'Bitcoin', keywords: ['bitcoin', 'btc'] },
  { asset: 'ETHUSD', label: 'Ethereum', keywords: ['ethereum', 'ether', 'eth'] },
  { asset: 'CRYPTO', label: 'Crypto', keywords: ['crypto', 'tiền số', 'tiền mã hóa', 'tiền mã hoá', 'tiền điện tử', 'altcoin'] },
  { asset: 'USDVND', label: 'Tỷ giá USD/VND', keywords: ['tỷ giá', 'tiền đồng', 'vnd'] },
  { asset: 'DXY', label: 'USD', keywords: ['đô la mỹ', 'đồng đô la', 'đồng bạc xanh', 'đồng usd', 'giá usd', 'chỉ số usd', 'dollar index', 'us dollar', 'dxy'] },
  { asset: 'VNINDEX', label: 'VN-Index', keywords: ['vn-index', 'vnindex', 'vn30', 'chứng khoán việt nam', 'thị trường chứng khoán', 'sàn chứng khoán', 'khối ngoại', 'hose'] },
  { asset: 'US500', label: 'Chứng khoán Mỹ', keywords: ['phố wall', 'wall street', 's&p 500', 's&p500', 'nasdaq', 'dow jones', 'chứng khoán mỹ', 'stocks'] },
  { asset: 'OIL', label: 'Dầu', keywords: ['giá dầu', 'dầu thô', 'brent', 'wti', 'opec', 'oil'] },
  { asset: 'EURUSD', label: 'EUR', keywords: ['đồng euro', 'euro', 'ecb'] },
  { asset: 'USDJPY', label: 'JPY', keywords: ['yên nhật', 'đồng yên', 'yen', 'boj'] },
  { asset: 'GBPUSD', label: 'GBP', keywords: ['bảng anh', 'sterling', 'pound', 'boe'] },
];

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const MATCHERS = SUBJECTS.map((subject) => ({
  ...subject,
  pattern: new RegExp(`(^|[^\\p{L}\\p{N}])(${subject.keywords.map(escapeRegExp).join('|')})(?=$|[^\\p{L}\\p{N}])`, 'iu'),
}));

export function detectSubjects(title) {
  const lower = String(title ?? '').toLowerCase();
  return MATCHERS.map((subject) => ({ subject, index: lower.search(subject.pattern) }))
    .filter(({ index }) => index >= 0)
    .sort((a, b) => a.index - b.index)
    .slice(0, MAX_SUBJECTS)
    .map(({ subject }) => ({ asset: subject.asset, label: subject.label }));
}
