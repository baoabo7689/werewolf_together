import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { loadGamePhases } from './gamePhases';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'ww-phases-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

it('reads the text as saved by Notepad', () => {
  const gamePhasesFile = path.join(folder, 'phases.txt');
  writeFileSync(gamePhasesFile, '\uFEFFĐêm 1:\r\nCupid\r\n\r\nNgày 1:\r\n');
  expect(loadGamePhases(gamePhasesFile)).toBe('Đêm 1:\nCupid\n\nNgày 1:');
});

it('gives an empty text for a missing file', () => {
  expect(loadGamePhases(path.join(folder, 'missing.txt'))).toBe('');
});
