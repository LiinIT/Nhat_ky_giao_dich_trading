import { useState } from 'react';
import { log } from '../lib/logger';
import { isFullPassCode } from '../utils/courseLock';

const STORAGE_KEY = 'course-full-pass';

function readStoredPass(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    log.w('[course] localStorage unavailable, full pass not restored');
    return false;
  }
}

function storePass(isActive: boolean) {
  try {
    if (isActive) localStorage.setItem(STORAGE_KEY, '1');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    log.w('[course] localStorage unavailable, full pass kept for this session only');
  }
}

/** Mã "full pass" mở toàn bộ bài và mô hình kết hợp, lưu trên trình duyệt này. */
export function useCourseFullPass() {
  const [hasFullPass, setHasFullPass] = useState(readStoredPass);

  const redeem = (code: string): boolean => {
    if (!isFullPassCode(code)) {
      log.w('[course] full pass rejected');
      return false;
    }
    log.i('[course] full pass unlocked');
    storePass(true);
    setHasFullPass(true);
    return true;
  };

  const revoke = () => {
    log.i('[course] full pass revoked');
    storePass(false);
    setHasFullPass(false);
  };

  return { hasFullPass, redeem, revoke };
}
