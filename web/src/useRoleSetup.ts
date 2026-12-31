import { useEffect, useState } from 'react';
import type { PlayerSession, RoleCount } from '@ww/shared';
import { socket } from './socket';

export function useRoleSetup(session: PlayerSession): RoleCount[] {
  const [roleSetup, setRoleSetup] = useState<RoleCount[]>([]);

  useEffect(() => {
    socket.on('roleSetup', setRoleSetup);
    socket.emit('loadRoleSetup', setRoleSetup);
    return () => {
      socket.off('roleSetup', setRoleSetup);
    };
  }, [session]);

  return roleSetup;
}
