import type { SharedTrade } from '../types/friends';
import type { Trade } from '../types/trade';
import { i18n } from '../i18n';

export function sharedToTrade(shared: SharedTrade): Trade {
  return {
    ...shared,
    account_id: null,
    probability: null,
    mae_r: null,
    mfe_r: null,
    pnl: null,
    note: null,
    screenshot_path: null,
    external_ticket: null,
    created_at: shared.traded_at,
    updated_at: shared.traded_at,
  };
}

export function personLabel(person: { username: string | null; display_name: string | null }): string {
  return person.display_name || (person.username ? `@${person.username}` : i18n.t('social.user'));
}

export const USERNAME_PATTERN = /^[a-z0-9_.]{3,20}$/;
