import { createContext, useContext, useState, type ReactNode } from 'react';
import { log } from '../lib/logger';

// Khoá giao diện tạm thời (không phải bảo mật thật — quyền thật nằm ở bảng ai_operators + RLS).
const PASSPHRASE_SHA256 = '93348a2cab18ecb1e18580d8dfac736aa6a53948f4fa3a716aaa7e1eead723a8';
const STORAGE_KEY = 'ai-unlocked';

interface AiUnlockState {
  isUnlocked: boolean;
  unlock: (passphrase: string) => Promise<boolean>;
  lock: () => void;
}

const AiUnlockContext = createContext<AiUnlockState>({
  isUnlocked: false,
  unlock: async () => false,
  lock: () => undefined,
});

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function readStored(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === PASSPHRASE_SHA256;
  } catch {
    return false;
  }
}

function writeStored(value: string | null) {
  try {
    if (value === null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // storage unavailable — unlock lasts for this page load only
  }
}

export function AiUnlockProvider({ children }: { children: ReactNode }) {
  const [isUnlocked, setIsUnlocked] = useState(readStored);

  const unlock = async (passphrase: string) => {
    const isMatch = (await sha256(passphrase.trim())) === PASSPHRASE_SHA256;
    log.i(`[aiUnlock] unlock attempt success=${isMatch}`);
    if (isMatch) {
      writeStored(PASSPHRASE_SHA256);
      setIsUnlocked(true);
    }
    return isMatch;
  };

  const lock = () => {
    writeStored(null);
    setIsUnlocked(false);
  };

  return <AiUnlockContext.Provider value={{ isUnlocked, unlock, lock }}>{children}</AiUnlockContext.Provider>;
}

export function useAiUnlock(): AiUnlockState {
  return useContext(AiUnlockContext);
}
