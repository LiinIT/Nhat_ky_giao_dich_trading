import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '../../../components/Card';

interface GuideCardProps {
  title: string;
  Icon: LucideIcon;
  items?: string[];
  ordered?: boolean;
  children?: ReactNode;
}

export function GuideCard({ title, Icon, items = [], ordered = false, children }: GuideCardProps) {
  const List = ordered ? 'ol' : 'ul';
  return (
    <Card>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent/15 text-accent">
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h2>
      {items.length > 0 && (
        <List className={`space-y-1.5 pl-5 text-sm leading-6 text-text/85 ${ordered ? 'list-decimal' : 'list-disc'}`}>
          {items.map((item) => <li key={item}>{item}</li>)}
        </List>
      )}
      {children}
    </Card>
  );
}
