import { registerSW } from 'virtual:pwa-register';

/**
 * Service worker = app works offline once opened (installed iPad/iPhone app).
 * Skipped inside Electron (file://), where everything is already local.
 * New versions are fetched in the background and applied on the next launch.
 */
export function registerOfflineSupport() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  if (import.meta.env.DEV) return;
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      // Look for updates every hour while the app stays open.
      if (registration) setInterval(() => void registration.update(), 60 * 60 * 1000);
    },
  });
}
