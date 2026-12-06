import { describe, expect, it } from 'vitest';
import { buildMt5Preview, parseBalanceInfo, parseHtmlRows, planAccountFunding, computeRMultiple, decodeReportBuffer, normalizeSymbol, parsePositions, parseReportNumber, positionToTrade, serverTimeToIso } from './mt5Report';

const row = (cells: string[]) => `<tr bgcolor="#F7F7F7" align="right">${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`;

const REPORT = `
<html><body><table>
<tr align="center"><th colspan="13" style="height: 25px"><div><b>Positions</b></div></th></tr>
<tr align="center" bgcolor="#E5F0FC"><td>Time</td><td>Position</td><td>Symbol</td><td>Type</td><td>Volume</td><td>Price</td><td>S / L</td><td>T / P</td><td>Time</td><td>Price</td><td>Commission</td><td>Swap</td><td>Profit</td></tr>
${row(['2026.12.01 10:15:00', '5012345', 'XAUUSDm', 'buy', '0.10', '2 650.50', '2 640.50', '2 680.50', '2026.12.01 14:20:11', '2 670.50', '-0.70', '0.00', '200.00'])}
<tr bgcolor="#FFFFFF" align="right"><td>2026.12.02 08:00:00</td><td>5012346</td><td>EURUSD.pro</td><td>sell</td><td class="hidden" colspan="8"></td><td>0.50</td><td>1.05500</td><td>1.06000</td><td></td><td>2026.12.02 09:30:00</td><td>1.05800</td><td>-3.50</td><td>-1.20</td><td>-150.00</td></tr>
${row(['2026.12.03 03:00:00', '5012347', 'BTCUSD', 'buy', '0.01', '96 000.00', '', '', '2026.12.03 05:00:00', '95 500.00', '0.00', '0.00', '-5.00'])}
<tr align="center"><th colspan="13"><div><b>Orders</b></div></th></tr>
${row(['2026.12.01 10:15:00', '7001', 'XAUUSDm', 'buy', '0.10 / 0.10', 'market', '', '', '2026.12.01 10:15:00', 'filled', '', '', ''])}
<tr align="center"><th colspan="13"><div><b>Deals</b></div></th></tr>
${row(['2026.12.01 10:15:00', '9001', 'XAUUSDm', 'buy', 'in', '0.10', '2 650.50', '7001', '-0.70', '0.00', '0.00', '0.00', '10 000.00'])}
</table></body></html>`;

describe('parseReportNumber', () => {
  it('handles spaces as thousand separators and signs', () => {
    expect(parseReportNumber('2 650.50')).toBe(2650.5);
    expect(parseReportNumber('-1 234.56')).toBe(-1234.56);
    expect(parseReportNumber('')).toBeNull();
  });
});

describe('parsePositions', () => {
  const positions = parsePositions(REPORT);

  it('reads only position rows (skips orders and deals)', () => {
    expect(positions.map((position) => position.ticket)).toEqual(['5012345', '5012346', '5012347']);
  });

  it('maps every column including hidden cells and empty SL/TP', () => {
    expect(positions[0]).toMatchObject({ symbol: 'XAUUSDm', side: 'buy', volume: 0.1, openPrice: 2650.5, stopLoss: 2640.5, takeProfit: 2680.5, closePrice: 2670.5, commission: -0.7, profit: 200 });
    expect(positions[1]).toMatchObject({ side: 'sell', openPrice: 1.055, stopLoss: 1.06, takeProfit: null, closePrice: 1.058, swap: -1.2, profit: -150 });
    expect(positions[2]).toMatchObject({ stopLoss: null, takeProfit: null });
  });
});

describe('computeRMultiple', () => {
  it('computes R for buy and sell from the stop loss', () => {
    const [buy, sell, noStop] = parsePositions(REPORT);
    expect(computeRMultiple(buy)).toBe(2);
    expect(computeRMultiple(sell)).toBe(-0.6);
    expect(computeRMultiple(noStop)).toBeNull();
  });

  it('returns null when the stop was moved to break-even or beyond', () => {
    const [buy] = parsePositions(REPORT);
    expect(computeRMultiple({ ...buy, stopLoss: buy.openPrice })).toBeNull();
    expect(computeRMultiple({ ...buy, stopLoss: buy.openPrice + 5 })).toBeNull();
  });
});

describe('normalizeSymbol', () => {
  it('strips broker suffixes', () => {
    expect(normalizeSymbol('XAUUSDm')).toBe('XAUUSD');
    expect(normalizeSymbol('EURUSD.pro')).toBe('EURUSD');
    expect(normalizeSymbol('US30.cash')).toBe('US30');
    expect(normalizeSymbol('BTCUSD')).toBe('BTCUSD');
  });
});

describe('serverTimeToIso', () => {
  it('converts broker server time to UTC', () => {
    expect(serverTimeToIso('2026.12.01 10:15:00', 'UTC')).toBe('2026-12-01T10:15:00.000Z');
    expect(serverTimeToIso('2026.12.01 10:15:00', 'Europe/Athens')).toBe('2026-12-01T08:15:00.000Z');
    expect(serverTimeToIso('2026.07.01 10:15:00', 'Europe/Athens')).toBe('2026-07-01T07:15:00.000Z');
  });
});

