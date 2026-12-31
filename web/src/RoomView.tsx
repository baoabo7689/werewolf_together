import { useEffect, useState } from 'react';
import { hasEnoughPlayers, isCalled, isDead, isGameStarted, pickRoleStep, seatRoleCount, thiefStep, type PlayerSession } from '@ww/shared';
import { ChatPanel, type PrivateChatRequest } from './ChatPanel';
import { roles } from './content/roles';
import { GameInfoDialog } from './GameInfoDialog';
import { NightPanel } from './NightPanel';
import { PhaseStatus } from './PhaseStatus';
import { PickRoleDialog } from './PickRoleDialog';
import { PlayerPanel } from './PlayerPanel';
import { RoomListDialog } from './RoomListDialog';
import { RoleHistoryDialog } from './RoleHistoryDialog';
import { RolesDialog } from './RolesDialog';
import { RoundTable } from './RoundTable';
import { SeatCountForm } from './SeatCountForm';
import { SetupGameDialog } from './SetupGameDialog';
import { socket } from './socket';
import { TopBar } from './TopBar';
import { useChat } from './useChat';
import { useGamePhase } from './useGamePhase';
import { useGameRoles } from './useGameRoles';
import { useMyVote } from './useMyVote';
import { useRoleDeck } from './useRoleDeck';
import { useRoleSetup } from './useRoleSetup';
import { useRoomMembers } from './useRoomMembers';
import { useSeats } from './useSeats';
import type { ServerStatus } from './useServerStatus';
import { WaitingList } from './WaitingList';

type OpenDialog = 'rooms' | 'myRole' | 'setup' | 'gameInfo' | 'roleHistory';
type RoomTab = 'chat' | 'waiting' | 'game';

interface RoomViewProps {
  session: PlayerSession;
  serverStatus: ServerStatus;
  onSwitchRoom: (session: PlayerSession) => void;
  onLeave: () => void;
}

