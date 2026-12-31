import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import express from 'express';
import { Server, type DefaultEventsMap, type Socket } from 'socket.io';
import { filePhasesFrom, isDead, nightStepsFrom, pickRoleStep, withRemainingTime } from '@ww/shared';
import type {
  ChatMessage,
  ClientToServerEvents,
  LoginResult,
  PlayerSession,
  RoomMember,
  RoomSummary,
  ServerToClientEvents,
} from '@ww/shared';
import { chatAudienceFor, type ChatAudience } from './chatRules';
import { ChatService } from './chatService';
import { serverConfig } from './config';
import { loadDefaultSetup } from './defaultSetup';
import { electionResultText } from './electionResult';
import { EmptyRooms } from './emptyRooms';
import { loadGamePhases } from './gamePhases';
import { isHostKey, loadOrCreateHostKey } from './hostKey';
import { nameKeyOf, RoomRegistry } from './roomRegistry';
import { RoomStore } from './roomStore';
import { wakeUpTextFor } from './wakeUp';

const hostKey = loadOrCreateHostKey(serverConfig.dataDir, serverConfig.hostKeyFromEnvironment);
const roomRegistry = new RoomRegistry(
  (candidate) => isHostKey(candidate, hostKey),
  (roomNumber, playerName) => io.sockets.adapter.rooms.has(playerChannel(roomNumber, playerName)),
  new RoomStore(serverConfig.roomsFile),
  (nightNumber, setupCards) => nightStepsFrom(loadGamePhases(serverConfig.gamePhasesFile), nightNumber, setupCards),
  () => filePhasesFrom(loadGamePhases(serverConfig.gamePhasesFile)),
);

const chatService = new ChatService(serverConfig.chatLogFile, chatAudienceFor);
const emptyRooms = new EmptyRooms();

interface SocketData {
  session?: PlayerSession;
}
type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>;

const app = express();
const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>(httpServer, {
  cors: serverConfig.webOrigin ? { origin: serverConfig.webOrigin } : undefined,
});

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', onlineCount: io.engine.clientsCount });
});

if (existsSync(serverConfig.webDistDir)) {
  app.use(express.static(serverConfig.webDistDir));
  app.get(/^(?!\/api\/|\/socket\.io\/).*/, (_request, response) => {
    response.sendFile(path.join(serverConfig.webDistDir, 'index.html'));
  });
}

const roomChannel = (roomNumber: number) => `room:${roomNumber}`;
const playerChannel = (roomNumber: number, playerName: string) => `player:${roomNumber}:${playerName}`;

const channelsFor = (roomNumber: number, audience: ChatAudience) =>
  audience === 'everyone' ? roomChannel(roomNumber) : audience.map((name) => playerChannel(roomNumber, name));

function nightGroupOf(roomNumber: number): string[] {
  const moderatorNames = roomRegistry.membersOf(roomNumber).filter((member) => member.isModerator);
  return [...roomRegistry.calledNamesIn(roomNumber), ...moderatorNames.map((member) => member.playerName)];
}

function onlineMembersOf(roomNumber: number): RoomMember[] {
  const socketIds = [...(io.sockets.adapter.rooms.get(roomChannel(roomNumber)) ?? [])];
  const onlineNames = new Set(socketIds.map((socketId) => io.sockets.sockets.get(socketId)?.data.session?.playerName));
  return roomRegistry.membersOf(roomNumber).filter(({ playerName }) => onlineNames.has(playerName));
}

function roomListFor(viewerName: string | undefined): RoomSummary[] {
  return roomRegistry.roomNumbers().map((roomNumber) => {
    const onlineMembers = onlineMembersOf(roomNumber);
    return {
      roomNumber,
      phase: roomRegistry.phaseOf(roomNumber),
      onlineCount: onlineMembers.length,
      isViewerOnline:
        viewerName !== undefined &&
        onlineMembers.some(({ playerName }) => nameKeyOf(playerName) === nameKeyOf(viewerName)),
    };
  });
}

