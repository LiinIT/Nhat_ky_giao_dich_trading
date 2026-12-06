import { personLabel } from '../../../utils/sharedTrades';

export function PersonAvatar({ person }: { person: { username: string | null; display_name: string | null } }) {
  const label = personLabel(person).replace('@', '');
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-sm font-bold uppercase text-accent">
      {label.slice(0, 1)}
    </span>
  );
}
