import { gamePhaseAfter, mostVoted, type DayStep, type GamePhase } from './gamePhase';
import { nightRoles } from './nightRoles';

export type FilePhase = Pick<GamePhase, 'isNight' | 'dayNumber' | 'dayStep' | 'nightStep'>;

const dayStepsByHeading: Record<string, DayStep> = {
  'Trưởng Làng': 'election',
  Sáng: 'morning',
  Trưa: 'voting',
  'Biện hộ': 'defense',
  'Hành quyết': 'execution',
  Chiều: 'evening',
};
const fullDay: DayStep[] = ['morning', 'voting', 'defense', 'execution', 'evening'];

export function filePhasesFrom(phasesText: string): FilePhase[] {
  return phasesText.split(/\n\s*\n/).flatMap((block): FilePhase[] => {
    const heading = /^(Ngày|Đêm) (\d+)(?: - (.+))?:$/.exec(block.trim().split('\n')[0]!.trim());
    if (!heading) return [];
    const dayNumber = Number(heading[2]);
    const stepName = heading[3];
    if (heading[1] === 'Đêm') {
      const nightStep = nightRoles.find(({ name }) => stepName?.startsWith(name))?.name ?? stepName;
      return [{ isNight: true, dayNumber, nightStep }];
    }
    const dayStep = dayStepsByHeading[stepName ?? ''];
    const daySteps = stepName === undefined ? fullDay : dayStep ? [dayStep] : [];
    return daySteps.map((step) => ({ isNight: false, dayNumber, dayStep: step }));
  });
}

function positionInFile({ isNight, dayNumber, dayStep, nightStep }: GamePhase, filePhases: FilePhase[]): number {
  const fileDayStep = dayStep === 'verdict' ? 'execution' : dayStep === 'tie' ? 'voting' : dayStep;
  return filePhases.findIndex(
    (filePhase) =>
      filePhase.isNight === isNight &&
      filePhase.dayNumber === dayNumber &&
      filePhase.dayStep === fileDayStep &&
      filePhase.nightStep === nightStep,
  );
}

export function testingPhaseAfter(
  phase: GamePhase,
  votes: string[],
  now: number,
  filePhases: FilePhase[],
  nightStepsOf: (nightNumber: number) => string[],
): GamePhase {
  const { dayStep, dayNumber, accusedName, accusedVotes, deadNames } = phase;
  const position = positionInFile(phase, filePhases);
  const isWaiting = dayNumber === 0 && dayStep === undefined;
  const nextFilePhase = position < 0 && !isWaiting ? undefined : filePhases[position + 1];
  const hasVerdict = dayStep === 'execution' && accusedName !== undefined;
  if (!nextFilePhase || hasVerdict) return gamePhaseAfter(phase, votes, now, nightStepsOf);

  if (nextFilePhase.dayStep === 'defense') {
    const { names, voteCount } = mostVoted(votes);
    return { ...nextFilePhase, deadNames, accusedName: names[0], accusedVotes: voteCount };
  }
  if (nextFilePhase.dayStep === 'execution') return { ...nextFilePhase, deadNames, accusedName, accusedVotes };
  return { ...nextFilePhase, deadNames };
}
