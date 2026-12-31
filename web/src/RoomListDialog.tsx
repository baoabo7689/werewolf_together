import { useEffect, useState, type FormEvent } from 'react';
import { gamePhaseLabel, isGameStarted, passwordMaxLength, type LoginError, type PlayerSession, type RoomSummary } from '@ww/shared';
import { loginErrorMessages } from './LoginView';
import { Modal } from './Modal';
import { socket } from './socket';

interface RoomListDialogProps {
  currentRoomNumber: number | null;
  onSwitchRoom: (session: PlayerSession) => void;
  onChooseRoom?: (roomNumber: number) => void;
  onClose: () => void;
}

interface FailedSwitch {
  roomNumber: number;
  error: LoginError;
}

export function RoomListDialog({ currentRoomNumber, onSwitchRoom, onChooseRoom, onClose }: RoomListDialogProps) {
  const [rooms, setRooms] = useState<RoomSummary[] | null>(null);
  const [failedSwitch, setFailedSwitch] = useState<FailedSwitch | null>(null);
  const [password, setPassword] = useState('');
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    const loadRooms = () => {
      socket.emit('loadRoomList', setRooms);
    };
    loadRooms();
    socket.on('roomListChanged', loadRooms);
    return () => {
      socket.off('roomListChanged', loadRooms);
    };
  }, []);

  const switchTo = (roomNumber: number, typedPassword: string | null) => {
    setIsSwitching(true);
    socket.emit('switchRoom', roomNumber, typedPassword, (result) => {
      setIsSwitching(false);
      setPassword('');
      if (result.ok) onSwitchRoom(result.session);
      else setFailedSwitch({ roomNumber, error: result.error });
    });
  };

  const submitPassword = (event: FormEvent, roomNumber: number) => {
    event.preventDefault();
    if (password) switchTo(roomNumber, password);
  };

  return (
    <Modal title={rooms ? `Danh sách phòng (${rooms.length})` : 'Danh sách phòng'} onClose={onClose}>
      {rooms?.length === 0 && <p className="muted">Chưa có phòng nào.</p>}
      <ul className="room-list">
        {rooms?.map((room) => {
          const isCurrentRoom = room.roomNumber === currentRoomNumber;
          const switchError = failedSwitch?.roomNumber === room.roomNumber ? failedSwitch.error : null;
          return (
            <li key={room.roomNumber} className={isCurrentRoom ? 'current-room' : undefined}>
              <button
                type="button"
                className="room-button"
                disabled={isCurrentRoom || isSwitching}
                onClick={() => (onChooseRoom ? onChooseRoom(room.roomNumber) : switchTo(room.roomNumber, null))}
              >
                <strong>Phòng {room.roomNumber}</strong>
                <span>
                  {isGameStarted(room.phase) ? (room.phase.isNight ? '🌙' : '☀️') : '⏳'} {gamePhaseLabel(room.phase)}
                </span>
                <span className={room.onlineCount === 0 ? 'muted' : undefined}>👥 {room.onlineCount} online</span>
                <span className={room.isViewerOnline ? 'joined' : 'muted'}>
                  {room.isViewerOnline ? '✔ Bạn đang ở phòng này' : 'Bạn không ở phòng này'}
                </span>
                {!isCurrentRoom && <span className="room-action">{room.isViewerOnline ? 'Chuyển sang →' : 'Vào phòng →'}</span>}
              </button>
              {switchError && <p className="form-error">{loginErrorMessages[switchError]}</p>}
              {(switchError === 'passwordNeeded' || switchError === 'nameTaken') && (
                <form className="room-password" onSubmit={(event) => submitPassword(event, room.roomNumber)}>
                  <input
                    autoFocus
                    type="password"
                    aria-label={`Mật khẩu ở phòng ${room.roomNumber}`}
                    placeholder="Mật khẩu"
                    maxLength={passwordMaxLength}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button type="submit" disabled={isSwitching}>
                    Vào phòng
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
