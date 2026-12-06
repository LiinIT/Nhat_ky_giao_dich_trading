import type { TradeInput, TradeResult, TradeSide } from '../../../types/trade';
import { parseCsv } from '../../../utils/csv';
import { parseDecimal } from '../../../utils/number';
import { classifyExit } from '../../../utils/exitAnalysis';
import { i18n } from '../../../i18n';

type FieldKey =
  | 'asset' | 'traded_at' | 'trend_small_tf' | 'trend_small' | 'trend_m15' | 'timeframe' | 'result' | 'side'
  | 'entry' | 'stop_loss' | 'take_profit' | 'trend_large_tf' | 'trend_large' | 'volatility_pattern' | 'psychology'
  | 'is_standard_setup' | 'entry_factors' | 'probability' | 'hit_2r' | 'hit_3r' | 'moved_entry_at_1_5r'
  | 'risk_reward' | 'rr_achieved' | 'mae_r' | 'mfe_r' | 'is_news_trade' | 'pnl' | 'note' | 'exit_price' | 'closed_at';

const HEADER_ALIASES: Record<FieldKey, string[]> = {
  asset: ['tài sản', 'asset', 'symbol', 'mã', 'cặp'],
  traded_at: ['ngày', 'date', 'thời gian', 'time', 'ngày giờ'],
  trend_small_tf: ['tf khung nhỏ'],
  trend_small: ['xu hướng khung nhỏ'],
  trend_m15: ['xu hướng m15'],
  timeframe: ['tf', 'timeframe', 'khung'],
  result: ['kết quả', 'result'],
  side: ['buy/sell', 'side', 'loại lệnh', 'type'],
  entry: ['entry', 'giá vào'],
  stop_loss: ['sl', 'stop loss', 'stoploss'],
  take_profit: ['tp', 'take profit'],
  trend_large_tf: ['tf khung lớn'],
  trend_large: ['xu hướng khung lớn', 'xu hướng', 'trend'],
  volatility_pattern: ['mô hình biến động', 'mô hình', 'pattern'],
  psychology: ['tâm lý', 'psychology', 'emotion'],
  is_standard_setup: ['setup tiêu chuẩn', 'setup chuẩn'],
  entry_factors: ['yếu tố vào lệnh', 'entry factors'],
  probability: ['xác suất', 'probability'],
  hit_2r: ['2r'],
  hit_3r: ['3r'],
  moved_entry_at_1_5r: ['1,5r kéo entry', '1.5r kéo entry'],
  risk_reward: ['risk/reward', 'rr dự kiến'],
  rr_achieved: ['r:r', 'r', 'r multiple', 'r đạt'],
  mae_r: ['mae'],
  mfe_r: ['mfe'],
  is_news_trade: ['theo tin'],
  pnl: ['pnl', 'lãi/lỗ', 'profit'],
  note: ['ghi chú', 'note', 'notes'],
  exit_price: ['giá thoát', 'exit', 'exit price', 'close price', 'giá đóng'],
  closed_at: ['thời gian đóng', 'close time', 'giờ đóng'],
};

const RESULT_ALIASES: Record<string, TradeResult> = {
  win: 'win', thắng: 'win', tp: 'win', loss: 'loss', thua: 'loss', sl: 'loss',
  breakeven: 'breakeven', be: 'breakeven', hoà: 'breakeven', hòa: 'breakeven', open: 'open', 'đang mở': 'open',
};
const TRUE_VALUES = ['true', '1', 'x', '✓', 'có', 'yes', 'y'];

export interface ImportPreview {
  trades: TradeInput[];
  errors: string[];
  mappedHeaders: string[];
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, ' ');
}

function mapHeaders(headers: string[]): (FieldKey | null)[] {
  const used = new Set<FieldKey>();
  return headers.map((header) => {
    const normalized = normalizeHeader(header);
    const match = (Object.keys(HEADER_ALIASES) as FieldKey[]).find(
      (key) => !used.has(key) && HEADER_ALIASES[key].includes(normalized),
    );
    if (match) used.add(match);
    return match ?? null;
  });
}

