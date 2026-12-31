import { mostVoted, type PlayerVote } from '@ww/shared';

export function electionResultText(votes: PlayerVote[], mayorName: string | undefined): string {
  if (votes.length === 0) return 'Không ai vote, chưa có Trưởng Làng.';
  const votersByName = new Map<string, string[]>();
  for (const { playerName, vote } of votes) votersByName.set(vote, [...(votersByName.get(vote) ?? []), playerName]);
  const voteLines = [...votersByName]
    .sort(([, first], [, second]) => second.length - first.length)
    .map(([name, voterNames]) => `${name}: ${voterNames.length} phiếu (${voterNames.join(', ')})`);
  const { voteCount } = mostVoted(votes.map(({ vote }) => vote));
  const heading = mayorName
    ? `${mayorName} là Trưởng Làng với ${voteCount} phiếu.`
    : `Hòa ${voteCount} phiếu, chưa có Trưởng Làng.`;
  return [heading, ...voteLines].join('\n');
}
