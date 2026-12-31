import type { KeyboardEvent, MouseEvent } from 'react';
import { gamePhaseLabel, nightRoleOf, pickRoleStep, thiefStep, type GamePhase } from '@ww/shared';
import { Countdown } from './Countdown';

interface TableCenterProps {
  phase: GamePhase;
  center: { x: number; y: number };
  radius: number;
  canVote: boolean;
  isPlayerCalled: boolean;
  myVote: string | null;
  onVote: (vote: string) => void;
  isModerator: boolean;
  onOpen: (tableElement: Element) => void;
}

const executionButtons = [
  { choice: 'live', label: 'Sống', offsetX: -84 },
  { choice: 'die', label: 'Chết', offsetX: 4 },
];
const yesNoButtons = [
  { choice: 'yes', label: 'Có', offsetX: -84 },
  { choice: 'no', label: 'Không', offsetX: 4 },
];

const buttonProps = (action: (element: Element) => void) => ({
  role: 'button',
  tabIndex: 0,
  onClick: (event: MouseEvent) => action(event.currentTarget),
  onKeyDown: (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    action(event.currentTarget);
  },
});

function nightTexts(phase: GamePhase, isModerator: boolean, myVote: string | null) {
  if (phase.nightStep === pickRoleStep) {
    return { main: 'Chọn vai', detail: 'Bấm vào đây để mở bài' };
  }
  if (phase.nightStep === thiefStep) return { main: 'Đổi vai', detail: 'Bấm vào đây để mở bài' };
  switch (nightRoleOf(phase)?.vote) {
    case 'player':
      return myVote
        ? { main: myVote, detail: 'Bạn đã chọn. Bấm ghế khác để đổi' }
        : { main: 'Cắn ai?', detail: 'Bấm vào ghế rồi chọn Vote' };
    case 'yesNo':
      return { main: 'Triệu hồi Quỷ Vương?', detail: 'Chọn Có hoặc Không' };
    default:
      return isModerator
        ? { main: 'Testing', detail: 'Bạn đóng vai này' }
        : { main: 'Đến lượt bạn', detail: 'Chat với Quản trò để chọn' };
  }
}

function centerTexts({ dayStep, accusedName = 'Chưa có ai', accusedVotes = 0, verdict }: GamePhase, canVote: boolean, myVote: string | null) {
  switch (dayStep) {
    case 'election':
      if (myVote) return { main: myVote, detail: 'Bạn đã vote. Bấm ghế khác để đổi' };
      return { main: 'Ai làm Trưởng Làng?', detail: canVote ? 'Bấm vào ghế rồi chọn Vote' : 'Mọi người đang vote' };
    case 'voting':
      if (myVote) return { main: myVote, detail: 'Bạn đã vote. Bấm ghế khác để đổi' };
      return { main: 'Ai đáng nghi?', detail: canVote ? 'Bấm vào ghế rồi chọn Vote' : 'Mọi người đang vote' };
    case 'tie':
      return accusedVotes > 0
        ? { main: 'Hòa phiếu', detail: `Cùng ${accusedVotes} phiếu, không ai lên giàn` }
        : { main: 'Không ai bị vote', detail: 'Không ai lên giàn' };
    case 'defense':
      return { main: accusedName, detail: `${accusedVotes} phiếu, đang biện hộ` };
    case 'execution':
      return { main: accusedName, detail: canVote ? 'Chọn Sống hoặc Chết' : 'Mọi người đang vote Sống/Chết' };
    case 'verdict':
      return { main: accusedName, detail: verdict?.isDead ? 'Đã bị hành quyết' : 'Được sống' };
    default:
      return null;
  }
}

export function TableCenter({
  phase,
  center,
  radius,
  canVote,
  isPlayerCalled,
  isModerator,
  myVote,
  onVote,
  onOpen,
}: TableCenterProps) {
  const openLabel = isModerator ? 'Mở menu ván' : 'Xem thông tin ván';
  const texts = isPlayerCalled ? nightTexts(phase, isModerator, myVote) : centerTexts(phase, canVote, myVote);
  const isExecution = phase.dayStep === 'execution' && canVote;
  const isYesNoVote = isPlayerCalled && nightRoleOf(phase)?.vote === 'yesNo';
  const choiceButtons = isExecution ? executionButtons : isYesNoVote ? yesNoButtons : [];
  const hasButtons = choiceButtons.length > 0;

  return (
    <>
      <g
        className="table-center"
        aria-haspopup={isModerator ? 'menu' : 'dialog'}
        aria-label={`${gamePhaseLabel(phase)}. ${openLabel}`}
        {...buttonProps(onOpen)}
        onContextMenu={(event) => {
          event.preventDefault();
          onOpen(event.currentTarget);
        }}
      >
        <title>{openLabel}</title>
        <circle className="table-surface" cx={center.x} cy={center.y} r={radius} />
        {texts ? (
          <>
            <text className="phase-label" x={center.x} y={center.y - 56}>
              {gamePhaseLabel(phase)}
            </text>
            <text
              className={phase.verdict?.isDead ? 'center-main dead' : 'center-main'}
              x={center.x}
              y={center.y + (hasButtons ? 22 : 0)}
            >
              {texts.main}
            </text>
            <text className="center-detail" x={center.x} y={center.y + (hasButtons ? 40 : 22)}>
              {texts.detail}
            </text>
            {phase.endsAt !== undefined && (
              <text className="center-countdown" x={center.x} y={center.y + 70}>
                <Countdown key={phase.endsAt} endsAt={phase.endsAt} />
              </text>
            )}
          </>
        ) : (
          <>
            <circle className={phase.isNight ? 'day-night night' : 'day-night day'} cx={center.x} cy={center.y - 18} r={30} />
            <text className="phase-label" x={center.x} y={center.y + 40}>
              {gamePhaseLabel(phase)}
            </text>
          </>
        )}
      </g>
      {choiceButtons.map(({ choice, label, offsetX }) => (
        <g key={choice} className={`execution-button ${choice}`} aria-pressed={myVote === choice} {...buttonProps(() => onVote(choice))}>
          <rect x={center.x + offsetX} y={center.y - 42} width={80} height={36} rx={8} />
          <text x={center.x + offsetX + 40} y={center.y - 24}>
            {label}
          </text>
        </g>
      ))}
    </>
  );
}
