import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAccounts } from '../../../hooks/useAccounts';
import { useAccountFilter } from '../../../hooks/accountFilter';
import { ALL_ACCOUNTS } from '../../../constants/options';

export function AccountTabs() {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const { selectedAccountId, setSelectedAccountId } = useAccountFilter();
  const tabs = [{ id: ALL_ACCOUNTS, name: t('overview.all') }, ...accounts.filter((account) => account.is_active).map(({ id, name }) => ({ id, name }))];

  return (
    <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface-2 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setSelectedAccountId(tab.id)}
          className={`relative shrink-0 rounded-full px-4 py-1.5 text-sm transition-colors ${
            selectedAccountId === tab.id ? 'text-on-accent' : 'text-muted hover:text-text'
          }`}
        >
          {selectedAccountId === tab.id && (
            <motion.span layoutId="overview-account" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
          )}
          <span className="relative">{tab.name}</span>
        </button>
      ))}
    </div>
  );
}
