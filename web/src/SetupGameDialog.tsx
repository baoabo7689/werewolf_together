import { useEffect, useState } from 'react';
import { seatCountMax, seatRoleCount, takesSeat, type RoleCount } from '@ww/shared';
import { roleThumbnailUrl } from './content/roleImages';
import { seatRoles } from './content/roles';
import { Modal } from './Modal';
import { socket } from './socket';

interface SetupGameDialogProps {
  roleSetup: RoleCount[];
  seatCount: number;
  onClose: () => void;
}

const countTextsOf = (roleSetup: RoleCount[]): Record<string, string> =>
  Object.fromEntries(roleSetup.map(({ card, count }) => [card, String(count)]));

export function SetupGameDialog({ roleSetup, seatCount, onClose }: SetupGameDialogProps) {
  const [countTexts, setCountTexts] = useState(() => countTextsOf(roleSetup));
  const isNewSetup = roleSetup.length === 0;
  const [isRoleListOpen, setIsRoleListOpen] = useState(false);
  const [isRefused, setIsRefused] = useState(false);

  useEffect(() => {
    if (isNewSetup) socket.emit('loadDefaultSetup', (defaultSetup) => setCountTexts(countTextsOf(defaultSetup)));
  }, [isNewSetup]);

  const [gamePhases, setGamePhases] = useState('');
  useEffect(() => {
    socket.emit('loadGamePhases', setGamePhases);
  }, []);

  const selectedRoles = seatRoles.filter(({ card }) => countTexts[card] !== undefined);
  const roleCounts = selectedRoles.map(({ card }) => ({ card, count: Number(countTexts[card]) }));
  const total = seatRoleCount(roleCounts);
  const extraCount = roleCounts.reduce((sum, { card, count }) => (takesSeat(card) ? sum : sum + count), 0);
  const hasInvalidCount = roleCounts.some(({ count }) => !Number.isInteger(count) || count < 1);

  const setupError = () => {
    if (hasInvalidCount) return 'Số lượng mỗi vai phải là số nguyên từ 1.';
    if (isRefused) return `Không lưu được. Ván đã bắt đầu hoặc tổng số vai vượt quá ${seatCountMax}.`;
    return total > seatCount ? `Lưu ý: đã chọn ${total} vai, chỉ có ${seatCount} ghế. Vẫn lưu được.` : null;
  };
  const errorText = setupError();

  const toggleRole = (card: string, isSelected: boolean) => {
    setIsRefused(false);
    const { [card]: _removed, ...otherCountTexts } = countTexts;
    setCountTexts(isSelected ? { ...otherCountTexts, [card]: '1' } : otherCountTexts);
  };
  const changeCount = (card: string, countText: string) => {
    setIsRefused(false);
    setCountTexts({ ...countTexts, [card]: countText });
  };
  const finishSetup = () => {
    socket.emit('finishSetup', roleCounts, (isSaved) => {
      if (isSaved) onClose();
      else setIsRefused(true);
    });
  };

  return (
    <Modal title="Setup game" isWide onClose={onClose}>
      <div className="setup-header">
        <button
          type="button"
          className="secondary-button"
          aria-expanded={isRoleListOpen}
          onClick={() => setIsRoleListOpen(!isRoleListOpen)}
        >
          Roles {isRoleListOpen ? '▴' : '▾'}
        </button>
        <span>
          Đã chọn {hasInvalidCount ? '?' : total}/{seatCount} ghế
          {!hasInvalidCount && extraCount > 0 && ` (+${extraCount} không tính ghế)`}
        </span>
      </div>
      <div className="setup-body">
        {isRoleListOpen ? (
          <ul className="setup-roles">
            {seatRoles.map(({ card, name, group }) => {
              const isSelected = countTexts[card] !== undefined;
              return (
                <li key={card} className={isSelected ? 'selected' : undefined}>
                  <label>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(event) => toggleRole(card, event.target.checked)}
                    />
                    <img src={roleThumbnailUrl(card)} alt="" loading="lazy" width={300} height={423} />
                    <span>
                      <strong>{name}</strong>
                      <small className="muted">
                        {group}
                        {!takesSeat(card) && ' · không tính ghế'}
                      </small>
                    </span>
                  </label>
                  <input
                    type="number"
                    aria-label={`Số lượng ${name}`}
                    min={1}
                    max={seatCountMax}
                    disabled={!isSelected}
                    value={countTexts[card] ?? '1'}
                    onChange={(event) => changeCount(card, event.target.value)}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <>
            <p className={selectedRoles.length === 0 ? 'muted' : undefined}>
              {selectedRoles.length === 0
                ? 'Chưa chọn vai nào. Bấm Roles để chọn.'
                : selectedRoles.map(({ card, name }) => `${name} ×${countTexts[card]}`).join(', ')}
            </p>
            {gamePhases && (
              <section className="game-phases">
                <h3>Game Phases</h3>
                {gamePhases.split(/\n\s*\n/).map((phaseText, phaseIndex) => {
                  const [heading = '', ...lines] = phaseText.trim().split('\n');
                  const isSection = heading.startsWith('# ');
                  return (
                    <div key={phaseIndex} className={isSection ? 'phase-section' : undefined}>
                      <h4>{isSection ? heading.slice(2) : heading}</h4>
                      {lines.length > 0 && <p>{lines.join('\n')}</p>}
                    </div>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
      <footer className="setup-footer">
        {errorText && (
          <p className="form-error" role="alert">
            {errorText}
          </p>
        )}
        <button type="button" disabled={hasInvalidCount} onClick={finishSetup}>
          Finish setup
        </button>
      </footer>
    </Modal>
  );
}
