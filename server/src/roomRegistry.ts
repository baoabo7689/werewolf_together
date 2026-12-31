import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  defaultSeatCount,
  emptySeats,
  gamePhaseAfter,
  gamePhaseLabel,
  hasEnoughPlayers,
  isCalled,
  isDead,
  isGameStarted,
  isRoleSetup,
  isSeatCount,
  mayorVoteCount,
  mostVoted,
  nightRoleOf,
  normalizePlayerName,
  parseRoomNumber,
  passwordMaxLength,
  pickRoleStep,
  seatCountMax,
  testingPhaseAfter,
  thiefCard,
  thiefStep,
  validateLoginForm,
  votableNames,
  waitingPhase,
  type DealtRole,
  type FilePhase,
  type GamePhase,
  type GamePhaseChange,
  type LoginForm,
  type LoginResult,
  type PlayerSession,
  type PlayerVote,
  type RoleCount,
  type RoleDeckView,
  type RoleRecord,
  type RoomMember,
  type RoomSeats,
} from '@ww/shared';
import { dealRemainingCards, shuffledDeck, type RoleDeckCard } from './dealRoles';
import type { RoomStore, StoredRoom } from './roomStore';

interface PlayerAccount {
  playerName: string;
  passwordSalt: Buffer;
  passwordHash: Buffer;
  token: string;
}

interface Room {
  roomNumber: number;
  phase: GamePhase;
  votesByVoter: Map<string, string>;
  seats: RoomSeats;
  roleSetup: RoleCount[];
  roleDeck: RoleDeckCard[];
  roleHistory: RoleRecord[];
  playersByNameKey: Map<string, PlayerAccount>;
  moderatorNameKey: string | null;
}

const hashPassword = (password: string, salt: Buffer) => scryptSync(password, salt, 32);
const passwordMatches = (password: string, account: PlayerAccount) =>
  timingSafeEqual(hashPassword(password, account.passwordSalt), account.passwordHash);
export const nameKeyOf = (playerName: string) => playerName.toLocaleLowerCase('vi');

export class RoomRegistry {
  private readonly rooms = new Map<number, Room>();
  private readonly sessionsByToken = new Map<string, { roomNumber: number; nameKey: string }>();

  constructor(
    private readonly isHostKey: (candidate: string | null) => boolean,
    private readonly isOnline: (roomNumber: number, playerName: string) => boolean,
    private readonly roomStore: Pick<RoomStore, 'load' | 'save'>,
    private readonly nightStepsFor: (nightNumber: number, setupCards: string[]) => string[] = () => [],
    private readonly loadFilePhases: () => FilePhase[] = () => [],
  ) {
    for (const storedRoom of roomStore.load()) this.restoreRoom(storedRoom);
  }

  login(form: LoginForm): LoginResult {
    const formError = validateLoginForm(form);
    if (formError) return { ok: false, error: formError };
    if (form.asModerator && !this.isHostKey(form.hostKey)) return { ok: false, error: 'notAllowedToModerate' };

    const roomNumber = parseRoomNumber(form.roomNumber) as number;
    const playerName = normalizePlayerName(form.playerName);
    const nameKey = nameKeyOf(playerName);
    const room = this.roomFor(roomNumber);

    let account = room.playersByNameKey.get(nameKey);
    if (account && !passwordMatches(form.password, account)) return { ok: false, error: 'nameTaken' };

    const otherModerator = room.moderatorNameKey !== nameKey && room.playersByNameKey.get(room.moderatorNameKey ?? '');
    if (form.asModerator && otherModerator && this.isOnline(roomNumber, otherModerator.playerName)) {
      return { ok: false, error: 'moderatorOnline', moderatorName: otherModerator.playerName };
    }

    if (!account) {
      const passwordSalt = randomBytes(16);
      account = this.addAccount(room, playerName, passwordSalt, hashPassword(form.password, passwordSalt));
    }

    if (form.asModerator) {
      room.moderatorNameKey = nameKey;
      this.emptySeatOf(room, account.playerName);
    }
    this.saveRooms();
    return { ok: true, session: this.sessionOf(room, account) };
  }