describe('buildMt5Preview', () => {
  it('builds trades flagged for review with net PnL and ticket', () => {
    const preview = buildMt5Preview(parseHtmlRows(REPORT), { accountId: 'acc', serverTimeZone: 'UTC', stripSymbolSuffix: true });
    expect(preview.trades).toHaveLength(3);
    expect(preview.withoutR).toBe(1);
    expect(preview.totalPnl).toBe(39.6);
    expect(preview.trades[0]).toMatchObject({ asset: 'XAUUSD', result: 'win', rr_achieved: 2, hit_2r: true, pnl: 199.3, needs_review: true, external_ticket: '5012345', account_id: 'acc' });
    expect(preview.trades[2]).toMatchObject({ result: 'loss', rr_achieved: null });
  });
});

describe('decodeReportBuffer', () => {
  it('decodes UTF-16LE files written by MT5', () => {
    const text = '<html>Positions</html>';
    const bytes = new Uint8Array(2 + text.length * 2);
    bytes.set([0xff, 0xfe]);
    [...text].forEach((char, index) => bytes.set([char.charCodeAt(0), 0], 2 + index * 2));
    expect(decodeReportBuffer(bytes.buffer)).toContain('Positions');
  });
});

describe('exit analysis on import', () => {
  it('classifies exits and keeps close price/time for the detail popup', () => {
    const preview = buildMt5Preview(parseHtmlRows(REPORT), { accountId: 'acc', serverTimeZone: 'UTC', stripSymbolSuffix: true });
    expect(preview.trades[0]).toMatchObject({ exit_type: 'early_profit', exit_price: 2670.5, closed_at: '2026-12-01T14:20:11.000Z' });
    expect(preview.trades[1].exit_type).toBe('early_cut');
  });

  it('sets R to 0 and flags the stop move when SL was moved to entry and hit', () => {
    const [position] = parsePositions(REPORT);
    const trade = positionToTrade({ ...position, stopLoss: position.openPrice, closePrice: position.openPrice, profit: 0 }, {
      accountId: 'acc', serverTimeZone: 'UTC', stripSymbolSuffix: true,
    });
    expect(trade).toMatchObject({ exit_type: 'breakeven', rr_achieved: 0, moved_entry_at_1_5r: true });
  });
});

const dealRow = (cells: string[]) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`;
const DEALS_REPORT = `<table>
<tr><th colspan="13"><b>Deals</b></th></tr>
<tr><td>Time</td><td>Deal</td><td>Symbol</td><td>Type</td><td>Direction</td><td>Volume</td><td>Price</td><td>Order</td><td>Commission</td><td>Fee</td><td>Swap</td><td>Profit</td><td>Balance</td><td>Comment</td></tr>
${dealRow(['2026.11.30 09:00:00', '1', '', 'balance', '', '', '', '', '0.00', '0.00', '0.00', '100 000.00', '100 000.00', 'Initial deposit'])}
${dealRow(['2026.12.01 10:15:00', '2', 'XAUUSD', 'buy', 'in', '0.10', '2 650.50', '7001', '-0.70', '0.00', '0.00', '0.00', '99 999.30', ''])}
${dealRow(['2026.12.01 14:20:11', '3', 'XAUUSD', 'sell', 'out', '0.10', '2 670.50', '7002', '0.00', '0.00', '0.00', '200.00', '100 199.30', ''])}
${dealRow(['2026.12.02 08:00:00', '4', '', 'balance', '', '', '', '', '', '', '', '-500.00', '99 699.30', 'Withdrawal'])}
</table>`;

describe('parseBalanceInfo', () => {
  it('reads starting balance, operations and ending balance from deals', () => {
    const info = parseBalanceInfo(parseHtmlRows(DEALS_REPORT));
    expect(info.startingBalance).toBe(0);
    expect(info.endingBalance).toBe(99699.3);
    expect(info.operations).toEqual([
      { time: '2026.11.30 09:00:00', amount: 100000, comment: 'Initial deposit' },
      { time: '2026.12.02 08:00:00', amount: -500, comment: 'Withdrawal' },
    ]);
  });

  it('derives the balance before the first deal when the report starts mid-history', () => {
    const partial = DEALS_REPORT.replace(/<tr><td>2026\.11\.30[\s\S]*?<\/tr>/, '');
    expect(parseBalanceInfo(parseHtmlRows(partial)).startingBalance).toBe(100000);
  });

  it('ignores position and order rows (two timestamps)', () => {
    expect(parseBalanceInfo(parseHtmlRows(REPORT)).operations).toEqual([]);
  });
});

describe('planAccountFunding', () => {
  it('uses the first deposit as initial balance and the rest as transfers', () => {
    const plan = planAccountFunding(parseBalanceInfo(parseHtmlRows(DEALS_REPORT)), 'UTC');
    expect(plan).toEqual({
      initialBalance: 100000,
      transfers: [{ occurredAt: '2026-12-02', type: 'withdraw', amount: 500, note: 'Withdrawal' }],
    });
  });
});
