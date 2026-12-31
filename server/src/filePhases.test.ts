import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { filePhasesFrom, gamePhaseLabel, testingPhaseAfter, waitingPhase, type GamePhase } from '@ww/shared';

const phasesText = readFileSync(new URL('../../data/phases.txt', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const filePhases = filePhasesFrom(phasesText);
const after = (phase: GamePhase, votes: string[] = []) => testingPhaseAfter(phase, votes, 0, filePhases, () => []);

it('steps through every phase of phases.txt in its order', () => {
  const labels: string[] = [];
  let phase = waitingPhase;
  for (let index = 0; index < filePhases.length; index += 1) {
    phase = after(phase);
    labels.push(gamePhaseLabel(phase));
  }
  expect(labels).toEqual(filePhases.map((filePhase) => gamePhaseLabel(filePhase)));
  expect(new Set(labels).size).toBe(labels.length);
  expect(labels.slice(0, 3)).toEqual(['Ngày 0 – Trưởng Làng', 'Đêm 1 – Pick role', 'Đêm 1 – Siêu Trộm']);
  const orderedText = phasesText.slice(phasesText.indexOf('# Phase theo thứ tự'));
  const nightHeadings = orderedText.match(/^Đêm \d+ - .+:$/gm) ?? [];
  expect(filePhases.filter(({ isNight }) => isNight)).toHaveLength(nightHeadings.length);
});

it('goes on after the last phase of the file', () => {
  expect(after({ ...filePhases.at(-1)! })).toMatchObject({ isNight: false, dayNumber: 4, dayStep: 'morning' });
});

it('takes the first of a tie to the defense, and shows the verdict before the evening', () => {
  const defense = after({ isNight: false, dayNumber: 1, dayStep: 'voting' }, ['Binh', 'Chi']);
  expect(defense).toMatchObject({ dayStep: 'defense', accusedName: 'Binh', accusedVotes: 1 });
  const verdict = after(after(defense), ['die']);
  expect(verdict).toMatchObject({ dayStep: 'verdict', deadNames: ['Binh'] });
  expect(after(verdict)).toMatchObject({ dayStep: 'evening', deadNames: ['Binh'] });
});

it('shows defense and execution without votes, then the evening', () => {
  const execution = after(after({ isNight: false, dayNumber: 1, dayStep: 'voting' }));
  expect(execution).toMatchObject({ dayStep: 'execution', accusedName: undefined });
  expect(after(execution).dayStep).toBe('evening');
});