  switchRoom(current: PlayerSession, roomNumber: number, password: unknown): LoginResult {
    const nameKey = nameKeyOf(current.playerName);
    const currentAccount = this.rooms.get(current.roomNumber)?.playersByNameKey.get(nameKey);
    if (!currentAccount) return { ok: false, error: 'sessionExpired' };
    const room = this.rooms.get(roomNumber);
    if (!room) return { ok: false, error: 'invalidRoom' };

    const { playerName, passwordSalt, passwordHash } = currentAccount;
    const account = room.playersByNameKey.get(nameKey);
    if (!account) {
      const newAccount = this.addAccount(room, playerName, passwordSalt, passwordHash);
      this.saveRooms();
      return { ok: true, session: this.sessionOf(room, newAccount) };
    }

    const hasSameLogin = passwordSalt.equals(account.passwordSalt) && passwordHash.equals(account.passwordHash);
    if (!hasSameLogin) {
      if (typeof password !== 'string') return { ok: false, error: 'passwordNeeded' };
      if (password.length > passwordMaxLength) return { ok: false, error: 'invalidPassword' };
      if (!passwordMatches(password, account)) return { ok: false, error: 'nameTaken' };
    }
    return { ok: true, session: this.sessionOf(room, account) };
  }

  resumeSession(token: string): LoginResult {
    const sessionKey = this.sessionsByToken.get(token);
    const room = sessionKey && this.rooms.get(sessionKey.roomNumber);
    const account = sessionKey && room?.playersByNameKey.get(sessionKey.nameKey);
    if (!room || !account) return { ok: false, error: 'sessionExpired' };
    return { ok: true, session: this.sessionOf(room, account) };
  }

  membersOf(roomNumber: number): RoomMember[] {
    const room = this.rooms.get(roomNumber);
    if (!room) return [];
    return [...room.playersByNameKey].map(([nameKey, { playerName }]) => ({
      playerName,
      isModerator: room.moderatorNameKey === nameKey,
    }));
  }

  roomNumbers(): number[] {
    return [...this.rooms.keys()].sort((first, second) => first - second);
  }

  removeRoom(roomNumber: number): void {
    const room = this.rooms.get(roomNumber);
    if (!room) return;
    for (const { token } of room.playersByNameKey.values()) this.sessionsByToken.delete(token);
    this.rooms.delete(roomNumber);
    this.saveRooms();
  }

  phaseOf(roomNumber: number): GamePhase {
    return this.rooms.get(roomNumber)?.phase ?? waitingPhase;
  }

  changePhase(roomNumber: number, playerName: string, change: GamePhaseChange): boolean {
    const room = this.rooms.get(roomNumber);
    if (!room || room.moderatorNameKey !== nameKeyOf(playerName)) return false;
    if (change === 'restart') {
      this.enterPhase(room, waitingPhase);
      room.roleDeck = [];
      room.roleHistory = [];
    } else {
      const seatedNames = room.seats.filter((seatedName) => seatedName !== null);
      const canStart = room.phase.isTesting || hasEnoughPlayers(room.roleSetup, seatedNames.length);
      if (!isGameStarted(room.phase) && !canStart) return false;
      const nextPhase = this.phaseAfter(room, Date.now());
      if (nextPhase.nightStep === pickRoleStep) {
        room.roleDeck = shuffledDeck(room.roleSetup);
        room.roleHistory = [];
      } else if (room.phase.nightStep === pickRoleStep) {
        this.dealRoles(room, room.roleDeck, seatedNames, gamePhaseLabel(room.phase));
      } else if (nextPhase.isNight && room.roleDeck.length === 0) {
        this.dealRoles(room, shuffledDeck(room.roleSetup), seatedNames, 'Chia bài');
      }
      this.enterPhase(room, nextPhase);
    }
    this.saveRooms();
    return true;
  }

  setTesting(roomNumber: number, playerName: string, isTesting: unknown): boolean {
    const room = this.rooms.get(roomNumber);
    if (!room || room.moderatorNameKey !== nameKeyOf(playerName) || typeof isTesting !== 'boolean') return false;
    room.phase = { ...room.phase, isTesting, endsAt: isTesting ? undefined : room.phase.endsAt };
    this.saveRooms();
    return true;
  }

  endExpiredPhases(now: number): number[] {
    const expiredRooms = [...this.rooms.values()].filter(({ phase }) => phase.endsAt !== undefined && phase.endsAt <= now);
    for (const room of expiredRooms) this.enterPhase(room, this.phaseAfter(room, now));
    if (expiredRooms.length > 0) this.saveRooms();
    return expiredRooms.map(({ roomNumber }) => roomNumber);
  }