function announceMembers(roomNumber: number): void {
  io.to(roomChannel(roomNumber)).emit('roomMembers', onlineMembersOf(roomNumber));
  io.emit('roomListChanged');
}

function announcePhase(roomNumber: number): void {
  const phase = withRemainingTime(roomRegistry.phaseOf(roomNumber), Date.now());
  io.to(roomChannel(roomNumber)).emit('gamePhase', phase);
  io.emit('roomListChanged');
}

function sendAutomaticMessage(
  roomNumber: number,
  content: Pick<ChatMessage, 'senderName' | 'nightStep' | 'text'>,
  audience: ChatAudience,
): void {
  const message = chatService.deliver(roomNumber, { ...content, isAutomatic: true }, audience);
  io.to(channelsFor(roomNumber, audience)).emit('chatMessage', message);
}

function announceWakeUp(roomNumber: number, senderName: string): void {
  const phase = roomRegistry.phaseOf(roomNumber);
  const text = wakeUpTextFor(phase);
  if (text === null) return;
  const { nightStep } = phase;
  const audience = nightStep ? nightGroupOf(roomNumber) : 'everyone';
  sendAutomaticMessage(roomNumber, { senderName, nightStep, text }, audience);
}

function announceSeats(roomNumber: number): void {
  io.to(roomChannel(roomNumber)).emit('seats', roomRegistry.seatsOf(roomNumber));
}

const isOccupied = (roomNumber: number) => io.sockets.adapter.rooms.has(roomChannel(roomNumber));

function removeRoom(roomNumber: number): void {
  roomRegistry.removeRoom(roomNumber);
  chatService.forgetRoom(roomNumber);
  io.emit('roomListChanged');
}

function giveUpSeat({ roomNumber, playerName }: PlayerSession): void {
  if (io.sockets.adapter.rooms.has(playerChannel(roomNumber, playerName))) return;
  if (roomRegistry.standUp(roomNumber, playerName)) announceSeats(roomNumber);
}

function leaveRoom(socket: GameSocket): void {
  const { session } = socket.data;
  if (!session) return;
  void socket.leave(roomChannel(session.roomNumber));
  void socket.leave(playerChannel(session.roomNumber, session.playerName));
  socket.data.session = undefined;
  announceMembers(session.roomNumber);
}

function enterRoom(socket: GameSocket, result: LoginResult): LoginResult {
  if (!result.ok) return result;
  const previousSession = socket.data.session;
  leaveRoom(socket);
  const { session } = result;
  if (previousSession && previousSession.roomNumber !== session.roomNumber) giveUpSeat(previousSession);
  void socket.join([roomChannel(session.roomNumber), playerChannel(session.roomNumber, session.playerName)]);
  socket.data.session = session;
  announceMembers(session.roomNumber);
  if (previousSession && !isOccupied(previousSession.roomNumber)) removeRoom(previousSession.roomNumber);
  if (session.isModerator) announceSeats(session.roomNumber);
  return result;
}

