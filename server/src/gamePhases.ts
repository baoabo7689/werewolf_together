import { existsSync, readFileSync } from 'node:fs';

export function loadGamePhases(gamePhasesFile: string): string {
  if (!existsSync(gamePhasesFile)) return '';
  try {
    return readFileSync(gamePhasesFile, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trim();
  } catch (error) {
    console.error(`Could not read ${gamePhasesFile}`, error);
    return '';
  }
}
