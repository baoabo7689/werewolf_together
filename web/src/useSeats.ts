import { useEffect, useState } from 'react';
import { defaultSeatCount, emptySeats, type PlayerSession, type RoomSeats } from '@ww/shared';
import { socket } from './socket';

export function useSeats(session: PlayerSession): RoomSeats {
  const [seats, setSeats] = useState<RoomSeats>(() => emptySeats(defaultSeatCount));

  useEffect(() => {
    socket.on('seats', setSeats);
    socket.emit('loadSeats', setSeats);
    return () => {
      socket.off('seats', setSeats);
    };
  }, [session]);

  return seats;
}
