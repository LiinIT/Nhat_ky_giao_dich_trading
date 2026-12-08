export type Tone = 'bull' | 'bear' | 'accent' | 'muted';

export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export type Annotation =
  | { kind: 'zone'; from: number; to?: number; top: number; bottom: number; label: string; tone: Tone }
  | { kind: 'line'; price: number; from?: number; to?: number; label: string; tone: Tone; dashed?: boolean; labelSide?: 'start' | 'end' }
  | { kind: 'mark'; at: number; price: number; label: string; tone: Tone; below?: boolean }
  | { kind: 'segment'; from: number; fromPrice: number; to: number; toPrice: number; label: string; tone: Tone }
  | { kind: 'divider'; at: number; label: string }
  | { kind: 'volumeMark'; at: number; label: string; tone: Tone }
  /** Gạch ngắn từ cây nến sang trái/phải kèm nhãn, dùng để chỉ từng phần của nến. */
  | { kind: 'callout'; at: number; price: number; label: string; tone: Tone; side: 'left' | 'right' };

export interface Diagram {
  candles: Candle[];
  annotations: Annotation[];
  caption?: string;
  /** 'R' khi nến biểu diễn kết quả lệnh (đường vốn) thay vì giá. */
  unit?: 'price' | 'R';
}

export interface ChartSlide extends Diagram {
  title: string;
}

export interface Concept {
  id: string;
  name: string;
  short?: string;
  /** Các tên được chấp nhận khi gõ tên bài trong bài tập; tên đầu tiên dùng làm gợi ý và hiện trước trong đáp án. */
  quizAnswers: string[];
  summary: string;
  identify: string[];
  parts?: string[];
  use: string[];
  why: string;
  origin: string;
  example: string;
  mistakes?: string[];
  diagram?: Diagram;
  /** Nhiều hình theo slide (vd từng khung thời gian); có slides thì hiển thị thay cho diagram. */
  slides?: ChartSlide[];
  /** Bảng khung giờ (giờ VN) theo mùa hè / mùa đông của Mỹ. */
  timeWindows?: TimeWindow[];
  /** Bảng kịch bản tin: phản ứng khi Actual cao hơn / thấp hơn / bằng Forecast. */
  scenarios?: NewsScenario[];
  journalFactor?: string;
}

export interface NewsScenario {
  event: string;
  higher: string;
  lower: string;
  inLine: string;
}

export interface TimeWindow {
  label: string;
  summer: string;
  winter: string;
  note: string;
}

export interface Combo {
  id: string;
  name: string;
  level: 'Cốt lõi' | 'Chuyên sâu';
  /** Bài cần hoàn thành trước khi mở combo. */
  requires: string[];
  summary: string;
  ingredients: string[];
  steps: string[];
  entry: string;
  stopLoss: string;
  target: string;
  example: string;
  avoid: string[];
  slides: ChartSlide[];
  examples?: ComboExample[];
}

export interface ComboDistinction {
  comboId: string;
  difference: string;
}

export type ChartSource = 'Zoom Trader' | 'TrendForge.FX';

export interface ComboExample {
  image: string;
  title: string;
  direction: 'Mua' | 'Bán' | 'Hai chiều';
  source: ChartSource;
  reasons: string[];
  plan?: string;
}

export interface GlossaryTerm {
  term: string;
  full: string;
  meaning: string;
  conceptId?: string;
  aliases?: string[];
}

export interface AppLink {
  path: string;
  label: string;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  appLink?: AppLink;
  concepts: Concept[];
}

export interface ProcessStep {
  title: string;
  detail: string;
  /** Câu tự hỏi trước khi sang bước sau. */
  check: string;
  /** Một lệnh ví dụ xuyên suốt 8 bước. */
  example: string;
}
