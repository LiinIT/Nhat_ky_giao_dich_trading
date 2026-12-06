import { useTranslation } from 'react-i18next';
import { useAccounts } from '../hooks/useAccounts';
import { useAccountFilter } from '../hooks/accountFilter';
import { ALL_ACCOUNTS } from '../constants/options';
import { Combobox } from './form/Combobox';

export function AccountSelect() {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { selectedAccountId, setSelectedAccountId } = useAccountFilter();
  const options = [
    { value: ALL_ACCOUNTS, label: t('allAccounts') },
    ...accounts.map((account) => ({ value: account.id, label: account.name })),
  ];

  return (
    <Combobox
      value={selectedAccountId}
      onChange={(id) => setSelectedAccountId(id || ALL_ACCOUNTS)}
      options={options}
      allowClear={false}
    />
  );
}