  castVote(roomNumber: number, voterName: string, vote: unknown): boolean {
    const room = this.rooms.get(roomNumber);
    if (!room || typeof vote !== 'string') return false;
    const isAlive = (playerName: string) => room.seats.includes(playerName) && !isDead(room.phase, playerName);
    const isVotable = votableNames(room.seats, room.phase.isTesting).includes(vote) && !isDead(room.phase, vote);
    const { dayStep } = room.phase;
    const nightVote = this.isCalledIn(room, voterName) ? nightRoleOf(room.phase)?.vote : undefined;
    const isValidVote =
      ((dayStep === 'voting' || dayStep === 'election' || nightVote === 'player') && isVotable) ||
      (dayStep === 'execution' && (vote === 'live' || vote === 'die')) ||
      (nightVote === 'yesNo' && (vote === 'yes' || vote === 'no'));
    if (!isValidVote || !(isAlive(voterName) || this.isTestingModerator(room, voterName))) return false;
    room.votesByVoter.set(voterName, vote);
    this.saveRooms();
    return true;
  }

  voteOf(roomNumber: number, voterName: string): string | null {
    return this.rooms.get(roomNumber)?.votesByVoter.get(voterName) ?? null;
  }

  calledNamesIn(roomNumber: number): string[] {
    const room = this.rooms.get(roomNumber);
    if (!room) return [];
    return [...room.playersByNameKey.values()].map(({ playerName }) => playerName).filter((playerName) => this.isCalledIn(room, playerName));
  }

  liveVotesIn(roomNumber: number): PlayerVote[] {
    const room = this.rooms.get(roomNumber);
    if (!room || (!room.phase.nightStep && room.phase.dayStep !== 'election')) return [];
    return [...room.votesByVoter].map(([playerName, vote]) => ({ playerName, vote }));
  }

  dealtRolesFor(roomNumber: number, viewerName: string): DealtRole[] {
    const room = this.rooms.get(roomNumber);
    if (!room) return [];
    const dealtRoles = this.dealtRolesIn(room);
    if (room.moderatorNameKey === nameKeyOf(viewerName)) return dealtRoles;
    return dealtRoles.filter(({ playerName }) => playerName === viewerName);
  }

  roleHistoryFor(roomNumber: number, viewerName: string): RoleRecord[] {
    const room = this.rooms.get(roomNumber);
    if (!room) return [];
    if (room.moderatorNameKey === nameKeyOf(viewerName)) return room.roleHistory;
    return room.roleHistory.filter(({ playerName }) => playerName === viewerName);
  }

  roleDeckFor(roomNumber: number, viewerName: string): RoleDeckView {
    const room = this.rooms.get(roomNumber);
    if (!room) return [];
    const isModerator = room.moderatorNameKey === nameKeyOf(viewerName);
    const canSeeDeck =
      isModerator ||
      room.phase.nightStep === pickRoleStep ||
      (room.phase.nightStep === thiefStep && this.isCalledIn(room, viewerName));
    if (!canSeeDeck) return [];
    return room.roleDeck.map(({ card, takenBy, isDiscarded }) => ({
      takenBy,
      isDiscarded,
      card: isModerator || takenBy === viewerName ? card : undefined,
    }));
  }

  pickRole(roomNumber: number, playerName: string, position: unknown): string | null {
    const room = this.rooms.get(roomNumber);
    if (!room || typeof position !== 'number') return null;
    const isThiefStep = room.phase.nightStep === thiefStep;
    if (!isThiefStep && room.phase.nightStep !== pickRoleStep) return null;
    const pickedCard = room.roleDeck[position];
    if (!pickedCard || pickedCard.takenBy !== undefined || pickedCard.isDiscarded) return null;
    const ownCards = room.roleDeck.filter(({ takenBy }) => takenBy === playerName);
    const ownThiefCard = ownCards.find(({ card }) => card === thiefCard);
    const isAllowedPlayer =
      room.seats.includes(playerName) &&
      !isDead(room.phase, playerName) &&
      (isThiefStep ? ownThiefCard !== undefined : ownCards.length === 0);
    if (!isAllowedPlayer && !this.isTestingModerator(room, playerName)) return null;
    const lastRecord = room.roleHistory.filter((record) => record.playerName === playerName).at(-1);
    const replacedCard = isThiefStep ? (ownThiefCard ?? ownCards.find(({ card }) => card === lastRecord?.card)) : undefined;
    room.roleDeck = room.roleDeck.map((deckCard) => {
      if (deckCard === pickedCard) return { ...deckCard, takenBy: playerName };
      return deckCard === replacedCard ? { card: deckCard.card, isDiscarded: true } : deckCard;
    });
    room.roleHistory.push({ playerName, card: pickedCard.card, phaseLabel: gamePhaseLabel(room.phase) });
    this.saveRooms();
    return pickedCard.card;
  }

