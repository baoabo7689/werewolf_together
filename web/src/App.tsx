import { useEffect, useState } from 'react';
import type { LoginError, PlayerSession } from '@ww/shared';
import { NoRoomView } from './NoRoomView';
import { RoomView } from './RoomView';
import { socket } from './socket';
import { storedKeys, takeHostKeyFromUrl } from './storedKeys';
import { useServerStatus } from './useServerStatus';

takeHostKeyFromUrl();

export function App() {
  const serverStatus = useServerStatus();
  const [session, setSession] = useState<PlayerSession | null>(null);
  const [isResuming, setIsResuming] = useState(() => storedKeys.readSessionToken() !== null);
  const [hasLeftRoom, setHasLeftRoom] = useState(false);
  const [resumeError, setResumeError] = useState<LoginError | null>(null);

  useEffect(() => {
    const resumeSavedSession = () => {
      const savedToken = storedKeys.readSessionToken();
      if (!savedToken) return;
      socket.emit('resumeSession', savedToken, (result) => {
        setIsResuming(false);
        if (result.ok) {
          setSession(result.session);
        } else {
          storedKeys.clearSessionToken();
          setSession(null);
          setHasLeftRoom(true);
          setResumeError(result.error);
        }
      });
    };

    socket.on('connect', resumeSavedSession);
    return () => {
      socket.off('connect', resumeSavedSession);
    };
  }, []);

  const enterRoom = (newSession: PlayerSession) => {
    storedKeys.saveSessionToken(newSession.token);
    storedKeys.saveLastLogin({ playerName: newSession.playerName, roomNumber: String(newSession.roomNumber) });
    setResumeError(null);
    setSession(newSession);
  };

  const leaveRoom = () => {
    socket.emit('leaveRoom');
    storedKeys.clearSessionToken();
    setSession(null);
    setHasLeftRoom(true);
  };

  if (isResuming) return <div className="login-screen muted">Đang vào lại phòng…</div>;
  if (!session) {
    return (
      <NoRoomView
        serverStatus={serverStatus}
        hasLeftRoom={hasLeftRoom}
        loginError={resumeError}
        onLoggedIn={enterRoom}
      />
    );
  }
  return (
    <RoomView
      key={session.roomNumber}
      session={session}
      serverStatus={serverStatus}
      onSwitchRoom={enterRoom}
      onLeave={leaveRoom}
    />
  );
}
