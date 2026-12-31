import { filePhasesFrom, waitingPhase, type LoginForm } from '@ww/shared';
import { describe, expect, it } from 'vitest';
import { RoomRegistry } from './roomRegistry';

const hostKey = 'the-host-key';
const newRegistry = (onlineNames: string[] = []) =>
  new RoomRegistry(
    (candidate) => candidate === hostKey,
    (_roomNumber, playerName) => onlineNames.includes(playerName),
    { load: () => [], save: () => {} },
  );
const form = (overrides: Partial<LoginForm> = {}): LoginForm => ({
  playerName: 'An',
  password: 'pw1',
  roomNumber: '7',
  asModerator: false,
  hostKey: null,
  ...overrides,
});

describe('RoomRegistry.membersOf', () => {
  it('lists the players of one room and marks the moderator', () => {
    const registry = newRegistry();
    registry.login(form());
    registry.login(form({ playerName: 'Binh', asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Chi', roomNumber: '8' }));
    expect(registry.membersOf(7)).toEqual([
      { playerName: 'An', isModerator: false },
      { playerName: 'Binh', isModerator: true },
    ]);
    expect(registry.membersOf(9)).toEqual([]);
  });
});

describe('RoomRegistry.login', () => {
  it('registers a new name in the room', () => {
    const result = newRegistry().login(form());
    expect(result).toMatchObject({ ok: true, session: { playerName: 'An', roomNumber: 7, isModerator: false } });
  });

  it('continues the same session when the name and password match', () => {
    const registry = newRegistry();
    const first = registry.login(form());
    const again = registry.login(form({ playerName: ' an ' }));
    expect(first.ok && again.ok && again.session.token).toBe(first.ok && first.session.token);
  });

  it('rejects a taken name with a different password', () => {
    const registry = newRegistry();
    registry.login(form());
    expect(registry.login(form({ password: 'other' }))).toEqual({ ok: false, error: 'nameTaken' });
  });

  it('lets the same name exist in another room', () => {
    const registry = newRegistry();
    registry.login(form());
    expect(registry.login(form({ password: 'other', roomNumber: '8' })).ok).toBe(true);
  });

  it('makes the holder of the host key the moderator', () => {
    const result = newRegistry().login(form({ asModerator: true, hostKey }));
    expect(result.ok && result.session.isModerator).toBe(true);
  });

  it('refuses the moderator box without the host key', () => {
    expect(newRegistry().login(form({ asModerator: true, hostKey: 'guess' }))).toEqual({
      ok: false,
      error: 'notAllowedToModerate',
    });
  });
});

describe('RoomRegistry.login as a second moderator', () => {
  const asModerator = (playerName: string, roomNumber = '7') => form({ playerName, roomNumber, asModerator: true, hostKey });

  it('is refused while the first moderator is online, without registering the name', () => {
    const registry = newRegistry(['An']);
    registry.login(asModerator('An'));
    expect(registry.login(asModerator('Binh'))).toEqual({ ok: false, error: 'moderatorOnline', moderatorName: 'An' });
    expect(registry.membersOf(7)).toEqual([{ playerName: 'An', isModerator: true }]);
  });

  it('takes over when the first moderator is offline', () => {
    const registry = newRegistry();
    const first = registry.login(asModerator('An'));
    expect(registry.login(asModerator('Binh'))).toMatchObject({ ok: true, session: { isModerator: true } });
    expect(registry.resumeSession(first.ok ? first.session.token : '')).toMatchObject({ session: { isModerator: false } });
  });

  it('still allows the same moderator, ordinary players and other rooms', () => {
    const registry = newRegistry(['An']);
    registry.login(asModerator('An'));
    expect(registry.login(asModerator('An')).ok).toBe(true);
    expect(registry.login(form({ playerName: 'Binh' })).ok).toBe(true);
    expect(registry.login(asModerator('Chi', '8')).ok).toBe(true);
  });
});

describe('RoomRegistry phases and room list', () => {
  it('lets only the moderator change the phase of the room', () => {
    const registry = newRegistry();
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    expect(registry.changePhase(7, 'Binh', 'next')).toBe(false);
    expect(registry.phaseOf(7)).toEqual(waitingPhase);
    expect(registry.changePhase(7, 'An', 'next')).toBe(true);
    expect(registry.phaseOf(7)).toEqual({ isNight: true, dayNumber: 1 });
    registry.changePhase(7, 'An', 'restart');
    expect(registry.phaseOf(7)).toEqual(waitingPhase);
  });

  it('lists rooms in numeric order', () => {
    const registry = newRegistry();
    for (const roomNumber of ['10', '2', '1']) registry.login(form({ roomNumber }));
    expect(registry.roomNumbers()).toEqual([1, 2, 10]);
  });
});

describe('RoomRegistry seats', () => {
  const roomWithThreeSeats = () => {
    const registry = newRegistry(['An', 'Binh']);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.login(form({ playerName: 'Chi' }));
    registry.changeSeatCount(7, 'An', 3);
    return registry;
  };

  it('seats a player, moves them and lets them stand up', () => {
    const registry = roomWithThreeSeats();
    expect(registry.sit(7, 'Binh', 0)).toBe(true);
    expect(registry.sit(7, 'Binh', 2)).toBe(true);
    expect(registry.seatsOf(7)).toEqual([null, null, 'Binh']);
    expect(registry.standUp(7, 'Binh')).toBe(true);
    expect(registry.seatsOf(7)).toEqual([null, null, null]);
  });

  it('refuses a taken seat and a seat that does not exist', () => {
    const registry = roomWithThreeSeats();
    registry.sit(7, 'Binh', 1);
    expect([1, 3, -1, 0.5].map((seatIndex) => registry.sit(7, 'Chi', seatIndex))).toEqual([false, false, false, false]);
    expect(registry.seatsOf(7)).toEqual([null, 'Binh', null]);
  });

  it('sends everyone back to waiting when the moderator changes the seat count', () => {
    const registry = roomWithThreeSeats();
    registry.sit(7, 'Binh', 1);
    expect(registry.changeSeatCount(7, 'Binh', 5)).toBe(false);
    expect([0, 31, 2.5, '4'].map((seatCount) => registry.changeSeatCount(7, 'An', seatCount))).not.toContain(true);
    expect(registry.changeSeatCount(7, 'An', 4)).toBe(true);
    expect(registry.seatsOf(7)).toEqual([null, null, null, null]);
  });

  it('locks the seats while a game is running and keeps them afterwards', () => {
    const registry = roomWithThreeSeats();
    registry.sit(7, 'Binh', 1);
    registry.changePhase(7, 'An', 'next');
    expect(registry.sit(7, 'Chi', 0)).toBe(false);
    expect(registry.standUp(7, 'Binh')).toBe(false);
    expect(registry.kickFromSeat(7, 'An', 1)).toBe(false);
    expect(registry.changeSeatCount(7, 'An', 5)).toBe(false);
    registry.changePhase(7, 'An', 'restart');
    expect(registry.seatsOf(7)).toEqual([null, 'Binh', null]);
    expect(registry.standUp(7, 'Binh')).toBe(true);
  });

  it('keeps the moderator off the seats', () => {
    const registry = roomWithThreeSeats();
    expect(registry.sit(7, 'An', 0)).toBe(false);
    registry.sit(7, 'Binh', 1);
    registry.login(form({ playerName: 'Dung', roomNumber: '8' }));
    registry.sit(8, 'Dung', 0);
    registry.login(form({ playerName: 'Dung', roomNumber: '8', asModerator: true, hostKey }));
    expect(registry.seatsOf(8)).not.toContain('Dung');
    expect(registry.seatsOf(7)).toContain('Binh');
  });

  it('lets only the moderator kick someone from a seat', () => {
    const registry = roomWithThreeSeats();
    registry.sit(7, 'Binh', 1);
    expect(registry.kickFromSeat(7, 'Chi', 1)).toBe(false);
    expect([0, 9].map((seatIndex) => registry.kickFromSeat(7, 'An', seatIndex))).toEqual([false, false]);
    expect(registry.kickFromSeat(7, 'An', 1)).toBe(true);
    expect(registry.seatsOf(7)).toEqual([null, null, null]);
  });
});

describe('RoomRegistry day votes', () => {
  const advance = (registry: RoomRegistry, times: number) => {
    for (let time = 0; time < times; time += 1) registry.changePhase(7, 'An', 'next');
  };
  const roomAtNoon = () => {
    const registry = newRegistry(['An']);
    registry.login(form({ asModerator: true, hostKey }));
    for (const [seatIndex, playerName] of ['Binh', 'Chi', 'Dung'].entries()) {
      registry.login(form({ playerName }));
      registry.sit(7, playerName, seatIndex);
    }
    registry.login(form({ playerName: 'Em' }));
    advance(registry, 3);
    return registry;
  };

  it('counts only the last vote of seated players for seated players', () => {
    const registry = roomAtNoon();
    expect(registry.castVote(7, 'Binh', 'Chi')).toBe(true);
    expect(registry.castVote(7, 'Binh', 'Dung')).toBe(true);
    expect(registry.castVote(7, 'Chi', 'Dung')).toBe(true);
    expect(registry.voteOf(7, 'Binh')).toBe('Dung');
    for (const [voter, vote] of [['An', 'Binh'], ['Em', 'Binh'], ['Chi', 'Em'], ['Chi', 'die'], ['Chi', 5]] as const) {
      expect(registry.castVote(7, voter, vote)).toBe(false);
    }
    advance(registry, 1);
    expect(registry.phaseOf(7)).toMatchObject({ dayStep: 'defense', accusedName: 'Dung', accusedVotes: 2 });
    expect(registry.voteOf(7, 'Binh')).toBeNull();
    expect(registry.castVote(7, 'Binh', 'Chi')).toBe(false);
  });

  it('keeps an executed player out of later votes until the game ends', () => {
    const registry = roomAtNoon();
    registry.castVote(7, 'Binh', 'Dung');
    advance(registry, 2);
    for (const voter of ['Binh', 'Chi']) expect(registry.castVote(7, voter, 'die')).toBe(true);
    expect(registry.castVote(7, 'Dung', 'live')).toBe(true);
    advance(registry, 1);
    expect(registry.phaseOf(7)).toMatchObject({ verdict: { liveVotes: 1, dieVotes: 2, isDead: true }, deadNames: ['Dung'] });
    advance(registry, 4);
    expect(registry.phaseOf(7)).toMatchObject({ dayNumber: 2, dayStep: 'voting' });
    expect(registry.castVote(7, 'Dung', 'Binh')).toBe(false);
    expect(registry.castVote(7, 'Binh', 'Dung')).toBe(false);
    registry.changePhase(7, 'An', 'restart');
    expect(registry.phaseOf(7)).toEqual(waitingPhase);
  });

  it('ends a phase by itself when its time is over', () => {
    const registry = roomAtNoon();
    registry.castVote(7, 'Binh', 'Chi');
    const { endsAt = 0 } = registry.phaseOf(7);
    expect(registry.endExpiredPhases(endsAt - 1)).toEqual([]);
    expect(registry.endExpiredPhases(endsAt)).toEqual([7]);
    expect(registry.phaseOf(7)).toMatchObject({ dayStep: 'defense', accusedName: 'Chi', endsAt: endsAt + 120_000 });
  });
});

describe('RoomRegistry night', () => {
  const steps = ['Bảo Vệ', 'Bầy Sói', 'Tín Đồ'];
  const startedRoom = () => {
    const registry = new RoomRegistry(() => true, () => true, { load: () => [], save: () => {} }, () => steps);
    registry.login(form({ asModerator: true, hostKey }));
    for (const [seatIndex, playerName] of ['Binh', 'Chi', 'Dung', 'Em'].entries()) {
      registry.login(form({ playerName }));
      registry.sit(7, playerName, seatIndex);
    }
    const setup = [{ card: '060.MaSoi', count: 2 }, { card: '031.BaoVe', count: 1 }, { card: '095.TinDo', count: 1 }];
    registry.finishSetup(7, 'An', setup);
    registry.changePhase(7, 'An', 'next');
    const holdersOf = (card: string) =>
      registry.dealtRolesFor(7, 'An').filter((dealt) => dealt.card === card).map(({ playerName }) => playerName);
    return { registry, holdersOf };
  };

  it('deals the setup and shows a player only their own card', () => {
    const { registry, holdersOf } = startedRoom();
    expect(['060.MaSoi', '031.BaoVe', '095.TinDo'].map((card) => holdersOf(card).length)).toEqual([2, 1, 1]);
    expect(registry.dealtRolesFor(7, 'Binh').map(({ playerName }) => playerName)).toEqual(['Binh']);
    registry.changePhase(7, 'An', 'restart');
    expect(registry.dealtRolesFor(7, 'An')).toEqual([]);
  });

  it('calls one role after the other and takes votes only from the called ones', () => {
    const { registry, holdersOf } = startedRoom();
    const [guard, believer, wolves] = [holdersOf('031.BaoVe')[0]!, holdersOf('095.TinDo')[0]!, holdersOf('060.MaSoi')];
    expect(registry.calledNamesIn(7)).toEqual([guard]);
    expect(registry.castVote(7, guard, believer)).toBe(false);

    registry.changePhase(7, 'An', 'next');
    expect(registry.calledNamesIn(7)).toEqual(wolves);
    expect(registry.castVote(7, guard, believer)).toBe(false);
    expect(registry.castVote(7, wolves[0]!, 'yes')).toBe(false);
    expect(registry.castVote(7, wolves[0]!, guard)).toBe(true);
    expect(registry.liveVotesIn(7)).toEqual([{ playerName: wolves[0], vote: guard }]);

    registry.changePhase(7, 'An', 'next');
    expect(registry.liveVotesIn(7)).toEqual([]);
    expect(registry.castVote(7, believer, guard)).toBe(false);
    expect(registry.castVote(7, believer, 'yes')).toBe(true);
    registry.changePhase(7, 'An', 'next');
    expect(registry.phaseOf(7)).toMatchObject({ isNight: false, dayStep: 'morning' });
  });
});

describe('RoomRegistry pick role', () => {
  const pickingRoom = () => {
    const registry = new RoomRegistry(() => true, () => true, { load: () => [], save: () => {} }, () => ['Pick role', 'Bầy Sói']);
    registry.login(form({ asModerator: true, hostKey }));
    for (const [seatIndex, playerName] of ['Binh', 'Chi', 'Dung'].entries()) {
      registry.login(form({ playerName }));
      registry.sit(7, playerName, seatIndex);
    }
    registry.login(form({ playerName: 'Em' }));
    registry.finishSetup(7, 'An', [{ card: '060.MaSoi', count: 1 }, { card: '004.DanLang', count: 2 }]);
    registry.changePhase(7, 'An', 'next');
    return registry;
  };

  it('gives a card to the first who picks it and shows it only to them', () => {
    const registry = pickingRoom();
    expect(registry.roleDeckFor(7, 'Binh')).toEqual(Array(3).fill({}));
    const card = registry.pickRole(7, 'Binh', 1);
    expect(card).not.toBeNull();
    expect(registry.roleDeckFor(7, 'Binh')[1]).toEqual({ takenBy: 'Binh', card });
    expect(registry.roleDeckFor(7, 'Chi')[1]).toEqual({ takenBy: 'Binh' });
    expect(registry.roleDeckFor(7, 'An').every((deckCard) => deckCard.card)).toBe(true);
    expect(registry.pickRole(7, 'Chi', 1)).toBeNull();
    expect(registry.pickRole(7, 'Binh', 0)).toBeNull();
    for (const [name, position] of [['Em', 0], ['An', 0], ['Chi', 3], ['Chi', -1], ['Chi', 0.5], ['Chi', '0']] as const) {
      expect(registry.pickRole(7, name, position)).toBeNull();
    }
    expect(registry.calledNamesIn(7)).toEqual(['Binh', 'Chi', 'Dung']);
  });

  it('lets a testing moderator open many cards', () => {
    const registry = pickingRoom();
    registry.setTesting(7, 'An', true);
    expect([0, 1].map((position) => registry.pickRole(7, 'An', position))).not.toContain(null);
    expect(registry.dealtRolesFor(7, 'An')).toHaveLength(2);
  });

  it('deals the remaining cards when the phase ends', () => {
    const registry = pickingRoom();
    const card = registry.pickRole(7, 'Chi', 2);
    registry.changePhase(7, 'An', 'next');
    const dealtRoles = registry.dealtRolesFor(7, 'An');
    expect(dealtRoles.map(({ playerName }) => playerName).sort()).toEqual(['Binh', 'Chi', 'Dung']);
    expect(registry.dealtRolesFor(7, 'Chi')).toEqual([{ playerName: 'Chi', card }]);
    expect(registry.pickRole(7, 'Binh', 0)).toBeNull();
  });
});

describe('RoomRegistry Siêu Trộm', () => {
  const thiefRoom = () => {
    const registry = new RoomRegistry(() => true, () => true, { load: () => [], save: () => {} }, () => ['Pick role', 'Siêu Trộm', 'Bầy Sói']);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.login(form({ playerName: 'Chi' }));
    registry.sit(7, 'Binh', 0);
    registry.sit(7, 'Chi', 1);
    registry.finishSetup(7, 'An', [{ card: '088.SieuTrom', count: 1 }, { card: '004.DanLang', count: 1 }, { card: '060.MaSoi', count: 2 }]);
    registry.setTesting(7, 'An', true);
    registry.changePhase(7, 'An', 'next');
    while (registry.phaseOf(7).nightStep !== 'Pick role') registry.changePhase(7, 'An', 'next');
    const positionOf = (card: string) => registry.roleDeckFor(7, 'An').findIndex((deckCard) => deckCard.card === card && !deckCard.takenBy);
    registry.pickRole(7, 'Binh', positionOf('088.SieuTrom'));
    registry.pickRole(7, 'Chi', positionOf('004.DanLang'));
    registry.changePhase(7, 'An', 'next');
    return { registry, positionOf };
  };

  it('replaces the role of Siêu Trộm once and remembers the order', () => {
    const { registry, positionOf } = thiefRoom();
    expect(registry.phaseOf(7).nightStep).toBe('Siêu Trộm');
    const wolfPosition = positionOf('060.MaSoi');
    expect(registry.roleDeckFor(7, 'Chi')).toEqual([]);
    expect(registry.roleDeckFor(7, 'Binh')[wolfPosition]).toEqual({});
    expect(registry.pickRole(7, 'Chi', wolfPosition)).toBeNull();
    expect(registry.pickRole(7, 'Binh', wolfPosition)).toBe('060.MaSoi');
    expect(registry.dealtRolesFor(7, 'Binh')).toEqual([{ playerName: 'Binh', card: '060.MaSoi' }]);
    expect(registry.pickRole(7, 'Binh', positionOf('060.MaSoi'))).toBeNull();
    expect(registry.pickRole(7, 'An', positionOf('088.SieuTrom'))).toBeNull();
    expect(registry.calledNamesIn(7)).toContain('Binh');
    expect(registry.roleHistoryFor(7, 'Binh')).toEqual([
      { playerName: 'Binh', card: '088.SieuTrom', phaseLabel: 'Đêm 1 – Pick role' },
      { playerName: 'Binh', card: '060.MaSoi', phaseLabel: 'Đêm 1 – Siêu Trộm' },
    ]);
    expect(registry.roleHistoryFor(7, 'An')).toHaveLength(3);
    registry.changePhase(7, 'An', 'next');
    expect(registry.calledNamesIn(7)).toEqual(['An', 'Binh']);
    expect(registry.roleDeckFor(7, 'Binh')).toEqual([]);
    registry.changePhase(7, 'An', 'restart');
    expect(registry.roleHistoryFor(7, 'An')).toEqual([]);
  });

  it('lets a testing moderator replace the last role again and again', () => {
    const { registry, positionOf } = thiefRoom();
    expect(registry.pickRole(7, 'An', positionOf('060.MaSoi'))).toBe('060.MaSoi');
    expect(registry.pickRole(7, 'An', positionOf('060.MaSoi'))).toBe('060.MaSoi');
    expect(registry.dealtRolesFor(7, 'An').filter(({ playerName }) => playerName === 'An')).toHaveLength(1);
    expect(registry.roleDeckFor(7, 'An').filter(({ isDiscarded }) => isDiscarded)).toHaveLength(1);
  });
});

describe('RoomRegistry testing', () => {
  const filePhases = filePhasesFrom('Đêm 1 - Bảo Vệ:\n\nĐêm 1 - Bầy Sói:\n\nNgày 1:');
  const testingRoom = () => {
    const registry = new RoomRegistry(() => true, () => true, { load: () => [], save: () => {} }, () => [], () => filePhases);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.sit(7, 'Binh', 0);
    registry.setTesting(7, 'An', true);
    registry.changePhase(7, 'An', 'next');
    return registry;
  };

  it('lets the moderator act as the called role in the phases of the file', () => {
    const registry = testingRoom();
    expect(registry.phaseOf(7)).toMatchObject({ isTesting: true, nightStep: 'Bảo Vệ' });
    expect(registry.calledNamesIn(7)).toEqual(['An']);
    registry.changePhase(7, 'An', 'next');
    expect(registry.castVote(7, 'Binh', 'Binh')).toBe(false);
    expect(registry.castVote(7, 'An', 'Binh')).toBe(true);
    expect(registry.castVote(7, 'An', 'Ghế 1')).toBe(false);
    expect(registry.castVote(7, 'An', 'Ghế 2')).toBe(true);
    registry.setTesting(7, 'An', false);
    expect(registry.castVote(7, 'An', 'Binh')).toBe(false);
  });

  it('elects the mayor from the last votes and counts the mayor twice by day', () => {
    const election = filePhasesFrom('Ngày 0 - Trưởng Làng:\n\nNgày 1:');
    const registry = new RoomRegistry(() => true, () => true, { load: () => [], save: () => {} }, () => [], () => election);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.sit(7, 'Binh', 0);
    registry.setTesting(7, 'An', true);
    registry.changePhase(7, 'An', 'next');
    expect(registry.castVote(7, 'Binh', 'Ghế 2')).toBe(true);
    expect(registry.castVote(7, 'Binh', 'Binh')).toBe(true);
    expect(registry.liveVotesIn(7)).toEqual([{ playerName: 'Binh', vote: 'Binh' }]);
    registry.changePhase(7, 'An', 'next');
    expect(registry.phaseOf(7)).toMatchObject({ dayStep: 'morning', mayorName: 'Binh' });
    registry.changePhase(7, 'An', 'next');
    registry.castVote(7, 'An', 'Ghế 3');
    registry.castVote(7, 'Binh', 'Ghế 2');
    registry.changePhase(7, 'An', 'next');
    expect(registry.phaseOf(7)).toMatchObject({ accusedName: 'Ghế 2', accusedVotes: 2, mayorName: 'Binh' });
    registry.changePhase(7, 'An', 'next');
    registry.castVote(7, 'An', 'live');
    registry.castVote(7, 'Binh', 'die');
    registry.changePhase(7, 'An', 'next');
    expect(registry.phaseOf(7).verdict).toEqual({ liveVotes: 1, dieVotes: 2, isDead: true });
    registry.changePhase(7, 'An', 'restart');
    expect(registry.phaseOf(7).mayorName).toBeUndefined();
  });

  it('deals the roles when the first night starts, not before the election', () => {
    const dayAndNights = filePhasesFrom('Ngày 0 - Trưởng Làng:\n\nĐêm 1 - Bảo Vệ:\n\nĐêm 2 - Bảo Vệ:');
    const registry = new RoomRegistry(() => true, () => true, { load: () => [], save: () => {} }, () => [], () => dayAndNights);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.sit(7, 'Binh', 0);
    registry.finishSetup(7, 'An', [{ card: '031.BaoVe', count: 1 }, { card: '060.MaSoi', count: 3 }]);
    registry.setTesting(7, 'An', true);
    registry.changePhase(7, 'An', 'next');
    expect(registry.dealtRolesFor(7, 'An')).toEqual([]);
    registry.changePhase(7, 'An', 'next');
    const dealtRoles = registry.dealtRolesFor(7, 'An');
    expect(dealtRoles).toHaveLength(1);
    registry.changePhase(7, 'An', 'next');
    expect(registry.dealtRolesFor(7, 'An')).toEqual(dealtRoles);
  });

  it('runs without timers, also when testing is turned on during a phase', () => {
    const registry = testingRoom();
    for (let time = 0; time < 3; time += 1) registry.changePhase(7, 'An', 'next');
    expect(registry.phaseOf(7)).toMatchObject({ dayStep: 'voting', endsAt: undefined });
    expect(registry.castVote(7, 'An', 'Binh')).toBe(true);
    registry.setTesting(7, 'An', false);
    registry.changePhase(7, 'An', 'next');
    expect(registry.phaseOf(7).endsAt).toBeTypeOf('number');
    registry.setTesting(7, 'An', true);
    expect(registry.phaseOf(7).endsAt).toBeUndefined();
    registry.changePhase(7, 'An', 'restart');
    expect(registry.phaseOf(7)).toEqual({ ...waitingPhase, isTesting: true });
  });
});

describe('RoomRegistry.finishSetup', () => {
  const twoWolves = [{ card: 'wolf', count: 2 }];
  const roomWithThreeSeats = () => {
    const registry = newRegistry(['An', 'Binh']);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.changeSeatCount(7, 'An', 3);
    return registry;
  };

  it('saves the roles only for the moderator', () => {
    const registry = roomWithThreeSeats();
    expect(registry.finishSetup(7, 'Binh', twoWolves)).toBe(false);
    expect(registry.finishSetup(7, 'An', [{ card: 'wolf', count: 31 }])).toBe(false);
    expect(registry.finishSetup(7, 'An', twoWolves)).toBe(true);
    expect(registry.roleSetupOf(7)).toEqual(twoWolves);
  });

  it('starts only with enough seated players, or when testing, and locks the setup while running', () => {
    const registry = roomWithThreeSeats();
    registry.finishSetup(7, 'An', twoWolves);
    registry.changeSeatCount(7, 'An', 1);
    expect(registry.changePhase(7, 'An', 'next')).toBe(false);
    expect(registry.setTesting(7, 'Binh', true)).toBe(false);
    expect(registry.setTesting(7, 'An', true)).toBe(true);
    expect(registry.changePhase(7, 'An', 'next')).toBe(true);
    expect(registry.finishSetup(7, 'An', [])).toBe(false);
  });
});

describe('RoomRegistry.makeModerator', () => {
  const moderatorsOf = (registry: RoomRegistry) =>
    registry.membersOf(7).filter((member) => member.isModerator).map((member) => member.playerName);
  const roomWithThreePlayers = () => {
    const registry = newRegistry(['An', 'Binh']);
    registry.login(form({ asModerator: true, hostKey }));
    registry.login(form({ playerName: 'Binh' }));
    registry.login(form({ playerName: 'Chi' }));
    return registry;
  };

  it('hands the role over, so the old moderator becomes an ordinary player', () => {
    const registry = roomWithThreePlayers();
    expect(registry.makeModerator(7, 'An', 'Binh')).toBe(true);
    expect(moderatorsOf(registry)).toEqual(['Binh']);
    expect(registry.changePhase(7, 'An', 'next')).toBe(false);
    expect(registry.sit(7, 'An', 0)).toBe(true);
  });

  it('refuses other players, and seated, offline or unknown targets', () => {
    const registry = roomWithThreePlayers();
    expect(registry.makeModerator(7, 'Binh', 'Binh')).toBe(false);
    expect(registry.makeModerator(7, 'An', 'Chi')).toBe(false);
    expect(registry.makeModerator(7, 'An', 'Nobody')).toBe(false);
    registry.sit(7, 'Binh', 0);
    expect(registry.makeModerator(7, 'An', 'Binh')).toBe(false);
    expect(moderatorsOf(registry)).toEqual(['An']);
  });
});

describe('RoomRegistry.switchRoom', () => {
  const roomsWithAnInSeven = () => {
    const registry = newRegistry();
    const login = registry.login(form({ asModerator: true, hostKey }));
    if (!login.ok) throw new Error(login.error);
    registry.login(form({ playerName: 'Binh', roomNumber: '8' }));
    return { registry, session: login.session };
  };

  it('joins another room under the same name, as an ordinary player, and back', () => {
    const { registry, session } = roomsWithAnInSeven();
    const joined = registry.switchRoom(session, 8, null);
    expect(joined).toMatchObject({ ok: true, session: { roomNumber: 8, playerName: 'An', isModerator: false } });
    expect(joined.ok && registry.switchRoom(joined.session, 7, null)).toEqual({ ok: true, session });
    expect(registry.login(form({ roomNumber: '8' })).ok).toBe(true);
  });

  it('asks for the password when the name has its own login in that room', () => {
    const { registry, session } = roomsWithAnInSeven();
    registry.login(form({ roomNumber: '8', password: 'other' }));
    expect(registry.switchRoom(session, 8, null)).toEqual({ ok: false, error: 'passwordNeeded' });
    expect(registry.switchRoom(session, 8, 'wrong')).toEqual({ ok: false, error: 'nameTaken' });
    expect(registry.switchRoom(session, 8, 'other')).toMatchObject({ ok: true, session: { roomNumber: 8 } });
  });

  it('refuses a room that does not exist', () => {
    const { registry, session } = roomsWithAnInSeven();
    expect(registry.switchRoom(session, 9, null)).toEqual({ ok: false, error: 'invalidRoom' });
    expect(registry.roomNumbers()).toEqual([7, 8]);
  });
});

describe('RoomRegistry.removeRoom', () => {
  it('forgets the room and its logins, and leaves other rooms alone', () => {
    const registry = newRegistry();
    const removed = registry.login(form());
    const kept = registry.login(form({ roomNumber: '8' }));
    registry.removeRoom(7);
    expect(registry.roomNumbers()).toEqual([8]);
    expect(registry.resumeSession(removed.ok ? removed.session.token : '')).toEqual({ ok: false, error: 'sessionExpired' });
    expect(registry.resumeSession(kept.ok ? kept.session.token : '')).toEqual(kept);
    expect(registry.login(form({ password: 'new' })).ok).toBe(true);
  });
});

describe('RoomRegistry.resumeSession', () => {
  it('restores a session from its token', () => {
    const registry = newRegistry();
    const first = registry.login(form());
    const token = first.ok ? first.session.token : '';
    expect(registry.resumeSession(token)).toEqual(first);
  });

  it('reports an unknown token as expired', () => {
    expect(newRegistry().resumeSession('nope')).toEqual({ ok: false, error: 'sessionExpired' });
  });
});