  seatsOf(roomNumber: number): RoomSeats {
    return this.rooms.get(roomNumber)?.seats ?? emptySeats(defaultSeatCount);
  }

  sit(roomNumber: number, playerName: string, seatIndex: number): boolean {
    const room = this.roomWithOpenSeats(roomNumber);
    if (!room || room.moderatorNameKey === nameKeyOf(playerName) || room.seats[seatIndex] !== null) return false;
    room.seats = room.seats.map((seatedName, index) => {
      if (index === seatIndex) return playerName;
      return seatedName === playerName ? null : seatedName;
    });
    this.saveRooms();
    return true;
  }

  standUp(roomNumber: number, playerName: string): boolean {
    const room = this.roomWithOpenSeats(roomNumber);
    if (!room?.seats.includes(playerName)) return false;
    this.emptySeatOf(room, playerName);
    this.saveRooms();
    return true;
  }

  kickFromSeat(roomNumber: number, moderatorName: string, seatIndex: number): boolean {
    const room = this.roomWithOpenSeats(roomNumber);
    const seatedName = room?.seats[seatIndex];
    if (!room || room.moderatorNameKey !== nameKeyOf(moderatorName) || typeof seatedName !== 'string') return false;
    this.emptySeatOf(room, seatedName);
    this.saveRooms();
    return true;
  }

  roleSetupOf(roomNumber: number): RoleCount[] {
    return this.rooms.get(roomNumber)?.roleSetup ?? [];
  }

  finishSetup(roomNumber: number, playerName: string, roleSetup: unknown): boolean {
    const room = this.roomWithOpenSeats(roomNumber);
    if (!room || room.moderatorNameKey !== nameKeyOf(playerName)) return false;
    if (!isRoleSetup(roleSetup, seatCountMax)) return false;
    room.roleSetup = roleSetup.map(({ card, count }) => ({ card, count }));
    this.saveRooms();
    return true;
  }

  makeModerator(roomNumber: number, moderatorName: string, newModeratorName: unknown): boolean {
    const room = this.rooms.get(roomNumber);
    if (!room || room.moderatorNameKey !== nameKeyOf(moderatorName) || typeof newModeratorName !== 'string') return false;
    const newNameKey = nameKeyOf(newModeratorName);
    const newModerator = room.playersByNameKey.get(newNameKey);
    if (!newModerator || room.seats.includes(newModerator.playerName)) return false;
    if (!this.isOnline(roomNumber, newModerator.playerName)) return false;
    room.moderatorNameKey = newNameKey;
    this.saveRooms();
    return true;
  }

  changeSeatCount(roomNumber: number, playerName: string, seatCount: unknown): boolean {
    const room = this.roomWithOpenSeats(roomNumber);
    if (!room || room.moderatorNameKey !== nameKeyOf(playerName) || !isSeatCount(seatCount)) return false;
    room.seats = emptySeats(seatCount);
    this.saveRooms();
    return true;
  }

  private phaseAfter(room: Room, now: number): GamePhase {
    const setupCards = room.roleSetup.map(({ card }) => card);
    const { dayStep, mayorName } = room.phase;
    const votes = [...room.votesByVoter].flatMap(([voterName, vote]) =>
      Array<string>(dayStep && dayStep !== 'election' && voterName === mayorName ? mayorVoteCount : 1).fill(vote),
    );
    const nightStepsOf = (nightNumber: number) => this.nightStepsFor(nightNumber, setupCards);
    const nextPhase = room.phase.isTesting
      ? testingPhaseAfter(room.phase, votes, now, this.loadFilePhases(), nightStepsOf)
      : gamePhaseAfter(room.phase, votes, now, nightStepsOf);
    if (dayStep !== 'election') return { ...nextPhase, mayorName };
    const { names } = mostVoted(votes);
    return { ...nextPhase, mayorName: names.length === 1 ? names[0] : undefined };
  }

  private dealRoles(room: Room, roleDeck: RoleDeckCard[], playerNames: string[], phaseLabel: string): void {
    room.roleDeck = dealRemainingCards(roleDeck, playerNames);
    room.roleDeck.forEach(({ card, takenBy }, position) => {
      if (takenBy === undefined || roleDeck[position]?.takenBy !== undefined) return;
      room.roleHistory.push({ playerName: takenBy, card, phaseLabel });
    });
  }

