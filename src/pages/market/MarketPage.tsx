import { PageHeader } from '../../components/PageHeader';
import { AiLockOverlay } from './components/AiLockOverlay';
import { MarketAnalysisCard } from './components/MarketAnalysisCard';

export function MarketPage() {
  return (
    <>
      <PageHeader
        title="Phân tích thị trường"
        subtitle="Claude Code (gói Pro) tổng hợp tin, lịch kinh tế, Polymarket và tra cứu web — tự chạy 3 lần/ngày hoặc bấm Phân tích"
      />
      <AiLockOverlay>
        <MarketAnalysisCard />
      </AiLockOverlay>
    </>
  );
}