export function parseTradeDate(text: string): string | null {
  const trimmed = text.trim();
  const vietnamese = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ T](\d{1,2}):(\d{2}))?/);
  const dotted = trimmed.match(/^(\d{4})\.(\d{2})\.(\d{2})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  let date: Date;
  if (vietnamese) {
    date = new Date(Number(vietnamese[3]), Number(vietnamese[2]) - 1, Number(vietnamese[1]), Number(vietnamese[4] ?? 0), Number(vietnamese[5] ?? 0));
  } else if (dotted) {
    date = new Date(Number(dotted[1]), Number(dotted[2]) - 1, Number(dotted[3]), Number(dotted[4] ?? 0), Number(dotted[5] ?? 0), Number(dotted[6] ?? 0));
  } else {
    date = new Date(trimmed);
  }
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const isTrue = (text: string) => TRUE_VALUES.includes(text.trim().toLowerCase());
const textOrNull = (text: string | undefined) => text?.trim() || null;

function toSide(text: string): TradeSide | null {
  const lower = text.trim().toLowerCase();
  if (lower.startsWith('b') || lower === 'long' || lower === 'mua') return 'buy';
  if (lower.startsWith('s') || lower === 'short' || lower === 'bán') return 'sell';
  return null;
}

function rowToTrade(row: Partial<Record<FieldKey, string>>, accountId: string | null): TradeInput | string {
  const asset = row.asset?.trim().toUpperCase();
  if (!asset) return i18n.t('journal.missingAsset');
  const tradedAt = row.traded_at ? parseTradeDate(row.traded_at) : null;
  if (!tradedAt) return i18n.t('journal.invalidDate', { tradedAt: row.traded_at ?? '' });
  const side = row.side ? toSide(row.side) : null;
  if (!side) return i18n.t('journal.invalidBuySell', { side: row.side ?? '' });
  const result = RESULT_ALIASES[row.result?.trim().toLowerCase() ?? ''] ?? 'open';
  const rrAchieved = parseDecimal(row.rr_achieved ?? '');
  if (result !== 'open' && rrAchieved === null) return i18n.t('journal.closedTradeMissingR');
  const probability = parseDecimal(row.probability?.replace('%', '') ?? '');
  const legacyTrend = textOrNull(row.trend_m15);
  const entry = parseDecimal(row.entry ?? '');
  const stopLoss = parseDecimal(row.stop_loss ?? '');
  const takeProfit = parseDecimal(row.take_profit ?? '');
  const exitPrice = parseDecimal(row.exit_price ?? '');

  return {
    account_id: accountId,
    asset,
    traded_at: tradedAt,
    side,
    result,
    timeframe: textOrNull(row.timeframe),
    entry,
    stop_loss: stopLoss,
    take_profit: takeProfit,
    trend_small_tf: textOrNull(row.trend_small_tf) ?? (legacyTrend ? 'M15' : null),
    trend_small: textOrNull(row.trend_small) ?? legacyTrend,
    trend_large_tf: textOrNull(row.trend_large_tf),
    trend_large: textOrNull(row.trend_large),
    volatility_pattern: textOrNull(row.volatility_pattern),
    psychology: textOrNull(row.psychology),
    is_standard_setup: isTrue(row.is_standard_setup ?? ''),
    entry_factors: (row.entry_factors ?? '').split(/[;,]/).map((item) => item.trim()).filter(Boolean),
    probability: probability === null ? null : Math.round(probability),
    hit_2r: isTrue(row.hit_2r ?? ''),
    hit_3r: isTrue(row.hit_3r ?? ''),
    moved_entry_at_1_5r: isTrue(row.moved_entry_at_1_5r ?? ''),
    risk_reward: parseDecimal((row.risk_reward ?? '').replace(/^1:/, '')),
    rr_achieved: rrAchieved,
    mae_r: parseDecimal(row.mae_r ?? ''),
    mfe_r: parseDecimal(row.mfe_r ?? ''),
    rules_followed: [],
    rules_total: 0,
    is_news_trade: isTrue(row.is_news_trade ?? ''),
    needs_review: false,
    external_ticket: null,
    exit_price: exitPrice,
    closed_at: row.closed_at ? parseTradeDate(row.closed_at) : null,
    exit_type: classifyExit({ side, entry, stopLoss, takeProfit, exitPrice }),
    pnl: parseDecimal(row.pnl ?? ''),
    note: textOrNull(row.note),
    screenshot_path: null,
  };
}

export function buildImportPreview(csvText: string, accountId: string | null): ImportPreview {
  return buildImportPreviewFromRows(parseCsv(csvText), accountId);
}

export function buildImportPreviewFromRows(rows: string[][], accountId: string | null): ImportPreview {
  const [headerRow, ...dataRows] = rows.filter((row) => row.some((cell) => cell.trim() !== ''));
  if (!headerRow) return { trades: [], errors: [i18n.t('journal.emptyFile')], mappedHeaders: [] };
  const fields = mapHeaders(headerRow);
  const trades: TradeInput[] = [];
  const errors: string[] = [];

  dataRows.forEach((cells, index) => {
    const row: Partial<Record<FieldKey, string>> = {};
    fields.forEach((field, column) => {
      if (field) row[field] = cells[column] ?? '';
    });
    const parsed = rowToTrade(row, accountId);
    if (typeof parsed === 'string') errors.push(i18n.t('journal.row', { index: index + 2, parsed }));
    else trades.push(parsed);
  });

  return { trades, errors, mappedHeaders: headerRow.filter((_, column) => fields[column]) };
}
