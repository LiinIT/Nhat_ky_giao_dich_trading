import { PageHeader } from '../../components/PageHeader';
import { AccountsCard } from './components/AccountsCard';
import { TransactionsCard } from './components/TransactionsCard';
import { ProfileCard } from './components/ProfileCard';
import { PrivacyCard } from './components/PrivacyCard';
import { OptionListsCard } from './components/OptionListsCard';
import { RiskLimitsCard } from './components/RiskLimitsCard';

export function AccountsPage() {
  return (
    <>
      <PageHeader title="Quản lý tài khoản" subtitle="Tài khoản giao dịch, nạp/rút, hồ sơ và danh mục tuỳ chọn" />
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <AccountsCard />
          <TransactionsCard />
        </div>
        <div className="space-y-4">
          <ProfileCard />
          <PrivacyCard />
          <RiskLimitsCard />
          <OptionListsCard />
        </div>
      </div>
    </>
  );
}
