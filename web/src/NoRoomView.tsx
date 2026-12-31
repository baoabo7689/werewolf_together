import { useState } from 'react';
import type { LoginError, PlayerSession } from '@ww/shared';
import { LoginView } from './LoginView';
import { RoomListDialog } from './RoomListDialog';
import { TopBar } from './TopBar';
import type { ServerStatus } from './useServerStatus';

interface NoRoomViewProps {
  serverStatus: ServerStatus;
  hasLeftRoom: boolean;
  loginError: LoginError | null;
  onLoggedIn: (session: PlayerSession) => void;
}

export function NoRoomView({ serverStatus, hasLeftRoom, loginError, onLoggedIn }: NoRoomViewProps) {
  const [isLoginOpen, setIsLoginOpen] = useState(!hasLeftRoom);
  const [isRoomListOpen, setIsRoomListOpen] = useState(false);
  const [chosenRoomNumber, setChosenRoomNumber] = useState<number | null>(null);

  const chooseRoom = (roomNumber: number) => {
    setChosenRoomNumber(roomNumber);
    setIsLoginOpen(true);
    setIsRoomListOpen(false);
  };

  return (
    <div className="app">
      <TopBar serverStatus={serverStatus} onOpenRoomList={() => setIsRoomListOpen(true)}>
        {!isLoginOpen && (
          <button type="button" onClick={() => setIsLoginOpen(true)}>
            Vào phòng
          </button>
        )}
      </TopBar>
      {isLoginOpen && (
        <LoginView
          key={chosenRoomNumber}
          initialRoomNumber={chosenRoomNumber}
          initialError={loginError}
          onLoggedIn={onLoggedIn}
        />
      )}
      {isRoomListOpen && (
        <RoomListDialog
          currentRoomNumber={null}
          onSwitchRoom={onLoggedIn}
          onChooseRoom={chooseRoom}
          onClose={() => setIsRoomListOpen(false)}
        />
      )}
    </div>
  );
}
