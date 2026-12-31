import { useCallback, useState } from 'react';
import { isDead, isGameStarted, nightRoleOf, seatPosition, votableNames, type GamePhase, type PlayerVote, type RoomSeats } from '@ww/shared';
import { SeatMenu } from './SeatMenu';
import { TableCenter } from './TableCenter';
import { TableMenu } from './TableMenu';

interface RoundTableProps {
  seats: RoomSeats;
  phase: GamePhase;
  playerName: string;
  isModerator: boolean;
  onlineNames: string[];
  isPlayerCalled: boolean;
  myVote: string | null;
  liveVotes: PlayerVote[];
  onVote: (vote: string) => void;
  onOpenGameInfo: () => void;
  onPickRole: (() => void) | undefined;
  onPrivateChat: (playerName: string) => void;
}

const viewSize = 430;
const tableCenter = { x: viewSize / 2, y: viewSize / 2 - 4 };
const tableRadius = 112;
const seatRingRadius = 165;
const seatRadiusMax = 24;
const nameFontSizeMax = 11;
const nameLengthMax = 14;

function shortenName(name: string, maxLength: number): string {
  const characters = [...name];
  return characters.length <= maxLength ? name : `${characters.slice(0, maxLength - 1).join('')}…`;
}

export function RoundTable({
  seats,
  phase,
  playerName,
  isModerator,
  onlineNames,
  isPlayerCalled,
  myVote,
  liveVotes,
  onVote,
  onOpenGameInfo,
  onPickRole,
  onPrivateChat,
}: RoundTableProps) {
  const [openSeat, setOpenSeat] = useState<{ seatIndex: number; anchor: DOMRect } | null>(null);
  const closeMenu = useCallback(() => setOpenSeat(null), []);
  const [tableMenuAnchor, setTableMenuAnchor] = useState<DOMRect | null>(null);
  const closeTableMenu = useCallback(() => setTableMenuAnchor(null), []);
  const openTable = (tableElement: Element) => {
    if (!isModerator) return onPickRole ? onPickRole() : onOpenGameInfo();
    const { x, y, width, height } = tableElement.getBoundingClientRect();
    setTableMenuAnchor(new DOMRect(x + width / 2, y + height / 2));
  };

  const seatSpacing = (2 * Math.PI * seatRingRadius) / seats.length;
  const seatRadius = Math.min(seatRadiusMax, seatSpacing * 0.32);
  const nameFontSize = Math.min(nameFontSizeMax, seatSpacing * 0.2);
  const nameLength = Math.min(nameLengthMax, Math.floor(seatSpacing / (nameFontSize * 0.6)));

  const isTestingModerator = isModerator && phase.isTesting === true;
  const isElection = phase.dayStep === 'election';
  const canVote = isTestingModerator || (seats.includes(playerName) && !isDead(phase, playerName));
  const isSeatVote = phase.dayStep === 'voting' || isElection || (isPlayerCalled && nightRoleOf(phase)?.vote === 'player');
  const seatNames = votableNames(seats, phase.isTesting);
  const votableNameAt = (seatIndex: number) => {
    const seatName = seatNames[seatIndex] ?? null;
    return isSeatVote && canVote && seatName !== null && !isDead(phase, seatName) ? seatName : null;
  };

  const openMenu = (seatIndex: number, seatElement: Element) =>
    setOpenSeat({ seatIndex, anchor: seatElement.getBoundingClientRect() });
  const isDeadSeat = (seatIndex: number) => isDead(phase, seatNames[seatIndex] ?? '');
  const seatClassName = (seatedName: string | null, seatIndex: number) => {
    const classNames = ['seat'];
    if (seatedName !== null) classNames.push(seatedName === playerName ? 'own' : 'taken');
    if (seatedName !== null && seatedName !== playerName && !onlineNames.includes(seatedName)) classNames.push('offline');
    if (isDeadSeat(seatIndex)) classNames.push('dead');
    const markedName = isSeatVote ? myVote : phase.accusedName;
    if (markedName && seatNames[seatIndex] === markedName) classNames.push('accused');
    return classNames.join(' ');
  };

  return (
    <>
      <svg className="round-table" viewBox={`0 0 ${viewSize} ${viewSize}`} role="group" aria-label="Bàn chơi">
        <TableCenter
          phase={phase}
          center={tableCenter}
          radius={tableRadius}
          canVote={canVote}
          isPlayerCalled={isPlayerCalled}
          myVote={myVote}
          onVote={onVote}
          isModerator={isModerator}
          onOpen={openTable}
        />
        {seats.map((seatedName, seatIndex) => {
          const point = seatPosition(seatIndex, seats.length, seatRingRadius, tableCenter);
          return (
            <g
              key={seatIndex}
              className={seatClassName(seatedName, seatIndex)}
              role="button"
              tabIndex={0}
              aria-haspopup="menu"
              aria-label={`Ghế ${seatIndex + 1}: ${seatedName ?? 'trống'}${isDeadSeat(seatIndex) ? ' (đã chết)' : ''}`}
              onClick={(event) => openMenu(seatIndex, event.currentTarget)}
              onContextMenu={(event) => {
                event.preventDefault();
                openMenu(seatIndex, event.currentTarget);
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                openMenu(seatIndex, event.currentTarget);
              }}
            >
              <circle cx={point.x} cy={point.y} r={seatRadius} />
              <text x={point.x} y={point.y} fontSize={Math.min(14, seatRadius)}>
                {isDeadSeat(seatIndex) ? '💀' : seatIndex + 1}
              </text>
              {seatedName !== null && (
                <text className="seat-name" x={point.x} y={point.y + seatRadius + nameFontSize * 0.8} fontSize={nameFontSize}>
                  {shortenName(seatedName, nameLength)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {tableMenuAnchor && isModerator && (
        <TableMenu
          isGameStarted={isGameStarted(phase)}
          anchor={tableMenuAnchor}
          onOpenGameInfo={onOpenGameInfo}
          onPickRole={onPickRole}
          onClose={closeTableMenu}
        />
      )}
      {openSeat && openSeat.seatIndex < seats.length && (
        <SeatMenu
          key={openSeat.seatIndex}
          seatIndex={openSeat.seatIndex}
          anchor={openSeat.anchor}
          seatedName={seats[openSeat.seatIndex] ?? null}
          playerName={playerName}
          isModerator={isModerator}
          isGameStarted={isGameStarted(phase)}
          voteCount={
            isModerator && isElection
              ? liveVotes.filter(({ vote }) => vote === seatNames[openSeat.seatIndex]).length
              : undefined
          }
          isMayor={phase.mayorName !== undefined && seatNames[openSeat.seatIndex] === phase.mayorName}
          isDead={isDeadSeat(openSeat.seatIndex)}
          votableName={votableNameAt(openSeat.seatIndex)}
          onVote={onVote}
          onPrivateChat={onPrivateChat}
          onClose={closeMenu}
        />
      )}
    </>
  );
}
