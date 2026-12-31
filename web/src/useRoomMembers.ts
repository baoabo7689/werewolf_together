import { useEffect, useState } from 'react';
import type { PlayerSession, RoomMember } from '@ww/shared';
import { socket } from './socket';

export function useRoomMembers(session: PlayerSession): RoomMember[] {
  const [members, setMembers] = useState<RoomMember[]>([]);

  useEffect(() => {
    socket.on('roomMembers', setMembers);
    socket.emit('loadRoomMembers', setMembers);
    return () => {
      socket.off('roomMembers', setMembers);
    };
  }, [session]);

  return members;
}
