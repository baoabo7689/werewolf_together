import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadDefaultSetup } from './defaultSetup';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'ww-setup-'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  rmSync(folder, { recursive: true });
  vi.restoreAllMocks();
});

const loadText = (text: string) => {
  const defaultSetupFile = path.join(folder, 'default-setup.json');
  writeFileSync(defaultSetupFile, text);
  return loadDefaultSetup(defaultSetupFile);
};

it('reads the cards and counts', () => {
  expect(loadText('[{ "name": "Dân Làng", "card": "004.DanLang", "count": 3 }]')).toEqual([{ card: '004.DanLang', count: 3 }]);
});

it('gives no roles for a missing, broken or invalid file', () => {
  expect(loadDefaultSetup(path.join(folder, 'missing.json'))).toEqual([]);
  expect(loadText('[{')).toEqual([]);
  expect(loadText('[{ "card": "004.DanLang", "count": 0 }]')).toEqual([]);
});
