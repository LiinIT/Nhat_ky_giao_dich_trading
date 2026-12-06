import { useMemo } from 'react';
import type { Trade } from '../../../types/trade';
import { breakdownBy, computeStats } from '../../../utils/stats';
import { Card } from '../../../components/Card';
import { formatPercent, formatSigned } from '../../../utils/format';

const MIN_SAMPLE = 5;
const EARLY_EXIT_WARNING_RATIO = 0.4;

function buildInsights(trades: Trade[]): string[] {
  const insights: string[] = [];
  const setupRows = breakdownBy(trades, (t) => [t.is_standard_setup ? 'yes' : 'no']);
  const standard = setupRows.find((row) => row.key === 'yes');
  const nonStandard = setupRows.find((row) => row.key === 'no');
  if (standard && nonStandard && nonStandard.trades >= MIN_SAMPLE) {
    insights.push(
      `Lệnh đúng setup: TB ${formatSigned(standard.averageR, 'R')}/lệnh, lệnh ngoài setup: ${formatSigned(nonStandard.averageR, 'R')}/lệnh.`,
    );
  }

  const psychologyRows = breakdownBy(trades, (t) => (t.psychology ? [t.psychology] : [])).filter((row) => row.trades >= MIN_SAMPLE);
  const worstPsychology = psychologyRows.at(-1);
  if (worstPsychology && worstPsychology.totalR < 0) {
    insights.push(`Trạng thái "${worstPsychology.key}" đang gây lỗ nhiều nhất: ${formatSigned(worstPsychology.totalR, 'R')} qua ${worstPsychology.trades} lệnh.`);
  }

  const assetRows = breakdownBy(trades, (t) => [t.asset]).filter((row) => row.trades >= MIN_SAMPLE);
  const bestAsset = assetRows[0];
  if (bestAsset && bestAsset.totalR > 0) {
    insights.push(`Tài sản hiệu quả nhất: ${bestAsset.key} (${formatSigned(bestAsset.totalR, 'R')}, win rate ${formatPercent(bestAsset.winRate)}).`);
  }

  const winsWithExit = trades.filter((t) => t.result === 'win' && t.exit_type);
  const earlyProfits = winsWithExit.filter((t) => t.exit_type === 'early_profit').length;
  if (winsWithExit.length >= MIN_SAMPLE && earlyProfits / winsWithExit.length >= EARLY_EXIT_WARNING_RATIO) {
    insights.push(`${formatPercent((earlyProfits / winsWithExit.length) * 100)} lệnh thắng bị chốt lời sớm trước TP. Cân nhắc để lệnh chạy tới TP hoặc đặt TP gần hơn.`);
  }
  const lossesWithExit = trades.filter((t) => t.result === 'loss' && t.exit_type);
  const earlyCuts = lossesWithExit.filter((t) => t.exit_type === 'early_cut').length;
  if (lossesWithExit.length >= MIN_SAMPLE && earlyCuts / lossesWithExit.length >= EARLY_EXIT_WARNING_RATIO) {
    insights.push(`${formatPercent((earlyCuts / lossesWithExit.length) * 100)} lệnh thua bị cắt trước SL. Kiểm tra lại có phải do cảm xúc không.`);
  }

  const stats = computeStats(trades);
  if (stats.longestLossStreak >= 4) {
    insights.push(`Chuỗi thua dài nhất ${stats.longestLossStreak} lệnh. Cân nhắc quy tắc dừng giao dịch sau N lệnh thua liên tiếp.`);
  }
  return insights;
}

export function InsightList({ trades }: { trades: Trade[] }) {
  const insights = useMemo(() => buildInsights(trades), [trades]);

  return (
    <Card title="Nhận định tự động">
      {insights.length ? (
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {insights.map((insight) => <li key={insight}>{insight}</li>)}
        </ul>
      ) : (
        <p className="text-sm text-muted">Cần thêm dữ liệu (≥ {MIN_SAMPLE} lệnh mỗi nhóm) để đưa ra nhận định.</p>
      )}
    </Card>
  );
}
