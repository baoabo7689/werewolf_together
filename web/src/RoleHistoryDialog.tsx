import type { RoleRecord } from '@ww/shared';
import { roleNameOf } from './content/roles';
import { Modal } from './Modal';

interface RoleHistoryDialogProps {
  roleHistory: RoleRecord[];
  isModerator: boolean;
  onClose: () => void;
}

export function RoleHistoryDialog({ roleHistory, isModerator, onClose }: RoleHistoryDialogProps) {
  const playerNames = [...new Set(roleHistory.map(({ playerName }) => playerName))];

  return (
    <Modal title="Role History" onClose={onClose}>
      <div className="role-history">
        {playerNames.map((playerName) => (
          <section key={playerName}>
            {isModerator && <h3>{playerName}</h3>}
            <ol>
              {roleHistory
                .filter((record) => record.playerName === playerName)
                .map(({ card, phaseLabel }, index) => (
                  <li key={index}>
                    <strong>{roleNameOf(card)}</strong> <span className="muted">{phaseLabel}</span>
                  </li>
                ))}
            </ol>
          </section>
        ))}
      </div>
    </Modal>
  );
}
