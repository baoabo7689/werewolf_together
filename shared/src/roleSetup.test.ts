import { expect, it } from 'vitest';
import { isRoleSetup } from './roleSetup';

it('accepts roles up to the number of seats', () => {
  expect(isRoleSetup([], 3)).toBe(true);
  expect(isRoleSetup([{ card: 'wolf', count: 2 }, { card: 'seer', count: 1 }], 3)).toBe(true);
  expect(isRoleSetup([{ card: 'wolf', count: 2 }, { card: 'seer', count: 2 }], 3)).toBe(false);
});

it('refuses malformed counts, repeated roles and other values', () => {
  const malformed = [null, 'wolf', [null], [{ card: 'wolf' }], [{ card: 7, count: 1 }]];
  const wrongCounts = [0, -1, 1.5, '1'].map((count) => [{ card: 'wolf', count }]);
  const repeated = [{ card: 'wolf', count: 1 }, { card: 'wolf', count: 1 }];
  expect([...malformed, ...wrongCounts, repeated].filter((value) => isRoleSetup(value, 9))).toEqual([]);
});

it('does not count a role that picks from the leftover cards', () => {
  const thief = { card: '088.SieuTrom', count: 1 };
  expect(isRoleSetup([{ card: 'wolf', count: 3 }, thief], 3)).toBe(true);
  expect(isRoleSetup([{ card: 'wolf', count: 4 }, thief], 3)).toBe(false);
});
