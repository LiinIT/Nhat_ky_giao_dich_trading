import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import { SCREENSHOT_BUCKET } from '../constants/options';
import { compressImage } from '../utils/image';

const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function uploadScreenshot(userId: string, original: File): Promise<string> {
  const file = await compressImage(original);
  const extension = file.name.split('.').pop() ?? 'png';
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  log.d(`[storageService] uploadScreenshot path=${path}`);
  const { error } = await supabase.storage.from(SCREENSHOT_BUCKET).upload(path, file);
  if (error) throw error;
  return path;
}

export async function getScreenshotUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(SCREENSHOT_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}

export async function deleteScreenshots(paths: string[]): Promise<void> {
  if (!paths.length) return;
  log.d(`[storageService] deleteScreenshots count=${paths.length}`);
  const { error } = await supabase.storage.from(SCREENSHOT_BUCKET).remove(paths);
  if (error) throw error;
}

export async function deleteScreenshot(path: string): Promise<void> {
  log.d(`[storageService] deleteScreenshot path=${path}`);
  const { error } = await supabase.storage.from(SCREENSHOT_BUCKET).remove([path]);
  if (error) throw error;
}