  private dealtRolesIn(room: Room): DealtRole[] {
    return room.roleDeck.flatMap(({ card, takenBy }) => (takenBy === undefined ? [] : [{ playerName: takenBy, card }]));
  }

  private isTestingModerator(room: Room, playerName: string): boolean {
    return room.phase.isTesting === true && room.moderatorNameKey === nameKeyOf(playerName);
  }

  private isCalledIn(room: Room, playerName: string): boolean {
    if (room.phase.nightStep && this.isTestingModerator(room, playerName)) return true;
    if (room.phase.nightStep === pickRoleStep) return room.seats.includes(playerName);
    const card = this.dealtRolesIn(room).find((dealtRole) => dealtRole.playerName === playerName)?.card;
    return isCalled(room.phase, playerName, card, room.roleHistory);
  }

  private enterPhase(room: Room, phase: GamePhase): void {
    const { isTesting } = room.phase;
    room.phase = isTesting ? { ...phase, isTesting, endsAt: undefined } : phase;
    room.votesByVoter.clear();
  }

  private emptySeatOf(room: Room, playerName: string): void {
    room.seats = room.seats.map((seatedName) => (seatedName === playerName ? null : seatedName));
  }

  private roomWithOpenSeats(roomNumber: number): Room | null {
    const room = this.rooms.get(roomNumber);
    return room && !isGameStarted(room.phase) ? room : null;
  }

  private addAccount(room: Room, playerName: string, passwordSalt: Buffer, passwordHash: Buffer): PlayerAccount {
    const nameKey = nameKeyOf(playerName);
    const account = { playerName, passwordSalt, passwordHash, token: randomBytes(24).toString('base64url') };
    room.playersByNameKey.set(nameKey, account);
    this.sessionsByToken.set(account.token, { roomNumber: room.roomNumber, nameKey });
    return account;
  }

  private restoreRoom({ roomNumber, phase, votes, seats, roleSetup, roleDeck, roleHistory, moderatorName, players }: StoredRoom): void {
    const room = this.roomFor(roomNumber);
    room.phase = phase;
    room.votesByVoter = new Map(votes);
    if (seats) room.seats = seats;
    if (roleSetup) room.roleSetup = roleSetup;
    if (roleDeck) room.roleDeck = roleDeck;
    if (roleHistory) room.roleHistory = roleHistory;
    room.moderatorNameKey = moderatorName === null ? null : nameKeyOf(moderatorName);
    for (const { playerName, passwordSalt, passwordHash, token } of players) {
      const nameKey = nameKeyOf(playerName);
      room.playersByNameKey.set(nameKey, {
        playerName,
        passwordSalt: Buffer.from(passwordSalt, 'base64'),
        passwordHash: Buffer.from(passwordHash, 'base64'),
        token,
      });
      this.sessionsByToken.set(token, { roomNumber, nameKey });
    }
  }

  private saveRooms(): void {
    this.roomStore.save(
      [...this.rooms.values()].map((room) => ({
        roomNumber: room.roomNumber,
        phase: room.phase,
        votes: [...room.votesByVoter],
        seats: room.seats,
        roleSetup: room.roleSetup,
        roleDeck: room.roleDeck,
        roleHistory: room.roleHistory,
        moderatorName: room.playersByNameKey.get(room.moderatorNameKey ?? '')?.playerName ?? null,
        players: [...room.playersByNameKey.values()].map((account) => ({
          ...account,
          passwordSalt: account.passwordSalt.toString('base64'),
          passwordHash: account.passwordHash.toString('base64'),
        })),
      })),
    );
  }

  private roomFor(roomNumber: number): Room {
    let room = this.rooms.get(roomNumber);
    if (!room) {
      room = {
        roomNumber,
        phase: waitingPhase,
        votesByVoter: new Map(),
        seats: emptySeats(defaultSeatCount),
        roleSetup: [],
        roleDeck: [],
        roleHistory: [],
        playersByNameKey: new Map(),
        moderatorNameKey: null,
      };
      this.rooms.set(roomNumber, room);
    }
    return room;
  }

  private sessionOf(room: Room, account: PlayerAccount): PlayerSession {
    return {
      token: account.token,
      roomNumber: room.roomNumber,
      playerName: account.playerName,
      isModerator: room.moderatorNameKey === nameKeyOf(account.playerName),
    };
  }
}
