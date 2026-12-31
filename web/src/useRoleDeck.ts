import { useEffect, useState } from 'react';
import type { GamePhase, PlayerSession, RoleDeckView } from '@ww/shared';
import { socket } from './socket';

export function useRoleDeck(session: PlayerSession, { dayNumber, nightStep }: GamePhase): RoleDeckView {
  const [roleDeck, setRoleDeck] = useState<RoleDeckView>([]);

  useEffect(() => {
    const loadRoleDeck = () => {
      socket.emit('loadRoleDeck', setRoleDeck);
    };
    loadRoleDeck();
    socket.on('roleDeckChanged', loadRoleDeck);
    return () => {
      socket.off('roleDeckChanged', loadRoleDeck);
    };
  }, [session, dayNumber, nightStep]);

  return roleDeck;
}
