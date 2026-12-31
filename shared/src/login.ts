export const playerNameMaxLength = 20;
export const passwordMaxLength = 50;
export const roomNumberMax = 9999;

export type LoginError =
  | 'invalidName'
  | 'invalidPassword'
  | 'invalidRoom'
  | 'nameTaken'
  | 'passwordNeeded'
  | 'notAllowedToModerate'
  | 'moderatorOnline'
  | 'sessionExpired';

export interface LoginForm {
  playerName: string;
  password: string;
  roomNumber: string;
  asModerator: boolean;
  hostKey: string | null;
}

export interface PlayerSession {
  token: string;
  roomNumber: number;
  playerName: string;
  isModerator: boolean;
}

export interface RoomMember {
  playerName: string;
  isModerator: boolean;
}

export type LoginResult = { ok: true; session: PlayerSession } | { ok: false; error: LoginError; moderatorName?: string };

export function normalizePlayerName(rawName: string): string {
  return rawName.trim().replace(/\s+/g, ' ');
}

export function parseRoomNumber(rawRoom: string): number | null {
  if (!/^\d{1,4}$/.test(rawRoom.trim())) return null;
  const roomNumber = Number(rawRoom.trim());
  return roomNumber >= 1 && roomNumber <= roomNumberMax ? roomNumber : null;
}

export function validateLoginForm(form: LoginForm): LoginError | null {
  const playerName = normalizePlayerName(form.playerName);
  if (playerName.length === 0 || playerName.length > playerNameMaxLength) return 'invalidName';
  if (form.password.length === 0 || form.password.length > passwordMaxLength) return 'invalidPassword';
  if (parseRoomNumber(form.roomNumber) === null) return 'invalidRoom';
  return null;
}
