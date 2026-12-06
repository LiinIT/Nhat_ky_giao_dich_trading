import { log } from './logger';

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => log.i('[sw] registered'))
      .catch((error) => log.w('[sw] registration failed', error));
  });
}
