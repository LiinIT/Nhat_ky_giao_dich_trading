import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { log } from '../lib/logger';
import { NAV_ITEMS } from '../components/Sidebar';

const PAGE_SHORTCUTS: Record<string, string> = Object.fromEntries(NAV_ITEMS.map((item, index) => [String(index + 1), item.to]));
export const NEW_TRADE_EVENT = 'shortcut:new-trade';
export const FOCUS_SEARCH_EVENT = 'shortcut:focus-search';

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function useKeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      if (document.querySelector('[role="dialog"]')) return;

      const page = PAGE_SHORTCUTS[event.key];
      if (page) {
        navigate(page);
        return;
      }
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        log.d('[shortcuts] new trade');
        navigate('/journal?new=1');
      } else if (event.key === '/') {
        event.preventDefault();
        navigate('/journal');
        window.setTimeout(() => window.dispatchEvent(new Event(FOCUS_SEARCH_EVENT)), 0);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [navigate]);
}
