import type { Trade } from '../types/trade';
import { closedTradesOf, sessionOf, sortByTradedAt } from './stats';
import { methodologyOf } from '../constants/entryFactorGroups';

export type DiagnosticCategory = 'psychology' | 'discipline' | 'technical' | 'risk' | 'exit' | 'timing' | 'strength';
export type DiagnosticSeverity = 'high' | 'medium' | 'low' | 'positive';

export interface Diagnostic {
  id: string;
  category: DiagnosticCategory;
  severity: DiagnosticSeverity;
  title: string;
  evidence: string;
  reason: string;
  fix: string;
}

export const MIN_SAMPLE = 5;
const MEANINGFUL_GAP_R = 0.3;
const HIGH_GAP_R = 0.8;
const REVENGE_WINDOW_MS = 60 * 60_000;
const OVERTRADE_DAILY_COUNT = 4;
const EARLY_EXIT_RATIO = 0.4;
const OVERSIZED_LOSS_R = -1.15;
const LOW_PLANNED_RR = 1.5;
const SCALP_MINUTES = 5;
const WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

interface GroupStats {
  count: number;
  avgR: number;
  winRate: number;
}

function statsOf(trades: Trade[]): GroupStats {
  const withR = trades.filter((trade) => trade.rr_achieved !== null);
  const decisive = trades.filter((trade) => trade.result === 'win' || trade.result === 'loss');
  const wins = decisive.filter((trade) => trade.result === 'win').length;
  return {
    count: trades.length,
    avgR: withR.length ? withR.reduce((sum, trade) => sum + (trade.rr_achieved ?? 0), 0) / withR.length : 0,
    winRate: decisive.length ? (wins / decisive.length) * 100 : 0,
  };
}

const r = (value: number) => `${value > 0 ? '+' : ''}${(Math.round(value * 100) / 100).toString()}R`;
const pct = (value: number) => `${Math.round(value)}%`;

function severityOfGap(gap: number): DiagnosticSeverity {
  if (gap >= HIGH_GAP_R) return 'high';
  return gap >= MEANINGFUL_GAP_R * 2 ? 'medium' : 'low';
}

function groupBy(trades: Trade[], keyOf: (trade: Trade) => string[]): Map<string, Trade[]> {
  const groups = new Map<string, Trade[]>();
  for (const trade of trades) {
    for (const key of keyOf(trade)) {
      const group = groups.get(key) ?? [];
      group.push(trade);
      groups.set(key, group);
    }
  }
  return groups;
}

function worstGroup(trades: Trade[], keyOf: (trade: Trade) => string[], baseline: GroupStats) {
  return [...groupBy(trades, keyOf).entries()]
    .map(([key, group]) => ({ key, stats: statsOf(group) }))
    .filter(({ stats }) => stats.count >= MIN_SAMPLE && stats.avgR < 0 && baseline.avgR - stats.avgR >= MEANINGFUL_GAP_R)
    .sort((a, b) => a.stats.avgR - b.stats.avgR)[0];
}

function bestGroup(trades: Trade[], keyOf: (trade: Trade) => string[], baseline: GroupStats) {
  return [...groupBy(trades, keyOf).entries()]
    .map(([key, group]) => ({ key, stats: statsOf(group) }))
    .filter(({ stats }) => stats.count >= MIN_SAMPLE && stats.avgR > 0 && stats.avgR - baseline.avgR >= MEANINGFUL_GAP_R)
    .sort((a, b) => b.stats.avgR - a.stats.avgR)[0];
}

function compareSplit(inGroup: Trade[], outGroup: Trade[]) {
  if (inGroup.length < MIN_SAMPLE || outGroup.length < MIN_SAMPLE) return null;
  const inside = statsOf(inGroup);
  const outside = statsOf(outGroup);
  const gap = outside.avgR - inside.avgR;
  return gap >= MEANINGFUL_GAP_R ? { inside, outside, gap } : null;
}

function isCounterTrend(trade: Trade): boolean {
  const trend = (trade.trend_large ?? '').toLowerCase();
  if (!trend) return false;
  const isUp = /tăng|up|bull/.test(trend);
  const isDown = /giảm|down|bear/.test(trend);
  return (trade.side === 'buy' && isDown) || (trade.side === 'sell' && isUp);
}

