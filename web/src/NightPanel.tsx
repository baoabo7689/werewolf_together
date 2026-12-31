import { isCalled, mostVoted, nightRoleOf, pickRoleStep, thiefStep, type DealtRole, type GamePhase, type PlayerVote, type RoleRecord } from '@ww/shared';
import { voteLabel } from './voteLabel';

interface NightPanelProps {
  phase: GamePhase;
  dealtRoles: DealtRole[];
  roleHistory: RoleRecord[];
  liveVotes: PlayerVote[];
  cardCount: number;
  onPickRole: () => void;
}

function voteResult(liveVotes: PlayerVote[]): string {
  const { names, voteCount } = mostVoted(liveVotes.map(({ vote }) => vote));
  if (voteCount === 0) return 'Chưa có phiếu';
  return names.length === 1 ? `Kết quả: ${voteLabel(names[0]!)} (${voteCount} phiếu)` : 'Kết quả: hòa';
}

export function NightPanel({ phase, dealtRoles, roleHistory, liveVotes, cardCount, onPickRole }: NightPanelProps) {
  if (!phase.nightStep) return null;

  if (phase.nightStep === pickRoleStep) {
    return (
      <div className="night-step">
        <p>
          Đã chọn: <strong>{dealtRoles.length}</strong>/{cardCount} lá
        </p>
        <button type="button" className="secondary-button" onClick={onPickRole}>
          Mở bài
        </button>
      </div>
    );
  }

  const calledNames = dealtRoles
    .filter(({ playerName, card }) => isCalled(phase, playerName, card, roleHistory))
    .map(({ playerName }) => playerName);
  if (phase.isTesting) calledNames.push('Bạn (Testing)');

  return (
    <div className="night-step">
      <p>
        Đang gọi: <strong>{phase.nightStep}</strong>
      </p>
      <p>{[...new Set(calledNames)].join(', ') || 'Không có ai giữ vai này'}</p>
      {phase.nightStep === thiefStep && (
        <button type="button" className="secondary-button" onClick={onPickRole}>
          Mở bài
        </button>
      )}
      {nightRoleOf(phase)?.vote && (
        <>
          <ul>
            {liveVotes.map(({ playerName, vote }) => (
              <li key={playerName}>
                {playerName} → {voteLabel(vote)}
              </li>
            ))}
          </ul>
          <p>{voteResult(liveVotes)}</p>
        </>
      )}
    </div>
  );
}
