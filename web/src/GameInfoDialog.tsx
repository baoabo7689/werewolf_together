import {
  gamePhaseLabel,
  mayorVoteCount,
  seatRoleCount,
  takesSeat,
  type DealtRole,
  type GamePhase,
  type RoleCount,
  type RoomMember,
  type RoomSeats,
} from '@ww/shared';
import { roleThumbnailUrl } from './content/roleImages';
import { roles } from './content/roles';
import { DealtRoles } from './DealtRoles';
import { Modal } from './Modal';

interface GameInfoDialogProps {
  roomNumber: number;
  phase: GamePhase;
  seats: RoomSeats;
  members: RoomMember[];
  roleSetup: RoleCount[];
  dealtRoles: DealtRole[];
  onClose: () => void;
}

export function GameInfoDialog({ roomNumber, phase, seats, members, roleSetup, dealtRoles, onClose }: GameInfoDialogProps) {
  const countsByCard = new Map(roleSetup.map(({ card, count }) => [card, count]));
  const chosenRoles = roles.filter(({ card }) => countsByCard.has(card));
  const chosenGroups = [...new Set(chosenRoles.map(({ group }) => group))];
  const seatedCount = seats.filter((seatedName) => seatedName !== null).length;
  const moderatorName = members.find((member) => member.isModerator)?.playerName;

  return (
    <Modal title={`Thông tin ván - Phòng ${roomNumber}`} onClose={onClose}>
      <dl className="game-facts">
        <dt>Giai đoạn</dt>
        <dd>{gamePhaseLabel(phase)}</dd>
        <dt>Quản trò</dt>
        <dd>{moderatorName ?? 'Không có Quản trò online'}</dd>
        {phase.mayorName && (
          <>
            <dt>Trưởng Làng</dt>
            <dd>
              <strong>{phase.mayorName}</strong> ({mayorVoteCount} vote)
            </dd>
          </>
        )}
        <dt>Đã ngồi</dt>
        <dd>
          {seatedCount}/{seats.length} ghế
        </dd>
        {phase.deadNames && phase.deadNames.length > 0 && (
          <>
            <dt>Đã chết</dt>
            <dd>{phase.deadNames.join(', ')}</dd>
          </>
        )}
        <dt>Vai đã chọn</dt>
        <dd>
          {seatRoleCount(roleSetup)}/{seats.length} ghế
        </dd>
      </dl>
      <DealtRoles phase={phase} dealtRoles={dealtRoles} />
      {chosenRoles.length === 0 && <p className="muted">Quản trò chưa setup vai cho ván này.</p>}
      {chosenGroups.map((group) => {
        const groupRoles = chosenRoles.filter((role) => role.group === group);
        const groupCount = groupRoles.reduce((sum, { card }) => sum + (countsByCard.get(card) ?? 0), 0);
        return (
          <section key={group} className="game-roles">
            <h3>
              {group} ({groupCount})
            </h3>
            <ul>
              {groupRoles.map(({ card, name }) => (
                <li key={card}>
                  <img src={roleThumbnailUrl(card)} alt="" width={300} height={423} />
                  <span>
                    {name} ×{countsByCard.get(card)}
                    {!takesSeat(card) && <small className="muted"> không tính ghế</small>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Modal>
  );
}
