import { existsSync, readFileSync } from 'node:fs';
import { isRoleSetup, seatCountMax, type RoleCount } from '@ww/shared';

export function loadDefaultSetup(defaultSetupFile: string): RoleCount[] {
  if (!existsSync(defaultSetupFile)) return [];
  try {
    const savedSetup: unknown = JSON.parse(readFileSync(defaultSetupFile, 'utf8'));
    if (isRoleSetup(savedSetup, seatCountMax)) return savedSetup.map(({ card, count }) => ({ card, count }));
    console.error(`Ignored ${defaultSetupFile}: a role or its count is not valid`);
  } catch (error) {
    console.error(`Could not read ${defaultSetupFile}`, error);
  }
  return [];
}
