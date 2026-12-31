import { useEffect, useState } from 'react';
import { waitingPhase, type GamePhase, type PlayerSession } from '@ww/shared';
import { socket } from './socket';

export function useGamePhase(session: PlayerSession): GamePhase {
  const [phase, setPhase] = useState<GamePhase>(waitingPhase);

  useEffect(() => {
    const showPhase = (newPhase: GamePhase) => {
      const { remainingMs } = newPhase;
      setPhase(remainingMs === undefined ? newPhase : { ...newPhase, endsAt: Date.now() + remainingMs });
    };
    socket.on('gamePhase', showPhase);
    socket.emit('loadGamePhase', showPhase);
    return () => {
      socket.off('gamePhase', showPhase);
    };
  }, [session]);

  return phase;
}
