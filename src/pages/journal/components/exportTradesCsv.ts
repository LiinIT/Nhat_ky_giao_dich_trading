import type { Trade } from '../../../types/trade';
import { log } from '../../../lib/logger';

export const CSV_COLUMNS: [string, (trade: Trade) => unknown][] = [
  ['Tài sản', (t) => t.asset],
  ['Ngày', (t) => t.traded_at],
  ['TF khung nhỏ', (t) => t.trend_small_tf],
  ['Xu hướng khung nhỏ', (t) => t.trend_small],
  ['TF', (t) => t.timeframe],
  ['Kết quả', (t) => t.result],
  ['BUY/SELL', (t) => t.side],
  ['Entry', (t) => t.entry],
  ['SL', (t) => t.stop_loss],
  ['TP', (t) => t.take_profit],
  ['TF khung lớn', (t) => t.trend_large_tf],
  ['Xu hướng khung lớn', (t) => t.trend_large],
  ['Mô hình biến động', (t) => t.volatility_pattern],
  ['Tâm lý', (t) => t.psychology],
  ['Setup tiêu chuẩn', (t) => t.is_standard_setup],
  ['Yếu tố vào lệnh', (t) => t.entry_factors.join('; ')],
  ['Xác suất', (t) => t.probability],
  ['2R', (t) => t.hit_2r],
  ['3R', (t) => t.hit_3r],
  ['1,5R kéo entry', (t) => t.moved_entry_at_1_5r],
  ['Risk/Reward', (t) => t.risk_reward],
  ['R:R', (t) => t.rr_achieved],
  ['MAE', (t) => t.mae_r],
  ['MFE', (t) => t.mfe_r],
  ['Quy tắc tuân thủ', (t) => t.rules_followed.join('; ')],
  ['Tổng quy tắc', (t) => t.rules_total],
  ['Theo tin', (t) => t.is_news_trade],
  ['Giá thoát', (t) => t.exit_price],
  ['Thời gian đóng', (t) => t.closed_at],
  ['Kiểu thoát', (t) => t.exit_type],
  ['PnL', (t) => t.pnl],
  ['Ghi chú', (t) => t.note],
];

function escapeCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function exportTradesCsv(trades: Trade[]): void {
  log.i(`[exportTradesCsv] exporting ${trades.length} trades`);
  const header = CSV_COLUMNS.map(([label]) => label).join(',');
  const rows = trades.map((trade) => CSV_COLUMNS.map(([, read]) => escapeCell(read(trade))).join(','));
  const blob = new Blob(['﻿' + [header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `nhat-ky-giao-dich-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
