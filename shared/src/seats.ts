export type RoomSeats = (string | null)[];

export const seatCountMin = 1;
export const seatCountMax = 30;
export const defaultSeatCount = 12;

export const emptySeats = (seatCount: number): RoomSeats => Array.from({ length: seatCount }, () => null);

export function isSeatCount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= seatCountMin && (value as number) <= seatCountMax;
}

export const votableNames = (seats: RoomSeats, isTesting = false): RoomSeats =>
  isTesting ? seats.map((seatedName, seatIndex) => seatedName ?? `Ghế ${seatIndex + 1}`) : seats;
