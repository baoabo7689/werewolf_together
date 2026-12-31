import { useCallback, useState } from 'react';
import type { RoomMember } from '@ww/shared';
import { ContextMenu, type ContextMenuItem } from './ContextMenu';
import { socket } from './socket';

interface WaitingListProps {
  members: RoomMember[];
  playerName: string;
  isModerator: boolean;
  onPrivateChat: (playerName: string) => void;
}

export function WaitingList({ members, playerName, isModerator, onPrivateChat }: WaitingListProps) {
  const [openMember, setOpenMember] = useState<{ playerName: string; anchor: DOMRect } | null>(null);
  const closeMenu = useCallback(() => setOpenMember(null), []);
  const chosenMember = members.find((member) => member.playerName === openMember?.playerName);

  const menuItemsFor = (member: RoomMember): ContextMenuItem[] => {
    const items = [{ label: 'Chat riêng', isEnabled: true, action: () => onPrivateChat(member.playerName) }];
    if (isModerator) {
      items.push({
        label: 'Làm Quản trò',
        isEnabled: true,
        action: () => void socket.emit('makeModerator', member.playerName),
      });
    }
    return items;
  };

  return (
    <>
      <ul className="member-list">
        {members.map((member) => (
          <li key={member.playerName} className={member.playerName === playerName ? 'own' : undefined}>
            {member.playerName !== playerName ? (
              <button
                type="button"
                aria-haspopup="menu"
                onClick={(event) =>
                  setOpenMember({ playerName: member.playerName, anchor: event.currentTarget.getBoundingClientRect() })
                }
                onContextMenu={(event) => {
                  event.preventDefault();
                  setOpenMember({ playerName: member.playerName, anchor: event.currentTarget.getBoundingClientRect() });
                }}
              >
                {member.playerName}
              </button>
            ) : (
              member.playerName
            )}
            {member.isModerator && <span className="muted"> (Quản trò)</span>}
          </li>
        ))}
      </ul>
      {openMember && chosenMember && (
        <ContextMenu
          key={openMember.playerName}
          label={openMember.playerName}
          anchor={openMember.anchor}
          items={menuItemsFor(chosenMember)}
          onClose={closeMenu}
        >
          <p>
            <strong>{openMember.playerName}</strong>
          </p>
        </ContextMenu>
      )}
    </>
  );
}