io.on('connection', (socket) => {
  socket.emit('hello', { serverTime: Date.now(), onlineCount: io.engine.clientsCount });
  io.emit('onlineCount', io.engine.clientsCount);

  socket.on('ping', (_sentAt, reply) => reply(Date.now()));
  socket.on('checkHostKey', (candidate, reply) => reply(isHostKey(candidate, hostKey)));
  socket.on('login', (form, reply) => reply(enterRoom(socket, roomRegistry.login(form))));
  socket.on('resumeSession', (token, reply) => reply(enterRoom(socket, roomRegistry.resumeSession(token))));
  socket.on('switchRoom', (roomNumber, password, reply) => {
    const { session } = socket.data;
    if (!session) return reply({ ok: false, error: 'sessionExpired' });
    reply(enterRoom(socket, roomRegistry.switchRoom(session, roomNumber, password)));
  });
  socket.on('leaveRoom', () => {
    const { session } = socket.data;
    leaveRoom(socket);
    if (!session) return;
    giveUpSeat(session);
    if (!isOccupied(session.roomNumber)) removeRoom(session.roomNumber);
  });

  socket.on('loadRoomMembers', (reply) => {
    const { session } = socket.data;
    reply(session ? onlineMembersOf(session.roomNumber) : []);
  });
  socket.on('loadRoomList', (reply) => reply(roomListFor(socket.data.session?.playerName)));

  socket.on('loadGamePhase', (reply) => {
    const { session } = socket.data;
    if (session) reply(withRemainingTime(roomRegistry.phaseOf(session.roomNumber), Date.now()));
  });
  socket.on('changeGamePhase', (change) => {
    const { session } = socket.data;
    if (!session) return;
    const { roomNumber, playerName } = session;
    const isElectionOver = change === 'next' && roomRegistry.phaseOf(roomNumber).dayStep === 'election';
    const electionVotes = roomRegistry.liveVotesIn(roomNumber);
    if (!roomRegistry.changePhase(roomNumber, playerName, change)) return;
    announcePhase(roomNumber);
    if (isElectionOver) {
      const text = electionResultText(electionVotes, roomRegistry.phaseOf(roomNumber).mayorName);
      sendAutomaticMessage(roomNumber, { senderName: playerName, text }, 'everyone');
    }
    if (change === 'next') announceWakeUp(roomNumber, playerName);
  });
  socket.on('setTesting', (isTesting) => {
    const { session } = socket.data;
    if (!session || !roomRegistry.setTesting(session.roomNumber, session.playerName, isTesting)) return;
    announcePhase(session.roomNumber);
  });
  socket.on('castVote', (vote, reply) => {
    const { session } = socket.data;
    if (!session || !roomRegistry.castVote(session.roomNumber, session.playerName, vote)) return reply(false);
    reply(true);
    const { roomNumber } = session;
    const liveVotes = roomRegistry.liveVotesIn(roomNumber);
    if (liveVotes.length > 0) io.to(channelsFor(roomNumber, nightGroupOf(roomNumber))).emit('liveVotes', liveVotes);
  });
  socket.on('loadLiveVotes', (reply) => {
    const { session } = socket.data;
    const canSeeVotes = session && nightGroupOf(session.roomNumber).includes(session.playerName);
    reply(canSeeVotes ? roomRegistry.liveVotesIn(session.roomNumber) : []);
  });
  socket.on('loadDealtRoles', (reply) => {
    const { session } = socket.data;
    if (!session) return reply([], []);
    const { roomNumber, playerName } = session;
    reply(roomRegistry.dealtRolesFor(roomNumber, playerName), roomRegistry.roleHistoryFor(roomNumber, playerName));
  });
  socket.on('loadRoleDeck', (reply) => {
    const { session } = socket.data;
    reply(session ? roomRegistry.roleDeckFor(session.roomNumber, session.playerName) : []);
  });
  socket.on('pickRole', (position, reply) => {
    const { session } = socket.data;
    if (!session) return reply(null);
    const { roomNumber, playerName } = session;
    const card = roomRegistry.pickRole(roomNumber, playerName, position);
    reply(card);
    if (card === null) return;
    const audience = roomRegistry.phaseOf(roomNumber).nightStep === pickRoleStep ? 'everyone' : nightGroupOf(roomNumber);
    io.to(channelsFor(roomNumber, audience)).emit('roleDeckChanged');
  });
  socket.on('loadMyVote', (reply) => {
    const { session } = socket.data;
    reply(session ? roomRegistry.voteOf(session.roomNumber, session.playerName) : null);
  });

  socket.on('loadSeats', (reply) => {
    const { session } = socket.data;
    if (session) reply(roomRegistry.seatsOf(session.roomNumber));
  });
  socket.on('sit', (seatIndex) => {
    const { session } = socket.data;
    if (session && roomRegistry.sit(session.roomNumber, session.playerName, seatIndex)) announceSeats(session.roomNumber);
  });
  socket.on('standUp', () => {
    const { session } = socket.data;
    if (session && roomRegistry.standUp(session.roomNumber, session.playerName)) announceSeats(session.roomNumber);
  });
  socket.on('kickFromSeat', (seatIndex) => {
    const { session } = socket.data;
    if (!session || !roomRegistry.kickFromSeat(session.roomNumber, session.playerName, seatIndex)) return;
    announceSeats(session.roomNumber);
  });
  socket.on('makeModerator', (playerName) => {
    const { session } = socket.data;
    if (!session || !roomRegistry.makeModerator(session.roomNumber, session.playerName, playerName)) return;
    announceMembers(session.roomNumber);
  });
  socket.on('changeSeatCount', (seatCount) => {
    const { session } = socket.data;
    if (!session || !roomRegistry.changeSeatCount(session.roomNumber, session.playerName, seatCount)) return;
    announceSeats(session.roomNumber);
  });

  socket.on('loadRoleSetup', (reply) => {
    const { session } = socket.data;
    reply(session ? roomRegistry.roleSetupOf(session.roomNumber) : []);
  });
  socket.on('loadDefaultSetup', (reply) => reply(loadDefaultSetup(serverConfig.defaultSetupFile)));
  socket.on('loadGamePhases', (reply) => reply(loadGamePhases(serverConfig.gamePhasesFile)));
  socket.on('finishSetup', (roleSetup, reply) => {
    const { session } = socket.data;
    if (!session || !roomRegistry.finishSetup(session.roomNumber, session.playerName, roleSetup)) return reply(false);
    io.to(roomChannel(session.roomNumber)).emit('roleSetup', roomRegistry.roleSetupOf(session.roomNumber));
    reply(true);
  });

  socket.on('loadChat', (reply) => {
    const { session } = socket.data;
    reply(session ? chatService.historyFor(session.roomNumber, session.playerName) : []);
  });
  socket.on('sendChat', (text, reply) => {
    const { session } = socket.data;
    if (!session) return reply({ ok: false, error: 'notInRoom' });
    const { roomNumber, playerName } = session;
    const phase = roomRegistry.phaseOf(roomNumber);
    if (isDead(phase, playerName)) return reply({ ok: false, error: 'deadPlayer' });
    const delivery = chatService.send(roomNumber, playerName, roomRegistry.membersOf(roomNumber), text, {
      phase,
      seats: roomRegistry.seatsOf(roomNumber),
      calledNames: roomRegistry.calledNamesIn(roomNumber),
    });
    if (!delivery.ok) return reply(delivery);

    const { message, audience } = delivery;
    io.to(channelsFor(roomNumber, audience)).emit('chatMessage', message);
    reply({ ok: true });
  });

  socket.on('removeChatMessage', (messageId) => {
    const { session } = socket.data;
    if (!session) return;
    const { roomNumber, playerName } = session;
    const remover = roomRegistry.membersOf(roomNumber).find((member) => member.playerName === playerName);
    const audience = remover ? chatService.remove(roomNumber, remover, messageId) : null;
    if (audience) io.to(channelsFor(roomNumber, audience)).emit('chatMessageRemoved', messageId);
  });

  socket.on('disconnect', () => {
    leaveRoom(socket);
    io.emit('onlineCount', io.engine.clientsCount);
  });
});

setInterval(() => {
  const now = Date.now();
  roomRegistry.endExpiredPhases(now).forEach(announcePhase);
  emptyRooms.expiredAt(now, roomRegistry.roomNumbers(), isOccupied).forEach(removeRoom);
}, 500);

httpServer.listen(serverConfig.port, serverConfig.host, () => {
  console.log(`Werewolf server listening on http://${serverConfig.host}:${serverConfig.port}`);
  console.log(`Host link (open once on your own machine): /?host=${hostKey}`);
});
