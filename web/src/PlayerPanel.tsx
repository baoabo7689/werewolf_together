import type { ReactNode } from 'react';
import { isDead, isGameStarted, mayorVoteCount, pickRoleStep, thiefCard, thiefStep, type GamePhase, type RoomSeats } from '@ww/shared';
import type { Role } from './content/roles';
import { PhaseStatus } from './PhaseStatus';
import { voteLabel } from './voteLabel';

interface PlayerPanelProps {
  phase: GamePhase;
  seats: RoomSeats;
  playerName: string;
  role: Role | undefined;
  myVote: string | null;
  canPickRole: boolean;
  onPickRole: () => void;
  onOpenRole: () => void;
  onOpenRoleHistory: (() => void) | undefined;
}

export function PlayerPanel({ phase, seats, playerName, role, myVote, canPickRole, onPickRole, onOpenRole, onOpenRoleHistory }: PlayerPanelProps) {
  const { dayNumber, nightStep, mayorName } = phase;
  const seatIndex = seats.indexOf(playerName);
  const seatedNames = seats.filter((seatedName) => seatedName !== null);
  const aliveCount = seatedNames.filter((seatedName) => !isDead(phase, seatedName)).length;
  const isPlaying = isGameStarted(phase) && seatIndex >= 0;
  const isPicking = nightStep === pickRoleStep;
  const hasSwapped = nightStep === thiefStep && role?.card !== thiefCard;
  const missingRoleText = dayNumber === 0 ? 'Chưa chia' : isPicking ? 'Chưa chọn' : 'Không có';
  const facts: [label: string, value: ReactNode][] = [
    ['Tên', playerName],
    ['Ghế', seatIndex >= 0 ? seatIndex + 1 : 'Chưa ngồi'],
  ];
  const roleButton = role && (
    <button type="button" className="role-link" title="Xem lá bài" onClick={onOpenRole}>
      {role.name}
    </button>
  );
  if (isPlaying) facts.push(['Vai', roleButton ?? missingRoleText]);
  if (isPlaying && role) facts.push(['Phe', role.group]);
  if (isPlaying) facts.push(['Bạn', isDead(phase, playerName) ? '💀 Đã chết' : 'Còn sống']);
  if (mayorName) facts.push(['Trưởng Làng', `${mayorName === playerName ? 'Bạn' : mayorName} (${mayorVoteCount} vote)`]);
  if (isGameStarted(phase)) facts.push(['Còn sống', `${aliveCount}/${seatedNames.length} người`]);
  if (myVote) facts.push(['Bạn vote', voteLabel(myVote)]);

  return (
    <aside className="panel game-panel">
      <h2>Ván chơi</h2>
      <PhaseStatus phase={phase} />
      {canPickRole && isPlaying && !hasSwapped && (
        <button type="button" onClick={onPickRole}>
          {nightStep === thiefStep ? 'Đổi vai' : role ? 'Xem lá bài' : 'Chọn vai'}
        </button>
      )}
      <dl className="game-facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {onOpenRoleHistory && (
        <button type="button" className="secondary-button" onClick={onOpenRoleHistory}>
          Role History
        </button>
      )}
    </aside>
  );
}
