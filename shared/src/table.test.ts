import { describe, expect, it } from 'vitest';
import { adjacentCluster, neighborSeats, seatPosition } from './table';

describe('seatPosition', () => {
  const center = { x: 100, y: 100 };

  it('puts seat 0 at the top of the table', () => {
    const point = seatPosition(0, 8, 50, center);
    expect(point.x).toBeCloseTo(100);
    expect(point.y).toBeCloseTo(50);
  });

  it('goes clockwise, so a quarter of the way round is on the right', () => {
    const point = seatPosition(2, 8, 50, center);
    expect(point.x).toBeCloseTo(150);
    expect(point.y).toBeCloseTo(100);
  });
});

describe('neighborSeats', () => {
  it('wraps around the round table', () => {
    expect(neighborSeats(0, 9)).toEqual([8, 1]);
    expect(neighborSeats(8, 9)).toEqual([7, 0]);
  });
});

describe('adjacentCluster', () => {
  it('returns the three seats a Bảo Vệ 3 or Thám Tử covers', () => {
    expect(adjacentCluster(0, 12)).toEqual([11, 0, 1]);
  });
});
