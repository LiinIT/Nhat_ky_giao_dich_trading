// Đọc báo cáo lịch sử MT5 (Toolbox → History → Report → HTML). Nhận diện theo dữ liệu, không theo tên cột,
// nên chạy được với mọi ngôn ngữ terminal.
import type { TradeInput, TradeResult, TradeSide } from '../types/trade';
import { zonedTimeToUtc } from './marketSessions';
import { classifyExit, isStopAtEntry } from './exitAnalysis';
import { i18n } from '../i18n';

export interface Mt5Position {
  ticket: string;
  openTime: string;
  symbol: string;
  side: TradeSide;
  volume: number;
  openPrice: number;
  stopLoss: number | null;
  takeProfit: number | null;
  closeTime: string;
  closePrice: number;
  commission: number;
  swap: number;
  profit: number;
}

export interface Mt5ImportOptions {
  accountId: string;
  serverTimeZone: string;
  stripSymbolSuffix: boolean;
}

export const SERVER_TIME_ZONES = [
  { value: 'Europe/Athens', label: i18n.t('accounts.gmt23Seasonal') },
  { value: 'UTC', label: 'GMT+0 (Exness)' },
  { value: 'Etc/GMT-2', label: i18n.t('accounts.fixedGmt2') },
  { value: 'Etc/GMT-3', label: i18n.t('accounts.fixedGmt3') },
  { value: 'Asia/Ho_Chi_Minh', label: i18n.t('accounts.vietnamTimeGmt7') },
];

const DATE_TIME = /^(\d{4})\.(\d{2})\.(\d{2})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/;
const PRICE_EPSILON = 1e-9;

export function decodeReportBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const isUtf16le = (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes.length > 1 && bytes[1] === 0x00);
  if (isUtf16le) return new TextDecoder('utf-16le').decode(buffer);
  const isUtf16be = bytes[0] === 0xfe && bytes[1] === 0xff;
  return new TextDecoder(isUtf16be ? 'utf-16be' : 'utf-8').decode(buffer);
}

