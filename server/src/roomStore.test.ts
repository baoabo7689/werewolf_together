import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { defaultSeatCount, emptySeats, type LoginForm } from '@ww/shared';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { RoomRegistry } from './roomRegistry';
import { RoomStore } from './roomStore';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'ww-rooms-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

const startServer = () => new RoomRegistry(() => true, () => false, new RoomStore(path.join(folder, 'rooms.json')));
const moderatorForm: LoginForm = { playerName: 'An', password: 'pw1', roomNumber: '7', asModerator: true, hostKey: 'k' };

it('keeps rooms, phases, seats and logins across a restart', () => {
  const beforeRestart = startServer();
  const login = beforeRestart.login(moderatorForm);
  beforeRestart.changeSeatCount(7, 'An', 2);
  beforeRestart.login({ ...moderatorForm, playerName: 'Binh', asModerator: false });
  beforeRestart.sit(7, 'Binh', 1);
  beforeRestart.finishSetup(7, 'An', [{ card: 'wolf', count: 1 }]);
  beforeRestart.changePhase(7, 'An', 'next');

  const afterRestart = startServer();
  expect(afterRestart.roomNumbers()).toEqual([7]);
  expect(afterRestart.phaseOf(7)).toEqual({ isNight: true, dayNumber: 1 });
  expect(afterRestart.seatsOf(7)).toEqual([null, 'Binh']);
  expect(afterRestart.roleSetupOf(7)).toEqual([{ card: 'wolf', count: 1 }]);
  expect(afterRestart.resumeSession(login.ok ? login.session.token : '')).toEqual(login);
  expect(afterRestart.login({ ...moderatorForm, password: 'other' })).toEqual({ ok: false, error: 'nameTaken' });
});

it('gives empty seats to a room saved before seats existed', () => {
  const savedRoom = { roomNumber: 7, phase: { isNight: true, dayNumber: 1 }, moderatorName: null, players: [] };
  const registry = new RoomRegistry(() => true, () => false, { load: () => [savedRoom], save: () => {} });
  expect(registry.seatsOf(7)).toEqual(emptySeats(defaultSeatCount));
});
