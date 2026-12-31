import { expect, it } from 'vitest';
import { emptyRoomLifetimeMs, EmptyRooms } from './emptyRooms';

it('expires a room only after it stayed empty for the whole time', () => {
  const emptyRooms = new EmptyRooms();
  const occupied = new Set([7]);
  const expiredAt = (now: number) => emptyRooms.expiredAt(now, [7, 8], (roomNumber) => occupied.has(roomNumber));
  expect(expiredAt(0)).toEqual([]);
  expect(expiredAt(emptyRoomLifetimeMs - 1)).toEqual([]);
  expect(expiredAt(emptyRoomLifetimeMs)).toEqual([8]);
  occupied.add(8);
  expect(expiredAt(emptyRoomLifetimeMs + 1)).toEqual([]);
  occupied.delete(8);
  expect(expiredAt(emptyRoomLifetimeMs + 2)).toEqual([]);
  expect(expiredAt(2 * emptyRoomLifetimeMs + 2)).toEqual([8]);
});
