import { expect, it } from 'vitest';
import { gamePhaseAfter, gamePhaseLabel, isDead, isGameStarted, waitingPhase, withRemainingTime, type GamePhase } from './gamePhase';

const now = 1_000_000;
const phasesFrom = (phase: GamePhase, votesByStep: string[][]) =>
  votesByStep.reduce((phases, votes) => [...phases, gamePhaseAfter(phases.at(-1)!, votes, now)], [phase]);
const voting: GamePhase = { isNight: false, dayNumber: 1, dayStep: 'voting' };

it('goes from waiting through the night and the steps of the day to the next night', () => {
  const phases = phasesFrom(waitingPhase, [[], [], [], ['An'], [], ['die'], [], []]);
  expect(phases.map(gamePhaseLabel)).toEqual([
    'Chờ bắt đầu',
    'Đêm 1',
    'Ngày 1 – Sáng',
    'Ngày 1 – Trưa',
    'Ngày 1 – Biện hộ',
    'Ngày 1 – Hành quyết',
    'Ngày 1 – Hành quyết',
    'Ngày 1 – Chiều',
    'Đêm 2',
  ]);
  expect(phases.map(isGameStarted)).toEqual([false, ...Array(8).fill(true)]);
  expect(phases.map(({ endsAt }) => endsAt && (endsAt - now) / 60_000)).toEqual([
    undefined, undefined, undefined, 2, 2, 2, 1, undefined, undefined,
  ]);
  expect(isDead(phases.at(-1)!, 'An')).toBe(true);
});

it('treats a day saved before the steps existed as the morning', () => {
  expect(gamePhaseAfter({ isNight: false, dayNumber: 3 }, [], now).dayStep).toBe('voting');
});

it('accuses the one with most votes, and shows a tie otherwise', () => {
  expect(gamePhaseAfter(voting, ['An', 'Binh', 'An'], now)).toMatchObject({ dayStep: 'defense', accusedName: 'An', accusedVotes: 2 });
  const tie = gamePhaseAfter(voting, ['An', 'Binh'], now);
  expect(tie).toMatchObject({ dayStep: 'tie', accusedVotes: 1, endsAt: now + 60_000 });
  expect(gamePhaseAfter(tie, [], now).dayStep).toBe('evening');
  expect(gamePhaseAfter(voting, [], now)).toMatchObject({ dayStep: 'tie', accusedVotes: 0 });
});

it('kills only when more than half of the votes say so', () => {
  const execution: GamePhase = { ...voting, dayStep: 'execution', accusedName: 'An', deadNames: ['Chi'] };
  expect(gamePhaseAfter(execution, ['die', 'die', 'live'], now)).toMatchObject({
    verdict: { liveVotes: 1, dieVotes: 2, isDead: true },
    deadNames: ['Chi', 'An'],
  });
  for (const votes of [['die', 'live'], []]) {
    expect(gamePhaseAfter(execution, votes, now)).toMatchObject({ verdict: { isDead: false }, deadNames: ['Chi'] });
  }
});

it('tells the remaining time without going below zero', () => {
  expect(withRemainingTime({ ...voting, endsAt: now + 5 }, now).remainingMs).toBe(5);
  expect(withRemainingTime({ ...voting, endsAt: now - 5 }, now).remainingMs).toBe(0);
  expect(withRemainingTime(waitingPhase, now)).toEqual(waitingPhase);
});

it('goes through the night steps before the morning', () => {
  const nightStepsOf = (nightNumber: number) => (nightNumber === 1 ? ['Bảo Vệ', 'Bầy Sói'] : []);
  const phases = [waitingPhase];
  for (let step = 0; step < 3; step += 1) phases.push(gamePhaseAfter(phases.at(-1)!, [], now, nightStepsOf));
  expect(phases.map(gamePhaseLabel)).toEqual(['Chờ bắt đầu', 'Đêm 1 – Bảo Vệ', 'Đêm 1 – Bầy Sói', 'Ngày 1 – Sáng']);
});
