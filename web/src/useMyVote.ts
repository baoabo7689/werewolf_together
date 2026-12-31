import { useEffect, useState } from 'react';
import type { GamePhase, PlayerSession } from '@ww/shared';
import { socket } from './socket';

export function useMyVote(session: PlayerSession, { dayNumber, dayStep, nightStep }: GamePhase) {
  const [myVote, setMyVote] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    setMyVote(null);
    socket.emit('loadMyVote', (vote) => {
      if (isCurrent) setMyVote(vote);
    });
    return () => {
      isCurrent = false;
    };
  }, [session, dayNumber, dayStep, nightStep]);

  const castVote = (vote: string) =>
    socket.emit('castVote', vote, (isAccepted) => {
      if (isAccepted) setMyVote(vote);
    });

  return { myVote, castVote };
}
