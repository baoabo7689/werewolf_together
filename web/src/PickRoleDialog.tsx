import { useState } from 'react';
import { thiefCard, type RoleDeckView } from '@ww/shared';
import { roleThumbnailUrl } from './content/roleImages';
import { roles } from './content/roles';
import { Modal } from './Modal';
import { RoleDetail } from './RolesDialog';
import { socket } from './socket';

interface PickRoleDialogProps {
  roleDeck: RoleDeckView;
  playerName: string;
  isModerator: boolean;
  isTesting: boolean;
  isThiefStep: boolean;
  onClose: () => void;
}

const roleOf = (card: string | undefined) => roles.find((role) => role.card === card);

export function PickRoleDialog({ roleDeck, playerName, isModerator, isTesting, isThiefStep, onClose }: PickRoleDialogProps) {
  const [shownCard, setShownCard] = useState<string | null>(null);
  const [isAllRevealed, setIsAllRevealed] = useState(false);
  const [isRefused, setIsRefused] = useState(false);
  const shownRole = roleOf(shownCard ?? undefined);
  const ownCard = roleDeck.find(({ takenBy }) => takenBy === playerName)?.card;
  const hasPicked = isThiefStep ? ownCard !== thiefCard : ownCard !== undefined;
  const canPick = isModerator ? isTesting : !hasPicked;
  const shownCards = roleDeck
    .map((deckCard, position) => ({ ...deckCard, position }))
    .filter(({ takenBy, isDiscarded }) => !isThiefStep || (takenBy === undefined && !isDiscarded));

  const pick = (position: number) =>
    socket.emit('pickRole', position, (card) => {
      setIsRefused(card === null);
      setShownCard(card);
    });
  const guideText = () => {
    if (roleDeck.length === 0) return 'Quản trò chưa chọn vai cho ván này.';
    if (isThiefStep) {
      if (!isModerator && hasPicked) return 'Bạn đã đổi vai. Xem lại trong Role History.';
      if (shownCards.length === 0) return 'Không còn lá nào để đổi.';
      if (isModerator && !isTesting) return 'Siêu Trộm đang đổi vai.';
      return 'Chọn 1 lá để đổi vai hiện tại thành vai mới.';
    }
    if (isModerator) return isTesting ? 'Testing: bạn mở được nhiều lá.' : 'Người chơi đang chọn vai.';
    return hasPicked ? 'Bạn đã có vai. Bấm vào lá của bạn để xem lại.' : 'Chọn 1 lá để nhận vai của bạn.';
  };

  return (
    <Modal title={isThiefStep ? `Siêu Trộm: ${shownCards.length} lá còn lại` : `Chọn vai (${roleDeck.length} lá)`} isWide onClose={onClose}>
      {shownRole && <RoleDetail role={shownRole} backLabel="← Các lá bài" onBack={() => setShownCard(null)} />}
      <div className="role-pages" hidden={shownRole !== undefined}>
        <div className="pick-guide">
          <p className={isRefused ? 'form-error' : undefined} role="status">
            {isRefused ? 'Lá này đã có người chọn, hãy chọn lá khác.' : guideText()}
          </p>
          {isModerator && shownCards.length > 0 && (
            <button type="button" className="secondary-button" onClick={() => setIsAllRevealed(!isAllRevealed)}>
              {isAllRevealed ? 'Úp lại' : 'Lật tất cả'}
            </button>
          )}
        </div>
        <ul className="role-grid">
          {shownCards.map(({ takenBy, card, position }) => (
            <li key={position}>
              {card === undefined || (takenBy !== playerName && !isAllRevealed) ? (
                <button
                  type="button"
                  className="card-back"
                  aria-label={`Lá ${position + 1}${takenBy ? `, ${takenBy} đã chọn` : ''}`}
                  disabled={takenBy !== undefined || !canPick}
                  onClick={() => pick(position)}
                >
                  <strong>{position + 1}</strong>
                  {takenBy && <span>{takenBy}</span>}
                </button>
              ) : (
                <button type="button" onClick={() => setShownCard(card)}>
                  <img src={roleThumbnailUrl(card)} alt="" width={300} height={423} />
                  <strong>{roleOf(card)?.name ?? card}</strong>
                  <span className="muted">{takenBy ?? 'Chưa ai chọn'}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
