export interface SeatPoint {
  x: number;
  y: number;
}

export function seatPosition(seatIndex: number, seatCount: number, radius: number, center: SeatPoint): SeatPoint {
  const angle = (2 * Math.PI * seatIndex) / seatCount - Math.PI / 2;
  return {
    x: center.x + radius * Math.cos(angle),
    y: center.y + radius * Math.sin(angle),
  };
}

export function neighborSeats(seatIndex: number, seatCount: number): [left: number, right: number] {
  return [(seatIndex - 1 + seatCount) % seatCount, (seatIndex + 1) % seatCount];
}

export function adjacentCluster(centerSeat: number, seatCount: number): [number, number, number] {
  const [left, right] = neighborSeats(centerSeat, seatCount);
  return [left, centerSeat, right];
}
