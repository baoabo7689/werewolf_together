import { useEffect, useState } from 'react';
import type { DealtRole, GamePhase, PlayerSession, PlayerVote, RoleRecord } from '@ww/shared';
import { socket } from './socket';

export function useGameRoles(session: PlayerSession, isModerator: boolean, { dayNumber, dayStep, nightStep }: GamePhase) {
  const [dealtRoles, setDealtRoles] = useState<DealtRole[]>([]);
  const [roleHistory, setRoleHistory] = useState<RoleRecord[]>([]);
  const [liveVotes, setLiveVotes] = useState<PlayerVote[]>([]);

  useEffect(() => {
    let isCurrent = true;
    const showVotes = (votes: PlayerVote[]) => {
      if (isCurrent) setLiveVotes(votes);
    };
    setLiveVotes([]);
    socket.on('liveVotes', showVotes);
    socket.emit('loadLiveVotes', showVotes);
    const loadDealtRoles = () => {
      socket.emit('loadDealtRoles', (roles, records) => {
        if (!isCurrent) return;
        setDealtRoles(roles);
        setRoleHistory(records);
      });
    };
    loadDealtRoles();
    socket.on('roleDeckChanged', loadDealtRoles);
    return () => {
      isCurrent = false;
      socket.off('liveVotes', showVotes);
      socket.off('roleDeckChanged', loadDealtRoles);
    };
  }, [session, isModerator, dayNumber, dayStep, nightStep]);

  return { dealtRoles, roleHistory, liveVotes };
}