function cleanCell(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseHtmlRows(html: string): string[][] {
  const rows: string[][] = [];
  for (const rowMatch of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells: string[] = [];
    for (const cellMatch of rowMatch[1].matchAll(/<t[dh]([^>]*)>([\s\S]*?)<\/t[dh]>/gi)) {
      const attrs = cellMatch[1];
      if (/class\s*=\s*["']?hidden/i.test(attrs)) continue;
      const span = Number(attrs.match(/colspan\s*=\s*["']?(\d+)/i)?.[1] ?? 1);
      cells.push(cleanCell(cellMatch[2]));
      for (let extra = 1; extra < span; extra += 1) cells.push('');
    }
    rows.push(cells);
  }
  return rows;
}

export function parseReportNumber(text: string): number | null {
  const normalized = text.replace(/[\s ]/g, '').replace(/,(?=\d{3}\b)/g, '');
  if (!normalized) return null;
  const value = Number(normalized.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
}

function toSide(text: string): TradeSide | null {
  const lower = text.toLowerCase();
  if (lower.startsWith('buy') || lower === 'mua') return 'buy';
  if (lower.startsWith('sell') || lower === 'bán') return 'sell';
  return null;
}

const isDateTime = (text: string) => DATE_TIME.test(text);

function toLevel(text: string | undefined): number | null {
  const value = parseReportNumber(text ?? '');
  return value === null || value === 0 ? null : value;
}

function parsePositionRow(cells: string[]): Mt5Position | null {
  const openIndex = cells.findIndex(isDateTime);
  if (openIndex < 0) return null;
  const closeOffset = cells.slice(openIndex + 1).findIndex(isDateTime);
  if (closeOffset < 0) return null;
  const closeIndex = openIndex + 1 + closeOffset;

  const head = cells.slice(openIndex + 1, closeIndex);
  const [ticket, symbol, type, volume, openPrice] = head.filter((cell) => cell !== '');
  const side = toSide(type ?? '');
  if (!side || !/^\d+$/.test(ticket ?? '') || !symbol) return null;

  const tail = cells.slice(closeIndex + 1).filter((cell) => cell !== '');
  if (tail.length < 3) return null;
  const [closePrice, commission, swap, profit] = tail.length >= 4 ? tail : [tail[0], '0', tail[1], tail[2]];

  const parsedOpen = parseReportNumber(openPrice ?? '');
  const parsedClose = parseReportNumber(closePrice);
  if (parsedOpen === null || parsedClose === null) return null;

  return {
    ticket,
    openTime: cells[openIndex],
    symbol,
    side,
    volume: parseReportNumber((volume ?? '').split('/')[0]) ?? 0,
    openPrice: parsedOpen,
    stopLoss: toLevel(head.length >= 7 ? head[head.length - 2] : undefined),
    takeProfit: toLevel(head.length >= 7 ? head[head.length - 1] : undefined),
    closeTime: cells[closeIndex],
    closePrice: parsedClose,
    commission: parseReportNumber(commission) ?? 0,
    swap: parseReportNumber(swap) ?? 0,
    profit: parseReportNumber(profit) ?? 0,
  };
}

export function parsePositions(html: string): Mt5Position[] {
  return parsePositionsFromRows(parseHtmlRows(html));
}

export function parsePositionsFromRows(rows: string[][]): Mt5Position[] {
  const seen = new Set<string>();
  const positions: Mt5Position[] = [];
  for (const row of rows) {
    const position = parsePositionRow(row);
    if (position && !seen.has(position.ticket)) {
      seen.add(position.ticket);
      positions.push(position);
    }
  }
  return positions;
}

export function serverTimeToIso(text: string, timeZone: string): string {
  const match = text.match(DATE_TIME);
  if (!match) throw new Error(i18n.t('accounts.invalidTime', { text }));
  const [, year, month, day, hour = '0', minute = '0', second = '0'] = match;
  return new Date(
    zonedTimeToUtc(Number(year), Number(month), Number(day), Number(hour), timeZone, Number(minute), Number(second)),
  ).toISOString();
}

export function normalizeSymbol(symbol: string): string {
  return symbol.replace(/\..*$/, '').replace(/[a-z_]+$/, '').replace(/[-_]$/, '').toUpperCase();
}

export function computeRMultiple(position: Mt5Position): number | null {
  const { side, openPrice, closePrice, stopLoss } = position;
  if (stopLoss === null) return null;
  const risk = side === 'buy' ? openPrice - stopLoss : stopLoss - openPrice;
  if (risk <= PRICE_EPSILON) return null;
  const reward = side === 'buy' ? closePrice - openPrice : openPrice - closePrice;
  return Math.round((reward / risk) * 100) / 100;
}

function resultOf(netProfit: number): TradeResult {
  if (netProfit > 0) return 'win';
  if (netProfit < 0) return 'loss';
  return 'breakeven';
}

export function positionToTrade(position: Mt5Position, options: Mt5ImportOptions): TradeInput {
  const netProfit = Math.round((position.profit + position.commission + position.swap) * 100) / 100;
  const exitInput = {
    side: position.side,
    entry: position.openPrice,
    stopLoss: position.stopLoss,
    takeProfit: position.takeProfit,
    exitPrice: position.closePrice,
  };
  const exitType = classifyExit(exitInput);
  const rMultiple = exitType === 'breakeven' && isStopAtEntry(exitInput) ? 0 : computeRMultiple(position);
  return {
    account_id: options.accountId,
    asset: options.stripSymbolSuffix ? normalizeSymbol(position.symbol) : position.symbol.toUpperCase(),
    traded_at: serverTimeToIso(position.openTime, options.serverTimeZone),
    side: position.side,
    result: resultOf(netProfit),
    timeframe: null,
    entry: position.openPrice,
    stop_loss: position.stopLoss,
    take_profit: position.takeProfit,
    trend_small_tf: null,
    trend_small: null,
    trend_large_tf: null,
    trend_large: null,
    volatility_pattern: null,
    psychology: null,
    is_standard_setup: false,
    entry_factors: [],
    probability: null,
    hit_2r: rMultiple !== null && rMultiple >= 2,
    hit_3r: rMultiple !== null && rMultiple >= 3,
    moved_entry_at_1_5r: isStopAtEntry(exitInput),
    risk_reward: null,
    rr_achieved: rMultiple,
    mae_r: null,
    mfe_r: null,
    rules_followed: [],
    rules_total: 0,
    is_news_trade: false,
    needs_review: true,
    external_ticket: position.ticket,
    exit_price: position.closePrice,
    closed_at: serverTimeToIso(position.closeTime, options.serverTimeZone),
    exit_type: exitType,
    pnl: netProfit,
    note: `MT5 #${position.ticket} · ${position.volume} lot`,
    screenshot_path: null,
  };
}

export interface Mt5ImportPreview {
  trades: TradeInput[];
  withoutR: number;
  totalPnl: number;
}

export function buildMt5Preview(rows: string[][], options: Mt5ImportOptions): Mt5ImportPreview {
  const trades = parsePositionsFromRows(rows).map((position) => positionToTrade(position, options));
  return {
    trades,
    withoutR: trades.filter((trade) => trade.rr_achieved === null).length,
    totalPnl: Math.round(trades.reduce((sum, trade) => sum + (trade.pnl ?? 0), 0) * 100) / 100,
  };
}

export interface Mt5BalanceOperation {
  time: string;
  amount: number;
  comment: string;
}

export interface Mt5BalanceInfo {
  startingBalance: number | null;
  endingBalance: number | null;
  operations: Mt5BalanceOperation[];
}

const BALANCE_TYPES = /^(balance|credit|deposit|withdrawal|số dư|tín dụng|nạp|rút)$/i;
const MIN_TRADE_DEAL_NUMBERS = 5;

interface DealRow {
  time: string;
  isBalanceOperation: boolean;
  profit: number;
  balance: number;
  fees: number;
  comment: string;
}

function parseDealRow(cells: string[]): DealRow | null {
  const dateIndexes = cells.flatMap((cell, index) => (isDateTime(cell) ? [index] : []));
  if (dateIndexes.length !== 1) return null;
  const timeIndex = dateIndexes[0];
  const after = cells.slice(timeIndex + 1);
  if (!/^\d+$/.test(after[0] ?? '')) return null;

  const symbol = after[1] ?? '';
  const type = after[2] ?? '';
  const numericIndexes = after.flatMap((cell, index) => (index > 2 && parseReportNumber(cell) !== null ? [index] : []));
  if (numericIndexes.length < 2) return null;
  const balanceIndex = numericIndexes[numericIndexes.length - 1];
  const profitIndex = numericIndexes[numericIndexes.length - 2];
  const isBalanceOperation = BALANCE_TYPES.test(type) || (!symbol && !toSide(type));
  if (!isBalanceOperation && !toSide(type)) return null;

  const feeIndexes = numericIndexes.length >= MIN_TRADE_DEAL_NUMBERS + 3 ? numericIndexes.slice(-5, -2) : numericIndexes.slice(-4, -2);
  const fees = isBalanceOperation ? 0 : feeIndexes.reduce((sum, index) => sum + (parseReportNumber(after[index]) ?? 0), 0);
  return {
    time: cells[timeIndex],
    isBalanceOperation,
    profit: parseReportNumber(after[profitIndex]) ?? 0,
    balance: parseReportNumber(after[balanceIndex]) ?? 0,
    fees,
    comment: after.slice(balanceIndex + 1).filter(Boolean).join(' '),
  };
}

const round2 = (value: number) => Math.round(value * 100) / 100;

export function parseBalanceInfo(rows: string[][]): Mt5BalanceInfo {
  const deals = rows.map(parseDealRow).filter((deal): deal is DealRow => deal !== null);
  if (!deals.length) return { startingBalance: null, endingBalance: null, operations: [] };
  const first = deals[0];
  return {
    startingBalance: round2(first.balance - first.profit - first.fees),
    endingBalance: deals[deals.length - 1].balance,
    operations: deals
      .filter((deal) => deal.isBalanceOperation && deal.profit !== 0)
      .map((deal) => ({ time: deal.time, amount: deal.profit, comment: deal.comment })),
  };
}

export interface AccountFundingPlan {
  initialBalance: number;
  transfers: { occurredAt: string; type: 'deposit' | 'withdraw'; amount: number; note: string | null }[];
}

export function planAccountFunding(info: Mt5BalanceInfo, timeZone: string): AccountFundingPlan | null {
  if (info.startingBalance === null) return null;
  const startsFromZero = info.startingBalance <= 0;
  const [firstOperation, ...laterOperations] = info.operations;
  const initialBalance = startsFromZero ? Math.max(firstOperation?.amount ?? 0, 0) : info.startingBalance;
  const transferOperations = startsFromZero ? laterOperations : info.operations;
  return {
    initialBalance,
    transfers: transferOperations.map((operation) => ({
      occurredAt: serverTimeToIso(operation.time, timeZone).slice(0, 10),
      type: operation.amount > 0 ? 'deposit' : 'withdraw',
      amount: Math.abs(operation.amount),
      note: operation.comment || 'MT5',
    })),
  };
}
