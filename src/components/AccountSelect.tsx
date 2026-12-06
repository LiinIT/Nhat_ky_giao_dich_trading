import { useAccounts } from '../hooks/useAccounts';
import { useAccountFilter } from '../hooks/accountFilter';
import { ALL_ACCOUNTS } from '../constants/options';

export function AccountSelect() {
  const { data: accounts = [] } = useAccounts();
  const { selectedAccountId, setSelectedAccountId } = useAccountFilter();

  return (
    <select
      className="input w-auto max-w-[200px]"
      value={selectedAccountId}
      onChange={(event) => setSelectedAccountId(event.target.value)}
      aria-label="Lọc theo tài khoản"
    >
      <option value={ALL_ACCOUNTS}>Tất cả tài khoản</option>
      {accounts.map((account) => (
        <option key={account.id} value={account.id}>
          {account.name}
        </option>
      ))}
    </select>
  );
}
