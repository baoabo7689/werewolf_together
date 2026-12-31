import { describe, expect, it } from 'vitest';
import { roleCardUrl, roleThumbnailUrl } from './roleImages';
import { roles } from './roles';

describe('roles', () => {
  it('has a card image and a thumbnail for every role', () => {
    const rolesWithoutImages = roles.filter(({ card }) => !roleCardUrl(card) || !roleThumbnailUrl(card));
    expect(rolesWithoutImages).toEqual([]);
  });

  it('lists every role once', () => {
    expect(new Set(roles.map((role) => role.name)).size).toBe(roles.length);
  });
});
