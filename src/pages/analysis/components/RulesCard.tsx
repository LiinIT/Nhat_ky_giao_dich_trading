import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { useCreateRule, useDeleteRule, useRules } from '../../../hooks/useJournal';
import { Card } from '../../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';

export function RulesCard() {
  const { data: rules = [], isLoading, error, refetch } = useRules();
  const createRule = useCreateRule();
  const deleteRule = useDeleteRule();
  const [draft, setDraft] = useState('');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;
    createRule.mutate({ content, sortOrder: rules.length }, { onSuccess: () => setDraft('') });
  };

  const toggle = (id: string) =>
    setCheckedIds(checkedIds.includes(id) ? checkedIds.filter((item) => item !== id) : [...checkedIds, id]);

  return (
    <Card
      title="Checklist trước khi vào lệnh"
      actions={rules.length > 0 && <span className="text-xs text-muted">{checkedIds.length}/{rules.length}</span>}
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && !rules.length && <EmptyState message="Chưa có quy tắc nào" />}
      <ul className="space-y-1">
        {rules.map((rule) => (
          <li key={rule.id} className="group flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-surface-2">
            <input type="checkbox" checked={checkedIds.includes(rule.id)} onChange={() => toggle(rule.id)} />
            <span className={checkedIds.includes(rule.id) ? 'text-muted line-through' : ''}>{rule.content}</span>
            <button
              className="ml-auto text-xs text-muted opacity-0 hover:text-loss group-hover:opacity-100"
              onClick={() => deleteRule.mutate(rule.id)}
              aria-label="Xoá quy tắc"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleAdd} className="mt-3 flex gap-2">
        <input className="input" placeholder="VD: Chỉ vào lệnh khi H1 cùng xu hướng" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button className="btn-primary" disabled={createRule.isPending}>Thêm</button>
      </form>
      {checkedIds.length > 0 && (
        <button className="mt-2 text-xs text-muted hover:text-text" onClick={() => setCheckedIds([])}>Bỏ chọn tất cả</button>
      )}
    </Card>
  );
}
