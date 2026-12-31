export type DayStep = 'election' | 'morning' | 'voting' | 'tie' | 'defense' | 'execution' | 'verdict' | 'evening';
export type ExecutionChoice = 'live' | 'die';

export interface ExecutionVerdict {
  liveVotes: number;
  dieVotes: number;
  isDead: boolean;
}

export interface GamePhase {
  isTesting?: boolean;
  isNight: boolean;
  dayNumber: number;
  nightStep?: string;
  dayStep?: DayStep;
  endsAt?: number;
  remainingMs?: number;
  accusedName?: string;
  accusedVotes?: number;
  verdict?: ExecutionVerdict;
  deadNames?: string[];
  mayorName?: string;
}

export const mayorVoteCount = 2;

export type GamePhaseChange = 'next' | 'restart';

export const waitingPhase: GamePhase = { isNight: false, dayNumber: 0 };

const minuteMs = 60_000;
const stepDurationMs: Partial<Record<DayStep, number>> = {
  voting: 2 * minuteMs,
  tie: minuteMs,
  defense: 2 * minuteMs,
  execution: 2 * minuteMs,
  verdict: minuteMs,
};
const dayStepLabels: Record<DayStep, string> = {
  election: 'Trưởng Làng',
  morning: 'Sáng',
  voting: 'Trưa',
  tie: 'Trưa',
  defense: 'Biện hộ',
  execution: 'Hành quyết',
  verdict: 'Hành quyết',
  evening: 'Chiều',
};

export const isGameStarted = ({ dayNumber, dayStep }: GamePhase) => dayNumber > 0 || dayStep !== undefined;

export const isDead = (phase: GamePhase, playerName: string) => phase.deadNames?.includes(playerName) ?? false;

export const withRemainingTime = (phase: GamePhase, now: number): GamePhase =>
  phase.endsAt === undefined ? phase : { ...phase, remainingMs: Math.max(0, phase.endsAt - now) };

export function mostVoted(votes: string[]): { names: string[]; voteCount: number } {
  const countsByName = new Map<string, number>();
  for (const name of votes) countsByName.set(name, (countsByName.get(name) ?? 0) + 1);
  const voteCount = Math.max(0, ...countsByName.values());
  return { names: [...countsByName.keys()].filter((name) => countsByName.get(name) === voteCount), voteCount };
}

export function gamePhaseAfter(
  phase: GamePhase,
  votes: string[],
  now: number,
  nightStepsOf: (nightNumber: number) => string[] = () => [],
): GamePhase {
  const { dayNumber, accusedName, accusedVotes, verdict, deadNames } = phase;
  const dayAt = (dayStep: DayStep, details: Partial<GamePhase> = {}): GamePhase => {
    const durationMs = stepDurationMs[dayStep];
    return {
      isNight: false,
      dayNumber,
      dayStep,
      endsAt: durationMs === undefined ? undefined : now + durationMs,
      deadNames,
      ...details,
    };
  };

  const nightAt = (nightNumber: number): GamePhase => ({
    isNight: true,
    dayNumber: nightNumber,
    nightStep: nightStepsOf(nightNumber)[0],
    deadNames,
  });

  if (phase.isNight) {
    const nightSteps = nightStepsOf(dayNumber);
    const stepIndex = nightSteps.indexOf(phase.nightStep ?? '');
    const nextStep = stepIndex < 0 ? undefined : nightSteps[stepIndex + 1];
    return nextStep === undefined ? dayAt('morning') : { ...phase, nightStep: nextStep };
  }
  if (!isGameStarted(phase)) return nightAt(1);

  switch (phase.dayStep ?? 'morning') {
    case 'election':
      return nightAt(1);
    case 'morning':
      return dayAt('voting');
    case 'voting': {
      const { names, voteCount } = mostVoted(votes);
      return dayAt(names.length === 1 ? 'defense' : 'tie', {
        accusedName: names.length === 1 ? names[0] : undefined,
        accusedVotes: voteCount,
      });
    }
    case 'defense':
      return dayAt('execution', { accusedName, accusedVotes });
    case 'execution': {
      const dieVotes = votes.filter((vote) => vote === 'die').length;
      const isExecuted = dieVotes / votes.length > 0.5;
      return dayAt('verdict', {
        accusedName,
        verdict: { liveVotes: votes.length - dieVotes, dieVotes, isDead: isExecuted },
        deadNames: isExecuted && accusedName !== undefined ? [...(deadNames ?? []), accusedName] : deadNames,
      });
    }
    case 'tie':
    case 'verdict':
      return dayAt('evening', { accusedName, verdict });
    case 'evening':
      return nightAt(dayNumber + 1);
  }
}

export function gamePhaseLabel(phase: GamePhase): string {
  const { isNight, dayNumber, nightStep, dayStep = 'morning' } = phase;
  if (!isGameStarted(phase)) return 'Chờ bắt đầu';
  if (isNight) return nightStep ? `Đêm ${dayNumber} – ${nightStep}` : `Đêm ${dayNumber}`;
  return `Ngày ${dayNumber} – ${dayStepLabels[dayStep]}`;
}
