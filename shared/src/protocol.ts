import type { ChatMessage, SendChatResult } from './chat';
import type { GamePhase, GamePhaseChange } from './gamePhase';
import type { LoginForm, LoginResult, RoomMember } from './login';
import type { DealtRole, PlayerVote, RoleDeckView, RoleRecord } from './nightRoles';
import type { RoleCount } from './roleSetup';
import type { RoomSummary } from './roomList';
import type { RoomSeats } from './seats';

export interface ServerHello {
  serverTime: number;
  onlineCount: number;
}

export interface ServerToClientEvents {
  hello: (payload: ServerHello) => void;
  onlineCount: (count: number) => void;
  chatMessage: (message: ChatMessage) => void;
  chatMessageRemoved: (messageId: string) => void;
  roomMembers: (members: RoomMember[]) => void;
  gamePhase: (phase: GamePhase) => void;
  seats: (seats: RoomSeats) => void;
  roleSetup: (roleSetup: RoleCount[]) => void;
  liveVotes: (votes: PlayerVote[]) => void;
  roleDeckChanged: () => void;
  roomListChanged: () => void;
}

export interface ClientToServerEvents {
  ping: (sentAt: number, reply: (serverTime: number) => void) => void;
  checkHostKey: (hostKey: string, reply: (isHost: boolean) => void) => void;
  login: (form: LoginForm, reply: (result: LoginResult) => void) => void;
  resumeSession: (token: string, reply: (result: LoginResult) => void) => void;
  switchRoom: (roomNumber: number, password: string | null, reply: (result: LoginResult) => void) => void;
  leaveRoom: () => void;
  loadRoomMembers: (reply: (members: RoomMember[]) => void) => void;
  loadRoomList: (reply: (rooms: RoomSummary[]) => void) => void;
  loadGamePhase: (reply: (phase: GamePhase) => void) => void;
  changeGamePhase: (change: GamePhaseChange) => void;
  setTesting: (isTesting: boolean) => void;
  castVote: (vote: string, reply: (isAccepted: boolean) => void) => void;
  loadMyVote: (reply: (vote: string | null) => void) => void;
  loadDealtRoles: (reply: (dealtRoles: DealtRole[], roleHistory: RoleRecord[]) => void) => void;
  loadRoleDeck: (reply: (roleDeck: RoleDeckView) => void) => void;
  pickRole: (position: number, reply: (card: string | null) => void) => void;
  loadLiveVotes: (reply: (votes: PlayerVote[]) => void) => void;
  loadSeats: (reply: (seats: RoomSeats) => void) => void;
  sit: (seatIndex: number) => void;
  standUp: () => void;
  kickFromSeat: (seatIndex: number) => void;
  makeModerator: (playerName: string) => void;
  changeSeatCount: (seatCount: number) => void;
  loadRoleSetup: (reply: (roleSetup: RoleCount[]) => void) => void;
  loadDefaultSetup: (reply: (roleSetup: RoleCount[]) => void) => void;
  loadGamePhases: (reply: (gamePhases: string) => void) => void;
  finishSetup: (roleSetup: RoleCount[], reply: (isSaved: boolean) => void) => void;
  loadChat: (reply: (messages: ChatMessage[]) => void) => void;
  removeChatMessage: (messageId: string) => void;
  sendChat: (text: string, reply: (result: SendChatResult) => void) => void;
}
