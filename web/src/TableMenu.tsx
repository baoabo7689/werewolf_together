import { ContextMenu, type ContextMenuItem } from './ContextMenu';
import { socket } from './socket';

interface TableMenuProps {
  isGameStarted: boolean;
  anchor: DOMRect;
  onOpenGameInfo: () => void;
  onPickRole: (() => void) | undefined;
  onClose: () => void;
}

export function TableMenu({ isGameStarted, anchor, onOpenGameInfo, onPickRole, onClose }: TableMenuProps) {
  const items: ContextMenuItem[] = [
    { label: 'Thông tin ván', isEnabled: true, action: onOpenGameInfo },
    { label: 'Hủy ván', isEnabled: isGameStarted, action: () => socket.emit('changeGamePhase', 'restart') },
  ];
  if (onPickRole) items.unshift({ label: 'Mở bài', isEnabled: true, action: onPickRole });

  return (
    <ContextMenu
      label="Bàn chơi"
      anchor={anchor}
      items={items}
      onClose={onClose}
    >
      <p>
        <strong>Bàn chơi</strong>
      </p>
      {!isGameStarted && <p className="muted">Chưa bắt đầu ván</p>}
    </ContextMenu>
  );
}