export function RoomView({ session, serverStatus, onSwitchRoom, onLeave }: RoomViewProps) {
  const phase = useGamePhase(session);
  const { myVote, castVote } = useMyVote(session, phase);
  const isPlayerDead = isDead(phase, session.playerName);
  const hasStarted = isGameStarted(phase);
  const seats = useSeats(session);
  const [openDialog, setOpenDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setOpenDialog(null);
  const messages = useChat(session);
  const members = useRoomMembers(session);
  const isModerator =
    members.find((member) => member.playerName === session.playerName)?.isModerator ?? session.isModerator;
  const { dealtRoles, roleHistory, liveVotes } = useGameRoles(session, isModerator, phase);
  const myCard = isModerator ? undefined : dealtRoles.find(({ playerName }) => playerName === session.playerName)?.card;
  const myRole = roles.find(({ card }) => card === myCard);
  const roleDeck = useRoleDeck(session, phase);
  const isThiefStep = phase.nightStep === thiefStep;
  const isCardStep = phase.nightStep === pickRoleStep || isThiefStep;
  const isRoleCalled = isCalled(phase, session.playerName, myCard, roleHistory);
  const isCardPlayer = isThiefStep ? isRoleCalled : seats.includes(session.playerName);
  const canPickRole = isCardStep && (isModerator ? phase.isTesting === true : isCardPlayer);
  const [isRoleDeckOpen, setIsRoleDeckOpen] = useState(false);
  const openRoleDeck = () => setIsRoleDeckOpen(true);
  useEffect(() => {
    setIsRoleDeckOpen(canPickRole);
  }, [canPickRole, phase.nightStep]);
  const isPlayerCalled =
    canPickRole ||
    isRoleCalled ||
    (isModerator && phase.isTesting === true && phase.nightStep !== undefined);
  const mutedReason = () => {
    if (isPlayerDead) return 'Bạn đã chết, chỉ xem được';
    if (isModerator) return null;
    if (hasStarted && !seats.includes(session.playerName)) return 'Người chờ chỉ xem được';
    if (phase.nightStep && !isPlayerCalled) return `Đang gọi ${phase.nightStep}`;
    if (phase.dayStep === 'defense' && phase.accusedName !== session.playerName) return `${phase.accusedName ?? 'Chưa có ai'} đang biện hộ`;
    return null;
  };
  const roleSetup = useRoleSetup(session);
  const seatedCount = seats.filter((seatedName) => seatedName !== null).length;
  const canStart = phase.isTesting === true || hasEnoughPlayers(roleSetup, seatedCount);
  const waitingMembers = members.filter((member) => !seats.includes(member.playerName));
  const [activeTab, setActiveTab] = useState<RoomTab>('chat');
  const [lastReadAt, setLastReadAt] = useState(0);
  const unreadCount = activeTab === 'chat' ? 0 : messages.filter((message) => message.sentAt > lastReadAt).length;

  const openTab = (tab: RoomTab) => {
    if (activeTab === 'chat') setLastReadAt(messages.at(-1)?.sentAt ?? 0);
    setActiveTab(tab);
  };
  const [privateChatRequest, setPrivateChatRequest] = useState<PrivateChatRequest | null>(null);
  const startPrivateChat = (recipientName: string) => {
    openTab('chat');
    if (mutedReason() !== null) return;
    setPrivateChatRequest({ recipientName });
  };
  const tabButton = (tab: RoomTab, label: string) => (
    <button type="button" className={`room-tab ${tab}-tab`} aria-pressed={activeTab === tab} onClick={() => openTab(tab)}>
      {label}
    </button>
  );

  return (
    <div className="app">
      <TopBar serverStatus={serverStatus} onOpenRoomList={() => setOpenDialog('rooms')}>
        <span className="user-badge">
          👤 {session.playerName}
          {isModerator && ' (Quản trò)'}
        </span>
        <button type="button" className="link-button" onClick={onLeave}>
          Thoát
        </button>
      </TopBar>

      <main className="room" data-active-tab={activeTab}>
        <div className="side-column">
          <nav className="room-tabs">
            {tabButton('chat', unreadCount > 0 ? `Chat (${unreadCount})` : 'Chat')}
            {tabButton('waiting', 'Người chờ')}
            {tabButton('game', isModerator ? 'Quản trò' : 'Ván chơi')}
          </nav>
          <ChatPanel
            messages={messages}
            playerName={session.playerName}
            isModerator={isModerator}
            mutedReason={mutedReason()}
            isConnected={serverStatus.connected}
            privateChatRequest={privateChatRequest}
          />
          <aside className="panel waiting-panel">
            <h2>
              Phòng {session.roomNumber} - Người chờ ({waitingMembers.length})
            </h2>
            <WaitingList
              members={waitingMembers}
              playerName={session.playerName}
              isModerator={isModerator}
              onPrivateChat={startPrivateChat}
            />
          </aside>
        </div>

        <section className="table-area">
          <RoundTable
            seats={seats}
            phase={phase}
            isPlayerCalled={isPlayerCalled}
            myVote={myVote}
            liveVotes={liveVotes}
            onVote={castVote}
            onOpenGameInfo={() => setOpenDialog('gameInfo')}
            onPickRole={canPickRole || (isCardStep && isModerator) ? openRoleDeck : undefined}
            onPrivateChat={startPrivateChat}
            playerName={session.playerName}
            isModerator={isModerator}
            onlineNames={members.map((member) => member.playerName)}
          />
        </section>

        {isModerator ? (
          <aside className="panel game-panel">
            <h2>Quản trò</h2>
            <PhaseStatus phase={phase} />
            <label
              className="checkbox"
              title="Bỏ qua kiểm tra số người, vai và thời gian. Next đi theo đúng thứ tự trong phases.txt, bạn đóng luôn vai đang được gọi."
            >
              <input
                type="checkbox"
                checked={phase.isTesting ?? false}
                onChange={(event) => socket.emit('setTesting', event.target.checked)}
              />
              Testing
            </label>
            <SeatCountForm seatCount={seats.length} isGameStarted={hasStarted} />
            {hasStarted ? (
              <>
                <NightPanel
                  phase={phase}
                  dealtRoles={dealtRoles}
                  roleHistory={roleHistory}
                  liveVotes={liveVotes}
                  cardCount={roleDeck.length}
                  onPickRole={openRoleDeck}
                />
                {phase.verdict && (
                  <p className="verdict-votes">
                    <strong>{phase.accusedName}</strong>: Sống {phase.verdict.liveVotes} · Chết {phase.verdict.dieVotes} →{' '}
                    {phase.verdict.isDead ? 'Chết' : 'Sống'}
                  </p>
                )}
                <button
                  type="button"
                  title="Kết thúc giai đoạn này và sang giai đoạn tiếp theo"
                  onClick={() => socket.emit('changeGamePhase', 'next')}
                >
                  Next
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => socket.emit('changeGamePhase', 'restart')}
                >
                  Kết thúc ván
                </button>
                {roleHistory.length > 0 && (
                  <button type="button" className="secondary-button" onClick={() => setOpenDialog('roleHistory')}>
                    Role History
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="start-row" title={`Đã chọn ${seatRoleCount(roleSetup)} vai cho ${seats.length} ghế.`}>
                  <button type="button" className="secondary-button" onClick={() => setOpenDialog('setup')}>
                    Setup game
                  </button>
                  <button type="button" disabled={!canStart} onClick={() => socket.emit('changeGamePhase', 'next')}>
                    Start game
                  </button>
                </div>
                {!canStart && (
                  <p className="start-note muted">
                    Cần {seatRoleCount(roleSetup)} người ngồi, mới có {seatedCount}. Bật Testing để bỏ qua.
                  </p>
                )}
              </>
            )}
          </aside>
        ) : (
          <PlayerPanel
            phase={phase}
            seats={seats}
            playerName={session.playerName}
            role={myRole}
            myVote={myVote}
            canPickRole={canPickRole}
            onPickRole={openRoleDeck}
            onOpenRole={() => setOpenDialog('myRole')}
            onOpenRoleHistory={roleHistory.length > 0 ? () => setOpenDialog('roleHistory') : undefined}
          />
        )}
      </main>

      {isCardStep && isRoleDeckOpen && (
        <PickRoleDialog
          key={phase.nightStep}
          roleDeck={roleDeck}
          playerName={session.playerName}
          isModerator={isModerator}
          isTesting={phase.isTesting === true}
          isThiefStep={isThiefStep}
          onClose={() => setIsRoleDeckOpen(false)}
        />
      )}
      {openDialog === 'rooms' && (
        <RoomListDialog
          currentRoomNumber={session.roomNumber}
          onSwitchRoom={onSwitchRoom}
          onClose={closeDialog}
        />
      )}
      {openDialog === 'myRole' && myRole && <RolesDialog initialRole={myRole} onClose={closeDialog} />}
      {openDialog === 'roleHistory' && (
        <RoleHistoryDialog roleHistory={roleHistory} isModerator={isModerator} onClose={closeDialog} />
      )}
      {openDialog === 'setup' && isModerator && !hasStarted && (
        <SetupGameDialog roleSetup={roleSetup} seatCount={seats.length} onClose={closeDialog} />
      )}
      {openDialog === 'gameInfo' && (
        <GameInfoDialog
          roomNumber={session.roomNumber}
          phase={phase}
          seats={seats}
          members={members}
          roleSetup={roleSetup}
          dealtRoles={isModerator ? dealtRoles : []}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
