import { expect, it } from 'vitest';
import { electionResultText } from './electionResult';

const votes = [
  { playerName: 'An', vote: 'Dung' },
  { playerName: 'Binh', vote: 'Chi' },
  { playerName: 'Dung', vote: 'Chi' },
];

it('names the winner and who voted for whom, most votes first', () => {
  expect(electionResultText(votes, 'Chi')).toBe('Chi là Trưởng Làng với 2 phiếu.\nChi: 2 phiếu (Binh, Dung)\nDung: 1 phiếu (An)');
});

it('tells about a tie and about no votes', () => {
  expect(electionResultText(votes.slice(0, 2), undefined)).toMatch(/^Hòa 1 phiếu, chưa có Trưởng Làng\.\n/);
  expect(electionResultText([], undefined)).toBe('Không ai vote, chưa có Trưởng Làng.');
});
