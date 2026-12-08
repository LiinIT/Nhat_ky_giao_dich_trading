import { Navigate } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { LoadingState } from '../../components/StateViews';
import { useAccessStatus } from '../../hooks/useSecurity';
import { BanForm } from './components/BanForm';
import { BansTable } from './components/BansTable';
import { SecurityEventsCard } from './components/SecurityEventsCard';
import { SignInLogCard } from './components/SignInLogCard';
import { VentBlocklistCard } from './components/VentBlocklistCard';
import { i18n } from '../../i18n';

export function AdminPage() {
  const { data: access, isLoading } = useAccessStatus();
  if (isLoading) return <LoadingState />;
  if (!access?.is_admin) return <Navigate to="/" replace />;

  return (
    <>
      <PageHeader title={i18n.t('social.admin')} subtitle={i18n.t('social.banUnbanIpAccount')} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_2fr]">
        <BanForm />
        <BansTable />
      </div>
      <div className="mt-4">
        <SignInLogCard />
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
