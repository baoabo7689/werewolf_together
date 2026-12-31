import { socket } from './socket';

const checkIntervalMs = 30_000;
const scriptPattern = /\/assets\/index-[^"]+\.js/;

const isTyping = () => document.activeElement instanceof HTMLInputElement && document.activeElement.value !== '';

export function reloadWhenUpdated(): void {
  const runningScript = scriptPattern.exec(document.head.innerHTML)?.[0];
  if (!runningScript) return;

  const checkForUpdate = async () => {
    try {
      const response = await fetch('/', { cache: 'no-store' });
      const latestScript = scriptPattern.exec(await response.text())?.[0];
      if (response.ok && latestScript && latestScript !== runningScript && !isTyping()) window.location.reload();
    } catch {
      return;
    }
  };

  socket.on('connect', () => void checkForUpdate());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void checkForUpdate();
  });
  window.setInterval(() => void checkForUpdate(), checkIntervalMs);
}
