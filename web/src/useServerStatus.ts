import { useEffect, useState } from 'react';
import { socket } from './socket';

export interface ServerStatus {
  connected: boolean;
  onlineCount: number;
  latencyMs: number | null;
}

const pingIntervalMs = 5000;

export function useServerStatus(): ServerStatus {
  const [status, setStatus] = useState<ServerStatus>({ connected: false, onlineCount: 0, latencyMs: null });

  useEffect(() => {
    const measureLatency = () => {
      const sentAt = Date.now();
      socket.emit('ping', sentAt, () => {
        setStatus((current) => ({ ...current, latencyMs: Date.now() - sentAt }));
      });
    };

    const handleConnect = () => {
      setStatus((current) => ({ ...current, connected: true }));
      measureLatency();
    };
    const handleDisconnect = () => setStatus((current) => ({ ...current, connected: false, latencyMs: null }));
    const handleOnlineCount = (onlineCount: number) => setStatus((current) => ({ ...current, onlineCount }));

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('hello', ({ onlineCount }) => handleOnlineCount(onlineCount));
    socket.on('onlineCount', handleOnlineCount);
    socket.connect();
    const pingTimer = setInterval(measureLatency, pingIntervalMs);

    return () => {
      clearInterval(pingTimer);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('hello');
      socket.off('onlineCount', handleOnlineCount);
      socket.disconnect();
    };
  }, []);

  return status;
}
