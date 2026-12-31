import { gamePhaseLabel, type GamePhase } from '@ww/shared';
import { Countdown } from './Countdown';

export function PhaseStatus({ phase }: { phase: GamePhase }) {
  return (
    <div className="phase-status">
      <strong>{gamePhaseLabel(phase)}</strong>
      {phase.endsAt !== undefined && (
        <span className="panel-countdown">
          <Countdown key={phase.endsAt} endsAt={phase.endsAt} />
        </span>
      )}
    </div>
  );
}