function revengeTrades(sorted: Trade[]): Trade[] {
  return sorted.filter((trade, index) => {
    const previous = sorted[index - 1];
    if (!previous || previous.result !== 'loss') return false;
    const previousEnd = new Date(previous.closed_at ?? previous.traded_at).getTime();
    return new Date(trade.traded_at).getTime() - previousEnd <= REVENGE_WINDOW_MS;
  });
}

function afterLossStreak(sorted: Trade[]): Trade[] {
  return sorted.filter((_, index) => index >= 2 && sorted[index - 1].result === 'loss' && sorted[index - 2].result === 'loss');
}

export function diagnoseTrades(trades: Trade[]): Diagnostic[] {
  const closed = sortByTradedAt(closedTradesOf(trades));
  if (closed.length < MIN_SAMPLE) return [];
  const baseline = statsOf(closed);
  const diagnostics: Diagnostic[] = [];
  const push = (diagnostic: Diagnostic) => diagnostics.push(diagnostic);

  const psychology = worstGroup(closed, (t) => (t.psychology ? [t.psychology] : []), baseline);
  if (psychology) {
    push({
      id: 'psychology-state',
      category: 'psychology',
      severity: severityOfGap(baseline.avgR - psychology.stats.avgR),
      title: `Trạng thái “${psychology.key}” đang gây lỗ`,
      evidence: `${psychology.stats.count} lệnh · TB ${r(psychology.stats.avgR)}/lệnh · WR ${pct(psychology.stats.winRate)} (chung: ${r(baseline.avgR)}, WR ${pct(baseline.winRate)})`,
      reason: 'Cảm xúc chi phối khiến vào lệnh vội, entry xấu, bỏ qua tín hiệu xác nhận hoặc đặt SL/TP cảm tính.',
      fix: `Khi nhận ra đang “${psychology.key}”: dừng 15 phút, đọc lại checklist, chỉ vào lệnh bằng lệnh chờ tại vùng đã vẽ trước; nếu không đủ điều kiện thì bỏ qua.`,
    });
  }

  const revengeSet = new Set(revengeTrades(closed));
  const revenge = compareSplit([...revengeSet], closed.filter((trade) => !revengeSet.has(trade)));
  if (revenge) {
    push({
      id: 'revenge',
      category: 'psychology',
      severity: severityOfGap(revenge.gap),
      title: 'Dấu hiệu revenge trade sau lệnh thua',
      evidence: `${revenge.inside.count} lệnh vào trong vòng 60 phút sau lệnh thua · TB ${r(revenge.inside.avgR)} (các lệnh khác ${r(revenge.outside.avgR)})`,
      reason: 'Muốn gỡ lại ngay khoản lỗ làm hạ tiêu chuẩn vào lệnh và tăng rủi ro.',
      fix: 'Đặt quy tắc nghỉ tối thiểu 60 phút sau mỗi lệnh thua; ghi lại cảm xúc trước khi vào lệnh tiếp theo.',
    });
  }

  const tiltSet = new Set(afterLossStreak(closed));
  const tilt = compareSplit([...tiltSet], closed.filter((trade) => !tiltSet.has(trade)));
  if (tilt) {
    push({
      id: 'tilt',
      category: 'psychology',
      severity: severityOfGap(tilt.gap),
      title: 'Kết quả xấu đi sau 2 lệnh thua liên tiếp',
      evidence: `${tilt.inside.count} lệnh sau chuỗi 2 thua · TB ${r(tilt.inside.avgR)}, WR ${pct(tilt.inside.winRate)} (bình thường ${r(tilt.outside.avgR)})`,
      reason: 'Chuỗi thua làm mất tự tin hoặc nóng vội, dẫn tới quyết định kém.',
      fix: 'Đặt “Dừng sau N lệnh thua liên tiếp” = 2 ở trang Tài khoản → Quản lý rủi ro; quay lại ngày hôm sau.',
    });
  }

  const nonStandard = compareSplit(closed.filter((t) => !t.is_standard_setup), closed.filter((t) => t.is_standard_setup));
  if (nonStandard) {
    push({
      id: 'off-setup',
      category: 'discipline',
      severity: severityOfGap(nonStandard.gap),
      title: 'Lệnh ngoài setup tiêu chuẩn kém hiệu quả',
      evidence: `Ngoài setup: ${nonStandard.inside.count} lệnh, TB ${r(nonStandard.inside.avgR)} · Đúng setup: TB ${r(nonStandard.outside.avgR)}`,
      reason: 'Vào lệnh theo cảm giác, thiếu xác nhận nên xác suất thắng và R:R đều thấp hơn.',
      fix: 'Chỉ giao dịch setup đã kiểm chứng; viết rõ điều kiện setup vào Checklist và tick đủ trước mỗi lệnh.',
    });
  }

  const withChecklist = closed.filter((t) => t.rules_total > 0);
  const violated = compareSplit(
    withChecklist.filter((t) => t.rules_followed.length < t.rules_total),
    withChecklist.filter((t) => t.rules_followed.length >= t.rules_total),
  );
  if (violated) {
    push({
      id: 'rules',
      category: 'discipline',
      severity: severityOfGap(violated.gap),
      title: 'Vi phạm checklist làm giảm kết quả',
      evidence: `Có vi phạm: ${violated.inside.count} lệnh, TB ${r(violated.inside.avgR)} · Tuân thủ 100%: TB ${r(violated.outside.avgR)}`,
      reason: 'Bỏ qua quy tắc đã đặt ra chính là nguồn lỗ có thể tránh được.',
      fix: 'Coi checklist là điều kiện bắt buộc: thiếu một mục = không vào lệnh.',
    });
  }

  const tradesPerDay = new Map<string, number>();
  for (const trade of closed) {
    const day = new Date(trade.traded_at).toDateString();
    tradesPerDay.set(day, (tradesPerDay.get(day) ?? 0) + 1);
  }
  const busyDay = (t: Trade) => (tradesPerDay.get(new Date(t.traded_at).toDateString()) ?? 0) >= OVERTRADE_DAILY_COUNT;
  const overtrade = compareSplit(closed.filter(busyDay), closed.filter((t) => !busyDay(t)));
  if (overtrade) {
    push({
      id: 'overtrading',
      category: 'discipline',
      severity: severityOfGap(overtrade.gap),
      title: `Overtrading: ngày từ ${OVERTRADE_DAILY_COUNT} lệnh trở lên kém hơn`,
      evidence: `Ngày nhiều lệnh: TB ${r(overtrade.inside.avgR)}/lệnh · Ngày ít lệnh: TB ${r(overtrade.outside.avgR)}/lệnh`,
      reason: 'Càng nhiều lệnh, chất lượng setup càng giảm và mệt mỏi tăng.',
      fix: `Giới hạn tối đa ${OVERTRADE_DAILY_COUNT - 1} lệnh/ngày ở trang Tài khoản → Quản lý rủi ro.`,
    });
  }

  const counterTrend = compareSplit(closed.filter(isCounterTrend), closed.filter((t) => t.trend_large && !isCounterTrend(t)));
  if (counterTrend) {
    push({
      id: 'counter-trend',
      category: 'technical',
      severity: severityOfGap(counterTrend.gap),
      title: 'Đánh ngược xu hướng khung lớn',
      evidence: `Ngược xu hướng: ${counterTrend.inside.count} lệnh, TB ${r(counterTrend.inside.avgR)} · Thuận xu hướng: TB ${r(counterTrend.outside.avgR)}`,
      reason: 'Dòng tiền khung lớn thường thắng; bắt đỉnh đáy có xác suất thấp.',
      fix: 'Xác định xu hướng H4/D1 trước; chỉ tìm điểm vào theo chiều đó ở khung nhỏ, trừ khi có CHoCH/MSS rõ ràng.',
    });
  }

  const methodology = worstGroup(closed, (t) => [...new Set(t.entry_factors.map(methodologyOf))], baseline);
  if (methodology) {
    push({
      id: 'methodology',
      category: 'technical',
      severity: severityOfGap(baseline.avgR - methodology.stats.avgR),
      title: `Phương pháp “${methodology.key}” chưa hiệu quả`,
      evidence: `${methodology.stats.count} lệnh · TB ${r(methodology.stats.avgR)} · WR ${pct(methodology.stats.winRate)}`,
      reason: 'Có thể chưa nắm vững điều kiện áp dụng, hoặc phương pháp không hợp với tài sản/khung bạn giao dịch.',
      fix: 'Backtest lại phương pháp này trên tài sản chính; tạm giảm khối lượng hoặc dừng dùng cho đến khi có kết quả dương.',
    });
  }

  const factor = worstGroup(closed, (t) => t.entry_factors, baseline);
  if (factor && factor.key !== methodology?.key) {
    push({
      id: 'factor',
      category: 'technical',
      severity: severityOfGap(baseline.avgR - factor.stats.avgR),
      title: `Yếu tố “${factor.key}” thường dẫn tới lệnh lỗ`,
      evidence: `${factor.stats.count} lệnh · TB ${r(factor.stats.avgR)} · WR ${pct(factor.stats.winRate)}`,
      reason: 'Yếu tố này có thể đang được dùng đơn lẻ, thiếu xác nhận thêm.',
      fix: 'Chỉ dùng khi kết hợp ít nhất một yếu tố khác (vd cấu trúc + vùng giá), hoặc loại khỏi checklist.',
    });
  }

  const asset = worstGroup(closed, (t) => [t.asset], baseline);
  if (asset) {
    push({
      id: 'asset',
      category: 'technical',
      severity: severityOfGap(baseline.avgR - asset.stats.avgR),
      title: `${asset.key} đang làm giảm hiệu suất`,
      evidence: `${asset.stats.count} lệnh · TB ${r(asset.stats.avgR)} · WR ${pct(asset.stats.winRate)}`,
      reason: 'Mỗi tài sản có biến động và giờ chạy riêng; cách giao dịch hiện tại chưa phù hợp.',
      fix: `Tạm ngừng hoặc giảm khối lượng ${asset.key}; tập trung vào tài sản đang có kết quả dương.`,
    });
  }

  const noStop = closed.filter((t) => t.stop_loss === null);
  if (noStop.length >= MIN_SAMPLE) {
    const stats = statsOf(noStop);
    push({
      id: 'no-stop',
      category: 'risk',
      severity: noStop.length / closed.length >= 0.3 ? 'high' : 'medium',
      title: 'Nhiều lệnh không đặt Stop Loss',
      evidence: `${noStop.length}/${closed.length} lệnh (${pct((noStop.length / closed.length) * 100)}) không có SL · WR ${pct(stats.winRate)}`,
      reason: 'Không có SL thì không đo được rủi ro, dễ để một lệnh lỗ xoá sạch nhiều lệnh thắng.',
      fix: 'Bắt buộc đặt SL ngay khi vào lệnh tại điểm làm sai luận điểm; tính khối lượng theo % rủi ro (công cụ bên dưới).',
    });
  }

  const oversized = closed.filter((t) => t.rr_achieved !== null && t.rr_achieved <= OVERSIZED_LOSS_R);
  if (oversized.length >= 2) {
    const worst = Math.min(...oversized.map((t) => t.rr_achieved ?? 0));
    push({
      id: 'oversized-loss',
      category: 'risk',
      severity: oversized.length >= MIN_SAMPLE ? 'high' : 'medium',
      title: 'Lệnh lỗ vượt quá 1R',
      evidence: `${oversized.length} lệnh lỗ quá 1R · tệ nhất ${r(worst)}`,
      reason: 'Thường do dời SL xa hơn, gồng lỗ, trượt giá khi ra tin hoặc nhồi lệnh.',
      fix: 'Không bao giờ dời SL ra xa; tránh giữ lệnh qua tin lớn; nếu trượt giá thường xuyên, giảm khối lượng giờ ra tin.',
    });
  }

  const lowPlanned = compareSplit(
    closed.filter((t) => t.risk_reward !== null && t.risk_reward < LOW_PLANNED_RR),
    closed.filter((t) => t.risk_reward !== null && t.risk_reward >= LOW_PLANNED_RR),
  );
  if (lowPlanned) {
    push({
      id: 'low-rr',
      category: 'risk',
      severity: severityOfGap(lowPlanned.gap),
      title: `R:R dự kiến dưới 1:${LOW_PLANNED_RR} kém hiệu quả`,
      evidence: `R:R thấp: ${lowPlanned.inside.count} lệnh, TB ${r(lowPlanned.inside.avgR)} · R:R ≥ 1:${LOW_PLANNED_RR}: TB ${r(lowPlanned.outside.avgR)}`,
      reason: 'R:R thấp đòi hỏi win rate rất cao mới có lãi; chỉ vài lệnh thua là âm.',
      fix: `Chỉ vào lệnh khi TP hợp lý cho R:R ≥ 1:${LOW_PLANNED_RR}; nếu không thì chờ entry tốt hơn.`,
    });
  }

  const winsWithExit = closed.filter((t) => t.result === 'win' && t.exit_type);
  const earlyProfits = winsWithExit.filter((t) => t.exit_type === 'early_profit');
  if (winsWithExit.length >= MIN_SAMPLE && earlyProfits.length / winsWithExit.length >= EARLY_EXIT_RATIO) {
    push({
      id: 'early-profit',
      category: 'exit',
      severity: earlyProfits.length / winsWithExit.length >= 0.6 ? 'high' : 'medium',
      title: 'Chốt lời sớm trước TP',
      evidence: `${earlyProfits.length}/${winsWithExit.length} lệnh thắng (${pct((earlyProfits.length / winsWithExit.length) * 100)}) đóng trước TP`,
      reason: 'Sợ mất lợi nhuận khiến R trung bình của lệnh thắng nhỏ, không bù được lệnh thua.',
      fix: 'Chốt một phần ở 1R–1.5R và kéo SL về entry, phần còn lại để chạy tới TP; không nhìn chart liên tục khi đã có lệnh.',
    });
  }

  const lossesWithExit = closed.filter((t) => t.result === 'loss' && t.exit_type);
  const earlyCuts = lossesWithExit.filter((t) => t.exit_type === 'early_cut');
  if (lossesWithExit.length >= MIN_SAMPLE && earlyCuts.length / lossesWithExit.length >= EARLY_EXIT_RATIO) {
    push({
      id: 'early-cut',
      category: 'exit',
      severity: 'medium',
      title: 'Cắt lỗ trước khi chạm SL',
      evidence: `${earlyCuts.length}/${lossesWithExit.length} lệnh thua đóng trước SL`,
      reason: 'Có thể do SL đặt quá xa nên phải cắt tay, hoặc do lo lắng khi giá đi ngược.',
      fix: 'Đặt SL đúng điểm làm sai luận điểm rồi để thị trường quyết định; nếu hay cắt sớm, thu hẹp SL và giảm khối lượng.',
    });
  }

  const winnersWithMfe = closed.filter((t) => t.result === 'win' && t.mfe_r !== null && t.rr_achieved !== null);
  if (winnersWithMfe.length >= MIN_SAMPLE) {
    const leftOnTable = winnersWithMfe.reduce((sum, t) => sum + ((t.mfe_r ?? 0) - (t.rr_achieved ?? 0)), 0) / winnersWithMfe.length;
    if (leftOnTable >= 1) {
      push({
        id: 'left-on-table',
        category: 'exit',
        severity: leftOnTable >= 2 ? 'high' : 'medium',
        title: 'Bỏ lỡ nhiều lợi nhuận trên lệnh thắng',
        evidence: `MFE trung bình cao hơn R chốt ${r(leftOnTable)} mỗi lệnh thắng`,
        reason: 'TP đặt quá gần hoặc thoát lệnh trước khi giá đi hết biên độ.',
        fix: 'Đặt TP tại vùng thanh khoản/cản tiếp theo; dùng trailing stop theo cấu trúc thay vì TP cố định.',
      });
    }
  }

  const session = worstGroup(closed, (t) => [sessionOf(t.traded_at)], baseline);
  if (session) {
    push({
      id: 'session',
      category: 'timing',
      severity: severityOfGap(baseline.avgR - session.stats.avgR),
      title: `${session.key} không hợp với bạn`,
      evidence: `${session.stats.count} lệnh · TB ${r(session.stats.avgR)} · WR ${pct(session.stats.winRate)}`,
      reason: 'Biến động và thanh khoản mỗi phiên khác nhau; setup của bạn có thể chỉ hoạt động tốt ở phiên khác.',
      fix: 'Tránh giao dịch phiên này, hoặc chỉ quan sát và đánh dấu vùng giá cho phiên kế tiếp.',
    });
  }

  const weekday = worstGroup(closed, (t) => [WEEKDAYS[new Date(t.traded_at).getDay()]], baseline);
  if (weekday) {
    push({
      id: 'weekday',
      category: 'timing',
      severity: 'low',
      title: `${weekday.key} thường là ngày lỗ`,
      evidence: `${weekday.stats.count} lệnh · TB ${r(weekday.stats.avgR)}`,
      reason: 'Có thể do lịch tin tức, đầu/cuối tuần thanh khoản thấp, hoặc thói quen giao dịch ngày đó.',
      fix: `Giảm khối lượng hoặc chỉ vào lệnh A+ vào ${weekday.key}.`,
    });
  }

  const news = compareSplit(closed.filter((t) => t.is_news_trade), closed.filter((t) => !t.is_news_trade));
  if (news) {
    push({
      id: 'news',
      category: 'timing',
      severity: severityOfGap(news.gap),
      title: 'Giao dịch quanh giờ ra tin kém hiệu quả',
      evidence: `Theo tin: ${news.inside.count} lệnh, TB ${r(news.inside.avgR)} · Không theo tin: TB ${r(news.outside.avgR)}`,
      reason: 'Spread giãn, trượt giá và biến động hai chiều khiến SL dễ bị quét.',
      fix: 'Không vào lệnh 15–30 phút trước/sau tin High impact (xem lịch ở trang Tin tức).',
    });
  }

  const holding = (t: Trade) => (t.closed_at ? (new Date(t.closed_at).getTime() - new Date(t.traded_at).getTime()) / 60_000 : null);
  const scalp = compareSplit(
    closed.filter((t) => (holding(t) ?? Infinity) < SCALP_MINUTES),
    closed.filter((t) => (holding(t) ?? -1) >= SCALP_MINUTES),
  );
  if (scalp) {
    push({
      id: 'too-short',
      category: 'timing',
      severity: 'low',
      title: `Lệnh giữ dưới ${SCALP_MINUTES} phút thường lỗ`,
      evidence: `${scalp.inside.count} lệnh ngắn · TB ${r(scalp.inside.avgR)} (lệnh dài hơn ${r(scalp.outside.avgR)})`,
      reason: 'Vào/thoát quá nhanh thường là phản ứng cảm xúc với nhiễu giá.',
      fix: 'Chỉ vào lệnh theo khung đã chọn; đợi nến đóng cửa trước khi quyết định thoát.',
    });
  }

  const strengths: [string, ReturnType<typeof bestGroup>, string][] = [
    ['Tài sản', bestGroup(closed, (t) => [t.asset], baseline), 'Ưu tiên tài sản này, cân nhắc tăng nhẹ khối lượng khi đủ điều kiện.'],
    ['Phương pháp', bestGroup(closed, (t) => [...new Set(t.entry_factors.map(methodologyOf))], baseline), 'Đây là “edge” của bạn — tập trung tối ưu và ghi chép kỹ phương pháp này.'],
    ['Phiên', bestGroup(closed, (t) => [sessionOf(t.traded_at)], baseline), 'Dành thời gian giao dịch chính vào phiên này.'],
  ];
  for (const [label, group, fix] of strengths) {
    if (!group) continue;
    push({
      id: `strength-${label}`,
      category: 'strength',
      severity: 'positive',
      title: `${label} hiệu quả nhất: ${group.key}`,
      evidence: `${group.stats.count} lệnh · TB ${r(group.stats.avgR)} · WR ${pct(group.stats.winRate)} (chung ${r(baseline.avgR)})`,
      reason: 'Kết quả vượt trội so với trung bình của bạn.',
      fix,
    });
  }

  const order: Record<DiagnosticSeverity, number> = { high: 0, medium: 1, low: 2, positive: 3 };
  return diagnostics.sort((a, b) => order[a.severity] - order[b.severity]);
}
