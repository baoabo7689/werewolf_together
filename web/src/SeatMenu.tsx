import { mayorVoteCount } from '@ww/shared';
import { ContextMenu, type ContextMenuItem } from './ContextMenu';
import { socket } from './socket';

interface SeatMenuProps {
  seatIndex: number;
  seatedName: string | null;
  playerName: string;
  isModerator: boolean;
  isGameStarted: boolean;
  voteCount: number | undefined;
  isMayor: boolean;
  isDead: boolean;
  votableName: string | null;
  anchor: DOMRect;
  onVote: (playerName: string) => void;
  onPrivateChat: (playerName: string) => void;
  onClose: () => void;
}

export function SeatMenu({
  seatIndex,
  seatedName,
  playerName,
  isModerator,
  isGameStarted,
  voteCount,
  isMayor,
  isDead,
  votableName,
  anchor,
  onVote,
  onPrivateChat,
  onClose,
}: SeatMenuProps) {
  const canChangeOwnSeat = !isGameStarted && !isModerator;
  const items: ContextMenuItem[] = [
    { label: 'Ngồi', isEnabled: canChangeOwnSeat && seatedName === null, action: () => socket.emit('sit', seatIndex) },
    { label: 'Đứng dậy', isEnabled: canChangeOwnSeat && seatedName === playerName, action: () => socket.emit('standUp') },
  ];
  if (votableName !== null) {
    items.unshift({ label: 'Vote', isEnabled: true, action: () => onVote(votableName) });
  }
  if (seatedName !== null && seatedName !== playerName) {
    items.push({ label: 'Chat riêng', isEnabled: true, action: () => onPrivateChat(seatedName) });
  }
  if (isModerator) {
    items.push({
      label: 'Kick khỏi ghế',
      isEnabled: !isGameStarted && seatedName !== null,
      action: () => socket.emit('kickFromSeat', seatIndex),
    });
  }

  return (
    <ContextMenu label={`Ghế ${seatIndex + 1}`} anchor={anchor} items={items} onClose={onClose}>
      <p>
        <strong>Ghế {seatIndex + 1}</strong>
        {seatedName && ` · ${seatedName}`}
      </p>
      {isMayor && <p>Trưởng Làng: {mayorVoteCount} vote</p>}
      {isDead && <p>💀 Đã chết</p>}
      {voteCount !== undefined && <p>Bị vote: {voteCount} phiếu</p>}
      {isGameStarted && <p className="muted">Ván đang chơi</p>}
    </ContextMenu>
  );
}
