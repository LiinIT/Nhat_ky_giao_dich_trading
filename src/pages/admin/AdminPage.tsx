import { Navigate } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { LoadingState } from '../../components/StateViews';
import { useAccessStatus } from '../../hooks/useSecurity';
import { BanForm } from './components/BanForm';
import { BansTable } from './components/BansTable';
import { SecurityEventsCard } from './components/SecurityEventsCard';
import { VentBlocklistCard } from './components/VentBlocklistCard';

export function AdminPage() {
  const { data: access, isLoading } = useAccessStatus();
  if (isLoading) return <LoadingState />;
  if (!access?.is_admin) return <Navigate to="/" replace />;

  return (
    <>
      <PageHeader title="Quản trị" subtitle="Ban / gỡ ban theo IP hoặc tài khoản, lịch sử và nhật ký bảo mật" />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_2fr]">
        <BanForm />
        <BansTable />
      </div>
      <div className="mt-4">
        <SecurityEventsCard />
      </div>
      <div className="mt-4">
        <VentBlocklistCard />
      </div>
    </>
  );
}
