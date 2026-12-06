import type { LucideIcon } from 'lucide-react';

interface ConceptSectionProps {
  title: string;
  Icon: LucideIcon;
  items?: string[];
  text?: string;
  tone?: string;
}

export function ConceptSection({ title, Icon, items, text, tone = 'text-accent' }: ConceptSectionProps) {
  if (!items?.length && !text) return null;
  return (
    <section>
      <h4 className={`mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${tone}`}>
        <Icon className="h-3.5 w-3.5" />
        {title}
      </h4>
      {text && <p className="text-sm leading-relaxed">{text}</p>}
      {items && (
        <ul className="space-y-1 text-sm leading-relaxed">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
