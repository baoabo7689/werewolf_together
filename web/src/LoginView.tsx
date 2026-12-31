import { useEffect, useState, type FormEvent } from 'react';
import { passwordMaxLength, playerNameMaxLength, validateLoginForm, type LoginError, type PlayerSession } from '@ww/shared';
import { socket } from './socket';
import { storedKeys } from './storedKeys';

export const loginErrorMessages: Record<LoginError, string> = {
  invalidName: `Tên phải có từ 1 đến ${playerNameMaxLength} ký tự.`,
  invalidPassword: `Mật khẩu phải có từ 1 đến ${passwordMaxLength} ký tự.`,
  invalidRoom: 'Số phòng là số từ 1 đến 9999.',
  nameTaken: 'Tên này đã có người dùng trong phòng. Nếu là bạn, hãy nhập đúng mật khẩu; nếu không, hãy chọn tên khác.',
  passwordNeeded: 'Tên của bạn đã có trong phòng này. Hãy nhập mật khẩu đã dùng ở phòng đó.',
  notAllowedToModerate: 'Bạn không có quyền vào với vai trò Quản trò.',
  moderatorOnline: 'Phòng đã có Quản trò đang online. Hãy bỏ chọn vai trò Quản trò để vào chơi.',
  sessionExpired: 'Phiên đăng nhập đã hết hạn, hãy vào phòng lại.',
};

interface LoginViewProps {
  initialRoomNumber: number | null;
  initialError: LoginError | null;
  onLoggedIn: (session: PlayerSession) => void;
}

export function LoginView({ initialRoomNumber, initialError, onLoggedIn }: LoginViewProps) {
  const lastLogin = storedKeys.readLastLogin();
  const [playerName, setPlayerName] = useState(lastLogin?.playerName ?? '');
  const [password, setPassword] = useState('');
  const [roomNumber, setRoomNumber] = useState(String(initialRoomNumber ?? lastLogin?.roomNumber ?? '1'));
  const [asModerator, setAsModerator] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [loginError, setLoginError] = useState<LoginError | null>(initialError);
  const [moderatorName, setModeratorName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const hostKey = storedKeys.readHostKey();
    if (!hostKey) return;
    socket.emit('checkHostKey', hostKey, (hostKeyIsValid) => {
      setIsHost(hostKeyIsValid);
      setAsModerator(hostKeyIsValid);
      if (!hostKeyIsValid) storedKeys.clearHostKey();
    });
  }, []);

  const submitLogin = (event: FormEvent) => {
    event.preventDefault();
    const form = { playerName, password, roomNumber, asModerator, hostKey: isHost ? storedKeys.readHostKey() : null };
    const formError = validateLoginForm(form);
    if (formError) {
      setLoginError(formError);
      return;
    }

    setIsSubmitting(true);
    socket.emit('login', form, (result) => {
      setIsSubmitting(false);
      if (!result.ok) {
        setLoginError(result.error);
        setModeratorName(result.moderatorName ?? null);
        return;
      }
      onLoggedIn(result.session);
    });
  };

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={submitLogin}>
        <img className="login-logo" src={`${import.meta.env.BASE_URL}wolf.svg`} alt="" />
        <h1>Ma Sói Together</h1>

        <label className="field">
          Tên
          <input
            autoFocus
            maxLength={playerNameMaxLength}
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            placeholder="Tên hiển thị trong game"
          />
        </label>

        <label className="field">
          Mật khẩu
          <input
            type="password"
            maxLength={passwordMaxLength}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Để vào lại đúng chỗ của bạn"
          />
        </label>

        <label className="field">
          Số phòng
          <input inputMode="numeric" value={roomNumber} onChange={(event) => setRoomNumber(event.target.value)} />
        </label>

        {isHost && (
          <label className="checkbox">
            <input type="checkbox" checked={asModerator} onChange={(event) => setAsModerator(event.target.checked)} />
            Vào với vai trò Quản trò
          </label>
        )}

        {loginError && (
          <p className="form-error">
            {loginErrorMessages[loginError]}
            {loginError === 'moderatorOnline' && moderatorName && ` (Quản trò: ${moderatorName})`}
          </p>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Đang vào…' : 'Vào phòng'}
        </button>
      </form>
    </div>
  );
}
