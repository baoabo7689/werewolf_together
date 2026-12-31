export interface RoleCount {
  card: string;
  count: number;
}

const cardLengthMax = 40;

const leftoverPickingCards = ['088.SieuTrom'];

export const takesSeat = (card: string) => !leftoverPickingCards.includes(card);

export const seatRoleCount = (roleCounts: RoleCount[]) =>
  roleCounts.reduce((total, { card, count }) => (takesSeat(card) ? total + count : total), 0);

export const hasEnoughPlayers = (roleCounts: RoleCount[], seatedCount: number) => seatRoleCount(roleCounts) <= seatedCount;

function isRoleCount(value: unknown): value is RoleCount {
  const { card, count } = (value ?? {}) as Partial<RoleCount>;
  return typeof card === 'string' && card.length <= cardLengthMax && Number.isInteger(count) && (count as number) >= 1;
}

export function isRoleSetup(value: unknown, seatCount: number): value is RoleCount[] {
  if (!Array.isArray(value) || !value.every(isRoleCount)) return false;
  const cards = new Set(value.map(({ card }) => card));
  return cards.size === value.length && seatRoleCount(value) <= seatCount;
}
