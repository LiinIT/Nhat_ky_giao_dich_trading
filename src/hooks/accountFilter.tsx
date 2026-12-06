import { createContext, useContext, useState, type ReactNode } from 'react';
import { ALL_ACCOUNTS } from '../constants/options';

const STORAGE_KEY = 'selected-account';

interface AccountFilterState {
  selectedAccountId: string;
  setSelectedAccountId: (id: string) => void;
}

const AccountFilterContext = createContext<AccountFilterState>({
  selectedAccountId: ALL_ACCOUNTS,
  setSelectedAccountId: () => undefined,
});

function readStoredAccount(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ALL_ACCOUNTS;
  } catch {
    return ALL_ACCOUNTS;
  }
}

export function AccountFilterProvider({ children }: { children: ReactNode }) {
  const [selectedAccountId, setSelected] = useState(readStoredAccount);

  const setSelectedAccountId = (id: string) => {
    setSelected(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // storage unavailable (private mode) — selection just won't persist
    }
  };

  return (
    <AccountFilterContext.Provider value={{ selectedAccountId, setSelectedAccountId }}>
      {children}
    </AccountFilterContext.Provider>
  );
}

export function useAccountFilter(): AccountFilterState {
  return useContext(AccountFilterContext);
}
