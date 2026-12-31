const voteLabels: Record<string, string> = { yes: 'Có', no: 'Không', live: 'Sống', die: 'Chết' };

export const voteLabel = (vote: string) => voteLabels[vote] ?? vote;
